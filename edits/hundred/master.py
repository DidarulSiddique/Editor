#!/usr/bin/env python3
"""Master the render's audio: gain to -14 LUFS, then a look-ahead peak limiter run at 4x the sample rate (so it catches
true peaks) with a -2 dBFS ceiling, leaving room for AAC overshoot. usage: python3 master.py in.mp4 out.wav"""
import re, subprocess, sys
import numpy as np
src, dst = sys.argv[1:3]
R = 192000
lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-i", src, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vn", "-ac", "2", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64) * 10 ** ((-14 - lufs) / 20)
ceil = 10 ** (-2 / 20)
need = np.minimum(1.0, ceil / np.maximum(np.abs(x).max(1), 1e-9))
B = int(0.001 * R)  # 1 ms blocks; each block takes the worst of itself and its neighbours (look-ahead), then releases smoothly
nb = len(need) // B + 1
blk = np.ones(nb); blk[: len(need) // B] = need[: (len(need) // B) * B].reshape(-1, B).min(1); blk[-1] = need[(len(need) // B) * B:].min() if len(need) % B else 1
blk = np.minimum(blk, np.minimum(np.r_[blk[1:], 1], np.r_[1, blk[:-1]]))
blk = np.minimum(blk, np.r_[blk[2:], 1, 1])
rel = np.empty(nb); g = 1.0
for i in range(nb):
    g = blk[i] if blk[i] < g else g + (blk[i] - g) * 0.02  # ~50 ms release
    rel[i] = g
gain = np.interp(np.arange(len(need)), np.arange(nb) * B + B / 2, rel)
y = x * gain[:, None]
y = np.clip(y, -ceil, ceil)
fi = int(0.015 * R); y[:fi] *= np.linspace(0, 1, fi)[:, None]  # an abrupt first sample makes the AAC encoder overshoot
p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "-", "-af", "aresample=48000:resampler=soxr", "-c:a", "pcm_f32le", dst],
                   input=y.astype(np.float32).tobytes(), check=True)
print(f"in {lufs:.1f} LUFS -> gain {(-14 - lufs):+.1f} dB, max reduction {20 * np.log10(gain.min()):.1f} dB")
