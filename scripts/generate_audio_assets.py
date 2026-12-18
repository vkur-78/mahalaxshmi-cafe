"""
Generate warm Indian-English storytelling narration clips (edge_tts) and
16-second seamless stereo environmental soundscapes + traditional underscore
into public/audio/ for MAHALAXSHMI CAFE.
"""

from __future__ import annotations

import asyncio
import json
from pathlib import Path

import av
import edge_tts
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"

SR = 44100
LOOP_SECONDS = 16.0
XFADE_SECONDS = 1.6

VOICE = "en-IN-PrabhatNeural"
VOICE_RATE = "-7%"
VOICE_PITCH = "-2Hz"

CHAPTERS = [
    {
        "id": "chapter-1",
        "start": 0.00,
        "end": 0.21,
        "text": "Every city has its own rhythm. And in Mumbai, some flavours feel like home.",
    },
    {
        "id": "chapter-2",
        "start": 0.21,
        "end": 0.37,
        "text": "Step inside, and discover the warmth of a familiar tradition.",
    },
    {
        "id": "chapter-3",
        "start": 0.37,
        "end": 0.55,
        "text": "Freshly prepared, with the care and simplicity that make every bite special.",
    },
    {
        "id": "chapter-4",
        "start": 0.55,
        "end": 0.71,
        "text": "From the first sizzle on the tawa to the last bite on your plate.",
    },
    {
        "id": "chapter-5",
        "start": 0.71,
        "end": 0.85,
        "text": "And a cup of filter coffee to make the moment complete.",
    },
    {
        "id": "chapter-6",
        "start": 0.85,
        "end": 1.00,
        "text": "Mahalakshmi Cafe. A taste of tradition, a feeling of home.",
    },
]


def band_filter(x: np.ndarray, lo: float | None, hi: float | None, order: int = 3) -> np.ndarray:
    nyq = 0.5 * SR
    if lo is not None and hi is not None:
        sos = butter(order, [max(10.0, lo) / nyq, min(nyq * 0.96, hi) / nyq], btype="bandpass", output="sos")
    elif lo is not None:
        sos = butter(order, max(10.0, lo) / nyq, btype="highpass", output="sos")
    elif hi is not None:
        sos = butter(order, min(nyq * 0.96, hi) / nyq, btype="lowpass", output="sos")
    else:
        return x
    return sosfilt(sos, x, axis=-1).astype(np.float32)


def pink_noise(rng: np.random.Generator, n: int) -> np.ndarray:
    """Fast 1/f approximation in frequency domain."""
    white = rng.standard_normal(n).astype(np.float32)
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    scale = 1.0 / np.maximum(freqs, 18.0) ** 0.52
    scale[0] = 0.0
    out = np.fft.irfft(spec * scale, n=n).astype(np.float32)
    peak = np.max(np.abs(out)) + 1e-6
    return out / peak


def make_seamless_loop(stereo_extended: np.ndarray, loop_samples: int, xfade_samples: int) -> np.ndarray:
    """Equal-power wrap tail crossfade for click-free Web Audio looping."""
    body = stereo_extended[:, :loop_samples].copy()
    tail = stereo_extended[:, loop_samples : loop_samples + xfade_samples]
    t = np.linspace(0.0, np.pi * 0.5, xfade_samples, dtype=np.float32)[None, :]
    fade_in = np.sin(t)
    fade_out = np.cos(t)
    body[:, :xfade_samples] = body[:, :xfade_samples] * fade_in + tail * fade_out
    return np.clip(body, -0.95, 0.95).astype(np.float32)


def encode_stereo_mp3(stereo: np.ndarray, out_path: Path, bitrate: int = 160000) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(stereo, -0.98, 0.98)
    s16 = (pcm.T * 32767.0).astype(np.int16)  # shape (N, 2)
    interleaved = np.ascontiguousarray(s16.reshape(1, -1))

    with av.open(str(out_path), mode="w") as container:
        stream = container.add_stream("libmp3lame", rate=SR)
        stream.bit_rate = bitrate
        stream.layout = "stereo"

        chunk = 1152 * 16
        total_samples = stereo.shape[1]
        for start in range(0, total_samples, chunk):
            end = min(total_samples, start + chunk)
            seg = np.ascontiguousarray(s16[start:end].reshape(1, -1))
            frame = av.AudioFrame.from_ndarray(seg, format="s16", layout="stereo")
            frame.sample_rate = SR
            frame.pts = start
            for pkt in stream.encode(frame):
                container.mux(pkt)
        for pkt in stream.encode():
            container.mux(pkt)


def measure_audio_duration(path: Path) -> float:
    total_samples = 0
    sample_rate = SR
    with av.open(str(path), mode="r") as container:
        stream = next((s for s in container.streams if s.type == "audio"), None)
        if stream is None:
            return 0.0
        sample_rate = stream.rate or SR
        for frame in container.decode(stream):
            total_samples += frame.samples
    return round(total_samples / float(sample_rate), 3)


def generate_bed_street(rng: np.random.Generator) -> np.ndarray:
    n_ext = int((LOOP_SECONDS + XFADE_SECONDS) * SR)
    t = np.arange(n_ext, dtype=np.float32) / SR
    p_l = pink_noise(rng, n_ext)
    p_r = pink_noise(rng, n_ext)
    rumble = np.stack([band_filter(p_l, 38, 220), band_filter(p_r, 38, 220)]) * 0.42
    breeze = np.stack([band_filter(p_l, 260, 1100), band_filter(p_r, 260, 1100)]) * (
        0.10 + 0.04 * np.sin(2 * np.pi * 0.19 * t)[None, :]
    )

    # Gentle distant morning auto/taxi pass-bys and warm soft distant horn overtones
    passes = np.zeros((2, n_ext), dtype=np.float32)
    for center_s, width_s, pan in [(3.2, 1.4, -0.55), (8.6, 1.8, 0.50), (13.4, 1.3, -0.25)]:
        env = np.exp(-0.5 * ((t - center_s) / width_s) ** 2)
        eng = band_filter(pink_noise(rng, n_ext), 95, 340) * env * 0.24
        l_g = math_pan(pan)[0]
        r_g = math_pan(pan)[1]
        passes[0] += eng * l_g
        passes[1] += eng * r_g

    # Soft morning sparrow chirps subtly far away
    chirps = np.zeros((2, n_ext), dtype=np.float32)
    for chirp_t, base_f, pan in [(2.1, 3300, -0.6), (2.28, 3550, -0.6), (10.5, 3150, 0.65), (10.68, 3450, 0.65)]:
        idx = int(chirp_t * SR)
        dur = int(0.085 * SR)
        if idx + dur < n_ext:
            lt = np.arange(dur, dtype=np.float32) / SR
            env = np.sin(np.pi * lt / 0.085) ** 2
            sig = np.sin(2 * np.pi * (base_f + 450 * lt) * lt) * env * 0.025
            lg, rg = math_pan(pan)
            chirps[0, idx : idx + dur] += sig * lg
            chirps[1, idx : idx + dur] += sig * rg

    mix = (rumble + breeze + passes + chirps) * 0.62
    return make_seamless_loop(mix, int(LOOP_SECONDS * SR), int(XFADE_SECONDS * SR))


def generate_bed_hall(rng: np.random.Generator) -> np.ndarray:
    n_ext = int((LOOP_SECONDS + XFADE_SECONDS) * SR)
    t = np.arange(n_ext, dtype=np.float32) / SR
    p_l = pink_noise(rng, n_ext)
    p_r = pink_noise(rng, n_ext)

    # Rhythmic Udupi ceiling fan blade air shimmer (~2.65 Hz gentle pulse)
    fan_mod = 0.78 + 0.22 * np.sin(2 * np.pi * 2.65 * t)
    fan = np.stack([band_filter(p_l, 90, 480), band_filter(p_r, 90, 480)]) * fan_mod[None, :] * 0.22

    # Warm distant Udupi dining room murmur
    murmur_mod = 0.7 + 0.3 * np.sin(2 * np.pi * 0.35 * t + 0.8)
    murmur = np.stack([band_filter(p_l, 280, 950), band_filter(p_r, 280, 950)]) * murmur_mod[None, :] * 0.14

    # Delicate stainless steel tumbler & spoon clinks
    clinks = np.zeros((2, n_ext), dtype=np.float32)
    events = [(1.7, 2650, -0.45), (4.8, 3180, 0.55), (7.9, 2890, -0.3), (11.5, 3420, 0.4), (14.2, 2740, -0.5)]
    for pos_s, f0, pan in events:
        idx = int(pos_s * SR)
        dur = int(0.45 * SR)
        if idx + dur < n_ext:
            lt = np.arange(dur, dtype=np.float32) / SR
            ring = (
                0.65 * np.sin(2 * np.pi * f0 * lt) * np.exp(-lt * 18.0)
                + 0.35 * np.sin(2 * np.pi * f0 * 1.54 * lt) * np.exp(-lt * 26.0)
            ) * (1.0 - np.exp(-lt * 450.0)) * 0.045
            lg, rg = math_pan(pan)
            clinks[0, idx : idx + dur] += ring * lg
            clinks[1, idx : idx + dur] += ring * rg

    mix = (fan + murmur + clinks) * 0.72
    return make_seamless_loop(mix, int(LOOP_SECONDS * SR), int(XFADE_SECONDS * SR))


def generate_bed_kitchen(rng: np.random.Generator) -> np.ndarray:
    n_ext = int((LOOP_SECONDS + XFADE_SECONDS) * SR)
    t = np.arange(n_ext, dtype=np.float32) / SR
    w_l = rng.standard_normal(n_ext).astype(np.float32)
    w_r = rng.standard_normal(n_ext).astype(np.float32)

    # Organic tawa sizzle bed + bubbling sambar warmth
    sizzle_env = 0.65 + 0.35 * np.sin(2 * np.pi * 0.25 * t)
    sizzle = np.stack([band_filter(w_l, 1900, 7400), band_filter(w_r, 1900, 7400)]) * sizzle_env[None, :] * 0.14
    simmer = np.stack([band_filter(pink_noise(rng, n_ext), 180, 920), band_filter(pink_noise(rng, n_ext), 180, 920)]) * 0.18

    # Micro-oil droplet crackle pops
    crackles = np.zeros((2, n_ext), dtype=np.float32)
    pop_times = rng.uniform(0.05, LOOP_SECONDS + XFADE_SECONDS - 0.1, size=240)
    for pt in pop_times:
        idx = int(pt * SR)
        dur = int(0.018 * SR)
        lt = np.arange(dur, dtype=np.float32) / SR
        pop = rng.standard_normal(dur).astype(np.float32) * np.exp(-lt * 280.0) * rng.uniform(0.02, 0.08)
        pop = band_filter(pop, 2200, 7800)
        pan = rng.uniform(-0.45, 0.45)
        lg, rg = math_pan(pan)
        crackles[0, idx : idx + dur] += pop * lg
        crackles[1, idx : idx + dur] += pop * rg

    mix = (sizzle + simmer + crackles) * 0.62
    return make_seamless_loop(mix, int(LOOP_SECONDS * SR), int(XFADE_SECONDS * SR))


def generate_bed_coffee(rng: np.random.Generator) -> np.ndarray:
    n_ext = int((LOOP_SECONDS + XFADE_SECONDS) * SR)
    t = np.arange(n_ext, dtype=np.float32) / SR

    # Soft continuous steaming froth hiss
    steam = np.stack([band_filter(pink_noise(rng, n_ext), 1400, 5200), band_filter(pink_noise(rng, n_ext), 1400, 5200)]) * 0.08

    # Expressive davara-tumbler pouring arcs every ~4 seconds
    pours = np.zeros((2, n_ext), dtype=np.float32)
    for arc_t, dur_s, pan in [(1.2, 2.2, -0.15), (5.5, 2.4, 0.15), (10.0, 2.1, -0.10), (14.1, 2.2, 0.12)]:
        idx = int(arc_t * SR)
        dur = int(dur_s * SR)
        if idx + dur < n_ext:
            lt = np.arange(dur, dtype=np.float32) / SR
            env = np.sin(np.pi * lt / dur_s) ** 1.4
            bub = band_filter(rng.standard_normal(dur).astype(np.float32), 650, 2900)
            # Subtle upward pitch fill illusion
            fill_tone = band_filter(
                np.sin(2 * np.pi * (420.0 + 180.0 * (lt / dur_s)) * lt),
                350,
                1600,
            ) * 0.035
            pour_sig = (bub * 0.14 + fill_tone) * env
            lg, rg = math_pan(pan)
            pours[0, idx : idx + dur] += pour_sig * lg
            pours[1, idx : idx + dur] += pour_sig * rg

    mix = (steam + pours) * 0.68
    return make_seamless_loop(mix, int(LOOP_SECONDS * SR), int(XFADE_SECONDS * SR))


def generate_music_warm(rng: np.random.Generator) -> np.ndarray:
    """Warm, gentle South Indian tanpura-and-flute ambient underscore in C major/Kalyani feel."""
    n_ext = int((LOOP_SECONDS + XFADE_SECONDS) * SR)
    t = np.arange(n_ext, dtype=np.float32) / SR

    # Soft tanpura fifth drone (C3=130.81, G3=196.00, C4=261.63) with warm detune
    drone_freqs = [(130.81, 0.28), (131.05, 0.18), (196.00, 0.19), (261.63, 0.14), (392.00, 0.06)]
    drone = np.zeros(n_ext, dtype=np.float32)
    for freq, amp in drone_freqs:
        breath = 0.85 + 0.15 * np.sin(2 * np.pi * (0.12 + amp * 0.3) * t)
        drone += np.sin(2 * np.pi * freq * t) * breath * amp

    # Gentle sparse melodic notes (C4, D4, E4, G4, A4, C5) with soft lute/flute envelope
    melody_l = np.zeros(n_ext, dtype=np.float32)
    melody_r = np.zeros(n_ext, dtype=np.float32)
    notes = [
        (0.8, 329.63, 2.4, -0.25),   # E4
        (2.7, 392.00, 2.6, 0.20),    # G4
        (5.0, 440.00, 2.8, -0.15),   # A4
        (7.4, 392.00, 2.5, 0.25),    # G4
        (9.6, 329.63, 2.6, -0.20),   # E4
        (11.8, 293.66, 2.4, 0.15),   # D4
        (13.8, 261.63, 3.0, 0.00),   # C4
    ]
    for start_s, freq, dur_s, pan in notes:
        idx = int(start_s * SR)
        dur = int(dur_s * SR)
        if idx + dur < n_ext:
            lt = np.arange(dur, dtype=np.float32) / SR
            attack = 1.0 - np.exp(-lt * 10.0)
            decay = np.exp(-lt * 1.45)
            vib = 1.0 + 0.0022 * np.sin(2 * np.pi * 4.5 * lt)
            note = (
                0.78 * np.sin(2 * np.pi * freq * vib * lt)
                + 0.22 * np.sin(2 * np.pi * freq * 2.0 * lt) * np.exp(-lt * 2.2)
            ) * attack * decay * 0.22
            lg, rg = math_pan(pan)
            melody_l[idx : idx + dur] += note * lg
            melody_r[idx : idx + dur] += note * rg

    # Subtle room warmth so stereo image feels spacious, gently lowpassed below 2400 Hz to leave vocal pocket open
    raw = np.stack([drone * 0.34 + melody_l, drone * 0.34 + melody_r])
    warm = band_filter(raw, 45, 2200, order=2) * 0.65
    return make_seamless_loop(warm, int(LOOP_SECONDS * SR), int(XFADE_SECONDS * SR))


def math_pan(pan: float) -> tuple[float, float]:
    angle = (max(-1.0, min(1.0, pan)) + 1.0) * (np.pi / 4.0)
    return float(np.cos(angle)), float(np.sin(angle))


async def synthesize_narrations() -> list[dict]:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    out = []
    for i, ch in enumerate(CHAPTERS, start=1):
        mp3_path = AUDIO_DIR / f"narration_{i:02d}.mp3"
        comm = edge_tts.Communicate(
            ch["text"],
            VOICE,
            rate=VOICE_RATE,
            pitch=VOICE_PITCH,
        )
        await comm.save(str(mp3_path))
        dur = measure_audio_duration(mp3_path)
        size_kb = mp3_path.stat().st_size / 1024.0
        print(f"Generated {mp3_path.name}: {dur:.2f}s ({size_kb:.1f} KB)")
        out.append(
            {
                "id": ch["id"],
                "narration": f"/audio/{mp3_path.name}",
                "duration": dur,
                "start": ch["start"],
                "end": ch["end"],
            }
        )
    return out


def main() -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    chapters_meta = asyncio.run(synthesize_narrations())

    rng = np.random.default_rng(20261218)
    beds = {
        "street": generate_bed_street(rng),
        "hall": generate_bed_hall(rng),
        "kitchen": generate_bed_kitchen(rng),
        "coffee": generate_bed_coffee(rng),
    }
    for name, stereo in beds.items():
        path = AUDIO_DIR / f"bed_{name}.mp3"
        encode_stereo_mp3(stereo, path)
        print(f"Encoded {path.name}: {measure_audio_duration(path):.2f}s ({path.stat().st_size / 1024:.1f} KB)")

    music = generate_music_warm(rng)
    music_path = AUDIO_DIR / "music_warm.mp3"
    encode_stereo_mp3(music, music_path)
    print(f"Encoded {music_path.name}: {measure_audio_duration(music_path):.2f}s ({music_path.stat().st_size / 1024:.1f} KB)")

    manifest = {
        "ready": True,
        "duration": 42.0,
        "music": "/audio/music_warm.mp3",
        "beds": {
            "street": "/audio/bed_street.mp3",
            "hall": "/audio/bed_hall.mp3",
            "kitchen": "/audio/bed_kitchen.mp3",
            "coffee": "/audio/bed_coffee.mp3",
        },
        "chapters": chapters_meta,
    }
    manifest_path = AUDIO_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {manifest_path}")


if __name__ == "__main__":
    main()
