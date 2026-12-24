#!/usr/bin/env python3
"""
Recursive Media Discovery & Inspection Script for River Birthday Website.

Scans a source directory recursively for supported image formats
(JPG, JPEG, PNG, WEBP, TIFF, and HEIC when pillow-heif is available),
computes cryptographic SHA-256 hashes, perceptual hashes (pHash, dHash),
color histograms, sharpness scores, dimensions, and EXIF metadata.

Never modifies or deletes any source files.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from PIL import Image, ImageOps

try:
    import pillow_heif  # type: ignore

    pillow_heif.register_heif_opener()
    HEIC_SUPPORTED = True
except ImportError:
    HEIC_SUPPORTED = False

SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".tiff", ".tif", ".heic"}
SKIP_DIR_NAMES = {
    "node_modules",
    ".next",
    ".git",
    "private-media",
    "scripts",
    "public",
    "__pycache__",
}


def compute_sha256(file_path: Path) -> str:
    h = hashlib.sha256()
    with file_path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def compute_dhash(gray: np.ndarray, hash_size: int = 8) -> str:
    resized = cv2.resize(gray, (hash_size + 1, hash_size), interpolation=cv2.INTER_AREA)
    diff = resized[:, 1:] > resized[:, :-1]
    bits = "".join("1" if v else "0" for v in diff.flatten())
    return f"{int(bits, 2):016x}"


def compute_phash(gray: np.ndarray, img_size: int = 32, low_size: int = 8) -> str:
    resized = cv2.resize(gray, (img_size, img_size), interpolation=cv2.INTER_AREA).astype(np.float32)
    dct = cv2.dct(resized)
    dct_low = dct[:low_size, :low_size]
    flat = dct_low.flatten()
    median = float(np.median(flat[1:])) if flat.size > 1 else float(np.median(flat))
    diff = flat > median
    bits = "".join("1" if v else "0" for v in diff)
    return f"{int(bits, 2):016x}"


def compute_sharpness(gray: np.ndarray) -> float:
    h, w = gray.shape
    scale = min(1.0, 1024.0 / max(w, h, 1))
    if scale < 1.0:
        gray = cv2.resize(gray, (max(1, int(w * scale)), max(1, int(h * scale))), interpolation=cv2.INTER_AREA)
    return round(float(cv2.Laplacian(gray, cv2.CV_64F).var()), 2)


def detect_visual_structure(rgb_small: np.ndarray, width: int, height: int) -> dict[str, Any]:
    """
    Content-based structural metrics to distinguish:
    - Blank collage templates (large uniform bright interior slots)
    - Multi-photo composite collage sheets (many distinct rectangular inner panels)
    - Single photographs vs illustrated/3D keepsakes
    """
    gray = cv2.cvtColor(rgb_small, cv2.COLOR_RGB2GRAY)
    sh, sw = gray.shape
    total_area = float(sh * sw)

    # Detect rectangular photo-slot panels via edge contours
    blurred = cv2.GaussianBlur(gray, (3, 3), 0)
    edges = cv2.Canny(blurred, 40, 130)
    kernel = np.ones((3, 3), np.uint8)
    edges_closed = cv2.dilate(edges, kernel, iterations=1)
    contours, _ = cv2.findContours(edges_closed, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)

    rect_panels = 0
    empty_bright_panels = 0
    seen_boxes: list[tuple[int, int, int, int]] = []
    for cnt in contours:
        x, y, cw, ch = cv2.boundingRect(cnt)
        box_area = cw * ch
        frac = box_area / total_area
        if frac < 0.012 or frac > 0.36:
            continue
        cnt_area = cv2.contourArea(cnt)
        if box_area == 0 or (cnt_area / box_area) < 0.72:
            continue
        # Deduplicate nested/overlapping contours
        duplicate_box = False
        for sx, sy, scw, sch in seen_boxes:
            if abs(x - sx) < 10 and abs(y - sy) < 10 and abs(cw - scw) < 14 and abs(ch - sch) < 14:
                duplicate_box = True
                break
        if duplicate_box:
            continue
        seen_boxes.append((x, y, cw, ch))
        rect_panels += 1
        roi = gray[y : y + ch, x : x + cw]
        if roi.size > 0 and float(np.std(roi)) < 14.0 and float(np.mean(roi)) > 205.0:
            empty_bright_panels += 1

    # Edge / saturation / high-contrast artwork cues (for distinguishing natural photos vs keepsake cards)
    hsv = cv2.cvtColor(rgb_small, cv2.COLOR_RGB2HSV)
    mean_sat = float(np.mean(hsv[:, :, 1]))
    white_border_ratio = float(np.mean((gray[:8, :] > 240)) + np.mean((gray[-8:, :] > 240))) / 2.0

    # Check if top/bottom looks like a collage sheet with 16:9 / 4:3 wide print aspect and many panels
    return {
        "rectPanels": rect_panels,
        "emptyBrightPanels": empty_bright_panels,
        "meanSaturation": round(mean_sat, 2),
        "whiteBorderRatio": round(white_border_ratio, 3),
        "isWidePrintCanvas": max(width, height) >= 5500 and (width / max(height, 1)) >= 1.25,
    }


def extract_exif_year_and_date(im: Image.Image) -> tuple[int | None, str | None]:
    try:
        exif = im.getexif()
        if not exif:
            return None, None
        raw = exif.get(36867) or exif.get(36868) or exif.get(306)
        if not raw or not isinstance(raw, str):
            return None, None
        cleaned = raw.strip()
        year_part = cleaned[:4]
        year = int(year_part) if year_part.isdigit() and 1990 <= int(year_part) <= 2035 else None
        return year, cleaned
    except Exception:
        return None, None


def scan_directory(source_dir: Path, project_root: Path) -> dict[str, Any]:
    if not source_dir.exists() or not source_dir.is_dir():
        raise FileNotFoundError(
            f"Source media directory does not exist: {source_dir}. "
            "Please provide a valid --source path containing River's photographs."
        )

    discovered_paths: list[Path] = []
    skipped_heic: list[str] = []

    for dirpath, dirnames, filenames in os.walk(source_dir):
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIR_NAMES)
        for fname in sorted(filenames):
            ext = Path(fname).suffix.lower()
            if ext in SUPPORTED_EXTENSIONS:
                full_path = Path(dirpath) / fname
                if ext == ".heic" and not HEIC_SUPPORTED:
                    skipped_heic.append(str(full_path))
                    continue
                discovered_paths.append(full_path)

    items: list[dict[str, Any]] = []
    errors: list[dict[str, str]] = []

    for idx, file_path in enumerate(discovered_paths, start=1):
        try:
            rel_to_source = str(file_path.relative_to(source_dir)).replace("\\", "/")
        except ValueError:
            rel_to_source = str(file_path).replace("\\", "/")

        try:
            sha256 = compute_sha256(file_path)
            size_bytes = file_path.stat().st_size

            with Image.open(file_path) as raw_im:
                im = ImageOps.exif_transpose(raw_im)
                width, height = im.size
                img_format = raw_im.format or file_path.suffix.lstrip(".").upper()
                year, exif_date = extract_exif_year_and_date(raw_im)

                rgb_thumb = im.convert("RGB")
                rgb_thumb.thumbnail((512, 512), Image.Resampling.LANCZOS)
                rgb_arr = np.array(rgb_thumb)

            gray = cv2.cvtColor(rgb_arr, cv2.COLOR_RGB2GRAY)
            hsv = cv2.cvtColor(rgb_arr, cv2.COLOR_RGB2HSV)
            hist = cv2.calcHist([hsv], [0, 1], None, [16, 16], [0, 180, 0, 256]).flatten()
            cv2.normalize(hist, hist)

            gray_tiny = cv2.resize(gray, (64, 64), interpolation=cv2.INTER_AREA)
            structure = detect_visual_structure(rgb_arr, width, height)

            items.append(
                {
                    "scanId": f"scan-{idx:04d}",
                    "filename": file_path.name,
                    "relPath": rel_to_source,
                    "absPath": str(file_path.resolve()),
                    "extension": file_path.suffix.lower(),
                    "format": img_format,
                    "sizeBytes": size_bytes,
                    "width": width,
                    "height": height,
                    "megapixels": round((width * height) / 1_000_000, 3),
                    "aspectRatio": round(width / max(height, 1), 4),
                    "sha256": sha256,
                    "dhash": compute_dhash(gray),
                    "phash": compute_phash(gray),
                    "sharpness": compute_sharpness(gray),
                    "exifYear": year,
                    "exifDate": exif_date,
                    "hsvHist": [round(float(v), 5) for v in hist.tolist()],
                    "tinyGray": gray_tiny.flatten().tolist(),
                    "structure": structure,
                }
            )
        except Exception as exc:
            errors.append({"path": rel_to_source, "error": str(exc)})

    return {
        "scannedAt": datetime.now(timezone.utc).isoformat(),
        "sourceRoot": str(source_dir.resolve()),
        "projectRoot": str(project_root.resolve()),
        "heicSupported": HEIC_SUPPORTED,
        "skippedHeic": skipped_heic,
        "totalDiscovered": len(items),
        "errors": errors,
        "items": items,
    }


def main() -> int:
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent
    default_source = project_root.parent

    parser = argparse.ArgumentParser(description="Scan source media directory for photographs.")
    parser.add_argument(
        "--source",
        type=Path,
        default=default_source,
        help=f"Source media folder to scan recursively (default: {default_source})",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=project_root / "private-media" / ".scan-cache.json",
        help="Output JSON path for scan inventory",
    )
    args = parser.parse_args()

    try:
        report = scan_directory(args.source.resolve(), project_root)
    except FileNotFoundError as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2), encoding="utf-8")

    print(f"[scan-media] Source root : {report['sourceRoot']}")
    print(f"[scan-media] Discovered  : {report['totalDiscovered']} image(s)")
    if report["skippedHeic"]:
        print(
            f"[scan-media] Warning     : {len(report['skippedHeic'])} HEIC file(s) skipped (pillow-heif not installed)"
        )
    if report["errors"]:
        print(f"[scan-media] Read errors : {len(report['errors'])}")
    print(f"[scan-media] Wrote cache : {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
