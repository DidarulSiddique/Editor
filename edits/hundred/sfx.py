#!/usr/bin/env python3
"""Sound design for "He killed 100 people": no instruments (an Islamic reminder), only atmosphere and effects:
desert wind, parchment and quill, counter ticks, candle crackle, the sword, the candle going out, low impacts, footsteps,
a body falling, airy light for the angels of mercy and a low rumble for the angels of punishment. Ducked under the voice.
Writes public/sfx.wav (48 kHz stereo, 55.5 s)."""
import subprocess
import numpy as np
import soundfile as sf
SR = 48000; END = 55.5; N = int(END * SR)
rng = np.random.default_rng(11)
t_all = np.arange(N) / SR
def lp(x, a):
    x = np.asarray(x, float); k = int(min(len(x), 7 / a)); h = a * (1 - a) ** np.arange(k); m = len(x) + k; L = 1 << (m - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(h, L), L)[: len(x)]
hp = lambda x: x - lp(x, 0.05)
noise = lambda n: rng.standard_normal(n)
def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
out = np.zeros(N); bed = np.zeros(N)
def add(t, s, g=1.0, to=None):
    to = out if to is None else to; i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(s)); to[i:j] += s[: j - i] * g
def whoosh(d=0.6, g=0.2):
    n = int(d * SR); k = 8; x = noise(n)
    y = np.concatenate([lp(c, a) for c, a in zip(np.array_split(x, k), np.linspace(0.02, 0.2, k))])
    return y / (np.abs(y).max() + 1e-9) * np.sin(np.linspace(0, np.pi, n)) ** 1.6 * g
def boom(g=0.6, f0=48, d=2.2):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f0 * np.exp(-t * 1.6) + f0 * 0.55) * t) * env(n, 0.006, 0.7) + lp(noise(n), 0.05) * env(n, 0.003, 0.12) * 0.5) * g
def tick(g=0.12):
    n = int(0.03 * SR); return hp(noise(n)) * env(n, 0.0005, 0.004) * g
def crunch(g=0.16):
    n = int(0.16 * SR); x = lp(noise(n), 0.25) * env(n, 0.004, 0.05); return x / (np.abs(x).max() + 1e-9) * g
def scratch(d, g=0.05):
    n = int(d * SR); x = hp(noise(n)); m = (np.abs(np.sin(np.linspace(0, d * 2 * np.pi * 7, n))) ** 3)
    return x * m * g
def rustle(d=0.5, g=0.12):
    n = int(d * SR); x = lp(noise(n), 0.4) * (0.5 + 0.5 * rng.random(n) ** 6); return x / (np.abs(x).max() + 1e-9) * np.sin(np.linspace(0, np.pi, n)) * g
def crackle(d, g=0.035):
    n = int(d * SR); x = np.zeros(n)
    for _ in range(int(d * 22)):
        i = rng.integers(0, n - 300); x[i:i + 300] += hp(noise(300)) * env(300, 0.0005, 0.002) * rng.random()
    return x * g + lp(noise(n), 0.03) * g * 0.5
def air(d, g=0.08, bright=0.35):  # airy shimmer: band-limited noise that breathes (mercy)
    n = int(d * SR); x = lp(hp(noise(n)), bright); t = np.arange(n) / SR
    return x / (np.abs(x).max() + 1e-9) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)) * np.sin(np.linspace(0, np.pi, n)) ** 0.6 * g
def rumble(d, g=0.18):  # low, unsettled (punishment)
    n = int(d * SR); x = lp(noise(n), 0.004); t = np.arange(n) / SR
    return x / (np.abs(x).max() + 1e-9) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t + np.pi)) * np.sin(np.linspace(0, np.pi, n)) ** 0.6 * g
def puff(g=0.25):
    n = int(0.35 * SR); x = lp(noise(n), 0.08) * env(n, 0.01, 0.08); return x / (np.abs(x).max() + 1e-9) * g
def swish(d=0.35, g=0.3, up=True):
    n = int(d * SR); x = noise(n); k = 6
    y = np.concatenate([lp(c, a) for c, a in zip(np.array_split(x, k), (np.linspace(0.05, 0.6, k) if up else np.linspace(0.6, 0.05, k)))])
    return y / (np.abs(y).max() + 1e-9) * env(n, d * 0.6, d * 0.25) * g
def thud(g=0.5):
    n = int(0.5 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 70 * np.exp(-t * 6) * t) * env(n, 0.002, 0.09) + lp(noise(n), 0.1) * env(n, 0.001, 0.05) * 0.8) * g

# --- wind bed for the whole piece (gusting), quieter indoors ---
wind = lp(noise(N), 0.006); wind /= np.abs(wind).max()
gust = 0.55 + 0.45 * np.sin(2 * np.pi * t_all / 7.3) * np.sin(2 * np.pi * t_all / 3.1 + 1)
indoor = (t_all > 10.85) & (t_all < 19.5)
bed += wind * gust * np.where(indoor, 0.25, 1.0) * 0.20
add(10.85, crackle(6.9), to=bed)
# --- events ---
add(0.0, boom(0.55, 44))
for t in [4.6, 8.1, 10.85, 19.5, 23.6, 27.75, 31.6, 33.0, 34.3, 38.6, 40.5, 44.4, 48.9, 51.7]:
    add(t - 0.25, whoosh(0.55, 0.14))
add(4.6, rustle(0.6, 0.16)); add(5.15, scratch(2.2)); add(7.47, thud(0.4))
for i in range(28):  # counter 1→99, accelerating
    add(8.66 + 1.2 * (i / 28) ** 0.6, tick(0.09))
add(9.86, boom(0.25, 70, 1.0))
add(16.25, swish(0.5, 0.18, True)); add(16.8, swish(0.28, 0.34, False))
add(17.37, puff(0.3))
add(18.66, boom(0.7, 40, 2.8))
add(26.6, air(2.4, 0.07, 0.45))
add(28.95, whoosh(1.5, 0.12))
for i in range(6):
    add(31.62 + i * 0.226, crunch(0.15 + 0.03 * (i % 2)))
add(33.14, boom(0.45, 46, 2.4)); add(33.62, thud(0.55))
add(34.45, air(4.1, 0.10, 0.5)); add(34.45, rumble(4.1, 0.26))
for i in range(10):  # measuring tape
    add(38.88 + i * 0.12, tick(0.07))
add(43.56, boom(0.35, 60, 1.6)); add(43.5, air(3.2, 0.11, 0.55))
add(44.5, air(4.3, 0.05, 0.4)); add(51.7, boom(0.3, 52, 2.0))
# --- duck the bed under the voice ---
v, vsr = sf.read("public/voice.wav", dtype="float32")
if v.ndim > 1: v = v.mean(1)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "public/voice.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32); vo = np.zeros(N); vo[: min(N, len(v))] = v[:N]
e = np.sqrt(lp(vo ** 2, 0.0008).clip(0)); e /= e.max() + 1e-9
duck = 1 - 0.55 * np.clip(e * 3, 0, 1)
mix = out + bed * duck
fade = np.ones(N); fade[-int(0.4 * SR):] = np.linspace(1, 0, int(0.4 * SR))
mix *= fade
st = np.stack([mix * 0.98, np.roll(mix, int(0.004 * SR))], 1)  # a little width
sf.write("public/sfx.wav", (st / max(1.0, np.abs(st).max() * 1.05)).astype(np.float32), SR)
print("sfx peak", round(float(np.abs(st).max()), 3), "len", round(N / SR, 2))
