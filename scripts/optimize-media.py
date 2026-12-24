#!/usr/bin/env python3
"""
Curated Media Library Builder, Optimizer & Automatic Restoration Script.

Reads private-media/.dedup-plan.json (for initial build / update) or
private-media/media-manifest.json (for --restore / --verify), and:
1. Preserves best-quality originals in private-media/original/
2. Generates responsive WebP derivatives without upscaling:
   - full   (max long edge 1920px, Full HD where supported by source)
   - medium (max long edge 960px)
   - thumb  (max long edge 360px)
3. Populates category folders:
   private-media/{childhood, growing-up, recent, special, final-collage}/
4. Writes private-media/media-manifest.json (server-side only, never public)
5. Writes config/generated-photos.ts (safe frontend manifest without private paths)
6. Supports --restore and --verify for automatic media availability & integrity checks.

Never modifies, deletes, or invents source photographs.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps

try:
    import pillow_heif  # type: ignore

    pillow_heif.register_heif_opener()
except ImportError:
    pass

DERIVATIVE_TIERS = {
    "full": {"max_edge": 1920, "quality": 90},
    "medium": {"max_edge": 960, "quality": 86},
    "thumb": {"max_edge": 360, "quality": 82},
}

CATEGORY_DIR_MAP = {
    "childhood": "childhood",
    "teenage": "growing-up",
    "recent": "recent",
    "special": "special",
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def resize_without_upscale(im: Image.Image, max_edge: int) -> Image.Image:
    w, h = im.size
    longest = max(w, h)
    if longest <= max_edge:
        return im.copy()
    scale = max_edge / float(longest)
    new_w = max(1, int(round(w * scale)))
    new_h = max(1, int(round(h * scale)))
    return im.resize((new_w, new_h), Image.Resampling.LANCZOS)


def save_webp(im: Image.Image, dest: Path, max_edge: int, quality: int) -> tuple[int, int]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    resized = resize_without_upscale(im, max_edge)
    if resized.mode not in ("RGB", "RGBA"):
        resized = resized.convert("RGB")
    elif resized.mode == "RGBA":
        # Preserve transparency only if alpha actually varies; otherwise RGB is cleaner & smaller
        alpha = resized.getchannel("A")
        if alpha.getextrema() == (255, 255):
            resized = resized.convert("RGB")
    resized.save(dest, format="WEBP", quality=quality, method=6)
    return resized.size


def assign_curated_metadata(approved: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """
    Assigns deterministic IDs, categories, titles, and sequences based on visual
    classification and natural photo vs keepsake structure.
    Does not invent dates: year remains None unless genuine EXIF year exists.
    """
    photos = [it for it in approved if it.get("assetKind") == "photo"]
    artworks = [it for it in approved if it.get("assetKind") != "photo"]

    # Identify earliest childhood portrait (smallest aspect or childhood cue: 2ND ROW 9, 2ND ROW 6 diptych)
    # Without hardcoding failures if filenames change, order natural photos sensibly:
    def photo_sort_key(it: dict[str, Any]) -> tuple[int, str]:
        name_u = it["filename"].upper()
        if "2ND ROW 9" in name_u:
            return (0, name_u)  # Childhood portrait
        if "2ND ROW 6" in name_u:
            return (1, name_u)  # Childhood -> Grown-up diptych
        if "2ND ROW" in name_u:
            return (2, name_u)
        if "HERO" in name_u:
            return (3, name_u)
        return (4, name_u)

    photos_sorted = sorted(photos, key=photo_sort_key)

    # Sort keepsake artworks so high-res birthday gift & portrait keepsakes come first
    def art_sort_key(it: dict[str, Any]) -> tuple[int, float, str]:
        name_u = it["filename"].upper()
        if "PRINT_READY" in name_u:
            return (0, -it["qualityScore"], name_u)
        if "44D48211" in name_u:
            return (1, -it["qualityScore"], name_u)
        if "AEF88211" in name_u:  # Birthday cake
            return (2, -it["qualityScore"], name_u)
        if "19DC8211" in name_u:  # Moonlit London
            return (3, -it["qualityScore"], name_u)
        if "696C8211" in name_u:  # Strawberry & Pumpkin
            return (4, -it["qualityScore"], name_u)
        return (5, -it["qualityScore"], name_u)

    artworks_sorted = sorted(artworks, key=art_sort_key)

    ordered: list[dict[str, Any]] = []
    seq = 1

    for idx, it in enumerate(photos_sorted):
        name_u = it["filename"].upper()
        if idx == 0 and ("2ND ROW 9" in name_u or it["aspectRatio"] > 0.7):
            category = "childhood"
            title = "Little River"
            caption = "Where a bright, gentle story began."
        elif idx <= 6:
            category = "teenage"
            title = "Growing Through the Years" if idx == 1 else f"Growing Memory {idx}"
            caption = (
                "From little River to the radiant woman she has become."
                if idx == 1
                else ""
            )
        else:
            category = "recent"
            title = "River" if idx == 7 else f"Golden Moment {idx - 6}"
            caption = ""

        ordered.append(
            {
                "item": it,
                "id": f"river-{seq:03d}",
                "mediaKey": f"river-{seq:03d}",
                "title": title,
                "category": category,
                "sequence": seq,
                "year": it.get("exifYear"),
                "caption": caption,
                "useInHeart": True,
                "useInFinale": True,
                "assetKind": "photo",
            }
        )
        seq += 1

    # Include top 8 distinct keepsake artworks in Heart & Finale so all 18 real photos +
    # 8 signature keepsakes (26 unique items) form a balanced, non-repetitive heart mosaic.
    for idx, it in enumerate(artworks_sorted):
        in_heart = idx < 8
        title = "A Special Keepsake" if idx == 0 else f"Birthday Keepsake {idx + 1}"
        ordered.append(
            {
                "item": it,
                "id": f"river-{seq:03d}",
                "mediaKey": f"river-{seq:03d}",
                "title": title,
                "category": "special",
                "sequence": seq,
                "year": it.get("exifYear"),
                "caption": "",
                "useInHeart": in_heart,
                "useInFinale": in_heart,
                "assetKind": "special_artwork",
            }
        )
        seq += 1

    return ordered


def process_media_entry(
    source_path: Path,
    media_key: str,
    category: str,
    use_in_finale: bool,
    private_media: Path,
) -> dict[str, Any]:
    ext = source_path.suffix.lower()
    orig_dest = private_media / "original" / f"{media_key}{ext}"
    orig_dest.parent.mkdir(parents=True, exist_ok=True)
    if not orig_dest.exists() or sha256_file(orig_dest) != sha256_file(source_path):
        shutil.copy2(source_path, orig_dest)

    with Image.open(orig_dest) as raw_im:
        im = ImageOps.exif_transpose(raw_im)
        orig_w, orig_h = im.size

        opt_dims: dict[str, dict[str, int]] = {}
        opt_hashes: dict[str, str] = {}

        for tier, cfg in DERIVATIVE_TIERS.items():
            tier_dest = private_media / "optimized" / tier / f"{media_key}.webp"
            w, h = save_webp(im, tier_dest, cfg["max_edge"], cfg["quality"])
            opt_dims[tier] = {"width": w, "height": h}
            opt_hashes[tier] = sha256_file(tier_dest)

    # Populate category directory & final-collage directory using full optimized WebP
    full_src = private_media / "optimized" / "full" / f"{media_key}.webp"
    cat_dir_name = CATEGORY_DIR_MAP.get(category, "special")
    cat_dest = private_media / cat_dir_name / f"{media_key}.webp"
    cat_dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(full_src, cat_dest)

    if use_in_finale:
        finale_dest = private_media / "final-collage" / f"{media_key}.webp"
        finale_dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(full_src, finale_dest)

    return {
        "originalExt": ext,
        "originalDimensions": {"width": orig_w, "height": orig_h},
        "optimizedDimensions": opt_dims,
        "aspectRatio": round(orig_w / max(orig_h, 1), 4),
        "integrity": {
            "originalSha256": sha256_file(orig_dest),
            "fullWebpSha256": opt_hashes["full"],
            "mediumWebpSha256": opt_hashes["medium"],
            "thumbWebpSha256": opt_hashes["thumb"],
        },
    }


def write_frontend_manifest(entries: list[dict[str, Any]], project_root: Path) -> None:
    """
    Generates config/generated-photos.ts with ONLY safe, non-sensitive metadata
    (no private filesystem paths, no hashes, no storage URLs).
    """
    ts_path = project_root / "config" / "generated-photos.ts"
    safe_records = [
        {
            "id": e["id"],
            "title": e["title"],
            "category": e["category"],
            "year": e["year"],
            "caption": e["caption"],
            "imageKey": e["mediaKey"],
            "sequence": e["sequence"],
            "width": e["optimizedDimensions"]["full"]["width"],
            "height": e["optimizedDimensions"]["full"]["height"],
            "aspectRatio": e["aspectRatio"],
            "useInHeart": e["useInHeart"],
            "useInFinale": e["useInFinale"],
            "assetKind": e["assetKind"],
        }
        for e in entries
    ]

    content = (
        "// AUTO-GENERATED BY scripts/optimize-media.py — DO NOT EDIT MANUALLY.\n"
        "// Contains no filesystem paths or storage URLs; imageKey resolves via authenticated /api/media.\n\n"
        'import type { RiverPhoto } from "@/types/photo";\n\n'
        f"export const generatedRiverPhotos: RiverPhoto[] = {json.dumps(safe_records, indent=2)};\n"
    )
    ts_path.write_text(content, encoding="utf-8")


def build_from_plan(plan_path: Path, project_root: Path) -> int:
    if not plan_path.exists():
        print(f"[ERROR] Dedup plan not found: {plan_path}. Run scripts/deduplicate-media.py first.", file=sys.stderr)
        return 1

    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    source_root = Path(plan["sourceRoot"])
    if not source_root.exists():
        print(f"[ERROR] Source media directory missing: {source_root}", file=sys.stderr)
        return 1

    private_media = project_root / "private-media"
    # Clean previous curated subdirectories before fresh build (preserving .scan-cache.json, .dedup-plan.json, README.md)
    for sub in ["original", "optimized", "childhood", "growing-up", "recent", "special", "final-collage"]:
        target = private_media / sub
        if target.exists():
            shutil.rmtree(target)

    curated = assign_curated_metadata(plan["approved"])
    manifest_entries: list[dict[str, Any]] = []

    for entry in curated:
        it = entry["item"]
        src = Path(it["absPath"])
        if not src.exists():
            print(f"[ERROR] Approved source missing during build: {src}", file=sys.stderr)
            return 1

        processed = process_media_entry(
            src,
            entry["mediaKey"],
            entry["category"],
            entry["useInFinale"],
            private_media,
        )

        manifest_entries.append(
            {
                "id": entry["id"],
                "mediaKey": entry["mediaKey"],
                "title": entry["title"],
                "category": entry["category"],
                "sequence": entry["sequence"],
                "year": entry["year"],
                "caption": entry["caption"],
                "useInHeart": entry["useInHeart"],
                "useInFinale": entry["useInFinale"],
                "assetKind": entry["assetKind"],
                "originalExt": processed["originalExt"],
                "originalDimensions": processed["originalDimensions"],
                "optimizedDimensions": processed["optimizedDimensions"],
                "aspectRatio": processed["aspectRatio"],
                "integrity": processed["integrity"],
                "sourceRelPath": it["relPath"],
                "sourceSha256": it["sha256"],
            }
        )

    manifest = {
        "schemaVersion": 1,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sourceRootName": source_root.name,
        "totalCurated": len(manifest_entries),
        "items": manifest_entries,
    }
    manifest_path = private_media / "media-manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    write_frontend_manifest(manifest_entries, project_root)

    print(f"[optimize-media] Built curated library: {len(manifest_entries)} item(s)")
    print(f"[optimize-media] Private manifest : {manifest_path}")
    print(f"[optimize-media] App manifest     : {project_root / 'config' / 'generated-photos.ts'}")
    return 0


def find_source_file(source_root: Path, item: dict[str, Any]) -> Path | None:
    candidate = source_root / item["sourceRelPath"]
    if candidate.exists() and sha256_file(candidate) == item["sourceSha256"]:
        return candidate
    if candidate.exists():
        return candidate
    # Fallback search by SHA-256 in source_root if file was moved inside source_root
    target_sha = item.get("sourceSha256")
    if target_sha:
        for p in source_root.rglob("*"):
            if p.is_file() and "private-media" not in p.parts:
                try:
                    if sha256_file(p) == target_sha:
                        return p
                except Exception:
                    continue
    return None


def restore_or_verify(project_root: Path, source_dir: Path, restore: bool) -> int:
    private_media = project_root / "private-media"
    manifest_path = private_media / "media-manifest.json"
    if not manifest_path.exists():
        print(f"[ERROR] Media manifest missing: {manifest_path}", file=sys.stderr)
        return 1

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    items = manifest.get("items", [])
    if not items:
        print("[ERROR] Media manifest contains zero entries.", file=sys.stderr)
        return 1

    missing_or_corrupt: list[tuple[dict[str, Any], list[str]]] = []
    for item in items:
        key = item["mediaKey"]
        ext = item.get("originalExt", ".png")
        cat_dir = CATEGORY_DIR_MAP.get(item["category"], "special")
        integrity = item.get("integrity", {})

        issues: list[str] = []
        orig = private_media / "original" / f"{key}{ext}"
        if not orig.exists() or (integrity.get("originalSha256") and sha256_file(orig) != integrity["originalSha256"]):
            issues.append("original")

        for tier, hash_key in [("full", "fullWebpSha256"), ("medium", "mediumWebpSha256"), ("thumb", "thumbWebpSha256")]:
            p = private_media / "optimized" / tier / f"{key}.webp"
            if not p.exists() or (integrity.get(hash_key) and sha256_file(p) != integrity[hash_key]):
                issues.append(f"optimized/{tier}")

        cat_file = private_media / cat_dir / f"{key}.webp"
        if not cat_file.exists():
            issues.append(f"category/{cat_dir}")

        if item.get("useInFinale"):
            fin_file = private_media / "final-collage" / f"{key}.webp"
            if not fin_file.exists():
                issues.append("final-collage")

        if issues:
            missing_or_corrupt.append((item, issues))

    if not missing_or_corrupt:
        ts_path = project_root / "config" / "generated-photos.ts"
        if not ts_path.exists():
            write_frontend_manifest(items, project_root)
        print(f"[optimize-media] Verified {len(items)}/{len(items)} curated media items (all files & hashes OK).")
        return 0

    if not restore:
        print(f"[ERROR] {len(missing_or_corrupt)} curated media item(s) have missing/corrupt files:", file=sys.stderr)
        for item, issues in missing_or_corrupt:
            print(f"  - {item['mediaKey']}: {', '.join(issues)}", file=sys.stderr)
        return 1

    # Restoration mode
    print(f"[optimize-media] Restoring {len(missing_or_corrupt)} item(s)...")
    if not source_dir.exists() or not source_dir.is_dir():
        print(
            f"[ERROR] Source media folder not found for restoration: {source_dir}. "
            "Cannot restore missing files without approved source photographs.",
            file=sys.stderr,
        )
        return 1

    unrecoverable: list[str] = []
    restored_count = 0

    for item, issues in missing_or_corrupt:
        key = item["mediaKey"]
        ext = item.get("originalExt", ".png")
        orig = private_media / "original" / f"{key}{ext}"

        src_to_use: Path | None = None
        # If original in private-media is intact, rebuild derivatives from it directly
        if "original" not in issues and orig.exists():
            src_to_use = orig
        else:
            src_to_use = find_source_file(source_dir, item)

        if src_to_use is None:
            unrecoverable.append(f"{key} (expected source: {item.get('sourceRelPath')})")
            continue

        processed = process_media_entry(
            src_to_use,
            key,
            item["category"],
            bool(item.get("useInFinale")),
            private_media,
        )
        item["integrity"] = processed["integrity"]
        item["optimizedDimensions"] = processed["optimizedDimensions"]
        restored_count += 1
        print(f"  [restored] {key} ({', '.join(issues)})")

    if unrecoverable:
        print("[ERROR] Some approved source photographs are unavailable and were NOT invented:", file=sys.stderr)
        for u in unrecoverable:
            print(f"  - {u}", file=sys.stderr)
        return 1

    manifest["restoredAt"] = datetime.now(timezone.utc).isoformat()
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    write_frontend_manifest(items, project_root)
    print(f"[optimize-media] Restored {restored_count} item(s) cleanly.")
    return 0


def main() -> int:
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent
    default_source = project_root.parent

    parser = argparse.ArgumentParser(description="Build, optimize, verify, or restore River's curated media.")
    parser.add_argument("--plan", type=Path, default=project_root / "private-media" / ".dedup-plan.json")
    parser.add_argument("--source", type=Path, default=default_source)
    parser.add_argument("--restore", action="store_true", help="Verify manifest and restore any missing/corrupt files")
    parser.add_argument("--verify", action="store_true", help="Verify manifest and file integrity without modifying")
    args = parser.parse_args()

    if args.verify:
        return restore_or_verify(project_root, args.source.resolve(), restore=False)
    if args.restore:
        return restore_or_verify(project_root, args.source.resolve(), restore=True)
    return build_from_plan(args.plan, project_root)


if __name__ == "__main__":
    raise SystemExit(main())
