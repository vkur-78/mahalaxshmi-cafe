# Scroll Video Asset Workflow — MAHALAXSHMI CAFE

`src/components/CinematicStoryFilm.tsx` checks `/video/manifest.json` (`ready: true`) and scrubs `/video/mahalaxshmi-mumbai-scrub.mp4` (`1280×720`, `24fps`, `30s`, `720` frames, all-keyframe `g=1`, `faststart`) onto a HiDPI `<canvas>` via GSAP `ScrollTrigger` for smooth forward and reverse playback.

## Regenerating the 30s Mumbai Udupi Scroll MP4

From `assets/mumbai_scenes/`, `assets/keyframes/`, and `public/images/`:

```powershell
python scripts/build_mumbai_scroll_video.py
```

## Substituting Live Video Clips

If you supply native camera or AI video clips (`turn1.mp4`, `turn2.mp4`, `turn3.mp4`) inside `assets/video/`, encode them into the exact same all-keyframe scroll format with:

```powershell
python scripts/process_scroll_video.py
```
