#!/usr/bin/env python3
"""Offline low-poly mesh sprite renderer (Concept A, v8.0 a5).

Software renderer: meshes are vertices+faces (boxes/prisms/cones/
cylinders/faceted spheres) with procedural painted textures,
directional+ambient lighting, bevels, soft contact shadows and
warm glow, supersampled then downscaled for AA. Deterministic:
same input -> same pixels (seeded hash noise only).
"""
import math
from PIL import Image, ImageDraw, ImageFilter

SS = 3  # supersample factor


def hx(c):
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def shade(c, f, a=255):
    if isinstance(c, str):
        c = hx(c)
    return tuple(max(0, min(255, int(v * f))) for v in c[:3]) + (a,)


def mix(c1, c2, t, a=255):
    if isinstance(c1, str):
        c1 = hx(c1)
    if isinstance(c2, str):
        c2 = hx(c2)
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)) + (a,)


def hash2(a, b):
    h = math.sin(a * 127.1 + b * 311.7) * 43758.5453
    return h - math.floor(h)


class Canvas:
    """Supersampled RGBA canvas; coordinates in final sprite px."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.img = Image.new('RGBA', (w * SS, h * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.img, 'RGBA')

    def P(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def _alpha(self, fill, bbox, draw_fn):
        """bbox in unit coords; draw_fn(d, ox, oy) with px offset."""
        if isinstance(fill, str):
            fill = shade(fill, 1)
        if len(fill) > 3 and fill[3] < 255:
            x0 = max(0, int(bbox[0] * SS) - SS * 2)
            y0 = max(0, int(bbox[1] * SS) - SS * 2)
            x1 = min(self.img.width, int(bbox[2] * SS) + SS * 2)
            y1 = min(self.img.height, int(bbox[3] * SS) + SS * 2)
            if x1 <= x0 or y1 <= y0:
                return
            over = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
            draw_fn(ImageDraw.Draw(over, 'RGBA'), x0, y0)
            self.img.alpha_composite(over, (x0, y0))
            self.d = ImageDraw.Draw(self.img, 'RGBA')
        else:
            draw_fn(self.d, 0, 0)

    def poly(self, pts, fill, outline=None, width=1):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        self._alpha(fill, (min(xs), min(ys), max(xs), max(ys)),
                    lambda d, ox, oy: d.polygon(
                        [(x * SS - ox, y * SS - oy) for x, y in pts],
                        fill=fill, outline=outline,
                        width=max(1, int(width * SS))))

    def rect(self, x, y, w, h, fill):
        self._alpha(fill, (x, y, x + w, y + h),
                    lambda d, ox, oy: d.rectangle(
                        [x * SS - ox, y * SS - oy,
                         (x + w) * SS - ox, (y + h) * SS - oy], fill=fill))

    def ellipse(self, cx, cy, rx, ry, fill):
        self._alpha(fill, (cx - rx, cy - ry, cx + rx, cy + ry),
                    lambda d, ox, oy: d.ellipse(
                        [(cx - rx) * SS - ox, (cy - ry) * SS - oy,
                         (cx + rx) * SS - ox, (cy + ry) * SS - oy], fill=fill))

    def line(self, pts, fill, width=1):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        self._alpha(fill, (min(xs), min(ys), max(xs), max(ys)),
                    lambda d, ox, oy: d.line(
                        [(x * SS - ox, y * SS - oy) for x, y in pts],
                        fill=fill, width=max(1, int(width * SS)),
                        joint='curve'))

    def arc(self, cx, cy, rx, ry, a0, a1, fill, width=1):
        self.d.arc([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS,
                    (cy + ry) * SS], a0, a1, fill=fill,
                   width=max(1, int(width * SS)))

    def paste(self, other, x, y):
        self.img.alpha_composite(other.img, (int(x * SS), int(y * SS)))

    def finish(self):
        return self.img.resize((self.w, self.h), Image.LANCZOS)


def gradient_poly(cv, pts, c_top, c_bot):
    """Polygon filled with vertical gradient (painted shading)."""
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    if y1 - y0 < 0.5 or x1 - x0 < 0.5:
        cv.poly(pts, shade(c_top, 1)); return
    mask = Image.new('L', cv.img.size, 0)
    ImageDraw.Draw(mask).polygon(cv.P(pts), fill=255)
    grad = Image.new('RGBA', cv.img.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    steps = max(2, int((y1 - y0) * SS))
    for i in range(steps):
        t = i / max(1, steps - 1)
        yy = (y0 + (y1 - y0) * t) * SS
        gd.line([(x0 * SS, yy), (x1 * SS, yy)],
                fill=mix(c_top, c_bot, t), width=SS + 1)
    cv.img.paste(grad, (0, 0), mask)
    cv.d = ImageDraw.Draw(cv.img, 'RGBA')


def glow(cv, cx, cy, r, rgb=(255, 190, 110), alpha=90):
    """Warm radial glow pool, alpha-composited."""
    size = int(r * 2 * SS)
    g = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(g)
    for i in range(24, 0, -1):
        t = i / 24
        gd.ellipse([size / 2 - size / 2 * t, size / 2 - size / 2 * t,
                    size / 2 + size / 2 * t, size / 2 + size / 2 * t],
                   fill=rgb + (int(alpha * (1 - t) ** 1.6 / 6),))
    g = g.filter(ImageFilter.GaussianBlur(SS * 2))
    cv.img.alpha_composite(g, (int((cx - r) * SS), int((cy - r) * SS)))
    cv.d = ImageDraw.Draw(cv.img, 'RGBA')


def soft_shadow(cv, cx, cy, rx, ry=6, alpha=110):
    sh = Image.new('RGBA', cv.img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([(cx - rx) * SS, (cy - ry) * SS,
                                (cx + rx) * SS, (cy + ry) * SS],
                               fill=(12, 4, 24, alpha))
    sh = sh.filter(ImageFilter.GaussianBlur(SS * 2.2))
    cv.img.alpha_composite(sh)
    cv.d = ImageDraw.Draw(cv.img, 'RGBA')


# ---------- procedural painted textures (clipped overlays) ----------

def _clip_overlay(cv, pts, draw_fn):
    over = Canvas(cv.w, cv.h)
    draw_fn(over)
    mask = Image.new('L', cv.img.size, 0)
    ImageDraw.Draw(mask).polygon(cv.P(pts), fill=255)
    if over.img.size != cv.img.size:
        over.img = over.img.resize(cv.img.size)
    a = over.img.split()[3].point(lambda v: v)
    from PIL import ImageChops
    over.img.putalpha(ImageChops.multiply(a, mask))
    cv.img.alpha_composite(over.img)
    cv.d = ImageDraw.Draw(cv.img, 'RGBA')


def tex_overlay(cv, pts, tex, base, seed=0):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    w, h = x1 - x0, y1 - y0
    if w < 3 or h < 3:
        return

    def draw(o):
        if tex == 'stripes':  # wallpaper: stripes + damask diamonds
            sw = 13
            x = x0 - (x0 % sw)
            i = 0
            while x < x1:
                o.rect(x, y0, sw / 2, h, shade(base, 1.10, 52))
                o.rect(x + sw - 1.6, y0, 1.6, h, shade(base, 0.72, 90))
                x += sw; i += 1
            for gy in range(int(y0) + 9, int(y1), 26):
                for gx in range(int(x0) + 6, int(x1), 26):
                    ox = 13 if (gy // 26) % 2 else 0
                    o.poly([(gx + ox, gy - 5), (gx + ox + 3.4, gy),
                            (gx + ox, gy + 5), (gx + ox - 3.4, gy)],
                           shade(base, 1.28, 48))
                    o.ellipse(gx + ox, gy, 1.1, 1.1, shade(base, 1.45, 70))
        elif tex == 'wood':
            for i in range(int(h / 5) + 2):
                yy = y0 + i * 5 + hash2(i, seed) * 2
                pts2 = [(x0 + j * 14,
                         yy + math.sin(j * 1.7 + i * 2.3 + seed) * 1.1)
                        for j in range(int(w / 14) + 2)]
                o.line(pts2, shade(base, 0.78, 80), 1.1)
                o.line([(px, py + 1.6) for px, py in pts2],
                       shade(base, 1.22, 55), 0.9)
            for i in range(3):
                kx = x0 + w * (0.2 + 0.3 * hash2(i, seed + 9))
                ky = y0 + h * (0.25 + 0.25 * i)
                o.ellipse(kx, ky, 3.4, 2.2, shade(base, 0.7, 90))
                o.ellipse(kx, ky, 1.6, 1.0, shade(base, 0.55, 110))
        elif tex == 'quilt':
            s = 15
            for gy in range(int(y0) - s, int(y1) + s, s):
                for gx in range(int(x0) - s, int(x1) + s, s):
                    cx, cy = gx + s / 2, gy + s / 2
                    o.poly([(cx, cy - s / 2), (cx + s / 2, cy),
                            (cx, cy + s / 2), (cx - s / 2, cy)],
                           shade(base, 1.14 if (gx // s + gy // s) % 2 else 0.9, 65))
                    o.ellipse(cx, cy, 1.3, 1.3, shade(base, 1.5, 120))
        elif tex == 'stone':
            bh = 13
            for r, yy in enumerate(range(int(y0), int(y1), bh)):
                o.rect(x0, yy, w, 1.6, shade(base, 0.68, 110))
                off = 18 if r % 2 else 0
                for xx in range(int(x0) - 36 + off, int(x1), 36):
                    o.rect(xx, yy, 1.6, bh, shade(base, 0.68, 110))
                    o.rect(xx + 2, yy + 2, 30, 2, shade(base, 1.25, 50))
        elif tex == 'metal':
            for i in range(int(w / 3) + 1):
                xx = x0 + i * 3
                o.rect(xx, y0, 1, h, shade(base, 1.18 if i % 2 else 0.88, 45))
            o.rect(x0, y0, w, 2, shade(base, 1.45, 120))
        elif tex == 'panels' and h > 14:
            pw = 34
            for px in range(int(x0) + 5, int(x1) - 12, pw):
                o.d.rectangle([(px) * SS, (y0 + 5) * SS,
                               (px + pw - 10) * SS, (y1 - 5) * SS],
                              outline=shade(base, 0.8, 130), width=SS)
                o.d.rectangle([(px + 2.5) * SS, (y0 + 7.5) * SS,
                               (px + pw - 12.5) * SS, (y1 - 7.5) * SS],
                              outline=shade(base, 1.18, 110), width=SS)
        elif tex == 'rug':
            o.d.rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS],
                          outline=(232, 193, 90, 170), width=2 * SS)
            o.d.rectangle([(x0 + 4) * SS, (y0 + 3) * SS,
                           (x1 - 4) * SS, (y1 - 3) * SS],
                          outline=shade(base, 1.5, 140), width=SS)
            cy = (y0 + y1) / 2
            for gx in range(int(x0) + 14, int(x1) - 6, 22):
                o.poly([(gx, cy - 4.6), (gx + 5, cy), (gx, cy + 4.6),
                        (gx - 5, cy)], (232, 193, 90, 150))
        # painted facet noise over everything
        for i in range(int(w * h / 260) + 4):
            nx = x0 + hash2(i, seed + 31) * w
            ny = y0 + hash2(i, seed + 57) * h
            r = 2 + hash2(i, seed + 71) * 5
            o.poly([(nx, ny), (nx + r, ny + r * .4), (nx + r * .3, ny + r)],
                   shade(base, 1.25 if i % 2 else 0.82, 26))
    _clip_overlay(cv, pts, draw)


# ---------- mesh primitives (front-facing, shallow depth) ----------
# Depth offset: top face up-left light, right side visible.

def box(cv, x, y, w, h, d, col, tex=None, seed=0, bevel=2.2):
    """Bevelled box: front face (x,y,w,h), depth d to upper-right."""
    dx, dy = d * 0.42, -d * 0.34
    # right side + top
    gradient_poly(cv, [(x + w, y), (x + w + dx, y + dy),
                       (x + w + dx, y + h + dy), (x + w, y + h)],
                  shade(col, 0.62), shade(col, 0.5))
    gradient_poly(cv, [(x, y), (x + dx, y + dy), (x + w + dx, y + dy),
                       (x + w, y)], shade(col, 1.32), shade(col, 1.18))
    # front with bevel inset
    b = min(bevel, w / 4, h / 4)
    gradient_poly(cv, [(x, y), (x + w, y), (x + w, y + h), (x, y + h)],
                  shade(col, 1.08), shade(col, 0.88))
    if tex:
        tex_overlay(cv, [(x, y), (x + w, y), (x + w, y + h), (x, y + h)],
                    tex, col, seed)
    if b > 0.6:  # bevel light top/left, shade bottom/right
        cv.poly([(x, y), (x + w, y), (x + w - b, y + b), (x + b, y + b)],
                shade(col, 1.38, 150))
        cv.poly([(x, y), (x + b, y + b), (x + b, y + h - b), (x, y + h)],
                shade(col, 1.22, 130))
        cv.poly([(x, y + h), (x + b, y + h - b), (x + w - b, y + h - b),
                 (x + w, y + h)], shade(col, 0.66, 150))
        cv.poly([(x + w, y), (x + w, y + h), (x + w - b, y + h - b),
                 (x + w - b, y + b)], shade(col, 0.78, 140))
    cv.line([(x, y), (x + w, y)], shade(col, 1.55, 190), 1.1)


def prism(cv, cx, base_y, w, h, d, col, tex=None, seed=0, taper=0.82):
    """Tapered box centred cx, sitting on base_y."""
    tw = w * taper
    pts = [(cx - tw / 2, base_y - h), (cx + tw / 2, base_y - h),
           (cx + w / 2, base_y), (cx - w / 2, base_y)]
    dx, dy = d * 0.42, -d * 0.34
    gradient_poly(cv, [(cx + tw / 2, base_y - h),
                       (cx + tw / 2 + dx, base_y - h + dy),
                       (cx + w / 2 + dx, base_y + dy), (cx + w / 2, base_y)],
                  shade(col, 0.6), shade(col, 0.5))
    gradient_poly(cv, [(cx - tw / 2, base_y - h),
                       (cx - tw / 2 + dx, base_y - h + dy),
                       (cx + tw / 2 + dx, base_y - h + dy),
                       (cx + tw / 2, base_y - h)],
                  shade(col, 1.34), shade(col, 1.2))
    gradient_poly(cv, pts, shade(col, 1.1), shade(col, 0.86))
    if tex:
        tex_overlay(cv, pts, tex, col, seed)
    cv.line([pts[0], pts[1]], shade(col, 1.5, 180), 1.1)
    cv.line([pts[0], pts[3]], shade(col, 1.25, 120), 1)
    cv.line([pts[1], pts[2]], shade(col, 0.7, 140), 1)


def sphere(cv, cx, cy, r, col, ry=None, facets=True):
    ry = ry or r
    # draw shading on overlay, clip to disc so crescents never blotch
    ox = getattr(cv, 'ox', 0); oy = getattr(cv, 'oy', 0)
    base = getattr(cv, 'cv', cv)
    over = Canvas(base.w, base.h)
    # overlay canvas methods use global SS (patched during sprite render)
    steps = 28
    for i in range(steps):
        t = i / steps
        yy = cy + oy - ry + 2 * ry * t
        half = r * math.sqrt(max(0, 1 - (2 * t - 1) ** 2))
        f = 1.22 - 0.5 * t
        over.rect(cx + ox - half, yy, half * 2, 2 * ry / steps + 0.6, shade(col, f))
    over.ellipse(cx + ox - r * .38, cy + oy - ry * .34, r * .42, ry * .4,
                 shade(col, 1.28, 26))
    over.ellipse(cx + ox + r * .55, cy + oy + ry * .3, r * .4, ry * .55,
                 shade(col, 0.78, 20))
    if facets:
        for ring in (0.55, 0.82):
            pts = []
            for i in range(9):
                a = i / 9 * math.pi * 2 + ring
                pts.append((cx + ox + math.cos(a) * r * ring,
                            cy + oy + math.sin(a) * ry * ring))
            for i in range(9):
                over.line([pts[i], pts[(i + 1) % 9]],
                          shade(col, 0.9 if i % 2 else 1.12, 17), 0.8)
    over.ellipse(cx + ox - r * .34, cy + oy - ry * .42, r * .2, ry * .13,
                 (255, 246, 230, 72))
    mask = Image.new('L', base.img.size, 0)
    ImageDraw.Draw(mask).ellipse(
        [(cx + ox - r) * SS, (cy + oy - ry) * SS,
         (cx + ox + r) * SS, (cy + oy + ry) * SS], fill=255)
    # overlay img may differ in size if SS changed; resize to base
    if over.img.size != base.img.size:
        over.img = over.img.resize(base.img.size)
    base.img.paste(over.img, (0, 0), mask)
    base.d = ImageDraw.Draw(base.img, 'RGBA')
    if hasattr(cv, 'img'):
        cv.img = base.img


def cyl(cv, cx, base_y, r, h, col, tex=None):
    gradient_poly(cv, [(cx - r, base_y - h), (cx + r, base_y - h),
                       (cx + r, base_y), (cx - r, base_y)],
                  shade(col, 1.05), shade(col, 0.82))
    for i in range(7):  # vertical facet bands
        t = i / 6
        xx = cx - r + 2 * r * t
        f = 1.25 - abs(t - 0.32) * 1.1
        cv.rect(xx, base_y - h, 2 * r / 6, h, shade(col, f, 90))
    cv.ellipse(cx, base_y - h, r, r * 0.34, shade(col, 1.35))
    cv.ellipse(cx, base_y, r, r * 0.3, shade(col, 0.7, 160))
    if tex:
        tex_overlay(cv, [(cx - r, base_y - h), (cx + r, base_y - h),
                         (cx + r, base_y), (cx - r, base_y)], tex, col)


def cone(cv, cx, base_y, r, h, col, seg=7):
    for i in range(seg):
        t0, t1 = i / seg, (i + 1) / seg
        x0 = cx - r + 2 * r * t0
        x1 = cx - r + 2 * r * t1
        f = 1.28 - abs((t0 + t1) / 2 - 0.34) * 1.25
        cv.poly([(cx, base_y - h), (x0, base_y), (x1, base_y)], shade(col, f))
    cv.ellipse(cx, base_y, r, r * 0.26, shade(col, 0.68, 150))
    cv.line([(cx, base_y - h), (cx - r * .55, base_y)], shade(col, 1.4, 140), 1)


def quad(cv, pts, col, tex=None, seed=0):
    gradient_poly(cv, pts, shade(col, 1.1), shade(col, 0.86))
    if tex:
        tex_overlay(cv, pts, tex, col, seed)


def tri(cv, pts, col):
    gradient_poly(cv, pts, shade(col, 1.14), shade(col, 0.84))


def vignette_grade(cv, x, y, w, h, warm=(255, 176, 96), strength=1.0):
    """Warm colour grade + edge vignette baked over a room rect."""
    # warm wash, stronger top-centre (lamp light), fading down
    for i in range(14):
        t = i / 14
        cv.rect(x, y + h * t, w, h / 14 + 1,
                warm + (int(20 * strength * (1 - t)),))
    # vignette: darkened edges, soft steps
    steps = 9
    for i in range(steps):
        t = i / steps
        a = int(64 * strength * (1 - t) ** 2)
        e = (w * 0.16) * t
        cv.rect(x + e, y, w * 0.16 / steps + 1, h, (16, 6, 30, a))
        cv.rect(x + w - e - w * 0.16 / steps - 1, y,
                w * 0.16 / steps + 1, h, (16, 6, 30, a))
        ev = (h * 0.14) * t
        cv.rect(x, y + ev, w, h * 0.14 / steps + 1, (16, 6, 30, a))
        cv.rect(x, y + h - ev - h * 0.14 / steps - 1, w,
                h * 0.14 / steps + 1, (16, 6, 30, int(a * 1.25)))


def floor_pool(cv, cx, cy, rx, rgb=(255, 196, 120), alpha=70):
    """Elliptical light pool on the floor under a lamp/window."""
    glow(cv, cx, cy, rx, rgb, alpha)
