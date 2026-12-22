#!/usr/bin/env python3
"""राशिज्ञान OG/Twitter शेयर इमेज (1200×630) – तीनों भाषाओं के लिए।

सिर्फ़ डेवलपर के लिए – साइट बिल्ड इस पर निर्भर नहीं है। ज़रूरत:
  - Python 3 + Pillow
  - pango-view (Pango/Cairo) – देवनागरी की सही शेपिंग के लिए
  - फ़ॉन्ट: Noto Serif/Sans Devanagari, Noto Serif/Sans (Latin),
    Noto Sans Symbols 2 (subsetted)

उपयोग:  python3 scripts/og-image.py
"""
import math
import os
import random
import shutil
import subprocess
import sys
import tempfile
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "assets")

W, H = 1200, 630          # अंतिम आकार
S = 2                     # सुपर-सैंपलिंग स्केल
GOLD = "#eab64a"
GOLD_2 = "#f3d27f"
CREAM = "#f6f1e6"
MUTED = "#b9b6c9"

FONT_DIRS = ["/system/fonts", "/usr/share/fonts/truetype/noto", "/usr/share/fonts"]
SYMBOLS_CANDIDATES = ["NotoSansSymbols-Regular-Subsetted2.ttf", "NotoSansSymbols2-Regular.ttf", "NotoSansSymbols-Regular.ttf"]
PV = shutil.which("pango-view") or "/data/user/0/ai.antigem/files/usr/bin/pango-view"

FOOT = "dheerajastroguru.pages.dev  ·  हिन्दी · English · Hinglish"

VARIANTS = {
    "og-image.png": {
        "title": "धीरज एस्ट्रो गुरु",
        "title_font": "Noto Serif Devanagari Bold",
        "tagline": "ज्योतिष, सरल भाषा में",
        "tagline_font": "Noto Sans Devanagari",
        "eyebrow": "भारत का सरल ज्योतिष",
        "ui_font": "Noto Sans Devanagari Medium",
        "pills": ["दैनिक राशिफल", "आज का पंचांग", "मुफ़्त कुंडली"],
    },
    "og-image-en.png": {
        "title": "Dheeraj Astro Guru",
        "title_font": "Noto Serif Bold",
        "tagline": "Astrology, in plain language",
        "tagline_font": "Noto Sans",
        "eyebrow": "SIMPLE JYOTISH FOR INDIA",
        "ui_font": "Noto Sans Medium",
        "pills": ["Daily Rashifal", "Panchang", "Free Kundli"],
    },
    "og-image-hinglish.png": {
        "title": "Dheeraj Astro Guru",
        "title_font": "Noto Serif Bold",
        "tagline": "Jyotish, simple bhasha me",
        "tagline_font": "Noto Sans",
        "eyebrow": "INDIA KA SIMPLE JYOTISH",
        "ui_font": "Noto Sans Medium",
        "pills": ["Aaj ka Rashifal", "Aaj ka Panchang", "Free Kundli"],
    },
}


def find_font(names):
    for d in FONT_DIRS:
        for n in names:
            p = os.path.join(d, n)
            if os.path.exists(p):
                return p
    raise SystemExit(f"फ़ॉन्ट नहीं मिला: {names}")


def text_png(tmp, name, text, font, color, px):
    """pango-view से पारदर्शी बैकग्राउंड पर शेप्ड टेक्स्ट; alpha bbox तक क्रॉप।"""
    raw = os.path.join(tmp, name + ".png")
    subprocess.run([PV, "-q", "--pixels", "--margin=40", "--background=transparent",
                    f"--foreground={color}", f"--font={font} {px}", f"--text={text}", "-o", raw], check=True)
    im = Image.open(raw).convert("RGBA")
    bbox = im.getbbox()
    return im.crop(bbox) if bbox else im


def make_background():
    w, h = W * S, H * S
    # कोनों से कोने तक गहरा नीला ग्रेडिएंट
    top, bottom = (11, 13, 42), (19, 22, 62)
    base = Image.new("RGB", (64, 64))
    px = base.load()
    for y in range(64):
        for x in range(64):
            t = (x * 0.35 + y * 0.65) / 63
            px[x, y] = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
    img = base.resize((w, h), Image.BICUBIC).convert("RGBA")

    # राशि-चक्र के पीछे गर्म सुनहरी चमक (गाढ़े से हल्के गोल छल्ले – कोई किनारा नहीं)
    cx, cy, r = int(0.795 * w), int(0.50 * h), int(0.50 * w)
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    steps = 56
    for i in range(steps, 0, -1):
        t = i / steps
        rad = int(r * 0.82 * t)
        alpha = int(34 * (1 - t) ** 2)
        if alpha > 0 and rad > 0:
            gd.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=(234, 182, 74, alpha))
    img.alpha_composite(glow)

    # तारे
    rnd = random.Random(19)
    stars = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(stars)
    for _ in range(110):
        x, y = rnd.randrange(w), rnd.randrange(h)
        rr = rnd.choice([1, 1, 1, 2, 2, 3]) * (S // 2 + 0.5)
        a = rnd.randrange(28, 135)
        col = (255, 238, 200, a) if rnd.random() < 0.3 else (255, 255, 255, a)
        sd.ellipse((x - rr, y - rr, x + rr, y + rr), fill=col)
    img.alpha_composite(stars)
    return img


def draw_wheel(img):
    w, h = img.size
    cx, cy, R = int(0.795 * w), int(0.50 * h), int(0.183 * w)   # 1x: केंद्र (954, 315), R≈220
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    gold = (234, 182, 74)

    def ring(r, width, alpha):
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(*gold, alpha), width=width)

    ring(R, 5, 200)
    ring(int(R * 0.84), 2, 110)
    ring(int(R * 0.315), 3, 170)
    ring(int(R * 0.30), 1, 80)

    # 12 दिशाएँ (स्पोक)
    for i in range(12):
        a = math.radians(i * 30 - 90)
        x1, y1 = cx + math.cos(a) * R * 0.34, cy + math.sin(a) * R * 0.34
        x2, y2 = cx + math.cos(a) * R * 0.84, cy + math.sin(a) * R * 0.84
        d.line((x1, y1, x2, y2), fill=(*gold, 70), width=2)
        # बाहरी रिंग पर छोटे बिंदु
        bx, by = cx + math.cos(a) * R * 0.92, cy + math.sin(a) * R * 0.92
        br = 5 * S
        d.ellipse((bx - br, by - br, bx + br, by + br), fill=(*gold, 185))

    # 12 राशि-चिह्न (मोनोक्रोम सुनहरे)
    sym_font = ImageFont.truetype(find_font(SYMBOLS_CANDIDATES), int(44 * S))
    syms = "♈♉♊♋♌♍♎♏♐♑♒♓"
    for i, ch in enumerate(syms):
        a = math.radians(i * 30 - 90 + 15)
        gx, gy = cx + math.cos(a) * R * 0.685, cy + math.sin(a) * R * 0.685
        bb = d.textbbox((0, 0), ch, font=sym_font)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        d.text((gx - tw / 2 - bb[0], gy - th / 2 - bb[1]), ch, font=sym_font, fill=(243, 210, 127, 245))

    img.alpha_composite(layer)

    # केंद्रीय स्वर्ण पहिया
    disc = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dd = ImageDraw.Draw(disc)
    rr = int(R * 0.30)
    for k in range(rr, 0, -2):
        t = k / rr
        col = (int(143 + (243 - 143) * t), int(95 + (210 - 95) * t), int(18 + (127 - 18) * t), 255)
        dd.ellipse((cx - k, cy - k, cx + k, cy + k), fill=col)
    # चार-कोणीय तारा (नीले रंग में)
    star_r = int(rr * 0.56)
    pts = []
    for i in range(8):
        a = math.radians(i * 45 - 90)
        rd = star_r if i % 2 == 0 else star_r * 0.30
        pts.append((cx + math.cos(a) * rd, cy + math.sin(a) * rd))
    dd.polygon(pts, fill=(11, 13, 42, 255))
    dd.ellipse((cx - star_r * 0.10, cy - star_r * 0.10, cx + star_r * 0.10, cy + star_r * 0.10), fill=(243, 210, 127, 255))
    img.alpha_composite(disc)


def render(cfg, out):
    img = make_background()
    draw_wheel(img)
    w, h = img.size

    with tempfile.TemporaryDirectory(prefix="rg-og-") as tmp:
        # टेक्स्ट रेंडरिंग (2x साइज़ में, फिर नीचे डाउनस्केल)
        title = text_png(tmp, "title", cfg["title"], cfg["title_font"], GOLD, 140 * S)
        tagline = text_png(tmp, "tag", cfg["tagline"], cfg["tagline_font"], CREAM, 36 * S)
        eyebrow = text_png(tmp, "eyebrow", cfg["eyebrow"], cfg["ui_font"], GOLD_2, 19 * S)
        foot = text_png(tmp, "foot", FOOT, "Noto Sans", MUTED, 17 * S)
        pills_txt = [
            text_png(tmp, "p" + str(i), txt, cfg["ui_font"], GOLD_2, 22 * S)
            for i, txt in enumerate(cfg["pills"])
        ]

        # टाइटल साइज़ को बाएँ कॉलम में फिट करें (1x में अधिकतम 560px)
        max_title_w = int(560 * S)
        if title.width > max_title_w:
            ratio = max_title_w / title.width
            title = title.resize((max_title_w, int(title.height * ratio)), Image.LANCZOS)

        x = int(70 * S)
        # ऊपरी ब्रांड पंक्ति: छोटा पहिया-चिह्न + eyebrow
        y = int(66 * S)
        mark_r = int(17 * S)
        mk = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        md = ImageDraw.Draw(mk)
        md.ellipse((x, y, x + mark_r * 2, y + mark_r * 2), outline=(234, 182, 74, 235), width=3 * S)
        md.ellipse((x + mark_r - 4 * S, y + mark_r - 4 * S, x + mark_r + 4 * S, y + mark_r + 4 * S), fill=(234, 182, 74, 255))
        img.alpha_composite(mk)
        img.alpha_composite(eyebrow, (x + mark_r * 2 + int(12 * S), y + (mark_r * 2 - eyebrow.height) // 2))

        # टाइटल (तय ऊँचाई के बॉक्स में लंबवत केंद्रित – तीनों भाषाएँ एक जैसी रहें)
        y_title = int(112 * S)
        title_box_h = int(148 * S)
        img.alpha_composite(title, (x - int(3 * S), y_title + max(0, (title_box_h - title.height) // 2)))
        # टैगलाइन
        y_tag = y_title + title_box_h + int(12 * S)
        img.alpha_composite(tagline, (x, y_tag))

        # पिल्स पंक्ति
        y_pill = y_tag + tagline.height + int(28 * S)
        pill_h = int(40 * S)
        pill_pad = int(17 * S)
        px = x
        for pt in pills_txt:
            pw = pt.width + pill_pad * 2
            pl = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            pd = ImageDraw.Draw(pl)
            pd.rounded_rectangle((px, y_pill, px + pw, y_pill + pill_h), radius=pill_h // 2,
                                 fill=(234, 182, 74, 26), outline=(234, 182, 74, 150), width=S + 1)
            img.alpha_composite(pl)
            img.alpha_composite(pt, (px + pill_pad, y_pill + (pill_h - pt.height) // 2))
            px += pw + int(10 * S)

        # नीचे की पंक्ति
        img.alpha_composite(foot, (x, int(562 * S)))

    final = img.convert("RGB").resize((W, H), Image.LANCZOS)
    final.save(out, "PNG", optimize=True)
    print(f"✓ {os.path.relpath(out, ROOT)} ({W}×{H}, {os.path.getsize(out) // 1024} KB)")


def main():
    if not os.path.exists(PV):
        raise SystemExit("pango-view नहीं मिला – देवनागरी शेपिंग के लिए ज़रूरी है।")
    os.makedirs(OUT_DIR, exist_ok=True)
    for name, cfg in VARIANTS.items():
        render(cfg, os.path.join(OUT_DIR, name))


if __name__ == "__main__":
    main()
