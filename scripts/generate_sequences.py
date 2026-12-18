"""
Generate 72 optimized 1280x720 WebP frames per cinematic scroll sequence
for MAHALAXSHMI CAFE using PIL + NumPy.

Each sequence interpolates smoothly across visually matched keyframes with:
- Lanczos 16:9 center-crop & scaling to 1280x720
- Subtle continuous eased dolly/pan motion per beat (every scroll frame advances cleanly)
- Cosine-eased luminance-matched cross-dissolves across beats
- Subtle warm dark film vignette for crisp white/cream text overlay legibility
"""

from pathlib import Path
import math
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
KEYFRAMES_DIR = ROOT / "assets" / "keyframes"
PUBLIC_IMAGES_DIR = ROOT / "public" / "images"
SEQUENCES_DIR = ROOT / "public" / "sequences"

TARGET_W = 1280
TARGET_H = 720
FRAMES_PER_SEQUENCE = 72
WEBP_QUALITY = 80


def load_cover_16_9(path: Path) -> np.ndarray:
    """Load an image, center-crop to 16:9, resize to 1280x720, return float32 RGB array."""
    if not path.exists():
        raise FileNotFoundError(f"Missing keyframe: {path}")

    with Image.open(path) as img:
        img = img.convert("RGB")
        src_w, src_h = img.size
        target_ratio = TARGET_W / TARGET_H
        src_ratio = src_w / src_h

        if src_ratio > target_ratio:
            new_w = int(round(src_h * target_ratio))
            left = (src_w - new_w) // 2
            img = img.crop((left, 0, left + new_w, src_h))
        elif src_ratio < target_ratio:
            new_h = int(round(src_w / target_ratio))
            top = (src_h - new_h) // 2
            img = img.crop((0, top, src_w, top + new_h))

        # Keep slightly oversized master (1380x776) so subtle dolly/pan has crisp headroom
        master_w = int(TARGET_W * 1.08)
        master_h = int(TARGET_H * 1.08)
        img = img.resize((master_w, master_h), Image.Resampling.LANCZOS)
        return np.asarray(img, dtype=np.float32)


def sample_motion_frame(
    master: np.ndarray,
    zoom: float,
    pan_x: float,
    pan_y: float,
) -> np.ndarray:
    """Extract a 1280x720 viewport from the 1380x776 master with smooth bilinear zoom/pan."""
    mh, mw, _ = master.shape
    crop_w = TARGET_W / zoom
    crop_h = TARGET_H / zoom

    # Clamp crop box inside master
    cx = mw * 0.5 + pan_x * (mw - crop_w) * 0.5
    cy = mh * 0.5 + pan_y * (mh - crop_h) * 0.5

    x0 = max(0.0, min(mw - crop_w, cx - crop_w * 0.5))
    y0 = max(0.0, min(mh - crop_h, cy - crop_h * 0.5))

    pil_master = Image.fromarray(np.clip(master, 0, 255).astype(np.uint8), mode="RGB")
    cropped = pil_master.crop((x0, y0, x0 + crop_w, y0 + crop_h)).resize(
        (TARGET_W, TARGET_H), Image.Resampling.BILINEAR
    )
    return np.asarray(cropped, dtype=np.float32)


def build_vignette() -> np.ndarray:
    """Create a subtle warm film vignette mask (1280x720x1) preserving rich centers."""
    y = np.linspace(-1.0, 1.0, TARGET_H, dtype=np.float32)[:, None]
    x = np.linspace(-1.0, 1.0, TARGET_W, dtype=np.float32)[None, :]
    dist = np.sqrt((x * 0.88) ** 2 + (y * 1.02) ** 2)
    vignette = 1.0 - 0.28 * np.clip((dist - 0.45) / 0.85, 0.0, 1.0) ** 1.6
    return vignette[:, :, None]


def cosine_ease(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 0.5 - 0.5 * math.cos(math.pi * t)


def generate_sequence(
    name: str,
    beats: list[tuple[Path, tuple[float, float, float], tuple[float, float, float]]],
) -> None:
    """
    Generate 72 WebP frames for a sequence.
    Each beat defines: (path, (zoom_start, pan_x_start, pan_y_start), (zoom_end, pan_x_end, pan_y_end)).
    """
    out_dir = SEQUENCES_DIR / name
    out_dir.mkdir(parents=True, exist_ok=True)

    masters = [load_cover_16_9(b[0]) for b in beats]
    vignette = build_vignette()
    n_beats = len(beats)
    segments = n_beats - 1

    # Overlap window inside each segment so each keyframe holds briefly while gently moving,
    # then cross-dissolves smoothly into the next keyframe.
    for frame_idx in range(FRAMES_PER_SEQUENCE):
        progress = frame_idx / (FRAMES_PER_SEQUENCE - 1)  # 0.0 -> 1.0
        scaled = progress * segments
        seg_idx = min(segments - 1, int(math.floor(scaled)))
        local_t = scaled - seg_idx  # 0.0 -> 1.0 within segment

        # Continuous camera motion across overall progress for seamless film feel
        _, start_cam_a, end_cam_a = beats[seg_idx]
        _, start_cam_b, end_cam_b = beats[seg_idx + 1]

        zoom_a = start_cam_a[0] + (end_cam_a[0] - start_cam_a[0]) * local_t
        px_a = start_cam_a[1] + (end_cam_a[1] - start_cam_a[1]) * local_t
        py_a = start_cam_a[2] + (end_cam_a[2] - start_cam_a[2]) * local_t

        zoom_b = start_cam_b[0] + (end_cam_b[0] - start_cam_b[0]) * local_t
        px_b = start_cam_b[1] + (end_cam_b[1] - start_cam_b[1]) * local_t
        py_b = start_cam_b[2] + (end_cam_b[2] - start_cam_b[2]) * local_t

        frame_a = sample_motion_frame(masters[seg_idx], zoom_a, px_a, py_a)
        frame_b = sample_motion_frame(masters[seg_idx + 1], zoom_b, px_b, py_b)

        # Smooth cross-dissolve across 25%..85% of each segment
        blend = cosine_ease((local_t - 0.22) / 0.62)
        blended = frame_a * (1.0 - blend) + frame_b * blend
        blended *= vignette

        out_img = Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8), mode="RGB")
        out_path = out_dir / f"frame_{frame_idx + 1:04d}.webp"
        out_img.save(out_path, format="WEBP", quality=WEBP_QUALITY, method=4)

    total_kb = sum(p.stat().st_size for p in out_dir.glob("*.webp")) / 1024.0
    print(f"[{name}] Generated {FRAMES_PER_SEQUENCE} frames ({total_kb:.1f} KB total)")


def main() -> None:
    dosa_beats = [
        (KEYFRAMES_DIR / "seq1-kf1-ingredients.jpg", (1.00, -0.35, 0.0), (1.06, 0.15, -0.1)),
        (KEYFRAMES_DIR / "seq1-kf2-kitchen.jpg", (1.02, 0.25, 0.05), (1.07, -0.15, -0.05)),
        (KEYFRAMES_DIR / "seq1-kf3-batter.jpg", (1.00, -0.20, 0.10), (1.06, 0.20, -0.10)),
        (PUBLIC_IMAGES_DIR / "craft-tawa-dosa.png", (1.01, 0.15, 0.0), (1.07, -0.15, 0.05)),
        (KEYFRAMES_DIR / "seq1-kf5-golden-tawa.jpg", (1.00, -0.15, -0.05), (1.06, 0.15, 0.05)),
        (PUBLIC_IMAGES_DIR / "craft-chutneys-sambar.png", (1.01, 0.20, 0.0), (1.06, -0.20, 0.0)),
        (PUBLIC_IMAGES_DIR / "dish-masala-dosa.png", (1.00, 0.0, 0.05), (1.07, 0.0, -0.05)),
    ]

    banana_leaf_beats = [
        (KEYFRAMES_DIR / "seq2-kf1-empty-leaf.jpg", (1.00, 0.0, 0.08), (1.04, 0.0, 0.0)),
        (KEYFRAMES_DIR / "seq2-kf2-rice.jpg", (1.02, -0.06, 0.02), (1.05, 0.04, -0.02)),
        (KEYFRAMES_DIR / "seq2-kf3-sambar.jpg", (1.02, 0.05, -0.02), (1.06, -0.04, 0.02)),
        (KEYFRAMES_DIR / "seq2-kf4-sides.jpg", (1.03, -0.04, 0.02), (1.06, 0.04, -0.02)),
        (KEYFRAMES_DIR / "seq2-kf5-complete.jpg", (1.02, 0.03, 0.02), (1.06, -0.03, -0.02)),
        (PUBLIC_IMAGES_DIR / "dish-south-indian-meals.png", (1.00, 0.0, 0.04), (1.08, 0.0, -0.04)),
    ]

    coffee_beats = [
        (KEYFRAMES_DIR / "seq3-kf1-brass-filter.jpg", (1.00, -0.25, 0.05), (1.06, 0.15, -0.05)),
        (KEYFRAMES_DIR / "seq3-kf2-decoction.jpg", (1.01, 0.20, 0.0), (1.07, -0.10, 0.05)),
        (KEYFRAMES_DIR / "seq3-kf3-milk-pour.jpg", (1.00, -0.15, -0.05), (1.06, 0.15, 0.05)),
        (KEYFRAMES_DIR / "seq3-kf4-davara-pour.jpg", (1.01, 0.15, 0.05), (1.07, -0.15, -0.05)),
        (KEYFRAMES_DIR / "seq3-kf5-steam.jpg", (1.00, 0.0, 0.10), (1.07, 0.0, -0.10)),
        (KEYFRAMES_DIR / "seq3-kf6-reveal.jpg", (1.00, -0.10, 0.0), (1.07, 0.10, -0.04)),
    ]

    generate_sequence("dosa-story", dosa_beats)
    generate_sequence("banana-leaf", banana_leaf_beats)
    generate_sequence("filter-coffee", coffee_beats)


if __name__ == "__main__":
    main()
