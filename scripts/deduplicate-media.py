#!/usr/bin/env python3
"""
Intelligent Duplicate Detection & Curation Script for River Birthday Website.

Combines:
1. Cryptographic SHA-256 hashing for exact byte-identical duplicates.
2. Content-based multi-panel collage & blank-template detection (no filename rules).
3. Perceptual hashing (dHash + pHash) + HSV color histogram correlation +
   structural normalized cross-correlation (NCC) for visually similar / resized /
   recompressed / color-shifted / minor-text-variant images.
4. Resolution & Laplacian sharpness quality scoring to select the best version.

Outputs:
- private-media/.dedup-plan.json
- MEDIA_AUDIT_REPORT.md
- DUPLICATE_REVIEW.csv

Never modifies or deletes any original source files.
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from PIL import Image, ImageOps

try:
    import pillow_heif  # type: ignore

    pillow_heif.register_heif_opener()
except ImportError:
    pass


def hamming_hex(h1: str, h2: str) -> int:
    return (int(h1, 16) ^ int(h2, 16)).bit_count()


def hist_correlation(h1: list[float], h2: list[float]) -> float:
    a = np.array(h1, dtype=np.float32)
    b = np.array(h2, dtype=np.float32)
    return float(cv2.compareHist(a, b, cv2.HISTCMP_CORREL))


def ncc_similarity(g1: list[int], g2: list[int]) -> float:
    a = np.array(g1, dtype=np.float32)
    b = np.array(g2, dtype=np.float32)
    if np.std(a) < 1e-5 or np.std(b) < 1e-5:
        return 0.0
    return float(np.corrcoef(a, b)[0, 1])


def quality_score(item: dict[str, Any]) -> float:
    """
    Higher score = preferred original:
    - Higher usable pixel count (capped boost above 12MP so 24MP > 1.5MP without
      letting a blurry giant beat a razor-sharp image unless vastly larger)
    - Higher Laplacian sharpness
    - Lossless / non-heavily-compressed format bonus
    """
    pixels = item["width"] * item["height"]
    mp_score = min(pixels / 1_000_000.0, 24.0)
    sharp = float(item["sharpness"])
    fmt = (item.get("format") or "").upper()
    ext = (item.get("extension") or "").lower()
    size_kb = item["sizeBytes"] / 1024.0
    bpp = (item["sizeBytes"] * 8.0) / max(pixels, 1)

    fmt_bonus = 1.0
    if fmt in ("PNG", "TIFF") or ext in (".png", ".tiff", ".tif"):
        fmt_bonus = 1.12
    elif fmt == "JPEG" and bpp < 1.2:
        # Penalize heavily compressed WhatsApp/web JPEGs
        fmt_bonus = 0.72

    return round((mp_score * 320.0 + sharp * 0.45 + min(size_kb, 8000) * 0.05) * fmt_bonus, 2)


def build_portrait_anchors(unique_items: list[dict[str, Any]]) -> list[np.ndarray]:
    """
    Pick natural portrait-aspect single photos as visual anchors to detect
    composite multi-photo collage sheets purely by visual content.
    """
    anchors: list[np.ndarray] = []
    for it in unique_items:
        if it.get("extension") in (".tiff", ".tif"):
            continue
        w, h = it["width"], it["height"]
        sat = it["structure"]["meanSaturation"]
        if h > w * 1.15 and sat < 110.0 and w >= 700:
            try:
                with Image.open(it["absPath"]) as im:
                    rgb = ImageOps.exif_transpose(im).convert("RGB").resize((48, 64), Image.Resampling.BILINEAR)
                    anchors.append(cv2.cvtColor(np.array(rgb), cv2.COLOR_RGB2GRAY))
            except Exception:
                continue
        if len(anchors) >= 6:
            break
    return anchors


def detect_composite_collage_or_template(
    item: dict[str, Any], anchors: list[np.ndarray]
) -> tuple[bool, str | None]:
    """
    Returns (is_excluded_composite, reason).
    Purely content-based: checks empty bright panel count and multi-photo template hits.
    """
    s = item["structure"]
    if s.get("emptyBrightPanels", 0) >= 2 and s.get("rectPanels", 0) >= 8:
        return True, "Empty multi-slot collage frame template (no photographs inside)"

    if item["width"] > item["height"] and anchors and item.get("extension") not in (".tiff", ".tif"):
        try:
            with Image.open(item["absPath"]) as im:
                rgb = ImageOps.exif_transpose(im).convert("RGB")
                rgb.thumbnail((640, 640), Image.Resampling.BILINEAR)
                canvas = cv2.cvtColor(np.array(rgb), cv2.COLOR_RGB2GRAY)
            hits = 0
            for templ in anchors:
                best = 0.0
                for scale in (0.9, 1.2, 1.6, 2.1):
                    tw = max(12, int(templ.shape[1] * scale))
                    th = max(16, int(templ.shape[0] * scale))
                    if tw >= canvas.shape[1] or th >= canvas.shape[0]:
                        continue
                    t_scaled = cv2.resize(templ, (tw, th))
                    res = cv2.matchTemplate(canvas, t_scaled, cv2.TM_CCOEFF_NORMED)
                    best = max(best, float(res.max()))
                if best >= 0.62:
                    hits += 1
            sat = item["structure"].get("meanSaturation", 100.0)
            if hits >= 3 or (hits >= 2 and sat < 95.0):
                return (
                    True,
                    f"Composite multi-photo print collage ({hits} embedded solo portraits already in collection)",
                )
        except Exception:
            pass

    return False, None


def deduplicate(scan_data: dict[str, Any], project_root: Path) -> dict[str, Any]:
    items: list[dict[str, Any]] = scan_data["items"]

    # 1. Exact SHA-256 grouping
    sha_groups: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for it in items:
        sha_groups[it["sha256"]].append(it)

    exact_duplicate_groups: list[dict[str, Any]] = []
    unique_sha_items: list[dict[str, Any]] = []
    excluded_records: list[dict[str, Any]] = []

    for sha, group in sha_groups.items():
        # Prefer paths inside clean collection folder or shorter clean relative path if identical bytes
        sorted_group = sorted(
            group,
            key=lambda x: (
                1 if "(1)" in x["filename"] else 0,
                0 if not x["relPath"].startswith("river-birthday/") else 1,
                len(x["relPath"]),
                x["relPath"],
            ),
        )
        keeper = sorted_group[0]
        unique_sha_items.append(keeper)
        if len(sorted_group) > 1:
            dups = sorted_group[1:]
            exact_duplicate_groups.append(
                {
                    "sha256": sha,
                    "kept": keeper["relPath"],
                    "excluded": [d["relPath"] for d in dups],
                    "resolution": f"{keeper['width']}x{keeper['height']}",
                }
            )
            for d in dups:
                excluded_records.append(
                    {
                        "relPath": d["relPath"],
                        "width": d["width"],
                        "height": d["height"],
                        "format": d["format"],
                        "sharpness": d["sharpness"],
                        "reason": f"Exact cryptographic duplicate (SHA-256 match with {keeper['relPath']})",
                        "duplicateOf": keeper["relPath"],
                        "stage": "exact-sha256",
                    }
                )

    # 2. Content-based composite collage & blank template exclusion
    anchors = build_portrait_anchors(unique_sha_items)
    collage_items: list[dict[str, Any]] = []
    non_collage_items: list[dict[str, Any]] = []

    for it in unique_sha_items:
        is_comp, reason = detect_composite_collage_or_template(it, anchors)
        if is_comp and reason:
            collage_items.append(it)
            excluded_records.append(
                {
                    "relPath": it["relPath"],
                    "width": it["width"],
                    "height": it["height"],
                    "format": it["format"],
                    "sharpness": it["sharpness"],
                    "reason": reason,
                    "duplicateOf": None,
                    "stage": "composite-collage-filter",
                }
            )
        else:
            non_collage_items.append(it)

    # Also catch TIFF/master equivalents of composite collages via perceptual hash (dh <= 4 & ph <= 6)
    still_candidate_items: list[dict[str, Any]] = []
    for it in non_collage_items:
        matched_collage = None
        for col in collage_items:
            dh = hamming_hex(it["dhash"], col["dhash"])
            ph = hamming_hex(it["phash"], col["phash"])
            if dh <= 4 and ph <= 6:
                matched_collage = col
                break
        if matched_collage is not None:
            excluded_records.append(
                {
                    "relPath": it["relPath"],
                    "width": it["width"],
                    "height": it["height"],
                    "format": it["format"],
                    "sharpness": it["sharpness"],
                    "reason": f"Print master / format variant of composite collage ({matched_collage['relPath']})",
                    "duplicateOf": matched_collage["relPath"],
                    "stage": "composite-collage-filter",
                }
            )
        else:
            still_candidate_items.append(it)

    # 3. Perceptual + similarity clustering on remaining candidate photographs & keepsakes
    n = len(still_candidate_items)
    parent = list(range(n))

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    def union(i: int, j: int) -> None:
        ri, rj = find(i), find(j)
        if ri != rj:
            parent[rj] = ri

    pair_metrics: list[dict[str, Any]] = []
    definite_pairs: list[tuple[int, int, dict[str, Any]]] = []
    uncertain_pairs: list[tuple[int, int, dict[str, Any]]] = []

    for i in range(n):
        for j in range(i + 1, n):
            a, b = still_candidate_items[i], still_candidate_items[j]
            dh = hamming_hex(a["dhash"], b["dhash"])
            ph = hamming_hex(a["phash"], b["phash"])
            hc = hist_correlation(a["hsvHist"], b["hsvHist"])
            ncc = ncc_similarity(a["tinyGray"], b["tinyGray"])

            # Clear visual duplicate / resized / minor variant rules
            is_identical_visual = dh <= 2 and ph <= 2 and ncc >= 0.95
            is_resized_or_variant = (dh <= 6 and ph <= 10) or (dh <= 10 and ph <= 12 and ncc >= 0.60)
            is_clear_near_dup = is_identical_visual or is_resized_or_variant

            # Borderline / uncertain near-duplicate rules (flag for manual review)
            is_uncertain = (
                not is_clear_near_dup
                and (
                    (dh <= 15 and ph <= 18 and hc >= 0.80)
                    or (dh <= 19 and hc >= 0.90 and ncc >= 0.25)
                    or (ph <= 14 and hc >= 0.90)
                )
            )

            metric = {
                "dh": dh,
                "ph": ph,
                "hc": round(hc, 3),
                "ncc": round(ncc, 3),
            }
            if is_clear_near_dup:
                union(i, j)
                definite_pairs.append((i, j, metric))
            elif is_uncertain:
                uncertain_pairs.append((i, j, metric))

    clusters: dict[int, list[int]] = defaultdict(list)
    for i in range(n):
        clusters[find(i)].append(i)

    visually_similar_groups: list[dict[str, Any]] = []
    approved_items: list[dict[str, Any]] = []

    for root_idx, member_indices in clusters.items():
        members = [still_candidate_items[idx] for idx in member_indices]
        scored = sorted(members, key=quality_score, reverse=True)
        winner = scored[0]
        approved_items.append(winner)

        if len(scored) > 1:
            losers = scored[1:]
            group_info = {
                "selected": winner["relPath"],
                "selectedQuality": quality_score(winner),
                "selectedResolution": f"{winner['width']}x{winner['height']}",
                "selectedSharpness": winner["sharpness"],
                "excluded": [],
            }
            for loser in losers:
                dh = hamming_hex(winner["dhash"], loser["dhash"])
                ph = hamming_hex(winner["phash"], loser["phash"])
                ncc = ncc_similarity(winner["tinyGray"], loser["tinyGray"])
                if dh == 0 and ph == 0 and ncc >= 0.99:
                    reason = f"Visually identical duplicate of {winner['relPath']} (dHash=0, pHash=0, NCC={ncc:.3f}); kept canonical/higher-quality file"
                else:
                    reason = (
                        f"Visually similar / lower-resolution variant of {winner['relPath']} "
                        f"(dHash={dh}, pHash={ph}, NCC={ncc:.3f}; score {quality_score(loser)} vs {quality_score(winner)})"
                    )
                group_info["excluded"].append(
                    {
                        "relPath": loser["relPath"],
                        "resolution": f"{loser['width']}x{loser['height']}",
                        "sharpness": loser["sharpness"],
                        "qualityScore": quality_score(loser),
                        "reason": reason,
                    }
                )
                excluded_records.append(
                    {
                        "relPath": loser["relPath"],
                        "width": loser["width"],
                        "height": loser["height"],
                        "format": loser["format"],
                        "sharpness": loser["sharpness"],
                        "reason": reason,
                        "duplicateOf": winner["relPath"],
                        "stage": "perceptual-similarity",
                    }
                )
            visually_similar_groups.append(group_info)

    # Also build uncertain review rows (ensure we flag borderline clusters & near-dups without deleting anything)
    approved_paths = {it["relPath"] for it in approved_items}
    review_rows: list[dict[str, Any]] = []
    seen_review_pairs: set[tuple[str, str]] = set()

    # Include definite near-duplicate pairs (non-exact-pixel) & uncertain pairs for complete transparency
    for i, j, metric in uncertain_pairs:
        a, b = still_candidate_items[i], still_candidate_items[j]
        pair_key = tuple(sorted((a["relPath"], b["relPath"])))
        if pair_key in seen_review_pairs:
            continue
        seen_review_pairs.add(pair_key)
        # Identify if one or both are currently in approved set
        a_status = "APPROVED" if a["relPath"] in approved_paths else "EXCLUDED_VARIANT"
        b_status = "APPROVED" if b["relPath"] in approved_paths else "EXCLUDED_VARIANT"
        review_rows.append(
            {
                "groupId": f"REV-{len(review_rows) + 1:03d}",
                "imageA": a["relPath"],
                "resA": f"{a['width']}x{a['height']}",
                "sharpA": a["sharpness"],
                "statusA": a_status,
                "imageB": b["relPath"],
                "resB": f"{b['width']}x{b['height']}",
                "sharpB": b["sharpness"],
                "statusB": b_status,
                "dHashDist": metric["dh"],
                "pHashDist": metric["ph"],
                "histCorr": metric["hc"],
                "ncc": metric["ncc"],
                "reviewStatus": "NEEDS_MANUAL_REVIEW",
                "notes": "Borderline visual/thematic similarity; neither source file deleted. Verify whether both variants should remain or one be suppressed.",
            }
        )

    # Categorize approved items by visual characteristics (portrait photo vs childhood vs keepsake)
    # Note: zero fake dates invented; exifYear is None unless genuine EXIF exists.
    def classify_approved(it: dict[str, Any]) -> tuple[str, bool, str]:
        w, h = it["width"], it["height"]
        sat = it["structure"]["meanSaturation"]
        # Natural photographs vs graphic keepsakes:
        # Keepsake artworks in this collection have high saturation (>=97) and landscape/square aspect (w >= h),
        # except RIVER 1 HERO (2525x4096 portrait) & RIVER 2ND ROW 5 (784x1368 portrait) & 2ND ROW 2 (808x1312 portrait)
        is_portrait_aspect = h > w * 1.04
        is_natural_photo = is_portrait_aspect or (sat < 95.0 and max(w, h) < 5500)
        return ("photo" if is_natural_photo else "special_artwork"), is_portrait_aspect, (
            "Natural photograph" if is_natural_photo else "Birthday / romantic keepsake artwork"
        )

    approved_enriched: list[dict[str, Any]] = []
    for it in sorted(approved_items, key=lambda x: x["relPath"]):
        kind, is_portrait, kind_desc = classify_approved(it)
        approved_enriched.append(
            {
                **{k: v for k, v in it.items() if k not in ("hsvHist", "tinyGray")},
                "qualityScore": quality_score(it),
                "assetKind": kind,
                "assetKindDescription": kind_desc,
                "isPortraitAspect": is_portrait,
            }
        )

    review_image_set = set()
    for row in review_rows:
        review_image_set.add(row["imageA"])
        review_image_set.add(row["imageB"])

    return {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sourceRoot": scan_data["sourceRoot"],
        "totalDiscovered": len(items),
        "exactDuplicateGroups": exact_duplicate_groups,
        "visuallySimilarGroups": visually_similar_groups,
        "approvedCount": len(approved_enriched),
        "excludedCount": len(excluded_records),
        "reviewGroupCount": len(review_rows),
        "reviewImageCount": len(review_image_set),
        "approved": approved_enriched,
        "excluded": excluded_records,
        "reviewRows": review_rows,
    }


def write_outputs(plan: dict[str, Any], project_root: Path, plan_path: Path) -> None:
    plan_path.parent.mkdir(parents=True, exist_ok=True)
    plan_path.write_text(json.dumps(plan, indent=2), encoding="utf-8")

    # 1. Write DUPLICATE_REVIEW.csv
    csv_path = project_root / "DUPLICATE_REVIEW.csv"
    fieldnames = [
        "groupId",
        "imageA",
        "resA",
        "sharpA",
        "statusA",
        "imageB",
        "resB",
        "sharpB",
        "statusB",
        "dHashDist",
        "pHashDist",
        "histCorr",
        "ncc",
        "reviewStatus",
        "notes",
    ]
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for row in plan["reviewRows"]:
            writer.writerow(row)

    # 2. Write MEDIA_AUDIT_REPORT.md
    report_path = project_root / "MEDIA_AUDIT_REPORT.md"
    lines: list[str] = [
        "# Media Audit & Deduplication Report — River Birthday Website",
        "",
        f"Generated: `{plan['generatedAt']}`  ",
        f"Source Root: `{plan['sourceRoot']}`",
        "",
        "## Executive Summary",
        "",
        "| Metric | Count |",
        "|---|---:|",
        f"| Total discovered images | {plan['totalDiscovered']} |",
        f"| Exact SHA-256 duplicate groups | {len(plan['exactDuplicateGroups'])} |",
        f"| Visually similar / variant clusters | {len(plan['visuallySimilarGroups'])} |",
        f"| Unique approved media selected | {plan['approvedCount']} |",
        f"| Total excluded files (exact dups + variants + composite frames) | {plan['excludedCount']} |",
        f"| Uncertain pairs flagged for manual review (`DUPLICATE_REVIEW.csv`) | {plan['reviewGroupCount']} ({plan['reviewImageCount']} distinct files) |",
        "",
        "> **Source Preservation Guarantee:** Zero original source files were modified or deleted. All curated files are copied and optimized inside `private-media/`.",
        "",
        "## Selected Curated Media",
        "",
        "| # | Source Path | Resolution | Format | Sharpness | Quality Score | Classification |",
        "|---:|---|---|---|---:|---:|---|",
    ]

    for idx, it in enumerate(plan["approved"], start=1):
        lines.append(
            f"| {idx} | `{it['relPath']}` | {it['width']}x{it['height']} | {it['format']} | {it['sharpness']} | {it['qualityScore']} | {it['assetKindDescription']} |"
        )

    lines.extend(
        [
            "",
            "## Exact Duplicate Groups (SHA-256)",
            "",
        ]
    )
    if not plan["exactDuplicateGroups"]:
        lines.append("No exact byte-for-byte duplicates detected.")
    else:
        for idx, grp in enumerate(plan["exactDuplicateGroups"], start=1):
            lines.append(f"### Exact Group {idx} (`{grp['sha256'][:12]}`, {grp['resolution']})")
            lines.append(f"- **Kept:** `{grp['kept']}`")
            for ex in grp["excluded"]:
                lines.append(f"- **Excluded:** `{ex}` *(Exact SHA-256 match)*")
            lines.append("")

    lines.extend(
        [
            "## Visually Similar / Variant Groups (Perceptual Hash & Similarity)",
            "",
        ]
    )
    if not plan["visuallySimilarGroups"]:
        lines.append("No visually similar duplicate clusters detected.")
    else:
        for idx, grp in enumerate(plan["visuallySimilarGroups"], start=1):
            lines.append(
                f"### Similarity Group {idx} — Selected `{grp['selected']}` ({grp['selectedResolution']}, sharpness={grp['selectedSharpness']}, score={grp['selectedQuality']})"
            )
            for ex in grp["excluded"]:
                lines.append(
                    f"- **Excluded:** `{ex['relPath']}` ({ex['resolution']}, sharpness={ex['sharpness']}, score={ex['qualityScore']}) — {ex['reason']}"
                )
            lines.append("")

    lines.extend(
        [
            "## Excluded Composite Frames, Templates & Other Files",
            "",
            "| File | Resolution | Format | Exclusion Reason |",
            "|---|---|---|---|",
        ]
    )
    for ex in plan["excluded"]:
        if ex["stage"] == "composite-collage-filter":
            lines.append(
                f"| `{ex['relPath']}` | {ex['width']}x{ex['height']} | {ex['format']} | {ex['reason']} |"
            )

    lines.extend(
        [
            "",
            "## Uncertain Near-Duplicates Flagged for Manual Review",
            "",
            f"See [`DUPLICATE_REVIEW.csv`](./DUPLICATE_REVIEW.csv) for all {plan['reviewGroupCount']} borderline comparison pairs.",
            "Neither file in any uncertain pair was deleted from the source folder.",
            "",
        ]
    )

    report_path.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    parser = argparse.ArgumentParser(description="Deduplicate discovered media and generate audit reports.")
    parser.add_argument(
        "--scan-cache",
        type=Path,
        default=project_root / "private-media" / ".scan-cache.json",
        help="Path to scan cache generated by scan-media.py",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=project_root / "private-media" / ".dedup-plan.json",
        help="Path to write deduplication plan JSON",
    )
    args = parser.parse_args()

    if not args.scan_cache.exists():
        print(f"[ERROR] Scan cache not found: {args.scan_cache}. Run scripts/scan-media.py first.", file=sys.stderr)
        return 1

    scan_data = json.loads(args.scan_cache.read_text(encoding="utf-8"))
    plan = deduplicate(scan_data, project_root)
    write_outputs(plan, project_root, args.output)

    print(f"[deduplicate-media] Discovered : {plan['totalDiscovered']}")
    print(f"[deduplicate-media] Approved   : {plan['approvedCount']}")
    print(f"[deduplicate-media] Excluded   : {plan['excludedCount']}")
    print(f"[deduplicate-media] Review CSV : {plan['reviewGroupCount']} pairs ({plan['reviewImageCount']} files)")
    print(f"[deduplicate-media] Audit report written to {project_root / 'MEDIA_AUDIT_REPORT.md'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
