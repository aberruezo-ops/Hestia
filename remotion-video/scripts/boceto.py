# Foto real a dibujo a lápiz que se tiñe de acuarela. Uso: boceto.py <carpeta_salida> <logo.png> (<foto> <pasos> <centrado_vertical>)...
# Luego: ffmpeg -framerate 12 -i salida/f%04d.png -vf fps=24,format=yuv420p out.mp4
import sys, numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageEnhance
out, logo = sys.argv[1], sys.argv[2]
scenes = [(sys.argv[i], int(sys.argv[i + 1]), float(sys.argv[i + 2])) for i in range(3, len(sys.argv), 3)]  # foto, pasos, centrado vertical
W, H = 1280, 720
def smooth(scale, seed):
    r = np.random.default_rng(seed)
    g = (r.random((H // scale + 2, W // scale + 2)) * 255).astype(np.uint8)
    return np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC), dtype=np.float32) / 255
paper = np.clip(0.95 + 0.04 * smooth(3, 1) + 0.03 * smooth(90, 2), 0, 1)[..., None]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lg = Image.open(logo).convert('RGBA').resize((110, 110), Image.LANCZOS)
n = 0
for si, (src, steps, cy) in enumerate(scenes):
    im = ImageOps.fit(Image.open(src).convert('RGB'), (W, H), Image.LANCZOS, centering=(0.5, cy))
    g = ImageOps.grayscale(im)
    inv = ImageOps.invert(g).filter(ImageFilter.GaussianBlur(8))
    ga, ia = np.asarray(g, np.float32), np.asarray(inv, np.float32)
    sk = np.clip(ga * 255 / (255 - ia + 1), 0, 255) / 255
    sk = np.clip((sk - 0.72) / 0.28, 0, 1) ** 1.1
    sk = (0.42 + 0.58 * sk)[..., None]
    wi = ImageEnhance.Color(ImageEnhance.Contrast(im.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(4))).enhance(1.05)).enhance(1.4)
    w = np.asarray(wi, np.float32) / 255
    w[..., 2] *= 1.07; w[..., 0] *= 0.98
    w = np.clip(0.34 + 0.66 * w, 0, 1)
    w = np.roll(w, (5, -4), axis=(0, 1)) * (0.96 + 0.04 * smooth(90, 3 + si)[..., None])
    fa = xx / W * 0.65 + yy / H * 0.15 + 0.35 * smooth(60, 4 + si)
    fa = (fa - fa.min()) / (fa.max() - fa.min())
    cx = [(0.2, 0.7), (0.65, 0.35), (0.85, 0.8)] if si % 2 == 0 else [(0.8, 0.3), (0.3, 0.6), (0.1, 0.2)]
    d = np.min([np.hypot((xx / W - a) * 1.6, (yy / H - b)) for a, b in cx], axis=0)
    fb = d * 0.9 + 0.22 * smooth(170, 5 + si)
    fb = (fb - fb.min()) / (fb.max() - fb.min())
    for s in range(steps):
        ta = np.clip(s / (steps * 0.36), 0, 1) * 1.15
        tb = np.clip((s - steps * 0.3) / (steps * 0.42), 0, 1) * 1.15
        ma = np.clip((ta - fa) * 14, 0, 1)[..., None]
        mb = np.clip((tb - fb) * 10, 0, 1)[..., None]
        rim = np.clip(1 - np.abs(tb - fb) * 22, 0, 1)[..., None] * (tb < 1.1) * 0.05
        img = np.clip(paper * (1 - ma * (1 - sk)) * ((1 - mb) + mb * w - rim), 0, 1)
        out_f = steps - s
        if si < len(scenes) - 1 and out_f <= 3:                 # el papel se lleva la imagen
            k = (4 - out_f) / 4; img = img * (1 - k) + paper * k
        pil = Image.fromarray((img * 255).astype(np.uint8))
        if si == len(scenes) - 1 and s > steps * 0.7:
            a = np.clip((s - steps * 0.7) / 6, 0, 1)
            l2 = lg.copy(); l2.putalpha(l2.getchannel('A').point(lambda v: int(v * a))); pil.paste(l2, (W - 150, H - 150), l2)
        pil.save(f'{out}/f{n:04d}.png'); n += 1
print(n, 'pasos')
