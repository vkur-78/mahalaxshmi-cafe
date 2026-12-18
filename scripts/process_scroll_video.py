"""
Process the chained Gemini Omni 1.2 Flash video clips into a single silent,
all-keyframe (g=1, faststart) 1280x720 MP4 for zero-stutter forward and
reverse scroll scrubbing in MAHALAXSHMI CAFE.
"""

from pathlib import Path
import json
import av
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
VIDEO_SRC_DIR = ROOT / "assets" / "video"
OUT_DIR = ROOT / "public" / "video"
OUT_MP4 = OUT_DIR / "mahalaxshmi-mumbai-scrub.mp4"
OUT_POSTER = OUT_DIR / "poster.webp"

TARGET_W = 1280
TARGET_H = 720
TARGET_FPS = 24
MAX_SIZE_BYTES = 14 * 1024 * 1024


def inspect_clip(path: Path) -> tuple[float, int]:
    with av.open(str(path)) as container:
        stream = container.streams.video[0]
        if stream.duration and stream.time_base:
            dur = float(stream.duration * stream.time_base)
        elif container.duration:
            dur = container.duration / av.time_base
        else:
            dur = 0.0
        frames = sum(1 for _ in container.decode(video=0))
        return dur, frames


def collect_frames(clips: list[Path], trim_overlap: int = 2) -> list[av.VideoFrame]:
    all_frames: list[av.VideoFrame] = []
    for clip_idx, path in enumerate(clips):
        clip_frames: list[av.VideoFrame] = []
        with av.open(str(path)) as container:
            for frame in container.decode(video=0):
                rgb = frame.to_rgb().reformat(width=TARGET_W, height=TARGET_H, format="yuv420p")
                clip_frames.append(rgb)

        if clip_idx > 0 and len(clip_frames) > trim_overlap:
            clip_frames = clip_frames[trim_overlap:]
        all_frames.extend(clip_frames)
    return all_frames


def encode_all_intra(frames: list[av.VideoFrame], out_path: Path, crf: int = 24) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    options = {
        "crf": str(crf),
        "preset": "medium",
        "g": "1",        # I-frame on every single frame for instant reverse/forward seeking
        "bf": "0",
        "movflags": "+faststart",
    }
    with av.open(str(out_path), mode="w") as out_container:
        stream = out_container.add_stream("libx264", rate=TARGET_FPS, options=options)
        stream.width = TARGET_W
        stream.height = TARGET_H
        stream.pix_fmt = "yuv420p"

        for idx, frame in enumerate(frames):
            f = frame.reformat(width=TARGET_W, height=TARGET_H, format="yuv420p")
            f.pts = idx
            f.pict_type = av.video.frame.PictureType.NONE
            for packet in stream.encode(f):
                out_container.mux(packet)

        for packet in stream.encode():
            out_container.mux(packet)


def export_previews(frames: list[av.VideoFrame]) -> None:
    if not frames:
        return

    # Save crisp WebP poster for instant initial paint
    first_img = frames[0].to_image()
    first_img.save(OUT_POSTER, format="WEBP", quality=86)

    # Save 8 evenly spaced QA preview frames across the full timeline
    pcts = [0.04, 0.16, 0.30, 0.44, 0.58, 0.72, 0.86, 0.96]
    n = len(frames)
    for i, pct in enumerate(pcts, start=1):
        idx = min(n - 1, max(0, int(round(pct * (n - 1)))))
        img = frames[idx].to_image()
        img.save(VIDEO_SRC_DIR / f"preview_{i:02d}.jpg", format="JPEG", quality=88)


def main() -> None:
    candidates = [
        VIDEO_SRC_DIR / "turn1.mp4",
        VIDEO_SRC_DIR / "turn2.mp4",
        VIDEO_SRC_DIR / "turn3.mp4",
    ]
    existing = [p for p in candidates if p.exists()]
    if not existing:
        raise FileNotFoundError(f"No turn*.mp4 clips found in {VIDEO_SRC_DIR}")

    for p in existing:
        dur, cnt = inspect_clip(p)
        print(f"Clip {p.name}: {dur:.2f}s ({cnt} frames)")

    # If final turn is cumulative (~20s+), use it directly; otherwise concatenate individual turns
    if len(existing) >= 2:
        last_dur, _ = inspect_clip(existing[-1])
        first_dur, _ = inspect_clip(existing[0])
        if last_dur > first_dur * 1.6:
            print(f"Using cumulative master clip: {existing[-1].name}")
            source_clips = [existing[-1]]
        else:
            print(f"Concatenating {len(existing)} chained clips seamlessly")
            source_clips = existing
    else:
        source_clips = existing

    frames = collect_frames(source_clips)
    print(f"Total normalized frames: {len(frames)} ({len(frames) / TARGET_FPS:.2f}s @ {TARGET_FPS}fps)")

    crf = 24
    encode_all_intra(frames, OUT_MP4, crf=crf)
    size_bytes = OUT_MP4.stat().st_size
    if size_bytes > MAX_SIZE_BYTES:
        print(f"Size {size_bytes / (1024*1024):.2f} MB > 14 MB limit; re-encoding with CRF 27...")
        crf = 27
        encode_all_intra(frames, OUT_MP4, crf=crf)
        size_bytes = OUT_MP4.stat().st_size

    export_previews(frames)
    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(
        json.dumps(
            {
                "ready": True,
                "src": "/video/mahalaxshmi-mumbai-scrub.mp4",
                "poster": "/video/poster.webp",
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"Final video: {OUT_MP4} ({size_bytes / (1024*1024):.2f} MB, CRF={crf}, all-keyframe g=1)")


if __name__ == "__main__":
    main()
