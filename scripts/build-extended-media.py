#!/usr/bin/env python3
"""
Extended Media Optimizer & Manifest Builder for River's Birthday Website.

- Non-destructive: NEVER modifies or deletes any original media files.
- Prunes moved/missing root keepsakes from the website manifest.
- Optimizes all 2026 Birthday & Celebration photos (34) and 2025/2026 Archive photos (unique only)
  into private-media/optimized/{thumb,medium,full} WebP derivatives.
- Transcodes all 17 unique videos into lightweight, streaming-friendly H.264/AAC MP4s
  with -movflags +faststart in private-media/video-web/, and extracts crisp poster
  thumbnails into private-media/video-posters/.
- Writes a warm, gentle royalty-free background piano pad to public/audio/entrance-theme.mp3
  if one is not already present (easily replaceable by dropping your own MP3).
- Updates private-media/media-manifest.json, private-media/video-manifest.json,
  config/generated-photos.ts, and config/generated-videos.ts.
"""

from __future__ import annotations

import concurrent.futures
import hashlib
import json
import math
import struct
import subprocess
import wave
from pathlib import Path
from typing import Any

import cv2
import imageio_ffmpeg
from PIL import Image, ImageOps

try:
    import pillow_heif  # type: ignore

    pillow_heif.register_heif_opener()
except ImportError:
    pass

PROJECT_ROOT = Path(__file__).resolve().parents[1]
PRIVATE_DIR = PROJECT_ROOT / "private-media"
FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()

DERIVATIVE_TIERS = {
    "full": {"max_edge": 1920, "quality": 88},
    "medium": {"max_edge": 960, "quality": 84},
    "thumb": {"max_edge": 360, "quality": 80},
}

MOVED_KEEP_IDS_REMOVE = {
    "river-020",
    "river-024",
    "river-027",
    "river-028",
    "river-029",
    "river-030",
    "river-031",
    "river-032",
    "river-033",
    "river-034",
    "river-035",
    "river-037",
    "river-039",
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1048576), b""):
            h.update(chunk)
    return h.hexdigest()


def resize_without_upscale(im: Image.Image, max_edge: int) -> Image.Image:
    w, h = im.size
    longest = max(w, h)
    if longest <= max_edge:
        return im.copy()
    scale = max_edge / float(longest)
    return im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.Resampling.LANCZOS)


def save_webp(im: Image.Image, dest: Path, max_edge: int, quality: int) -> tuple[int, int]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    resized = resize_without_upscale(im, max_edge)
    if resized.mode not in ("RGB", "RGBA"):
        resized = resized.convert("RGB")
    elif resized.mode == "RGBA":
        if resized.getchannel("A").getextrema() == (255, 255):
            resized = resized.convert("RGB")
    resized.save(dest, format="WEBP", quality=quality, method=6)
    return resized.size


def optimize_photo_item(
    src_path: Path,
    media_key: str,
    title: str,
    category: str,
    sequence: int,
    caption: str = "",
    year: int | None = None,
    memory_group: str | None = None,
    gallery: bool = True,
) -> dict[str, Any]:
    with Image.open(src_path) as raw_im:
        im = ImageOps.exif_transpose(raw_im)
        orig_w, orig_h = im.size
        dims: dict[str, dict[str, int]] = {}
        for tier, cfg in DERIVATIVE_TIERS.items():
            dest = PRIVATE_DIR / "optimized" / tier / f"{media_key}.webp"
            if not dest.exists():
                tw, th = save_webp(im, dest, cfg["max_edge"], cfg["quality"])
            else:
                with Image.open(dest) as ex:
                    tw, th = ex.size
            dims[tier] = {"width": tw, "height": th}

    aspect = round(orig_w / float(max(1, orig_h)), 4)
    rel_src = src_path.relative_to(PROJECT_ROOT).as_posix()
    return {
        "id": media_key,
        "mediaKey": media_key,
        "title": title,
        "category": category,
        "memoryGroup": memory_group,
        "sequence": sequence,
        "year": year,
        "caption": caption,
        "useInHeart": False,
        "useInFinale": False,
        "assetKind": "photo",
        "originalExt": src_path.suffix.lower(),
        "originalDimensions": {"width": orig_w, "height": orig_h},
        "optimizedDimensions": dims,
        "aspectRatio": aspect,
        "sourceRelPath": rel_src,
        "openingReveal": False,
        "heartSequence": False,
        "timeline": False,
        "gallery": gallery,
        "finalReveal": False,
        "excludedFromShowcase": False,
    }


def classify_2026_photo(idx: int, name: str) -> tuple[str, str, str]:
    u = name.upper()
    if any(t in u for t in ("192655", "192706", "192711", "192715", "195315", "195325", "195620", "195624", "200859", "200908")):
        return (
            f"Birthday Cake & Candlelight #{idx}",
            "Red-velvet 'Happy Birthday River My Love' cake surrounded by warm candlelight.",
            "Cake & Candlelight",
        )
    if any(t in u for t in ("195610", "195615", "195629", "195633", "200108", "200111")):
        return (
            f"Golden Keepsakes & Gifts #{idx}",
            "Custom sculpted River & Irmak tribute, Toothless keepsake, and framed birthday treasures.",
            "Special Gifts",
        )
    if any(t in u for t in ("195958", "200009")):
        return (
            f"Printed Birthday Love Letter #{idx}",
            "Rishii's printed birthday letter for his Pumpkin, his Strawberry, his River.",
            "Love Letter",
        )
    if any(t in u for t in ("200407",)):
        return (
            "Family Birthday Celebration",
            "Rishii's family celebrating around River's birthday table and banner with all their love.",
            "Family Celebration",
        )
    if any(t in u for t in ("200014", "200019", "200023", "200040", "200042", "200052")):
        return (
            f"Birthday Wall & Collage Display #{idx}",
            "Happy Birthday banner, hand-sketched portrait, and framed memory wall.",
            "Celebration Decor",
        )
    return (
        f"December 2026 Birthday Evening #{idx}",
        "Warm birthday table details, penguin companion, roses, and celebration glow.",
        "Celebration Moments",
    )


def classify_2025_photo(name: str) -> tuple[str, str, str, int]:
    u = name.upper()
    if u.startswith("1000191") or "165031" in u or "165059" in u:
        return (
            "Handwritten Notes & Drawings",
            "Playful sketches, inside jokes, and handwritten love pages saved for River.",
            "Our Earlier Memories",
            2025 if u.startswith("1000191") else 2026,
        )
    if "20251224_1959" in u:
        return (
            "'River' & 'Irmak' Gold Necklaces",
            "Custom gold script necklaces engraved with both of her names.",
            "Special Gifts",
            2025,
        )
    if "20251224" in u:
        return (
            "December 2025 Birthday Celebration",
            "Last year's purple-and-pink birthday setup, cake, and 'IRMAK' tribute.",
            "Celebrations",
            2025,
        )
    if "20260214" in u:
        return (
            "Valentine's Roses, Chocolates & Keepsakes",
            "Red roses, sweet treats, penguin plushie, and childhood portrait frame.",
            "Special Gifts",
            2026,
        )
    return (
        "Playful May 2026 Snapshots",
        "Candid lighthearted moments captured to make River smile.",
        "Other Special Moments",
        2026,
    )


VIDEO_SPECS: list[dict[str, Any]] = [
    # New Personal Messages (new videos/) in chronological & emotional story order
    {
        "key": "vid-msg-intro",
        "src": "new videos/video intro write messages.mp4",
        "title": "Before You Press Play — A Note About Love",
        "section": "Personal Messages",
        "shortLabel": "Introduction",
        "order": 1,
        "posterSec": 48.0,
        "crf": 25,
        "maxDim": 720,
        "description": (
            "Why these six video letters were recorded: each message expresses a different part of "
            "my heart, my commitment, and what standing beside you means to me."
        ),
    },
    {
        "key": "vid-msg-1",
        "src": "new videos/V-1 HAPPY BIRTHDAY RIVER RISHII.mp4",
        "title": "A Birthday Wish From My Heart",
        "section": "Birthday Wishes",
        "shortLabel": "Video 01",
        "order": 2,
        "posterSec": 194.0,
        "crf": 25,
        "maxDim": 720,
        "description": (
            "A special birthday wish, my promises, and everything I hope for our future."
        ),
    },
    {
        "key": "vid-msg-2",
        "src": "new videos/V-2 what i love most about you RISHII.mp4",
        "title": "Everything I Love About You",
        "section": "What I Love About You",
        "shortLabel": "Video 02",
        "order": 3,
        "posterSec": 78.0,
        "crf": 25,
        "maxDim": 720,
        "description": (
            "Every little thing about you that makes you beautiful and irreplaceable to me."
        ),
    },
    {
        "key": "vid-msg-3",
        "src": "new videos/REAL EMOTIONS FEELINGS VIDEO 3 EMOTIONAL PARRT.mp4",
        "title": "My Love, My Feelings, My Truth",
        "section": "My Feelings and Promises",
        "shortLabel": "Video 03 & 04",
        "order": 4,
        "posterSec": 52.0,
        "crf": 26,
        "maxDim": 720,
        "description": (
            "My honest feelings, my commitment, and a gentle reminder that my silence never means "
            "my love has changed — only how deeply I hope for our future together."
        ),
    },
    {
        "key": "vid-msg-5",
        "src": "new videos/pray to god again again video 8.mp4",
        "title": "My Dreams of Forever With You",
        "section": "Dreams of Our Future",
        "shortLabel": "Video 05",
        "order": 5,
        "posterSec": 47.0,
        "crf": 25,
        "maxDim": 720,
        "description": (
            "All the little dreams, prayers for our future family, and the life I hope we build together."
        ),
    },
    {
        "key": "vid-msg-6",
        "src": "new videos/V-6 HAPPY BIRTHDAY ONCE AFAIN CHILLI PAPER.mp4",
        "title": "One Last Birthday Wish, My Love",
        "section": "Birthday Wishes",
        "shortLabel": "Video 06",
        "order": 6,
        "posterSec": 82.0,
        "crf": 25,
        "maxDim": 720,
        "description": (
            "One final message filled with love, wishes, and all my affection — from my heart and my whole family."
        ),
    },
    # 2026 Celebration, Family & Gift Videos
    {
        "key": "vid-cele-letter",
        "src": "birthday cele videos family gifts 2026 dec 25/birthday letter video.mp4",
        "title": "The Printed Birthday Letter",
        "section": "Personal Messages",
        "shortLabel": "Letter",
        "order": 7,
        "posterSec": 4.0,
        "crf": 23,
        "maxDim": 1080,
        "description": (
            "Sharing the framed birthday letter written for my Pumpkin, my Strawberry, my dearest River."
        ),
    },
    {
        "key": "vid-cele-song",
        "src": "birthday cele videos family gifts 2026 dec 25/HAPPY BIRTHDAY VIDEO WITH SONG.mp4",
        "title": "Happy Birthday With Song & Candlelight",
        "section": "Celebration & Special Memories",
        "shortLabel": "Birthday Song",
        "order": 8,
        "posterSec": 22.0,
        "crf": 23,
        "maxDim": 1080,
        "description": (
            "Your candlelit 'Happy Birthday River My Love' cake with song and your framed memory collage."
        ),
    },
    {
        "key": "vid-cele-night",
        "src": "birthday cele videos family gifts 2026 dec 25/BIRTHDAY NIGHT.mp4",
        "title": "December 25 Birthday Night Celebration",
        "section": "Celebration & Special Memories",
        "shortLabel": "Birthday Night",
        "order": 9,
        "posterSec": 8.0,
        "crf": 23,
        "maxDim": 1080,
        "description": (
            "Every detail of tonight's celebration — cake, candles, banner, collage wall, and your 3D sculpted tribute."
        ),
    },
    {
        "key": "vid-cele-family",
        "src": "birthday cele videos family gifts 2026 dec 25/family video all of us.mp4",
        "title": "From All of Us — Family Wishes for River",
        "section": "Family Wishes & Christmas Love",
        "shortLabel": "Family Video",
        "order": 10,
        "posterSec": 2.0,
        "crf": 24,
        "maxDim": 1080,
        "description": (
            "My family gathered around your birthday table and banner to send their warmest love and blessings."
        ),
    },
    {
        "key": "vid-cele-gifts",
        "src": "birthday cele videos family gifts 2026 dec 25/river birthday gifts video all.mp4",
        "title": "All Your 2026 Birthday Gifts & Keepsakes",
        "section": "Celebration & Special Memories",
        "shortLabel": "All Gifts",
        "order": 11,
        "posterSec": 32.0,
        "crf": 24,
        "maxDim": 720,
        "description": (
            "A closer look at all the physical birthday gifts, framed artworks, 3D Soulmates keepsake, and Toothless."
        ),
    },
    # 2025 & Earlier Archive Videos (skip duplicate VID_20251224_193753 (1).mp4)
    {
        "key": "vid-mem-aug25",
        "src": "2025 DEC BIRTHDAY AND OTHER MEMORIES OF 2026/MP4_20250824_212738VLOG.mp4",
        "title": "Our Moments Together — August 2025",
        "section": "Archive 2025 Memories",
        "shortLabel": "Aug 2025",
        "order": 12,
        "posterSec": 1.0,
        "crf": 24,
        "maxDim": 720,
        "description": "A favorite montage of our pictures and mirror selfies together from August 2025.",
    },
    {
        "key": "vid-mem-dec25-irmak",
        "src": "2025 DEC BIRTHDAY AND OTHER MEMORIES OF 2026/VID_20251224_184044.mp4",
        "title": "Spelling 'IRMAK' for Your 2025 Birthday",
        "section": "Archive 2025 Memories",
        "shortLabel": "Dec 2025 Prep",
        "order": 13,
        "posterSec": 2.5,
        "crf": 23,
        "maxDim": 1080,
        "description": "Setting up the table for last year's December 25 celebration.",
    },
    {
        "key": "vid-mem-dec25-cake",
        "src": "2025 DEC BIRTHDAY AND OTHER MEMORIES OF 2026/VID_20251224_193753.mp4",
        "title": "December 2025 Birthday Cake & Bouquets",
        "section": "Archive 2025 Memories",
        "shortLabel": "Dec 2025 Cake",
        "order": 14,
        "posterSec": 7.0,
        "crf": 23,
        "maxDim": 1080,
        "description": "Last year's 'Happy Birthday My Love' cake, flowers, and sweets.",
    },
    {
        "key": "vid-mem-dec25-family",
        "src": "2025 DEC BIRTHDAY AND OTHER MEMORIES OF 2026/VN20251224_213050.mp4",
        "title": "December 2025 — Family Celebration",
        "section": "Archive 2025 Memories",
        "shortLabel": "2025 Family",
        "order": 15,
        "posterSec": 66.0,
        "crf": 24,
        "maxDim": 720,
        "description": "Everyone celebrating River's birthday together back in December 2025.",
    },
    {
        "key": "vid-mem-dec25-necklaces",
        "src": "2025 DEC BIRTHDAY AND OTHER MEMORIES OF 2026/VN20251224_213931.mp4",
        "title": "2025 Birthday Gifts — 'River' & 'Irmak' Necklaces",
        "section": "Archive 2025 Memories",
        "shortLabel": "2025 Gifts",
        "order": 16,
        "posterSec": 18.0,
        "crf": 24,
        "maxDim": 720,
        "description": "Custom gold 'River' and 'Irmak' necklaces, ring, bouquet, and framed childhood keepsake.",
    },
    {
        "key": "vid-mem-dec25-msg",
        "src": "2025 DEC BIRTHDAY AND OTHER MEMORIES OF 2026/VN20251224_215621.mp4",
        "title": "2025 Birthday Video Message",
        "section": "Archive 2025 Memories",
        "shortLabel": "Dec 2025 Note",
        "order": 17,
        "posterSec": 235.0,
        "crf": 26,
        "maxDim": 720,
        "description": "Last year's heartfelt birthday video message kept in our memory archive.",
    },
]


def extract_poster(src: Path, dest: Path, sec: float) -> tuple[int, int]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    cap = cv2.VideoCapture(str(src))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    nframes = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
    target = min(max(0, int(sec * fps)), max(0, nframes - 1))
    cap.set(cv2.CAP_PROP_POS_FRAMES, target)
    ok, frame = cap.read()
    if not ok or frame is None:
        cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, nframes // 3))
        ok, frame = cap.read()
    cap.release()
    if ok and frame is not None and not dest.exists():
        # Save medium WebP/JPEG poster (max edge 960)
        scale = min(1.0, 960.0 / max(1, max(w, h)))
        if scale < 1.0:
            frame = cv2.resize(frame, (round(w * scale), round(h * scale)), interpolation=cv2.INTER_AREA)
        cv2.imwrite(str(dest), frame, [cv2.IMWRITE_JPEG_QUALITY, 84])
    return w, h


def transcode_video(spec: dict[str, Any]) -> dict[str, Any]:
    src = PROJECT_ROOT / spec["src"]
    key = spec["key"]
    poster_path = PRIVATE_DIR / "video-posters" / f"{key}.jpg"
    web_path = PRIVATE_DIR / "video-web" / f"{key}.mp4"
    web_path.parent.mkdir(parents=True, exist_ok=True)

    w, h = extract_poster(src, poster_path, spec["posterSec"])
    cap = cv2.VideoCapture(str(src))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    nframes = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration = round(nframes / fps, 1) if fps > 0 else 0.0
    cap.release()

    if not web_path.exists() or web_path.stat().st_size < 10_000:
        max_dim = spec["maxDim"]
        vf = f"scale='if(gte(iw,ih),min({max_dim},iw),-2)':'if(gte(iw,ih),-2,min({max_dim},ih))'"
        cmd = [
            FFMPEG_EXE,
            "-y",
            "-i",
            str(src),
            "-vf",
            vf,
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            str(spec["crf"]),
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            "-movflags",
            "+faststart",
            str(web_path),
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

    orig_mb = round(src.stat().st_size / (1024 * 1024), 2)
    web_mb = round(web_path.stat().st_size / (1024 * 1024), 2)
    print(f"[VIDEO] {key}: {orig_mb} MB -> {web_mb} MB ({duration}s, {w}x{h})", flush=True)

    return {
        "id": key,
        "videoKey": key,
        "title": spec["title"],
        "section": spec["section"],
        "shortLabel": spec["shortLabel"],
        "description": spec["description"],
        "order": spec["order"],
        "durationSeconds": duration,
        "width": w,
        "height": h,
        "orientation": "landscape" if w >= h else "portrait",
        "sourceRelPath": spec["src"],
        "webRelPath": web_path.relative_to(PRIVATE_DIR).as_posix(),
        "posterRelPath": poster_path.relative_to(PRIVATE_DIR).as_posix(),
        "originalSizeMb": orig_mb,
        "webSizeMb": web_mb,
        "downloadFilename": f"{key}.mp4",
    }


def ensure_ambient_audio() -> None:
    """Create a warm ambient romantic piano/harp loop MP3 if user hasn't supplied one."""
    out_mp3 = PROJECT_ROOT / "public" / "audio" / "entrance-theme.mp3"
    if out_mp3.exists() and out_mp3.stat().st_size > 10_000:
        return
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    tmp_wav = PRIVATE_DIR / "_tmp_theme.wav"
    sr = 22050
    dur = 16.0  # seamless 16s ambient chord progression (Fmaj7 - C - Dm7 - Bbmaj7)
    chords = [
        (174.61, 220.00, 261.63, 329.63),  # Fmaj7
        (130.81, 196.00, 261.63, 329.63),  # C
        (146.83, 220.00, 261.63, 349.23),  # Dm7
        (116.54, 174.61, 220.00, 293.66),  # Bbmaj7
    ]
    n_samples = int(sr * dur)
    chord_len = n_samples // len(chords)
    samples = bytearray()
    for i in range(n_samples):
        c_idx = min(len(chords) - 1, i // chord_len)
        local_t = (i % chord_len) / float(sr)
        chord_dur = chord_len / float(sr)
        env = math.sin(math.pi * min(1.0, local_t / chord_dur)) ** 0.65
        val = 0.0
        for j, freq in enumerate(chords[c_idx]):
            arp_delay = j * 0.18
            if local_t >= arp_delay:
                lt = local_t - arp_delay
                note_env = math.exp(-lt * 0.65)
                val += 0.18 * note_env * (math.sin(2 * math.pi * freq * lt) + 0.25 * math.sin(4 * math.pi * freq * lt))
            val += 0.06 * env * math.sin(2 * math.pi * freq * (i / float(sr)))
        # gentle fade in/out at loop boundaries
        global_t = i / float(sr)
        loop_env = min(1.0, global_t / 0.5, (dur - global_t) / 0.5)
        pcm = max(-32767, min(32767, int(val * loop_env * 20000)))
        samples.extend(struct.pack("<h", pcm))
    with wave.open(str(tmp_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(samples))
    subprocess.run(
        [FFMPEG_EXE, "-y", "-i", str(tmp_wav), "-c:a", "libmp3lame", "-b:a", "128k", str(out_mp3)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=True,
    )
    tmp_wav.unlink(missing_ok=True)
    print(f"[AUDIO] Generated gentle fallback entrance theme at {out_mp3}", flush=True)


def main() -> None:
    manifest_path = PRIVATE_DIR / "media-manifest.json"
    existing_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    # Preserve storytelling flags already curated in config/generated-photos.ts for existing IDs
    gen_photos_ts = PROJECT_ROOT / "config" / "generated-photos.ts"
    existing_ts_flags: dict[str, dict[str, Any]] = {}
    if gen_photos_ts.exists():
        raw_ts = gen_photos_ts.read_text(encoding="utf-8")
        idx_bracket = raw_ts.find("[")
        idx_end = raw_ts.rfind("]")
        if idx_bracket != -1 and idx_end != -1:
            try:
                old_list = json.loads(raw_ts[idx_bracket : idx_end + 1])
                existing_ts_flags = {row["id"]: row for row in old_list if isinstance(row, dict) and "id" in row}
            except Exception:
                pass

    kept_items: list[dict[str, Any]] = []
    for it in existing_manifest.get("items", []):
        if it.get("id") in MOVED_KEEP_IDS_REMOVE:
            continue
        prev = existing_ts_flags.get(it["id"], {})
        for flag in ("openingReveal", "heartSequence", "timeline", "gallery", "finalReveal", "isBirthdayCake", "excludedFromShowcase"):
            if flag in prev:
                it[flag] = prev[flag]
        kept_items.append(it)
    print(f"[PHOTOS] Kept {len(kept_items)} existing items (removed {len(existing_manifest.get('items', [])) - len(kept_items)} moved items)", flush=True)

    # New 2026 Birthday photos
    dir_2026 = PROJECT_ROOT / "new birthday photos celebration and gifts"
    files_2026 = sorted(
        [p for p in dir_2026.iterdir() if p.is_file() and p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")]
    )
    bday_2026_items: list[dict[str, Any]] = []
    seen_hashes: set[str] = set()
    seq = 101
    for idx, p in enumerate(files_2026, start=1):
        h = sha256_file(p)
        if h in seen_hashes:
            continue
        seen_hashes.add(h)
        title, caption, group = classify_2026_photo(idx, p.name)
        item = optimize_photo_item(
            p,
            media_key=f"bday2026-{idx:03d}",
            title=title,
            category="birthday-2026",
            sequence=seq,
            caption=caption,
            year=2026,
            memory_group=group,
        )
        bday_2026_items.append(item)
        seq += 1
    print(f"[PHOTOS] Optimized {len(bday_2026_items)} photos from new birthday photos celebration and gifts", flush=True)

    # 2025 & 2026 Archive photos (deduplicated)
    dir_2025 = PROJECT_ROOT / "2025 DEC BIRTHDAY AND OTHER MEMORIES OF 2026"
    files_2025 = sorted(
        [
            p
            for p in dir_2025.iterdir()
            if p.is_file()
            and p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")
            and "1000191526" not in p.name  # exact twin of 1000191525
        ]
    )
    mem_2025_items: list[dict[str, Any]] = []
    seq = 201
    idx = 0
    for p in files_2025:
        h = sha256_file(p)
        if h in seen_hashes:
            continue
        seen_hashes.add(h)
        idx += 1
        title, caption, group, year = classify_2025_photo(p.name)
        item = optimize_photo_item(
            p,
            media_key=f"mem2025-{idx:03d}",
            title=title,
            category="memories-archive",
            sequence=seq,
            caption=caption,
            year=year,
            memory_group=group,
        )
        mem_2025_items.append(item)
        seq += 1
    print(f"[PHOTOS] Optimized {len(mem_2025_items)} unique photos from 2025/2026 memory archive", flush=True)

    all_photo_items = kept_items + bday_2026_items + mem_2025_items
    existing_manifest["totalCurated"] = len(all_photo_items)
    existing_manifest["items"] = all_photo_items
    manifest_path.write_text(json.dumps(existing_manifest, indent=2), encoding="utf-8")

    # Also build videos concurrently (2 workers to stay fast without thrashing disk)
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        video_items = list(pool.map(transcode_video, VIDEO_SPECS))
    video_items.sort(key=lambda x: x["order"])

    video_manifest_path = PRIVATE_DIR / "video-manifest.json"
    video_manifest_path.write_text(json.dumps({"items": video_items}, indent=2), encoding="utf-8")

    # Generate clean frontend TypeScript manifests (no filesystem paths exposed)
    ts_photos = [
        {
            "id": it["id"],
            "title": it["title"],
            "category": it["category"],
            **({"memoryGroup": it["memoryGroup"]} if it.get("memoryGroup") else {}),
            "year": it.get("year"),
            "caption": it.get("caption", ""),
            "imageKey": it["mediaKey"],
            "sequence": it["sequence"],
            "width": it["optimizedDimensions"]["full"]["width"],
            "height": it["optimizedDimensions"]["full"]["height"],
            "aspectRatio": it["aspectRatio"],
            "useInHeart": bool(it.get("useInHeart", False)),
            "useInFinale": bool(it.get("useInFinale", False)),
            "assetKind": it.get("assetKind", "photo"),
            "openingReveal": bool(it.get("openingReveal", False)),
            "heartSequence": bool(it.get("heartSequence", False)),
            "timeline": bool(it.get("timeline", False)),
            "gallery": bool(it.get("gallery", False)),
            "finalReveal": bool(it.get("finalReveal", False)),
            **({"isBirthdayCake": True} if it.get("isBirthdayCake") else {}),
            "excludedFromShowcase": bool(it.get("excludedFromShowcase", False)),
        }
        for it in all_photo_items
    ]
    gen_photos_ts = PROJECT_ROOT / "config" / "generated-photos.ts"
    gen_photos_ts.write_text(
        "// Auto-generated by scripts/build-extended-media.py — DO NOT EDIT HAND-MAPPED KEYS\n"
        'import type { RiverPhoto } from "@/types/photo";\n\n'
        f"export const generatedRiverPhotos: RiverPhoto[] = {json.dumps(ts_photos, indent=2)};\n",
        encoding="utf-8",
    )

    ts_videos = [
        {
            "id": v["id"],
            "videoKey": v["videoKey"],
            "title": v["title"],
            "section": v["section"],
            "shortLabel": v["shortLabel"],
            "description": v["description"],
            "order": v["order"],
            "durationSeconds": v["durationSeconds"],
            "width": v["width"],
            "height": v["height"],
            "orientation": v["orientation"],
            "webSizeMb": v["webSizeMb"],
            "originalSizeMb": v["originalSizeMb"],
            "downloadFilename": v["downloadFilename"],
        }
        for v in video_items
    ]
    gen_videos_ts = PROJECT_ROOT / "config" / "generated-videos.ts"
    gen_videos_ts.write_text(
        "// Auto-generated by scripts/build-extended-media.py\n"
        'import type { RiverVideo } from "@/types/video";\n\n'
        f"export const generatedRiverVideos: RiverVideo[] = {json.dumps(ts_videos, indent=2)};\n",
        encoding="utf-8",
    )

    ensure_ambient_audio()
    print("[DONE] Extended media optimization complete.", flush=True)


if __name__ == "__main__":
    main()
