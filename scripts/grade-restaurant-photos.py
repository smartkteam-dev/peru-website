#!/usr/bin/env python3
"""Crop, tone-grade and export restaurant and café photos for the site.

Restaurants: reads photos-inbox/Lima/Restaurants/, writes public/images/restaurants/<listing-id>.webp.
Cafés:       reads photos-inbox/Lima/Cafes/,       writes public/images/cafes/<listing-id>.webp.
All output is 4:3 WebP. Re-run after changing a setting below.

    python3 scripts/grade-restaurant-photos.py                     # all restaurant photos
    python3 scripts/grade-restaurant-photos.py maido               # one restaurant photo
    python3 scripts/grade-restaurant-photos.py --cafes             # all café photos
    python3 scripts/grade-restaurant-photos.py --cafes monotono    # one café photo
    python3 scripts/grade-restaurant-photos.py --history           # history timeline photos (portrait 4:5)

Per photo:
  trim   = (left, top, right, bottom) fractions cut off first (borders, a stray table edge)
  focal  = (x, y) fractions: the point the 4:3 crop is centred on
  exp    = exposure multiplier           sh  = shadow lift (0 to 1)
  hl     = highlight recovery (0 to 1)   con = contrast S-curve strength (0 to 1)
  sat    = saturation multiplier         warm = +warmer / -cooler (about -0.05 to 0.05)
  sharp  = unsharp-mask strength in percent
"""
import os
import sys
from PIL import Image, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'photos-inbox', 'Lima', 'Restaurants')
OUT = os.path.join(ROOT, 'public', 'images', 'restaurants')
CAFE_SRC = os.path.join(ROOT, 'photos-inbox', 'Lima', 'Cafes')
CAFE_OUT = os.path.join(ROOT, 'public', 'images', 'cafes')
HIST_SRC = os.path.join(ROOT, 'photos-inbox', 'History')
HIST_OUT = os.path.join(ROOT, 'public', 'images', 'history')
MAX_W = 1400  # never upscale beyond the source

PHOTOS = {
    'astrid-y-gaston': dict(file='Astrid y gaston_01.jpg', trim=(0.012, 0.012, 0.015, 0.012), focal=(0.5, 0.52), exp=1.04, sh=0.28, hl=0.18, con=0.28, sat=1.0, warm=-0.035, sharp=70),
    'central-lima':    dict(file='Central_01.jpg',         trim=(0, 0, 0, 0),                 focal=(0.5, 0.5),  exp=1.0,  sh=0.0,  hl=0.12, con=0.18, sat=1.0, warm=0.0,    sharp=60),
    'cosme':           dict(file='Cosme_01.jpg',           trim=(0, 0, 0, 0),                 focal=(0.6, 0.55), exp=1.0,  sh=0.15, hl=0.22, con=0.2,  sat=1.04, warm=0.0,   sharp=45),
    'kjolle':          dict(file='Kjolle_01.jpg',          trim=(0, 0, 0, 0),                 focal=(0.5, 0.53), exp=1.03, sh=0.12, hl=0.1,  con=0.32, sat=1.08, warm=0.0,   sharp=70),
    'la-mar-cebicheria': dict(file='La mar_01.jpg',        trim=(0, 0, 0, 0),                 focal=(0.5, 0.5),  exp=1.05, sh=0.2,  hl=0.12, con=0.26, sat=1.06, warm=0.0,   sharp=60),
    'maido':           dict(file='Maido_01.jpg',           trim=(0, 0, 0, 0),                 focal=(0.5, 0.5),  exp=1.06, sh=0.5,  hl=0.1,  con=0.22, sat=1.08, warm=0.02,  sharp=60),
    'mayta':           dict(file='Mayta_01.jpg',           trim=(0, 0, 0, 0),                 focal=(0.5, 0.68), exp=1.07, sh=0.55, hl=0.1,  con=0.22, sat=1.1,  warm=0.0,   sharp=50),
    'merito':          dict(file='Merito_01.jpg',          trim=(0, 0, 0, 0.2),              focal=(0.5, 0.5),  exp=1.08, sh=0.38, hl=0.12, con=0.32, sat=1.05, warm=-0.02, sharp=80),
    'rafael':          dict(file='Rafael_01.jpg',          trim=(0, 0, 0, 0),                 focal=(0.5, 0.5),  exp=0.97, sh=0.0,  hl=0.5,  con=0.32, sat=1.05, warm=0.0,   sharp=60),
    'cala-barranco':   dict(file='Cala_01.jpg',            trim=(0, 0, 0, 0),                 focal=(0.5, 0.5),  exp=1.04, sh=0.3,  hl=0.1,  con=0.2,  sat=1.0,  warm=0.0,   sharp=60),
    'canta-rana':      dict(file='Canta Rana_01.jpg',      trim=(0, 0, 0, 0),                 focal=(0.5, 0.5),  exp=1.0,  sh=0.1,  hl=0.15, con=0.2,  sat=1.06, warm=0.01,  sharp=55),
    'huaca-pucllana-restaurante': dict(file='Huaca Pucllana_01.jpg', trim=(0, 0, 0, 0),       focal=(0.5, 0.66),  exp=1.04, sh=0.3,  hl=0.15, con=0.2,  sat=1.05, warm=0.0,   sharp=60),
    'la-rosa-nautica': dict(file='La Rosa Nautica_01.jpg', trim=(0, 0, 0, 0),                 focal=(0.5, 0.45),  exp=0.98, sh=0.1,  hl=0.3,  con=0.25, sat=1.08, warm=0.0,   sharp=55),
    'barra-maretazo':  dict(file='Barra maretazo_01.jpg',  trim=(0.014, 0.022, 0.014, 0.022), focal=(0.55, 0.5), exp=1.02, sh=0.2,  hl=0.15, con=0.3,  sat=1.08, warm=0.01,  sharp=70),
    'fernandini':      dict(file='Fernandini_01.jpg',      trim=(0, 0, 0, 0),                 focal=(0.5, 0.54),  exp=1.05, sh=0.35, hl=0.1,  con=0.2,  sat=1.05, warm=0.0,   sharp=55),
}

# Café photos: same settings as above. Add a line per file dropped into photos-inbox/Lima/Cafes/,
# keyed by the listing id, e.g.
#   'monotono': dict(file='Monotono_01.jpg', trim=(0, 0, 0, 0), focal=(0.5, 0.5), exp=1.0, sh=0.2, hl=0.15, con=0.2, sat=1.0, warm=0.0, sharp=60),
CAFE_PHOTOS = {
}

# History timeline photos, keyed by the id in src/data/history.json. Cropped to portrait 4:5 (ratio below).
HISTORY_PHOTOS = {
    'caral':        dict(file='caral_01.jpg',                     trim=(0, 0, 0, 0), focal=(0.52, 0.55), exp=1.02, sh=0.15, hl=0.18, con=0.18, sat=0.96, warm=0.01,  sharp=55),
    'nazca-moche':  dict(file='naza lines_01.jpeg',               trim=(0, 0, 0, 0), focal=(0.6, 0.5),  exp=1.0,  sh=0.08, hl=0.16, con=0.16, sat=0.94, warm=0.0,   sharp=45),
    'inca-rise':    dict(file='Tawantinsuyu_01.jpg',              trim=(0, 0, 0, 0), focal=(0.52, 0.5), exp=1.0,  sh=0.12, hl=0.2,  con=0.16, sat=0.94, warm=0.0,   sharp=50),
    'cajamarca':    dict(file='The Last Inca Kingdom_01.jpeg',    trim=(0, 0, 0, 0), focal=(0.36, 0.5), exp=1.0,  sh=0.05, hl=0.12, con=0.12, sat=0.92, warm=0.0,   sharp=40),
}
RATIOS = {'restaurants': (4, 3), 'cafes': (4, 3), 'history': (4, 5)}


def tone_lut(exp, sh, hl, con):
    """One 256-entry curve: exposure, shadow lift, highlight recovery, S-curve contrast."""
    lut = []
    for i in range(256):
        y = min(1.0, (i / 255.0) * exp)
        y += sh * 0.9 * y * (1 - y) ** 2          # lifts the shadows, leaves pure black alone
        y -= hl * 0.9 * y * y * (1 - y)           # pulls highlights back, leaves pure white alone
        s = y * y * (3 - 2 * y)                   # smoothstep S-curve
        y += con * (s - y)
        lut.append(int(max(0.0, min(1.0, y)) * 255 + 0.5))
    return lut


def process(name, c, src=SRC, out=OUT, ratio=(4, 3), max_w=MAX_W, quality=84):
    im = Image.open(os.path.join(src, c['file'])).convert('RGB')
    W, H = im.size
    l, t, r, b = c['trim']
    im = im.crop((int(W * l), int(H * t), int(W * (1 - r)), int(H * (1 - b))))
    W, H = im.size

    # Largest 4:3 window that fits, centred on the focal point and kept inside the frame.
    rw, rh = ratio
    cw = min(W, int(H * rw / rh))
    ch = int(cw * rh / rw)
    cx = int(W * c['focal'][0] - cw / 2)
    cy = int(H * c['focal'][1] - ch / 2)
    cx = max(0, min(W - cw, cx))
    cy = max(0, min(H - ch, cy))
    im = im.crop((cx, cy, cx + cw, cy + ch))

    lut = tone_lut(c['exp'], c['sh'], c['hl'], c['con'])
    im = im.point(lut * 3)
    r_, g_, b_ = im.split()
    w = c['warm']
    r_ = r_.point(lambda v: min(255, int(v * (1 + w))))
    b_ = b_.point(lambda v: min(255, int(v * (1 - w))))
    im = Image.merge('RGB', (r_, g_, b_))
    im = ImageEnhance.Color(im).enhance(c['sat'])

    out_w = min(max_w, im.size[0])
    out_h = int(out_w * rh / rw)
    im = im.resize((out_w, out_h), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.1, percent=c['sharp'], threshold=2))

    os.makedirs(out, exist_ok=True)
    dest = os.path.join(out, name + '.webp')
    im.save(dest, 'WEBP', quality=quality, method=6)
    print(f'{name}: {out_w}x{out_h}, {os.path.getsize(dest) // 1024} KB')


if __name__ == '__main__':
    args = sys.argv[1:]
    ratio, max_w, quality = RATIOS['restaurants'], MAX_W, 84
    if args and args[0] == '--cafes':
        table, src, out, args, ratio = CAFE_PHOTOS, CAFE_SRC, CAFE_OUT, args[1:], RATIOS['cafes']
    elif args and args[0] == '--history':
        table, src, out, args, ratio = HISTORY_PHOTOS, HIST_SRC, HIST_OUT, args[1:], RATIOS['history']
        max_w, quality = 720, 74  # portrait, shown about 320px wide; keep them light for the home page
    else:
        table, src, out = PHOTOS, SRC, OUT
    wanted = args or list(table)
    if not wanted:
        print('No photos configured yet for this set.')
    for n in wanted:
        process(n, table[n], src, out, ratio, max_w, quality)
