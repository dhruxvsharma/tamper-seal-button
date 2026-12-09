"""Draws the social preview (public/og.png) and the PNG app icons. Run: python scripts/make-images.py public (uses Windows fonts)."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = Path(sys.argv[1])
FONTS = Path("C:/Windows/Fonts")
SS = 4  # supersampling for smooth edges

INK = (229, 72, 77)
TILE = (22, 24, 29)


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient(size, stops, diagonal=True):
    """A diagonal multi-stop gradient image."""
    w, h = size
    img = Image.new("RGB", size)
    px = img.load()
    for y in range(h):
        for x in range(w):
            t = ((x / max(w - 1, 1)) + (y / max(h - 1, 1))) / 2 if diagonal else x / max(w - 1, 1)
            for i in range(len(stops) - 1):
                (t0, c0), (t1, c1) = stops[i], stops[i + 1]
                if t <= t1:
                    px[x, y] = lerp(c0, c1, (t - t0) / (t1 - t0) if t1 > t0 else 0)
                    break
            else:
                px[x, y] = stops[-1][1]
    return img


FOIL = [(0, (244, 245, 247)), (0.45, (201, 205, 212)), (0.7, (238, 240, 243)), (1, (174, 179, 187))]
BACK = [(0, (255, 255, 255)), (1, (223, 226, 231))]


def seal(w, h, r, fold):
    """The silver seal with its top-right corner peeled back over red, as an RGBA image."""
    W, H, R, F = w * SS, h * SS, r * SS, fold * SS
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, W - 1, H - 1), R, fill=INK + (255,))
    # Label body: rounded rect minus the folded corner.
    mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle((0, 0, W - 1, H - 1), R, fill=255)
    md.polygon([(W - F, 0), (W, 0), (W, F)], fill=0)
    img.paste(gradient((W // 8, H // 8), FOIL).resize((W, H)), (0, 0), mask)
    # The lifted corner, showing the paper's back.
    back = Image.new("L", (W, H), 0)
    ImageDraw.Draw(back).polygon([(W - F, 0), (W, F), (W - F + F * 0.12, F), (W - F, F * 0.88)], fill=255)
    back = back.filter(ImageFilter.GaussianBlur(SS * 0.4))
    img.paste(gradient((W // 8, H // 8), BACK).resize((W, H)), (0, 0), back)
    d.line([(W - F, 0), (W, F)], fill=(22, 24, 29, 70), width=max(SS, int(SS * w / 400)))
    return img, (W, H)


def padlock(draw, x, y, s, color):
    """A small padlock at (x, y) with body width s, in supersampled units."""
    bh = s * 0.82
    draw.rounded_rectangle((x, y, x + s, y + bh), s * 0.22, fill=color)
    sw = max(2, int(s * 0.2))
    draw.arc((x + s * 0.22, y - s * 0.55, x + s * 0.78, y + s * 0.15), 180, 360, fill=color, width=sw)
    draw.line([(x + s * 0.22 + sw / 2, y - s * 0.2), (x + s * 0.22 + sw / 2, y)], fill=color, width=sw)
    draw.line([(x + s * 0.78 - sw / 2, y - s * 0.2), (x + s * 0.78 - sw / 2, y)], fill=color, width=sw)


def icon(size, radius_share=0.234):
    """The app icon: dark tile, seal across it, padlock printed on the seal."""
    S = size * SS
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, S - 1, S - 1), int(S * radius_share), fill=TILE + (255,))
    sw, sh = round(size * 42 / 64), round(size * 24 / 64)
    s_img, _ = seal(sw, sh, max(1, round(size * 5 / 64)), round(size * 16 / 64))
    img.alpha_composite(s_img, (round(size * 11 / 64) * SS, round(size * 20 / 64) * SS))
    padlock(d, size * 17 / 64 * SS, size * 30.5 / 64 * SS, size * 9 / 64 * SS, (74, 79, 89, 255))
    return img.resize((size, size), Image.LANCZOS)


def og():
    w, h = 1200, 630
    W, H = w * SS, h * SS
    img = Image.new("RGBA", (W, H), (16, 18, 22, 255))
    d = ImageDraw.Draw(img)
    grid = (255, 255, 255, 6)
    for gx in range(0, W, 24 * SS):
        d.line([(gx, 0), (gx, H)], fill=grid, width=SS)
    for gy in range(0, H, 24 * SS):
        d.line([(0, gy), (W, gy)], fill=grid, width=SS)
    rail = (255, 255, 255, 30)
    for x in (72, w - 72):
        d.line([(x * SS, 0), (x * SS, H)], fill=rail, width=SS)
    for y in (64, h - 64):
        d.line([(0, y * SS), (W, y * SS)], fill=rail, width=SS)

    mono = ImageFont.truetype(str(FONTS / "consola.ttf"), 17 * SS)
    faint = (150, 156, 168, 255)
    d.text((96 * SS, 96 * SS), "FIG. 1 · LIVE SPECIMEN", font=mono, fill=faint)
    d.text(((w - 96) * SS, 96 * SS), "SERIAL 4213", font=mono, fill=faint, anchor="ra")

    # The specimen: a big seal with its padlock and label.
    sx, sy, sw, sh = 96, 184, 520, 120
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(((sx - 8) * SS, (sy + 14) * SS, (sx + sw + 8) * SS, (sy + sh + 26) * SS), 30 * SS, fill=(0, 0, 0, 150))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(18 * SS)))
    d.rounded_rectangle(((sx - 8) * SS, (sy - 8) * SS, (sx + sw + 8) * SS, (sy + sh + 8) * SS), 30 * SS, fill=(10, 11, 14, 255))
    s_img, _ = seal(sw, sh, 22, 64)
    img.alpha_composite(s_img, (sx * SS, sy * SS))
    padlock(d, (sx + 34) * SS, (sy + 46) * SS, 34 * SS, (74, 79, 89, 255))
    label = ImageFont.truetype(str(FONTS / "segoeuib.ttf"), 38 * SS)
    d.text(((sx + 92) * SS, (sy + sh / 2) * SS), "Peel to unlock", font=label, fill=(28, 30, 36, 255), anchor="lm")

    # Dimension line under it.
    dy = (sy + sh + 40) * SS
    dim = (120, 126, 138, 255)
    d.line([(sx * SS, dy), ((sx + sw) * SS, dy)], fill=dim, width=SS)
    for x in (sx, sx + sw):
        d.line([(x * SS, dy - 9 * SS), (x * SS, dy + 9 * SS)], fill=dim, width=SS)
    small = ImageFont.truetype(str(FONTS / "consola.ttf"), 18 * SS)
    tw = d.textlength("520 px", font=small)
    d.rectangle(((sx + sw / 2) * SS - tw / 2 - 10 * SS, dy - 12 * SS, (sx + sw / 2) * SS + tw / 2 + 10 * SS, dy + 12 * SS), fill=(16, 18, 22, 255))
    d.text(((sx + sw / 2) * SS, dy), "520 px", font=small, fill=dim, anchor="mm")

    # The marker note pointing at the corner.
    hand = ImageFont.truetype(str(FONTS / "segoepr.ttf"), 30 * SS)
    ink = (236, 112, 84, 255)
    d.text(((sx + sw + 30) * SS, (sy - 84) * SS), "grab this corner", font=hand, fill=ink)
    d.line([((sx + sw + 52) * SS, (sy - 40) * SS), ((sx + sw + 14) * SS, (sy - 4) * SS)], fill=ink, width=3 * SS)
    d.line([((sx + sw + 14) * SS, (sy - 4) * SS), ((sx + sw + 18) * SS, (sy - 20) * SS)], fill=ink, width=3 * SS)
    d.line([((sx + sw + 14) * SS, (sy - 4) * SS), ((sx + sw + 30) * SS, (sy - 6) * SS)], fill=ink, width=3 * SS)

    title = ImageFont.truetype(str(FONTS / "segoeuib.ttf"), 76 * SS)
    sub = ImageFont.truetype(str(FONTS / "segoeui.ttf"), 30 * SS)
    d.text((96 * SS, 448 * SS), "Tamper Seal Button", font=title, fill=(242, 243, 246, 255), anchor="ls")
    d.text((96 * SS, 500 * SS), "For the button nobody should press by accident.", font=sub, fill=(170, 176, 188, 255), anchor="ls")
    d.text((96 * SS, (h - 88) * SS), "React · Motion · Tailwind CSS · shadcn", font=mono, fill=faint, anchor="ls")
    d.text(((w - 96) * SS, (h - 88) * SS), "tamper-seal-button.vercel.app", font=mono, fill=faint, anchor="rs")
    return img.resize((w, h), Image.LANCZOS).convert("RGB")


OUT.mkdir(parents=True, exist_ok=True)
og().save(OUT / "og.png", optimize=True)
icon(180, 0).save(OUT / "apple-touch-icon.png", optimize=True)  # iOS rounds the corners itself.
icon(32).save(OUT / "favicon-32.png", optimize=True)
icon(192).save(OUT / "icon-192.png", optimize=True)
icon(512).save(OUT / "icon-512.png", optimize=True)
print("ok")
