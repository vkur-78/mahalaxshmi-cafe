"""
Prepare 19 unified, color-graded 1600x900 WebP cinema plates into public/cinema/
from the verified architectural, kitchen, tawa, banana leaf, dining, and coffee assets.
"""

from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CINEMA_DIR = ROOT / "assets" / "cinema_plates"
KEYFRAMES_DIR = ROOT / "assets" / "keyframes"
PUBLIC_IMAGES_DIR = ROOT / "public" / "images"
OUT_DIR = ROOT / "public" / "cinema"

TARGET_W = 1600
TARGET_H = 900
WEBP_QUALITY = 84

PLATE_SOURCES: list[tuple[str, Path]] = [
    ("plate_01.webp", CINEMA_DIR / "scene-01-exterior.jpg"),
    ("plate_02.webp", PUBLIC_IMAGES_DIR / "gallery-ambience.png"),
    ("plate_03.webp", CINEMA_DIR / "scene-04-kitchen-pass.jpg"),
    ("plate_04.webp", KEYFRAMES_DIR / "seq1-kf1-ingredients.jpg"),
    ("plate_05.webp", KEYFRAMES_DIR / "seq1-kf2-kitchen.jpg"),
    ("plate_06.webp", KEYFRAMES_DIR / "seq1-kf3-batter.jpg"),
    ("plate_07.webp", PUBLIC_IMAGES_DIR / "craft-tawa-dosa.png"),
    ("plate_08.webp", KEYFRAMES_DIR / "seq1-kf5-golden-tawa.jpg"),
    ("plate_09.webp", CINEMA_DIR / "scene-09-dosa-served.jpg"),
    ("plate_10.webp", KEYFRAMES_DIR / "seq2-kf1-empty-leaf.jpg"),
    ("plate_11.webp", KEYFRAMES_DIR / "seq2-kf2-rice.jpg"),
    ("plate_12.webp", KEYFRAMES_DIR / "seq2-kf3-sambar.jpg"),
    ("plate_13.webp", KEYFRAMES_DIR / "seq2-kf4-sides.jpg"),
    ("plate_14.webp", KEYFRAMES_DIR / "seq2-kf5-complete.jpg"),
    ("plate_15.webp", PUBLIC_IMAGES_DIR / "gallery-family-dining.png"),
    ("plate_16.webp", KEYFRAMES_DIR / "seq3-kf1-brass-filter.jpg"),
    ("plate_17.webp", KEYFRAMES_DIR / "seq3-kf3-milk-pour.jpg"),
    ("plate_18.webp", KEYFRAMES_DIR / "seq3-kf4-davara-pour.jpg"),
    ("plate_19.webp", KEYFRAMES_DIR / "seq3-kf6-reveal.jpg"),
]


def unify_plate(src_path: Path, out_path: Path) -> None:
    if not src_path.exists():
        raise FileNotFoundError(f"Missing cinema source asset: {src_path}")

    with Image.open(src_path) as img:
        img = img.convert("RGB")
        sw, sh = img.size
        target_ratio = TARGET_W / TARGET_H
        src_ratio = sw / sh

        if src_ratio > target_ratio:
            nw = int(round(sh * target_ratio))
            left = (sw - nw) // 2
            img = img.crop((left, 0, left + nw, sh))
        elif src_ratio < target_ratio:
            nh = int(round(sw / target_ratio))
            top = int(round((sh - nh) * 0.42))
            img = img.crop((0, top, sw, top + nh))

        img = img.resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)

        # Cohesive warm golden-teak cinema LUT across all 19 plates
        arr = np.asarray(img, dtype=np.float32) / 255.0
        arr = np.clip(arr, 0.0, 1.0)
        arr = arr * arr * (3.0 - 2.0 * arr) * 0.14 + arr * 0.86
        arr[:, :, 0] *= 1.025
        arr[:, :, 1] *= 1.000
        arr[:, :, 2] *= 0.945

        out_arr = np.clip(arr * 255.0, 0, 255).astype(np.uint8)
        Image.fromarray(out_arr, mode="RGB").save(
            out_path, format="WEBP", quality=WEBP_QUALITY, method=4
        )


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for out_name, src_path in PLATE_SOURCES:
        unify_plate(src_path, OUT_DIR / out_name)

    total_mb = sum(p.stat().st_size for p in OUT_DIR.glob("*.webp")) / (1024.0 * 1024.0)
    print(f"Prepared {len(PLATE_SOURCES)} cinema plates in {OUT_DIR} ({total_mb:.2f} MB total)")


if __name__ == "__main__":
    main()
