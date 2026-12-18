"""
Build a 36-second, 24fps, 864-frame, all-keyframe (g=1, +faststart) 1280x720 MP4
continuous scroll film for MAHALAXSHMI CAFE using PyAV, PIL, and NumPy.
"""

from pathlib import Path
import json
import math
import numpy as np
import av
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
MUMBAI_DIR = ROOT / "assets" / "mumbai_scenes"
KEYFRAMES_DIR = ROOT / "assets" / "keyframes"
PUBLIC_IMAGES_DIR = ROOT / "public" / "images"
VIDEO_QA_DIR = ROOT / "assets" / "video"
OUT_DIR = ROOT / "public" / "video"

OUT_MP4 = OUT_DIR / "mahalaxshmi-mumbai-scrub.mp4"
OUT_POSTER = OUT_DIR / "poster.webp"
OUT_MANIFEST = OUT_DIR / "manifest.json"

TARGET_W = 1280
TARGET_H = 720
MASTER_SCALE = 1.22
TARGET_FPS = 24
TOTAL_SECONDS = 42.0
TOTAL_FRAMES = int(round(TOTAL_SECONDS * TARGET_FPS))  # 1008 frames
MAX_SIZE_BYTES = 18 * 1024 * 1024


def clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, v))


def smoothstep(t: float) -> float:
    x = clamp(t)
    return x * x * (3.0 - 2.0 * x)


def load_master(path: Path) -> tuple[Image.Image, Image.Image, float]:
    """Return (sharp_master, soft_blurred_master, mean_luma) with warm Mumbai morning LUT."""
    if not path.exists():
        raise FileNotFoundError(f"Missing scene asset: {path}")

    with Image.open(path) as img:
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

        mw = int(round(TARGET_W * MASTER_SCALE))
        mh = int(round(TARGET_H * MASTER_SCALE))
        img = img.resize((mw, mh), Image.Resampling.LANCZOS)

        # Unified warm golden Mumbai morning color grading
        arr = np.asarray(img, dtype=np.float32) / 255.0
        arr = np.clip(arr, 0.0, 1.0)
        arr = arr * arr * (3.0 - 2.0 * arr) * 0.11 + arr * 0.89
        arr[:, :, 0] *= 1.028
        arr[:, :, 1] *= 1.004
        arr[:, :, 2] *= 0.942

        luma = float(np.mean(0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]))
        sharp = Image.fromarray(np.clip(arr * 255.0, 0, 255).astype(np.uint8), mode="RGB")
        blurred = sharp.filter(ImageFilter.GaussianBlur(radius=24))
        return sharp, blurred, luma


def sample_view(
    master: Image.Image,
    zoom: float,
    cx_norm: float,
    cy_norm: float,
    out_w: int = TARGET_W,
    out_h: int = TARGET_H,
) -> np.ndarray:
    mw, mh = master.size
    crop_w = TARGET_W / max(0.85, zoom)
    crop_h = TARGET_H / max(0.85, zoom)
    cx = clamp(cx_norm, 0.0, 1.0) * mw
    cy = clamp(cy_norm, 0.0, 1.0) * mh
    x0 = clamp(cx - crop_w * 0.5, 0.0, max(0.0, mw - crop_w))
    y0 = clamp(cy - crop_h * 0.5, 0.0, max(0.0, mh - crop_h))
    view = master.crop((x0, y0, x0 + crop_w, y0 + crop_h)).resize(
        (out_w, out_h), Image.Resampling.BILINEAR
    )
    return np.asarray(view, dtype=np.float32)


def build_radial_mask(fx: float, fy: float, blend: float) -> np.ndarray:
    """Feathered radial aperture mask expanding smoothly with blend 0..1."""
    yy, xx = np.mgrid[0:TARGET_H, 0:TARGET_W].astype(np.float32)
    cx = fx * TARGET_W
    cy = fy * TARGET_H
    dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    max_r = math.hypot(TARGET_W, TARGET_H) * 0.80
    inner_r = max_r * (blend ** 1.32) * 0.84
    outer_r = max(inner_r + 80.0, max_r * (blend ** 1.04) * 1.22)
    alpha = np.clip((outer_r - dist) / max(1.0, outer_r - inner_r), 0.0, 1.0)
    alpha = alpha * smoothstep(blend * 1.35)
    return alpha[:, :, None]


def apply_doorway_occlusion(frame: np.ndarray, blend: float) -> np.ndarray:
    """Subtle dark-teak architectural doorway frame sliding outward at 1.8x depth parallax."""
    edge_envelope = math.sin(blend * math.pi)
    if edge_envelope <= 0.02:
        return frame
    x_norm = np.linspace(0.0, 1.0, TARGET_W, dtype=np.float32)[None, :]
    pillar_w = 0.08 + 0.14 * (1.0 - smoothstep(blend))
    left_occ = np.clip((pillar_w - x_norm) / max(0.02, pillar_w), 0.0, 1.0)
    right_occ = np.clip((x_norm - (1.0 - pillar_w)) / max(0.02, pillar_w), 0.0, 1.0)
    occ = np.maximum(left_occ, right_occ)[:, :, None] * (0.68 * edge_envelope)
    teak_tint = np.array([28.0, 16.0, 10.0], dtype=np.float32)[None, None, :]
    return frame * (1.0 - occ) + teak_tint * occ


def apply_corridor_occlusion(frame: np.ndarray, blend: float) -> np.ndarray:
    """Warm lateral wall/pass shadow wipe simulating walking past a kitchen pass pillar."""
    pulse = math.sin(blend * math.pi)
    if pulse <= 0.02:
        return frame
    x = np.linspace(0.0, 1.0, TARGET_W, dtype=np.float32)[None, :]
    center = 1.08 - 1.16 * smoothstep(blend)
    band = np.exp(-((x - center) ** 2) / 0.022)[:, :, None] * (0.48 * pulse)
    warm_shadow = np.array([20.0, 14.0, 10.0], dtype=np.float32)[None, None, :]
    return frame * (1.0 - band) + warm_shadow * band


def add_volumetric_steam(frame: np.ndarray, time_s: float, intensity: float) -> np.ndarray:
    """Multi-layered rising steam wisps + soft warm billows."""
    if intensity <= 0.01:
        return frame
    y = np.linspace(0.0, 1.0, TARGET_H, dtype=np.float32)[:, None]
    x = np.linspace(-1.0, 1.0, TARGET_W, dtype=np.float32)[None, :]

    # Fine upward curling tendrils
    wisp1 = np.exp(-((x - 0.18 * np.sin(y * 5.6 - time_s * 1.45)) ** 2) / 0.11)
    wisp2 = np.exp(-((x + 0.21 * np.cos(y * 4.3 - time_s * 1.15)) ** 2) / 0.15)
    # Broad rising steam veil
    veil = np.exp(-((x - 0.08 * np.sin(y * 2.8 - time_s * 0.8)) ** 2) / 0.42)

    vert_mask = np.clip((0.94 - y) * 1.35, 0.0, 1.0) * np.clip((y - 0.10) * 1.9, 0.0, 1.0)
    steam = (wisp1 * 0.42 + wisp2 * 0.34 + veil * 0.24) * vert_mask * intensity
    steam_rgb = np.stack([steam * 255.0, steam * 246.0, steam * 228.0], axis=2)
    return np.clip(frame * (1.0 - steam[:, :, None] * 0.56) + steam_rgb, 0, 255)


def build_vignette(w: int = TARGET_W, h: int = TARGET_H) -> np.ndarray:
    y = np.linspace(-1.0, 1.0, h, dtype=np.float32)[:, None]
    x = np.linspace(-1.0, 1.0, w, dtype=np.float32)[None, :]
    dist = np.sqrt((x * 0.88) ** 2 + (y * 1.02) ** 2)
    vig = 1.0 - 0.18 * np.clip((dist - 0.52) / 0.85, 0.0, 1.0) ** 1.6
    return vig[:, :, None]


def render_timeline() -> list[np.ndarray]:
    entrance_path = MUMBAI_DIR / "mumbai-02-entrance.jpg"
    coffee_counter_path = MUMBAI_DIR / "mumbai-06-coffee-counter.jpg"
    if not entrance_path.exists():
        raise FileNotFoundError(f"Expected doorway bridge image at {entrance_path}")
    if not coffee_counter_path.exists():
        raise FileNotFoundError(f"Expected coffee counter bridge image at {coffee_counter_path}")

    # 6-Act continuous shot table over 42.0s synced to unhurried narration:
    # (path, t_start, t_end, z0, z1, x0, x1, y0, y1, mode, fx, fy, steam)
    shot_defs = [
        # Act 1 (0.0-8.82s, 0.00-0.21): Mumbai morning street -> teak doorway push-through
        (MUMBAI_DIR / "mumbai-01-street.jpg",         0.0,  5.3, 1.00, 1.32, 0.50, 0.50, 0.50, 0.55, "doorway",      0.50, 0.56, 0.00),
        (entrance_path,                               4.4,  9.2, 1.00, 1.25, 0.50, 0.50, 0.52, 0.49, "push",         0.50, 0.48, 0.02),
        # Act 2 (8.82-15.54s, 0.21-0.37): Sunlit Mumbai Udupi hall -> corridor pass into kitchen
        (MUMBAI_DIR / "mumbai-03-udupi-hall.jpg",     8.3, 15.7, 1.00, 1.34, 0.50, 0.50, 0.50, 0.45, "corridor",     0.50, 0.45, 0.05),
        # Act 3 (15.54-23.10s, 0.37-0.55): Traditional kitchen -> fresh batter prep
        (MUMBAI_DIR / "mumbai-04-udupi-kitchen.jpg", 14.9, 19.3, 1.00, 1.14, 0.50, 0.50, 0.49, 0.53, "steam_bridge", 0.50, 0.52, 0.14),
        (KEYFRAMES_DIR / "seq1-kf3-batter.jpg",      18.6, 23.2, 1.00, 1.11, 0.50, 0.50, 0.48, 0.54, "steam_bridge", 0.50, 0.52, 0.16),
        # Act 4 (23.10-29.82s, 0.55-0.71): Hot tawa sizzle -> golden dosa -> dining table meal
        (PUBLIC_IMAGES_DIR / "craft-tawa-dosa.png",  22.5, 25.0, 1.04, 1.12, 0.50, 0.50, 0.50, 0.50, "steam_bridge", 0.50, 0.50, 0.18),
        (KEYFRAMES_DIR / "seq1-kf5-golden-tawa.jpg", 24.3, 26.8, 1.06, 1.12, 0.50, 0.50, 0.50, 0.50, "rack",         0.50, 0.50, 0.15),
        (MUMBAI_DIR / "mumbai-05-udupi-serving.jpg", 26.1, 28.8, 1.00, 1.11, 0.49, 0.51, 0.50, 0.52, "rack",         0.50, 0.54, 0.05),
        (KEYFRAMES_DIR / "seq2-kf5-complete.jpg",    28.1, 30.2, 1.04, 1.00, 0.50, 0.50, 0.50, 0.50, "steam_bridge", 0.50, 0.50, 0.08),
        # Act 5 (29.82-35.70s, 0.71-0.85): Steam bridge -> Mumbai filter coffee counter & davara pour
        (coffee_counter_path,                        29.5, 33.3, 1.00, 1.12, 0.51, 0.48, 0.50, 0.49, "rack",         0.48, 0.50, 0.16),
        (KEYFRAMES_DIR / "seq3-kf4-davara-pour.jpg", 32.5, 36.1, 1.02, 1.10, 0.50, 0.50, 0.50, 0.50, "rack",         0.50, 0.50, 0.16),
        # Act 6 (35.70-42.00s, 0.85-1.00): Frothy brass filter coffee brand finale
        (KEYFRAMES_DIR / "seq3-kf6-reveal.jpg",      35.3, 42.0, 1.14, 1.00, 0.50, 0.50, 0.50, 0.50, "rack",         0.50, 0.50, 0.11),
    ]

    masters = [load_master(s[0]) for s in shot_defs]
    vignette = build_vignette()
    rendered: list[np.ndarray] = []

    for frame_idx in range(TOTAL_FRAMES):
        time_s = (frame_idx / (TOTAL_FRAMES - 1)) * TOTAL_SECONDS

        idx_a = len(shot_defs) - 1
        for i, s in enumerate(shot_defs):
            if s[1] <= time_s <= s[2]:
                idx_a = i
                break

        sa = shot_defs[idx_a]
        sharp_a, blur_a, luma_a = masters[idx_a]
        ta = clamp((time_s - sa[1]) / max(0.001, sa[2] - sa[1]))

        # Subtle organic steadicam breathing so holds feel naturally alive
        breath_x = 0.0022 * math.sin(time_s * 0.85)
        breath_y = 0.0018 * math.cos(time_s * 0.63)

        za = sa[3] + (sa[4] - sa[3]) * ta
        xa = sa[5] + (sa[6] - sa[5]) * ta + breath_x
        ya = sa[7] + (sa[8] - sa[7]) * ta + breath_y
        out = sample_view(sharp_a, za, xa, ya)

        if idx_a + 1 < len(shot_defs):
            sb = shot_defs[idx_a + 1]
            if time_s >= sb[1]:
                blend = smoothstep((time_s - sb[1]) / max(0.001, sa[2] - sb[1]))
                sharp_b, blur_b, luma_b = masters[idx_a + 1]
                tb = clamp((time_s - sb[1]) / max(0.001, sb[2] - sb[1]))
                zb = sb[3] + (sb[4] - sb[3]) * tb
                xb = sb[5] + (sb[6] - sb[5]) * tb + breath_x
                yb = sb[7] + (sb[8] - sb[7]) * tb + breath_y
                view_b = sample_view(sharp_b, zb, xb, yb)

                # Micro-luminance bridge so cuts never flash brighter or darker
                if luma_a > 0.05 and luma_b > 0.05:
                    gain_a = 1.0 + blend * clamp((luma_b / luma_a) - 1.0, -0.14, 0.14) * 0.45
                    gain_b = 1.0 + (1.0 - blend) * clamp((luma_a / luma_b) - 1.0, -0.14, 0.14) * 0.45
                    out = out * gain_a
                    view_b = view_b * gain_b

                mode = sa[9]
                if mode == "doorway":
                    mask = build_radial_mask(sa[10], sa[11], blend)
                    out = out * (1.0 - mask) + view_b * mask
                    out = apply_doorway_occlusion(out, blend)
                elif mode == "push":
                    mask = build_radial_mask(sa[10], sa[11], blend)
                    out = out * (1.0 - mask) + view_b * mask
                elif mode == "corridor":
                    mask = build_radial_mask(sa[10], sa[11], blend)
                    out = out * (1.0 - mask) + view_b * mask
                    out = apply_corridor_occlusion(out, blend)
                elif mode == "rack":
                    defocus_a = sample_view(blur_a, za, xa, ya)
                    defocus_b = sample_view(blur_b, zb, xb, yb)
                    a_soft = out * (1.0 - blend * 0.85) + defocus_a * (blend * 0.85)
                    sharp_curve = smoothstep((blend - 0.25) / 0.75)
                    b_soft = defocus_b * (1.0 - sharp_curve) + view_b * sharp_curve
                    out = a_soft * (1.0 - blend) + b_soft * blend
                else:
                    # 'steam_bridge': strong optical defocus + dense rising steam veil prevents double exposure
                    defocus_a = sample_view(blur_a, za, xa, ya)
                    defocus_b = sample_view(blur_b, zb, xb, yb)
                    a_soft = out * (1.0 - smoothstep(blend * 1.4) * 0.92) + defocus_a * (smoothstep(blend * 1.4) * 0.92)
                    b_focus = smoothstep((blend - 0.32) / 0.68)
                    b_soft = defocus_b * (1.0 - b_focus) + view_b * b_focus
                    out = a_soft * (1.0 - blend) + b_soft * blend
                    out = add_volumetric_steam(out, time_s, math.sin(blend * math.pi) * 0.56)

        if sa[12] > 0.0:
            out = add_volumetric_steam(out, time_s, sa[12])

        graded = np.clip(out * vignette, 0, 255).astype(np.uint8)
        rendered.append(graded)

    return rendered


def encode_mp4(frames: list[np.ndarray], out_path: Path, crf: int, out_w: int = TARGET_W, out_h: int = TARGET_H) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    options = {
        "crf": str(crf),
        "preset": "medium",
        "g": "1",
        "bf": "0",
        "movflags": "+faststart",
    }
    with av.open(str(out_path), mode="w") as container:
        stream = container.add_stream("libx264", rate=TARGET_FPS, options=options)
        stream.width = out_w
        stream.height = out_h
        stream.pix_fmt = "yuv420p"

        for idx, arr in enumerate(frames):
            frame = av.VideoFrame.from_ndarray(arr, format="rgb24").reformat(
                width=out_w, height=out_h, format="yuv420p"
            )
            frame.pts = idx
            frame.pict_type = av.video.frame.PictureType.NONE
            for packet in stream.encode(frame):
                container.mux(packet)

        for packet in stream.encode():
            container.mux(packet)


def main() -> None:
    VIDEO_QA_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    frames = render_timeline()
    print(f"Rendered {len(frames)} frames ({len(frames)/TARGET_FPS:.1f}s @ {TARGET_FPS}fps)")

    chosen_crf = 29
    size_bytes = 0
    for crf in (29, 31):
        chosen_crf = crf
        encode_mp4(frames, OUT_MP4, crf=crf)
        size_bytes = OUT_MP4.stat().st_size
        print(f"CRF={crf}: {size_bytes / (1024*1024):.2f} MB")
        if size_bytes <= MAX_SIZE_BYTES:
            break

    if size_bytes > 20 * 1024 * 1024:
        print("Re-encoding at 1024x576 to keep size <= 20 MB...")
        encode_mp4(frames, OUT_MP4, crf=28, out_w=1024, out_h=576)
        size_bytes = OUT_MP4.stat().st_size

    # Export WebP poster & 10 QA preview frames covering interiors and exact transition midpoints
    Image.fromarray(frames[0], mode="RGB").save(OUT_POSTER, format="WEBP", quality=86)
    pcts = [0.02, 0.11, 0.24, 0.34, 0.45, 0.56, 0.65, 0.74, 0.85, 0.96]
    for i, pct in enumerate(pcts, start=1):
        idx = min(len(frames) - 1, int(round(pct * (len(frames) - 1))))
        Image.fromarray(frames[idx], mode="RGB").save(
            VIDEO_QA_DIR / f"preview_{i:02d}.jpg", format="JPEG", quality=88
        )

    OUT_MANIFEST.write_text(
        json.dumps(
            {
                "ready": True,
                "duration": TOTAL_SECONDS,
                "src": "/video/mahalaxshmi-mumbai-scrub.mp4",
                "poster": "/video/poster.webp",
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {OUT_MP4} ({size_bytes / (1024*1024):.2f} MB, CRF={chosen_crf}, g=1)")


if __name__ == "__main__":
    main()
