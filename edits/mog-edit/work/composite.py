"""Starter shot: put Marlon (cut-out photo) behind the friend in the 9 s clip, at the clip's own resolution so the
softness, colour and grain match. Layers: clip frame -> Marlon's soft shadow on the wall -> Marlon -> friend (per-frame matte).
usage: python3 composite.py first_frame last_frame out_dir [--test]"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__))
f0, f1, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
os.makedirs(out, exist_ok=True)
# Marlon: crop head + chest (stop above the lifted shirt), grade to the warm, soft room light
M = Image.open(f"{D}/stills/marlon-cut.png").convert("RGBA")
CROP_Y, FACE_X, FACE_W = 990, 521, 300          # in the 2x-upscaled photo
FX, FW, BOTTOM = float(os.environ.get("FX", 276)), float(os.environ.get("FW", 96)), 404  # target in clip pixels (4 px below the crop so the sway never lifts his edge into view)
s = FW / FACE_W
M = M.crop((0, 0, M.width, CROP_Y)).resize((round(M.width * s), round(CROP_Y * s)), Image.LANCZOS)
a = np.asarray(M).astype(np.float32) / 255
rgb, al = a[..., :3], a[..., 3:]
rgb = (rgb - 0.45) * 0.9 + 0.45                  # flatter: flash -> soft room light
rgb = rgb * np.array([1.05, 0.99, 0.86]) * 0.97  # warm wall bounce
rgb = np.clip(rgb, 0, 1)
side = np.linspace(0.92, 1.04, rgb.shape[1])[None, :, None]  # window light from the right
rgb = np.clip(rgb * side, 0, 1)
M = Image.fromarray((np.concatenate([rgb, al], 2) * 255).astype(np.uint8), "RGBA").filter(ImageFilter.GaussianBlur(0.7))
M.putalpha(M.split()[3].filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6)))  # eat the white rim
mx, my = round(FX - FACE_X * s), BOTTOM - M.height
# soft shadow on the wall, thrown left (light comes from the curtains on the right)
sh = Image.new("L", M.size, 0); sh.paste(M.split()[3]); sh = sh.filter(ImageFilter.GaussianBlur(9))
rng = np.random.default_rng(3)
EYES = (473.5, 350.0)  # midpoint of Marlon's eyes in the upscaled photo; the MOGGED bar in MogEdit.tsx tracks it
track = []
for f in range(f0, f1 + 1):
    fr = Image.open(f"{D}/frames/f{f:04d}.png").convert("RGBA")
    dark = Image.new("RGBA", fr.size, (40, 28, 14, 0)); dark.putalpha(Image.new("L", fr.size, 0))
    shl = Image.new("L", fr.size, 0); shl.paste(sh, (mx - 14, my + 6)); shl = shl.point(lambda v: int(v * 0.30))
    dark.putalpha(shl); fr = Image.alpha_composite(fr, dark)
    k = f - f0  # a photo frozen for 8 s reads as a sticker: give Marlon a slow sway and breath
    ang = 0.7 * np.sin(2 * np.pi * k / 96) + 0.25 * np.sin(2 * np.pi * k / 41)
    dy = 0.9 * np.sin(2 * np.pi * k / 72 + 1.0)
    Mf = M.rotate(ang, resample=Image.BICUBIC, center=(M.width * 0.42, M.height), translate=(0, dy))
    fr.alpha_composite(Mf, (mx, my))
    th = np.radians(ang); cx, cy = M.width * 0.42, M.height; ex, ey = EYES[0] * s - cx, EYES[1] * s - cy
    track.append([round(mx + cx + ex * np.cos(th) + ey * np.sin(th), 2), round(my + cy - ex * np.sin(th) + ey * np.cos(th) + dy, 2)])
    mp = f"{D}/matte/f{f:04d}.png"
    if os.path.exists(mp):
        fg = Image.open(mp).convert("RGBA"); fr = Image.alpha_composite(fr, fg)
    o = np.asarray(fr.convert("RGB")).astype(np.float32)
    o += rng.normal(0, 2.2, o.shape[:2])[..., None]  # shared grain over both layers
    Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(f"{out}/c{f - f0:04d}.png")
import json
json.dump(track, open(f"{D}/../src/marlon_eyes.json", "w"))
print("marlon box", mx, my, M.size, "eyes at frame 0", track[0])
