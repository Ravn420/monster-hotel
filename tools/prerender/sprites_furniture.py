#!/usr/bin/env python3
"""Furniture/prop mesh sprites. Each: name -> (game_w, game_h, draw).
Draw coords in game units, origin top-left of the sprite box,
base line at y=h. Rendered at SCALE px/unit with PAD units padding.
"""
import math
from lpmesh import (Canvas, box, prism, sphere, cyl, cone, quad, tri,
                    shade, mix, glow, soft_shadow, tex_overlay, gradient_poly)

SCALE = 2
PAD = 12


def render(w, h, fn, scale=None):
    scale = SCALE if scale is None else scale
    cv = Canvas(int((w + PAD * 2) * SCALE), int((h + PAD * 2) * SCALE))
    # draw in unit coords via scaled wrapper
    class U:
        pass
    # monkey-scale: temporarily scale SS by SCALE through coordinate transform
    import lpmesh
    old = lpmesh.SS
    lpmesh.SS = old * 2
    cv2 = Canvas(w + PAD * 2, h + PAD * 2)
    lpmesh.SS = old
    # cv2.img is (w+2P)*SS*SCALE px; its methods use SS -> patch instance
    orig_P = cv2.P
    cv2.P = lambda pts: [(x * old * 2, y * old * 2) for x, y in pts]
    # all Canvas methods use global SS; wrap by shifting SS during draw
    lpmesh.SS = old * 2
    try:
        fn(Shifted(cv2, PAD, PAD))
    finally:
        lpmesh.SS = old
    return cv2.img.resize((int((w + PAD * 2) * scale), int((h + PAD * 2) * scale)), 1)  # LANCZOS=1


class Shifted:
    """Canvas proxy offsetting unit coords by (ox, oy)."""
    def __init__(self, cv, ox, oy):
        self.cv, self.ox, self.oy = cv, ox, oy
        self.w, self.h = cv.w, cv.h
        self.img = cv.img

    @property
    def d(self):
        return self.cv.d

    @d.setter
    def d(self, v):
        self.cv.d = v

    def P(self, pts):
        return self.cv.P([(x + self.ox, y + self.oy) for x, y in pts])

    def poly(self, pts, fill, outline=None, width=1):
        self.cv.poly([(x + self.ox, y + self.oy) for x, y in pts],
                     fill, outline, width)

    def rect(self, x, y, w, h, fill):
        self.cv.rect(x + self.ox, y + self.oy, w, h, fill)

    def ellipse(self, cx, cy, rx, ry, fill):
        self.cv.ellipse(cx + self.ox, cy + self.oy, rx, ry, fill)

    def line(self, pts, fill, width=1):
        self.cv.line([(x + self.ox, y + self.oy) for x, y in pts], fill, width)

    def arc(self, cx, cy, rx, ry, a0, a1, fill, width=1):
        self.cv.arc(cx + self.ox, cy + self.oy, rx, ry, a0, a1, fill, width)


# NOTE: lpmesh primitives call cv.poly/rect/ellipse/line and gradient_poly/
# tex_overlay/glow/soft_shadow use cv.img + cv.P. Shifted handles poly etc;
# gradient helpers use cv.P for mask but draw gradient in absolute coords —
# they receive already-shifted pts from primitives, and Shifted.P adds the
# offset again. To avoid double-shift, primitives below pass pts through
# Shifted methods only; gradient_poly is called by box/prism/quad with
# unshifted pts, so we wrap those entry points:
import lpmesh as _lm
_orig_gradient = _lm.gradient_poly
_orig_tex = _lm.tex_overlay
_orig_glow = _lm.glow
_orig_shadow = _lm.soft_shadow


def _shift_pts(cv, pts):
    if isinstance(cv, Shifted):
        return [(x + cv.ox, y + cv.oy) for x, y in pts], cv.cv
    return pts, cv


def gradient_poly_s(cv, pts, a, b):
    pts, base = _shift_pts(cv, pts)
    _orig_gradient(base, pts, a, b)
    if isinstance(cv, Shifted):
        cv.img = base.img


def tex_overlay_s(cv, pts, tex, base_col, seed=0):
    pts, base = _shift_pts(cv, pts)
    _orig_tex(base, pts, tex, base_col, seed)
    if isinstance(cv, Shifted):
        cv.img = base.img


def glow_s(cv, cx, cy, r, rgb=(255, 190, 110), alpha=90):
    if isinstance(cv, Shifted):
        glow_s(cv.cv, cx + cv.ox, cy + cv.oy, r, rgb, alpha)
        cv.img = cv.cv.img
    else:
        _orig_glow(cv, cx, cy, r, rgb, alpha)


def shadow_s(cv, cx, cy, rx, ry=6, alpha=110):
    if isinstance(cv, Shifted):
        shadow_s(cv.cv, cx + cv.ox, cy + cv.oy, rx, ry, alpha)
        cv.img = cv.cv.img
    else:
        _orig_shadow(cv, cx, cy, rx, ry, alpha)


_lm.gradient_poly = gradient_poly_s
_lm.tex_overlay = tex_overlay_s
_lm.glow = glow_s
_lm.soft_shadow = shadow_s
# rebind names used in this module
glow = glow_s
soft_shadow = shadow_s
tex_overlay = tex_overlay_s
gradient_poly = gradient_poly_s


# ---------------- builders (unit coords, base y=h) ----------------

def bed(w, h, blanket='#6d2a7a'):
    def f(cv):
        soft_shadow(cv, w / 2, h - 2, w * .48, 5)
        box(cv, 2, h - h * .62, 10, h * .62, 8, '#4e2f1a', 'wood')      # headboard
        sphere(cv, 7, h - h * .66, 5, '#c9a86a')
        box(cv, w - 12, h - h * .45, 10, h * .45, 8, '#4e2f1a', 'wood')  # foot
        sphere(cv, w - 7, h - h * .49, 4.4, '#c9a86a')
        box(cv, 6, h - h * .42, w - 12, h * .34, 12, '#5d3a20', 'wood')  # frame
        box(cv, 8, h - h * .52, w - 16, h * .2, 12, '#f2e8d8', 'quilt')  # mattress
        sphere(cv, 27, h - h * .52, 15, '#fff6e6', ry=h * .13)           # pillow
        sphere(cv, 27, h - h * .55, 11, '#ffffff', ry=h * .09)
        box(cv, 30, h - h * .5, w - 40, h * .34, 13, blanket, 'quilt')   # blanket
        for i in range(4):  # quilt fold ridges
            fx = 38 + i * (w - 56) / 3
            cv.line([(fx, h - h * .48), (fx - 3, h - h * .2)],
                    shade(blanket, 1.4, 130), 1.6)
            cv.line([(fx + 3, h - h * .48), (fx, h - h * .2)],
                    shade(blanket, .68, 130), 1.4)
        box(cv, 30, h - h * .5, w - 40, 5, 13, shade(blanket, 1.35))     # fold
        box(cv, w - 34, h - h * .5, 9, h * .34, 13, '#c1272d', 'quilt')  # throw
        box(cv, w - 26, h - h * .44, 14, h * .28, 13, shade(blanket, .8), 'quilt')
    return f


def sofa(w, h, col='#5e2568', arm=False):
    def f(cv):
        soft_shadow(cv, w / 2, h - 2, w * .48, 5)
        box(cv, 4, h - h * .92, w - 8, h * .62, 12, shade(col, .92), 'quilt')
        n = 1 if arm else 3
        cw = (w - 28) / n
        for i in range(n):  # back cushions
            box(cv, 14 + i * cw, h - h * .88, cw - 4, h * .44, 10,
                shade(col, 1.08), 'quilt', seed=i)
        for i in range(n):  # seat cushions
            box(cv, 13 + i * cw, h - h * .46, cw - 3, h * .2, 14,
                shade(col, 1.16), 'quilt', seed=i + 4)
        for d in (0, 1):  # rolled arms
            ax = 0 if d == 0 else w - 16
            box(cv, ax, h - h * .72, 16, h * .66, 13, shade(col, 1.02), 'quilt')
            cyl(cv, ax + 8, h - h * .66, 8, 6, shade(col, 1.22))
        for i in range(n):  # cushion piping + tuft buttons
            bx = 14 + i * cw
            cv.line([(bx + 3, h - h * .85), (bx + cw - 7, h - h * .85)],
                    shade(col, 1.45, 170), 1.3)
            sphere(cv, bx + cw / 2 - 2, h - h * .66, 1.9, shade(col, .62))
            cv.line([(bx + 4, h - h * .3), (bx + cw - 8, h - h * .3)],
                    shade(col, .7, 150), 1.2)
        quad(cv, [(18, h - h * .82), (38, h - h * .86), (40, h - h * .56),
                  (20, h - h * .52)], '#d98e4a', 'quilt', seed=7)
        quad(cv, [(w - 40, h - h * .86), (w - 20, h - h * .82),
                  (w - 22, h - h * .52), (w - 42, h - h * .56)],
             '#a83a44', 'quilt', seed=8)
        sphere(cv, 29, h - h * .69, 2.2, shade('#e8a13a', .62))
        sphere(cv, w - 31, h - h * .69, 2.2, shade('#c1272d', .62))
        for lx in (10, w - 16):
            box(cv, lx, h - 7, 6, 7, 5, '#3a2412', 'wood')
    return f


def wardrobe(w, h):
    def f(cv):
        soft_shadow(cv, w / 2, h - 2, w * .46, 5)
        box(cv, 2, 4, w - 4, h - 8, 12, '#5d3a20', 'wood')
        box(cv, 0, 0, w, 8, 13, '#6e4526', 'wood')          # cornice
        for d in (0, 1):
            x = 6 + d * (w / 2 - 4)
            box(cv, x, 14, w / 2 - 10, h - 30, 6, '#6e4526', 'wood', seed=d)
            box(cv, x + 5, 20, w / 2 - 20, h * .34, 4, '#7a4f2c', 'panels')
            box(cv, x + 5, h * .58, w / 2 - 20, h * .3, 4, '#7a4f2c', 'panels')
        for d in (-1, 1):
            cyl(cv, w / 2 + d * 4.4, h * .6, 1.7, h * .16, '#e8c15a')
            sphere(cv, w / 2 + d * 4.4, h * .44, 2.2, '#c9a86a')
        box(cv, 4, h - 6, w - 8, 6, 10, '#4e2f1a', 'wood')
        for fx in (7, w - 13):
            box(cv, fx, h - 4, 6, 4, 7, '#33200f', 'wood')
    return f


def soul_jar(cv, cx, base_y, r, tint='#9fd8e8', wisp='#eaf6ff', full=True):
    """Glass soul jar: cork lid, translucent body, glowing ghost wisp."""
    h = r * 2.5
    soft_shadow(cv, cx, base_y, r * 1.05, max(2.4, r * .3), 90)
    if full:
        glow(cv, cx, base_y - h * .48, r * 2.1, (170, 200, 255), 52)
    # glass body (alpha layers over whatever is behind)
    cv.ellipse(cx, base_y - r * .62, r, r * 1.02, shade(tint, .82, 120))
    cv.rect(cx - r, base_y - h + r * .55, r * 2, h - r * 1.15,
            shade(tint, .92, 105))
    cv.ellipse(cx, base_y - h + r * .55, r, r * .42, shade(tint, 1.12, 130))
    if full:
        # ghost wisp: pale blob head + tapering tail, tiny dark eyes
        wy = base_y - h * .52
        sphere(cv, cx, wy, r * .48, shade(wisp, .97), ry=r * .56)
        tri(cv, [(cx - r * .46, wy + r * .3), (cx + r * .46, wy + r * .3),
                 (cx, base_y - r * .28)], shade(wisp, .92))
        sphere(cv, cx - r * .18, wy - r * .04, max(.8, r * .07), '#2c3550')
        sphere(cv, cx + r * .18, wy - r * .04, max(.8, r * .07), '#2c3550')
        glow(cv, cx, wy, r * 1.25, (210, 235, 255), 46)
    # glass highlight streak + rim
    cv.line([(cx - r * .62, base_y - h + r * .8),
             (cx - r * .7, base_y - r * .8)], (255, 255, 255, 165), 1.7)
    cv.line([(cx - r * .34, base_y - h + r * .72),
             (cx - r * .4, base_y - r * 1.15)], (255, 255, 255, 90), 1.1)
    cv.arc(cx, base_y - r * .62, r, r * 1.02, 20, 160,
           shade(tint, 1.35, 190), 1.4)
    # neck + cork lid with grain
    box(cv, cx - r * .52, base_y - h - r * .08, r * 1.04, r * .34, 3,
        shade(tint, 1.05, 150))
    box(cv, cx - r * .46, base_y - h - r * .52, r * .92, r * .5, 3,
        '#a67c52', 'wood')
    box(cv, cx - r * .56, base_y - h - r * .62, r * 1.12, r * .2, 3,
        '#8a6238', 'wood')


def shelf(w, h, kind='books'):
    def f(cv):
        soft_shadow(cv, w / 2, h - 1, w * .46, 4, 80)
        box(cv, 0, 0, w, h, 9, '#4e2f1a', 'wood')
        rows = 2 if kind == 'jars' else 3
        for r in range(rows):
            y = 5 + r * (h - 10) / rows
            rh = (h - 10) / rows
            box(cv, 4, y, w - 8, rh - 4, 6, '#2c1a10')
            if kind == 'jars':
                n = max(2, int(w / 30))
                tints = ['#9fd8e8', '#c4b5fd', '#a7e8c8', '#f5d9a8']
                wisps = ['#eaf6ff', '#f0eaff', '#eafff2', '#fff4e0']
                for i in range(n):
                    cx = w / 2 if n == 1 else 16 + i * (w - 32) / (n - 1)
                    jr = max(3.2, min(8.6, (rh - 7) / 3.15))
                    soul_jar(cv, cx, y + rh - 5, jr,
                             tints[(i + r) % 4], wisps[(i + r) % 4],
                             full=(i + r) % 4 != 3)
            else:
                cols = ['#c1272d', '#2e7d6b', '#e8a13a', '#5b4a9e',
                        '#3a6ea8', '#b56576', '#7a4a26', '#8e2a4a']
                x = 7
                i = 0
                while x < w - 12:
                    bw = 5 + ((i * 7 + r * 3) % 4)
                    bh = rh - 10 - ((i * 5 + r) % 5)
                    box(cv, x, y + rh - 5 - bh, bw, bh, 5,
                        cols[(i + r * 3) % len(cols)], seed=i)
                    box(cv, x + 1, y + rh - 5 - bh + 3, bw - 2, 2, 3, '#e8c15a')
                    x += bw + 1.6; i += 1
            cv.rect(4, y + rh - 1, w - 8, 3, (10, 4, 22, 90))
            box(cv, 2, y + rh - 4, w - 4, 4, 8, '#6e4526', 'wood')
    return f


def table(w, h, col='#6e4526'):
    def f(cv):
        soft_shadow(cv, w / 2, h - 2, w * .46, 5)
        for lx in (6, w - 12):
            box(cv, lx, h - h * .72, 6, h * .72, 6, shade(col, .8), 'wood')
        box(cv, 8, h - h * .3, w - 16, 4, 5, shade(col, .75), 'wood')
        box(cv, 0, h - h * .86, w, h * .18, 12, col, 'wood')
        box(cv, 3, h - h * .86, w - 6, 3, 12, shade(col, 1.3))
    return f


def chair(w, h, col='#7a2a3a'):
    def f(cv):
        soft_shadow(cv, w / 2, h - 2, w * .44, 4)
        box(cv, 4, 2, w - 8, h * .52, 7, shade(col, .95), 'quilt')
        box(cv, 8, 7, w - 16, h * .4, 5, shade(col, 1.1), 'quilt')
        box(cv, 2, h - h * .48, w - 4, h * .14, 10, col, 'quilt')
        for lx in (5, w - 10):
            box(cv, lx, h - h * .36, 5, h * .36, 5, '#4e2f1a', 'wood')
    return f


def desk(w, h):
    def f(cv):
        soft_shadow(cv, w / 2, h - 2, w * .48, 5)
        box(cv, 4, h - h * .82, w - 8, h * .78, 14, '#5d3a20', 'wood')
        for i in range(3):
            x = 10 + i * (w - 20) / 3
            box(cv, x, h - h * .68, (w - 20) / 3 - 6, h * .5, 6,
                '#4a2c5e', 'panels', seed=i)
            sphere(cv, x + (w - 20) / 6 - 3, h - h * .44, 2.4, '#e8c15a')
        box(cv, 0, h - h * .92, w, h * .13, 16, '#7a4f2c', 'wood')
        box(cv, w * .38, h - h * .99, 26, 5, 8, '#f2e3c2', 'panels')  # ledger
        for i in range(3):
            cv.line([(w * .38 + 4, h - h * .99 + 1.6 + i * 1.7),
                     (w * .38 + 21, h - h * .99 + 1.6 + i * 1.7)],
                    shade('#8a6a3a', 1, 190), .9)
        sphere(cv, w * .2, h - h * .95, 5.4, '#e8c15a', ry=4.2)        # bell
        sphere(cv, w * .2 - 1.8, h - h * .97, 1.7, '#fff3c2')
        sphere(cv, w * .2, h - h * 1.0, 1.6, '#8a6a24')
        cv.line([(6, h - h * .8), (w - 6, h - h * .8)],
                shade('#c9a86a', 1, 200), 1.6)                          # gold trim
        box(cv, w * .72, h - h * 1.02, 16, 7, 6, '#c1272d', 'quilt')   # book
        glow(cv, w * .86, h - h * 1.05, 20, (255, 190, 110), 70)
        cyl(cv, w * .86, h - h * .92, 2, 16, '#3a2c1c')
        cone(cv, w * .86, h - h * .92 - 12, 9, 11, '#e8a13a')
    return f


def lamp(w, h, shade_col='#e8a13a'):
    def f(cv):
        glow(cv, w / 2, h * .18, w * 1.15, (255, 190, 110), 95)
        soft_shadow(cv, w / 2, h - 1, w * .4, 4, 90)
        cyl(cv, w / 2, h, w * .3, 4, '#3a2c1c')
        cyl(cv, w / 2, h - 3, 2.2, h * .72, '#5b4a3a')
        cone(cv, w / 2, h * .3, w * .48, h * .3, shade_col)
        sphere(cv, w / 2, h * .3, 4.4, '#ffe9b8')
    return f


def plant(w, h, monster=False):
    def f(cv):
        soft_shadow(cv, w / 2, h - 1, w * .42, 4, 90)
        prism(cv, w / 2, h, w * .52, h * .3, 8, '#a85a3a', 'stone', taper=1.18)
        box(cv, w / 2 - w * .3, h - h * .34, w * .6, 5, 8, '#c97a4a', 'stone')
        cols = ['#2e7d4f', '#3a9e5e', '#57b57a'] if not monster else \
               ['#5e2a7a', '#7a3a9e', '#9e5ec9']
        for i in range(9):
            a = -math.pi / 2 + (i - 4) * 0.34
            ln = h * (0.5 + 0.16 * ((i * 37) % 3) / 2)
            tx, ty = w / 2 + math.cos(a) * ln * .62, h - h * .3 + math.sin(a) * ln
            mx, my = w / 2 + math.cos(a) * ln * .3, h - h * .3 + math.sin(a) * ln * .62
            tri(cv, [(w / 2, h - h * .3), (mx - 5, my), (tx, ty)], cols[i % 3])
            tri(cv, [(w / 2, h - h * .3), (tx, ty), (mx + 5, my)],
                shade(cols[i % 3], .82))
        if monster:
            sphere(cv, w / 2, h - h * .62, 7, '#c94a8a')
            sphere(cv, w / 2, h - h * .62, 3.4, '#ffffff')
            sphere(cv, w / 2, h - h * .62, 1.7, '#241626')
            for d in (-1, 1):
                tri(cv, [(w / 2 + d * 5, h - h * .56), (w / 2 + d * 8, h - h * .56),
                         (w / 2 + d * 6.5, h - h * .5)], '#ffffff')
    return f


def rug(w, h, col='#a3132e'):
    def f(cv):
        pts = [(4, h * .18), (w - 4, h * .18), (w, h - 2), (0, h - 2)]
        quad(cv, pts, col)
        tex_overlay(cv, pts, 'rug', col)
        cv.line([(4, h * .18), (w - 4, h * .18)], shade(col, 1.4, 160), 1.4)
    return f


def window(w, h, night=False, devil=False):
    def f(cv):
        glow(cv, w / 2, h / 2, w * .8,
             (150, 170, 255) if night else (255, 220, 150), 60)
        box(cv, 0, 0, w, h, 7, '#4e2f1a', 'wood')
        sky = '#1c2450' if night else '#a8d8f0'
        quad(cv, [(5, 5), (w - 5, 5), (w - 5, h - 5), (5, h - 5)], sky)
        if night:
            sphere(cv, w * .72, h * .26, 7, '#f2ecd8')
            sphere(cv, w * .66, h * .22, 6, sky)
            for i in range(14):
                sx = 8 + (i * 37) % int(w - 16)
                sy = 8 + (i * 23) % int(h * .6)
                sphere(cv, sx, sy, 1.1, '#ffffff')
            tri(cv, [(4, h - 5), (w * .4, h * .55), (w * .62, h - 5)], '#141c3a')
            tri(cv, [(w * .45, h - 5), (w * .78, h * .66), (w - 4, h - 5)], '#1a2448')
        else:
            sphere(cv, w * .26, h * .24, 8, '#ffc857')
            glow(cv, w * .26, h * .24, 18, (255, 210, 110), 90)
            for cx, cy in ((w * .62, h * .3), (w * .4, h * .52)):
                sphere(cv, cx, cy, 8, '#ffffff', ry=5)
                sphere(cv, cx + 8, cy + 2, 6, '#ffffff', ry=4)
            tri(cv, [(4, h - 5), (w * .45, h * .62), (w * .7, h - 5)], '#57b57a')
            tri(cv, [(w * .5, h - 5), (w * .82, h * .72), (w - 4, h - 5)], '#3a9e5e')
        if devil:  # black devil silhouette in red window (splash motif)
            quad(cv, [(5, 5), (w - 5, 5), (w - 5, h - 5), (5, h - 5)],
                 '#8e1220')
            glow(cv, w / 2, h * .45, w * .55, (255, 80, 80), 80)
            sphere(cv, w / 2, h * .42, w * .17, '#14101f')
            for d in (-1, 1):
                tri(cv, [(w / 2 + d * w * .12, h * .3), (w / 2 + d * w * .26, h * .1),
                         (w / 2 + d * w * .2, h * .34)], '#14101f')
                sphere(cv, w / 2 + d * w * .07, h * .42, 2.2, '#ff3b47')
            prism(cv, w / 2, h - 5, w * .34, h * .34, 4, '#14101f')
        box(cv, w / 2 - 2, 3, 4, h - 6, 5, '#4e2f1a', 'wood')
        box(cv, 3, h / 2 - 2, w - 6, 4, 5, '#4e2f1a', 'wood')
        for d in (0, 1):  # curtains
            x = 0 if d == 0 else w - 11
            quad(cv, [(x, 0), (x + 11, 0), (x + 8, h * .72), (x + 2, h * .72)],
                 '#7a2a4a', 'quilt', seed=d)
            sphere(cv, x + 5.5, h * .72, 3.4, '#e8c15a')
        box(cv, -2, h - 4, w + 4, 5, 8, '#5d3a20', 'wood')  # sill
    return f


def picture(w, h, ghost=True):
    def f(cv):
        box(cv, 0, 0, w, h, 5, '#8a6a24', 'wood')
        quad(cv, [(4, 4), (w - 4, 4), (w - 4, h - 4), (4, h - 4)],
             '#3d2462' if ghost else '#2c4a5e')
        if ghost:
            prism(cv, w / 2, h - 8, w * .44, h * .56, 3, '#f4f1de', taper=.8)
            sphere(cv, w / 2, h * .36, w * .2, '#f4f1de')
            sphere(cv, w / 2 - 4, h * .36, 1.8, '#241626')
            sphere(cv, w / 2 + 4, h * .36, 1.8, '#241626')
            cv.arc(w / 2, h * .42, 4, 3.4, 15, 165, shade('#5e2430', 1), 1.4)
        else:
            sphere(cv, w * .7, h * .28, 5, '#f2ecd8')
            tri(cv, [(4, h - 4), (w * .45, h * .5), (w * .72, h - 4)], '#1c2c3a')
            tri(cv, [(w * .4, h - 4), (w * .78, h * .62), (w - 4, h - 4)], '#24384a')
            for d in (-1, 1):  # bat
                tri(cv, [(w / 2, h * .3), (w / 2 + d * 12, h * .18),
                         (w / 2 + d * 7, h * .36)], '#14101f')
            sphere(cv, w / 2, h * .3, 3.4, '#14101f')
    return f


def clock(w, h, grand=False):
    def f(cv):
        if grand:
            soft_shadow(cv, w / 2, h - 1, w * .46, 4)
            box(cv, 3, 0, w - 6, h, 10, '#4e2f1a', 'wood')
            box(cv, 0, 0, w, 9, 11, '#6e4526', 'wood')
            sphere(cv, w / 2, h * .2, w * .34, '#f2e3c2')
            sphere(cv, w / 2, h * .2, w * .34, '#00000000', ry=w * .34)
            cv.arc(w / 2, h * .2, w * .3, w * .3, 0, 360, shade('#8a6a24', 1), 2)
            for i in range(12):
                a = i / 12 * math.pi * 2
                sphere(cv, w / 2 + math.cos(a) * w * .26,
                       h * .2 + math.sin(a) * w * .26, 1.3, '#5e4a2c')
            cv.line([(w / 2, h * .2), (w / 2 - w * .1, h * .2 - w * .17)],
                    '#241626', 2.4)
            cv.line([(w / 2, h * .2), (w / 2 + w * .19, h * .2 + 4)],
                    '#241626', 2.4)
            sphere(cv, w / 2, h * .2, 2.4, '#c1272d')
            box(cv, w * .22, h * .4, w * .56, h * .44, 5, '#2c1a10')
            quad(cv, [(w * .26, h * .43), (w * .74, h * .43),
                      (w * .74, h * .81), (w * .26, h * .81)],
                 shade('#9fd8e8', 1, 42))
            cv.line([(w * .34, h * .8), (w * .58, h * .44)],
                    (255, 255, 255, 90), 2)
            cyl(cv, w / 2, h * .78, 2, h * .3, '#c9a86a')
            sphere(cv, w / 2, h * .8, 6.4, '#e8c15a')
            box(cv, 2, h - 7, w - 4, 7, 9, '#3a2412', 'wood')
        else:
            box(cv, 2, 2, w - 4, h - 4, 6, '#5d3a20', 'wood')
            sphere(cv, w / 2, h / 2, w * .38, '#f2e3c2')
            cv.arc(w / 2, h / 2, w * .34, w * .34, 0, 360, shade('#8a6a24', 1), 2.4)
            for i in range(12):
                a = i / 12 * math.pi * 2
                sphere(cv, w / 2 + math.cos(a) * w * .29,
                       h / 2 + math.sin(a) * w * .29, 1.2, '#5e4a2c')
            cv.line([(w / 2, h / 2), (w / 2, h / 2 - w * .24)], '#241626', 2.2)
            cv.line([(w / 2, h / 2), (w / 2 + w * .18, h / 2 + 4)], '#241626', 2.2)
            sphere(cv, w / 2, h / 2, 2.2, '#c1272d')
    return f


def key_rack(w, h):
    def f(cv):
        box(cv, 0, 0, w, h, 6, '#4e2f1a', 'wood')
        box(cv, 4, 4, w - 8, h - 8, 4, '#2c1c3a', 'panels')
        for r in range(3):
            for i in range(3):
                cx = 11 + i * (w - 22) / 2
                cy = 11 + r * (h - 24) / 2
                sphere(cv, cx, cy, 2.2, '#8a6a24')
                if (i + r) % 3 != 2:
                    glow(cv, cx, cy + 8, 9, (232, 193, 90), 34)
                    cv.arc(cx, cy + 5.4, 3.8, 3.8, 0, 360,
                           shade('#e8c15a', 1), 1.9)
                    cv.line([(cx, cy + 9), (cx, cy + 17)],
                            shade('#e8c15a', 1), 2.1)
                    cv.line([(cx, cy + 14.4), (cx + 4.4, cy + 14.4)],
                            shade('#e8c15a', 1), 2.1)
                    cv.line([(cx, cy + 17), (cx + 3.4, cy + 17)],
                            shade('#e8c15a', 1), 2.1)
    return f


def coffin_door(w, h, mat='wood', open_=False):
    def f(cv):
        soft_shadow(cv, w / 2, h - 1, w * .46, 4, 90)
        col = '#5d3a20' if mat == 'wood' else '#39424f'
        trim = '#c9a86a' if mat == 'wood' else '#3ee6c4'
        pts = [(w * .22, 2), (w * .78, 2), (w - 3, h * .3), (w - 6, h - 2),
               (6, h - 2), (3, h * .3)]
        quad(cv, [(x + 3, y - 2) for x, y in pts], shade(col, .55))
        quad(cv, pts, '#12081c' if open_ else col,
             None if open_ else ('wood' if mat == 'wood' else 'metal'))
        inner = [(w * .3, 9), (w * .7, 9), (w - 10, h * .32),
                 (w - 12, h - 9), (12, h - 9), (10, h * .32)]
        cv.line(inner + [inner[0]], shade(trim, 1, 200), 1.8)
        if open_:
            glow(cv, w / 2, h * .45, w * .7, (150, 220, 200), 70)
            sphere(cv, w * .42, h * .34, 2.2, '#3ee6c4')
            sphere(cv, w * .58, h * .34, 2.2, '#3ee6c4')
            quad(cv, [(w * .78, 4), (w + 6, 12), (w + 4, h - 4), (w - 7, h - 2)],
                 shade(col, .9), 'wood')
        else:
            # bat emblem + handle ring
            for d in (-1, 1):
                tri(cv, [(w / 2, h * .3), (w / 2 + d * w * .3, h * .2),
                         (w / 2 + d * w * .18, h * .36)], trim)
            sphere(cv, w / 2, h * .3, 3.6, trim)
            cv.arc(w * .72, h * .56, 4.6, 4.6, 0, 360, shade(trim, 1), 1.8)
            sphere(cv, w * .72, h * .5, 2.2, trim)
    return f


def cage(w, h):
    def f(cv):
        soft_shadow(cv, w / 2, h - 1, w * .46, 4)
        box(cv, 2, h - 8, w - 4, 8, 9, '#39424f', 'metal')
        box(cv, 2, 4, w - 4, 7, 9, '#39424f', 'metal')
        for i in range(7):  # back bars, darker + offset for depth
            x = 9 + i * (w - 18) / 6
            cyl(cv, x, h - 12, 1.3, h - 26, '#5b6675')
        box(cv, 6, 10, w - 12, 5, 7, '#2c3442', 'metal')
        sphere(cv, w / 2, h * .62, w * .2, '#8a5ec9')   # captive blob
        sphere(cv, w / 2, h * .56, w * .09, '#ffffff')
        sphere(cv, w / 2, h * .56, w * .045, '#241626')
        for i in range(7):
            x = 6 + i * (w - 12) / 6
            cyl(cv, x, h - 6, 1.7, h - 14, '#aeb8c4')
        box(cv, w * .4, h * .44, w * .2, 10, 5, '#c9a86a', 'metal')
        sphere(cv, w / 2, h * .44 + 5, 2.4, '#3a2c1c')
    return f


def string_lights(w, h):
    def f(cv):
        for swag in range(2):
            x0 = swag * w / 2
            pts = []
            for i in range(21):
                t = i / 20
                pts.append((x0 + t * w / 2, 4 + math.sin(t * math.pi) * h * .42))
            cv.line(pts, shade('#2c1c14', 1, 220), 1.3)
            for i in range(1, 7):
                t = i / 7
                bx = x0 + t * w / 2
                by = 4 + math.sin(t * math.pi) * h * .42
                glow(cv, bx, by + 6, 11, (255, 190, 110), 58)
                cyl(cv, bx, by + 4, 1.6, 4, '#3a2c1c')
                sphere(cv, bx, by + 8, 3.2, '#ffd98a', ry=4.0)
                sphere(cv, bx - 1.2, by + 6.4, 1.2, '#fff6e0')
    return f


def cobweb(w, h):
    def f(cv):
        cx, cy = 3, 3
        for i in range(6):
            a = i / 5 * math.pi / 2
            cv.line([(cx, cy), (cx + math.cos(a) * w, cy + math.sin(a) * h)],
                    (230, 230, 240, 150), 1)
        for r in (0.3, 0.55, 0.8):
            pts = []
            for i in range(13):
                a = i / 12 * math.pi / 2
                rr = r * (1 - 0.16 * math.sin(i / 12 * math.pi * 5))
                pts.append((cx + math.cos(a) * w * rr,
                            cy + math.sin(a) * h * rr))
            cv.line(pts, (230, 230, 240, 130), 1)
        sphere(cv, w * .55, h * .5, 3.4, '#2c1c3a')
        for d in (-1, 1):
            for i in range(3):
                cv.line([(w * .55, h * .5),
                         (w * .55 + d * (8 + i * 2), h * .5 - 4 + i * 5)],
                        shade('#2c1c3a', 1, 220), 1.2)
    return f


def simple_box(w, h, col, tex='wood', extra=None):
    def f(cv):
        soft_shadow(cv, w / 2, h - 1, w * .45, 4, 90)
        box(cv, 3, 3, w - 6, h - 5, 10, col, tex)
        if extra:
            extra(cv)
    return f


SPRITES = {}


def reg(name, w, h, fn):
    SPRITES[name] = (w, h, fn)


reg('double-bed', 110, 62, bed(110, 62, '#6d2a7a'))
reg('bed', 96, 58, bed(96, 58, '#2c5e7a'))
reg('coffin-bed', 84, 76, lambda cv: (
    soft_shadow(cv, 42, 74, 38, 5),
    coffin_door(52, 76)(Shifted(cv, 16, 0)),
    box(cv, 8, 52, 68, 20, 12, '#5e1220', 'quilt'),
    box(cv, 14, 46, 24, 12, 10, '#f2e3c2', 'quilt')))
reg('sofa', 156, 68, sofa(156, 76))
reg('armchair', 72, 64, sofa(72, 64, '#8e2a4a', arm=True))
reg('wardrobe', 64, 96, wardrobe(64, 96))
reg('bookshelf', 84, 96, shelf(84, 96, 'books'))
reg('soul-jar-shelf', 96, 44, shelf(96, 44, 'jars'))
reg('dining-table', 106, 56, table(106, 56))
reg('coffee-table', 92, 42, table(92, 42, '#5d3a20'))
reg('side-table', 40, 44, table(40, 44))
reg('nightstand', 40, 72, lambda cv: (
    table(40, 48)(Shifted(cv, 0, 24)), lamp(26, 40, '#c1272d')(Shifted(cv, 7, 0))))
reg('chair', 36, 56, chair(36, 56))
reg('desk-chair', 40, 58, chair(40, 58, '#2c3a5e'))
reg('reception-desk', 176, 78, desk(176, 78))
reg('bar-counter', 110, 60, lambda cv: (
    desk(110, 60)(cv),
    [soul_jar(cv, 16 + i * 26, 14, 6.4, c, '#f4fbff')
     for i, c in enumerate(['#8fe8d8', '#f5c8d8', '#f5d9a8', '#c4b5fd'])]))
reg('altar', 84, 72, lambda cv: (
    soft_shadow(cv, 42, 70, 38, 5),
    box(cv, 8, 30, 68, 40, 13, '#3a2c4a', 'stone'),
    box(cv, 2, 20, 80, 12, 15, '#574b7a', 'stone'),
    cone(cv, 42, 22, 13, 24, '#b388ff'),
    glow(cv, 42, 8, 20, (190, 150, 255), 80),
    sphere(cv, 42, 6, 5, '#e0c3fc'),
    [sphere(cv, 14 + i * 28, 26, 3.4, '#ffc857') for i in range(3)]))
reg('cage', 64, 84, cage(64, 84))
reg('door-closed', 48, 118, coffin_door(48, 118))
reg('door-open', 48, 118, coffin_door(48, 118, open_=True))
reg('door-haunted', 48, 118, coffin_door(48, 118, mat='metal'))
reg('window-day', 62, 72, window(62, 72))
reg('window-night', 62, 72, window(62, 72, night=True))
reg('window-devil', 104, 84, window(104, 84, night=True, devil=True))
reg('devil-window', 104, 84, window(104, 84, night=True, devil=True))
reg('ghost-picture', 40, 50, picture(40, 50, True))
reg('wall-clock', 40, 44, clock(40, 44))
reg('grandfather-clock', 54, 112, clock(54, 112, grand=True))
reg('key-rack', 52, 62, key_rack(52, 62))
reg('red-patterned-rug', 150, 30, rug(150, 30))
reg('potted-plant', 44, 62, plant(44, 62))
reg('monster-plant', 46, 66, plant(46, 66, monster=True))
reg('floor-lamp', 36, 92, lamp(36, 92))
reg('table-lamp', 32, 48, lamp(32, 48, '#c1272d'))
reg('fireplace', 84, 84, lambda cv: (
    soft_shadow(cv, 42, 82, 38, 5),
    box(cv, 4, 10, 76, 72, 12, '#6e3a2e', 'stone'),
    box(cv, 0, 4, 84, 10, 14, '#5d3a20', 'wood'),
    box(cv, 22, 34, 40, 48, 7, '#1c0d08'),
    glow(cv, 42, 62, 30, (255, 140, 60), 100),
    cone(cv, 42, 80, 15, 36, '#ff7b3d'),
    cone(cv, 42, 80, 9, 26, '#ffc857'),
    cone(cv, 42, 80, 4.6, 16, '#fff3c2'),
    box(cv, 26, 76, 32, 6, 8, '#3a2412', 'wood'),
    [sphere(cv, 14 + i * 28, 0, 3.2, '#ffc857') for i in range(3)]))
reg('minibar-fridge', 44, 62, lambda cv: (
    soft_shadow(cv, 22, 60, 19, 4),
    box(cv, 3, 3, 38, 57, 11, '#aeb8c4', 'metal'),
    box(cv, 5, 22, 34, 3, 6, '#5b6675', 'metal'),
    sphere(cv, 35, 32, 2.6, '#39424f'),
    box(cv, 9, 9, 12, 8, 4, '#3ee6c4')))
reg('rotary-phone', 40, 36, lambda cv: (
    soft_shadow(cv, 20, 34, 17, 4),
    box(cv, 4, 16, 32, 18, 9, '#c1272d', 'quilt'),
    sphere(cv, 20, 15, 13, '#8e1f30', ry=8),
    sphere(cv, 20, 24, 7.6, '#f2e3c2'),
    sphere(cv, 20, 24, 2.6, '#8e1f30')))
reg('luggage', 42, 52, lambda cv: (
    soft_shadow(cv, 21, 50, 18, 4),
    box(cv, 5, 12, 32, 38, 10, '#7a4a26', 'wood'),
    box(cv, 5, 28, 32, 5, 11, '#c9a86a'),
    box(cv, 15, 2, 12, 11, 5, '#4a2c16', 'wood'),
    box(cv, 10, 18, 9, 7, 4, '#3ee6c4'),
    box(cv, 24, 38, 9, 7, 4, '#ff8fa3')))
reg('cleaning-cart', 58, 62, lambda cv: (
    soft_shadow(cv, 29, 60, 25, 4),
    box(cv, 4, 22, 42, 32, 11, '#5b8a7a', 'metal'),
    box(cv, 8, 14, 16, 12, 8, '#b388ff', 'quilt'),
    cyl(cv, 50, 56, 3, 52, '#c9a86a'),
    cone(cv, 50, 56, 8, 18, '#e8dcc0'),
    sphere(cv, 13, 57, 5.4, '#241626'), sphere(cv, 42, 57, 5.4, '#241626')))
reg('cctv-camera', 44, 40, lambda cv: (
    box(cv, 18, 22, 8, 16, 5, '#5b6675', 'metal'),
    box(cv, 4, 8, 34, 17, 9, '#39424f', 'metal'),
    sphere(cv, 36, 16, 5.6, '#141824'),
    sphere(cv, 36, 16, 3, '#3ee6c4'),
    sphere(cv, 10, 12, 2.2, '#ff3b47')))
for _nm, _txt in (('neon-vacancy', 'VACANCY'), ('neon-open', 'OPEN')):
    def _neon(cv, txt=_txt):
        glow(cv, 42, 19, 44, (255, 84, 112), 85)
        box(cv, 3, 3, 78, 32, 5, '#14060a', 'metal')
        cv.d.rectangle([(7 + PAD) * 6, (7 + PAD) * 6,
                        (77 + PAD) * 6, (31 + PAD) * 6],
                       outline=(255, 143, 163, 255), width=3 * SCALE)
        try:
            from PIL import ImageFont
            font = ImageFont.truetype(
                '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',
                76)
        except Exception:
            font = None
        cv.d.text(((42 + PAD) * 6, (19 + PAD) * 6), txt,
                  fill=(255, 215, 220, 255), font=font, anchor='mm')
    reg(_nm, 84, 38, _neon)
reg('candle', 24, 40, lambda cv: (
    glow(cv, 12, 10, 18, (255, 190, 110), 90),
    cyl(cv, 12, 39, 5.4, 24, '#f2e3c2'),
    cone(cv, 12, 17, 3.6, 12, '#ffc857'),
    cone(cv, 12, 17, 1.8, 8, '#fff3c2')))
reg('potion', 30, 44, lambda cv: soul_jar(
    cv, 15, 43, 10.6, '#8fe8d8', '#eafff8', full=True))
for _nm, _full in (('soul-jar-empty', False), ('soul-jar-full', True)):
    def _jar(cv, full=_full):
        soul_jar(cv, 18, 45, 12.6, '#c4b5fd' if full else '#a8b8c8',
                 '#f0eaff', full=full)
    reg(_nm, 36, 46, _jar)
reg('cash', 44, 30, lambda cv: (
    box(cv, 3, 12, 38, 16, 8, '#2e7d4f', 'panels'),
    box(cv, 6, 7, 32, 8, 7, '#3a9e5e', 'panels'),
    sphere(cv, 22, 20, 6, '#e8f2d8')))
reg('helltronic-computer', 52, 56, lambda cv: (
    soft_shadow(cv, 26, 54, 22, 4),
    box(cv, 4, 4, 44, 40, 8, '#1c2438', 'metal'),
    quad(cv, [(8, 8), (44, 8), (44, 38), (8, 38)], '#0b3a34', 'stone'),
    glow(cv, 26, 23, 17, (62, 230, 196), 70),
    sphere(cv, 26, 23, 7.6, '#3ee6c4'),
    sphere(cv, 26, 23, 3.4, '#0b3a34'),
    box(cv, 12, 46, 28, 7, 6, '#39424f', 'metal')))
reg('cobweb', 48, 48, cobweb(48, 48))
reg('towel-stack', 44, 44, lambda cv: [
    box(cv, 5, 34 - i * 12, 34, 11, 9, c, 'quilt', seed=i)
    for i, c in enumerate(['#6aa8d8', '#b56576', '#e8f2ff'])])
reg('do-not-disturb', 30, 48, lambda cv: (
    box(cv, 7, 4, 16, 42, 4, '#c1272d', 'panels'),
    sphere(cv, 15, 13, 3.4, '#f2e3c2'),
    box(cv, 10, 24, 10, 3, 3, '#f2e3c2'),
    box(cv, 10, 31, 10, 3, 3, '#f2e3c2')))
reg('key', 30, 48, lambda cv: (
    glow(cv, 15, 12, 15, (232, 193, 90), 60),
    cv.arc(15, 12, 7.6, 7.6, 0, 360, shade('#e8c15a', 1), 3.4),
    box(cv, 13.4, 18, 3.4, 26, 3, '#e8c15a'),
    box(cv, 15, 36, 9, 3.6, 3, '#e8c15a'),
    box(cv, 15, 42, 7, 3.6, 3, '#e8c15a')))
reg('vanity-mirror', 48, 64, lambda cv: (
    box(cv, 3, 3, 42, 58, 6, '#8a6a24', 'wood'),
    quad(cv, [(8, 8), (40, 8), (40, 56), (8, 56)], '#b8d8e8', 'metal'),
    tri(cv, [(12, 52), (30, 12), (38, 12), (20, 52)], '#e8f4fa'),
    sphere(cv, 24, 5, 4, '#e8c15a')))
reg('tv-stand', 76, 72, lambda cv: (
    table(76, 34)(Shifted(cv, 0, 38)),
    box(cv, 7, 4, 62, 40, 7, '#141824', 'metal'),
    quad(cv, [(11, 8), (65, 8), (65, 40), (11, 40)], '#2c4a7a', 'stone'),
    glow(cv, 38, 24, 26, (110, 170, 255), 55),
    sphere(cv, 38, 24, 7, '#a8d8f0'),
    tri(cv, [(14, 38), (34, 20), (48, 38)], '#1c3a5e')))
reg('dresser', 64, 62, lambda cv: (
    soft_shadow(cv, 32, 60, 28, 4),
    box(cv, 3, 6, 58, 54, 12, '#5d3a20', 'wood'),
    [box(cv, 8, 12 + i * 16, 48, 13, 6, '#6e4526', 'wood', seed=i)
     for i in range(3)],
    [sphere(cv, 32, 18 + i * 16, 2.4, '#e8c15a') for i in range(3)]))
reg('radiator', 56, 52, lambda cv: (
    soft_shadow(cv, 28, 50, 24, 4, 80),
    [box(cv, 4 + i * 10.4, 6, 8, 42, 8, '#aeb8c4', 'metal') for i in range(5)],
    box(cv, 2, 4, 52, 5, 9, '#8a9ab5', 'metal')))
reg('chandelier', 72, 56, lambda cv: (
    cyl(cv, 36, 22, 1.8, 22, '#3a2c1c'),
    glow(cv, 36, 34, 34, (255, 200, 120), 90),
    sphere(cv, 36, 34, 17, '#c9a86a', ry=8),
    [sphere(cv, 10 + i * 13, 28 - abs(i - 2) * -3, 3.6, '#ffd98a', ry=4.6)
     for i in range(5)],
    sphere(cv, 36, 46, 4.4, '#e8c15a')))
reg('string-lights', 150, 36, string_lights(150, 36))
reg('ceiling-fan', 72, 44, lambda cv: (
    cyl(cv, 36, 16, 2.2, 16, '#39424f'),
    [quad(cv, [(36, 20), (36 + math.cos(i * 2.1) * 34, 20 + math.sin(i * 2.1) * 7),
               (36 + math.cos(i * 2.1) * 34, 25 + math.sin(i * 2.1) * 7),
               (36, 25)], '#7e8a99', 'metal') for i in range(3)],
    sphere(cv, 36, 23, 6, '#5b6675'),
    glow(cv, 36, 30, 18, (255, 210, 140), 65),
    sphere(cv, 36, 31, 4.4, '#ffe9b8')))
reg('ac-unit', 52, 30, lambda cv: (
    box(cv, 2, 3, 48, 24, 8, '#d8dee8', 'metal'),
    [box(cv, 7, 12 + i * 5.4, 38, 2.6, 4, '#8a9ab5') for i in range(3)],
    sphere(cv, 44, 8, 2, '#3ee6c4')))
reg('dresser-chair', 40, 58, chair(40, 58, '#2c3a5e'))

# ---- a6: basement claim sprites + pose overlays (kill procedural remnants) ----
def _drawer_bank(w, h):
    def f(cv):
        soft_shadow(cv, w/2, h-1, w*.46, 4, 100)
        box(cv, 2, 2, w-4, h-4, 12, '#c8d6e2', 'metal')
        cols, rows, gap = 3, 3, 4
        dw = (w - gap*(cols+1) - 4)/cols; dh = (h - gap*(rows+1) - 4)/rows
        for r in range(rows):
            for c in range(cols):
                dx = 4 + gap + c*(dw+gap); dy = 4 + gap + r*(dh+gap)
                box(cv, dx, dy, dw, dh, 5, '#8ea6ba' if (r+c) % 2 else '#a9bfd2', 'metal', seed=r*3+c)
                box(cv, dx+dw/2-9, dy+dh/2-1.6, 18, 3.2, 3, '#33465c')
                box(cv, dx+3, dy+3, 11, 4.4, 2, '#f4f1e6')
        for i in range(5):
            sphere(cv, 12+i*(w-24)/4, h-3, 8, '#e8f6ff', ry=2.6)
    return f
reg('cold-drawer-bank', 112, 88, _drawer_bank(112, 88))
reg('gurney', 104, 64, lambda cv: (
    soft_shadow(cv, 52, 62, 46, 4, 100),
    box(cv, 14, 34, 6, 24, 4, '#e8edf2', 'metal'), box(cv, 84, 34, 6, 24, 4, '#e8edf2', 'metal'),
    box(cv, 14, 46, 76, 4, 4, '#c8d6e2', 'metal'),
    sphere(cv, 17, 60, 5, '#2b3542'), sphere(cv, 87, 60, 5, '#2b3542'),
    box(cv, 2, 26, 100, 7, 10, '#aebfd0', 'metal'),
    sphere(cv, 52, 25, 47, '#eef2f5', ry=11), sphere(cv, 24, 20, 13, '#f7fafc', ry=8),
    sphere(cv, 84, 23, 9, '#e2eaf2', ry=6)))
reg('exam-table', 132, 68, lambda cv: (
    soft_shadow(cv, 66, 66, 58, 4, 100),
    box(cv, 16, 30, 9, 36, 6, '#33506e', 'metal'), box(cv, 107, 30, 9, 36, 6, '#33506e', 'metal'),
    box(cv, 16, 54, 100, 5, 5, '#33506e', 'metal'),
    box(cv, 2, 22, 128, 8, 12, '#46688c', 'metal'),
    sphere(cv, 66, 21, 60, '#eef2f5', ry=12), sphere(cv, 34, 15, 16, '#f7fafc', ry=9),
    box(cv, 8, 28, 116, 18, 6, '#e2eaf2', 'quilt')))
reg('instrument-tray', 40, 62, lambda cv: (
    soft_shadow(cv, 20, 60, 15, 3.4, 90),
    cyl(cv, 20, 60, 2.2, 38, '#aebfd0'),
    box(cv, 2, 14, 36, 7, 8, '#c8d6e2', 'metal'),
    box(cv, 7, 10, 10, 2.6, 2, '#5d7288'), box(cv, 22, 9, 11, 2.6, 2, '#5d7288'),
    box(cv, 27, 2, 7, 10, 3, '#7fd4c1', 'metal')))
reg('sink-unit', 62, 96, lambda cv: (
    soft_shadow(cv, 31, 94, 27, 4, 90),
    box(cv, 0, 16, 62, 5, 6, '#46688c', 'metal'),
    [soul_jar(cv, 12+i*19, 10, 5.6, c, '#f4fbff') for i, c in enumerate(['#8fe8d8', '#a9e6ff', '#ffd76a'])],
    box(cv, 3, 52, 56, 42, 10, '#3d5875', 'metal'),
    box(cv, 8, 60, 21, 28, 5, '#2e435c', 'panels'), box(cv, 33, 60, 21, 28, 5, '#2e435c', 'panels'),
    box(cv, 0, 45, 62, 8, 11, '#c8d6e2', 'metal'),
    sphere(cv, 31, 49, 17, '#8ea6ba', ry=3.6),
    cyl(cv, 31, 45, 2.4, 14, '#e8edf2'), box(cv, 31, 29, 11, 3.4, 3, '#e8edf2', 'metal')))
reg('clipboard', 30, 42, lambda cv: (
    box(cv, 2, 4, 26, 36, 4, '#6b4a2f', 'wood'),
    box(cv, 5, 9, 20, 28, 3, '#f4f1e6', 'panels'),
    box(cv, 10, 1, 10, 7, 3, '#8d99b8', 'metal'),
    [box(cv, 8, 15+i*6, 14-(i % 2)*5, 1.8, 1, '#8a94a4') for i in range(4)]))
reg('morgue-lamp', 64, 64, lambda cv: (
    glow(cv, 32, 30, 34, (255, 214, 140), 95),
    cyl(cv, 32, 16, 1.8, 16, '#2b3542'),
    cone(cv, 32, 34, 17, 18, '#e8edf2'),
    sphere(cv, 32, 35, 11, '#ffe6a3', ry=4),
    quad(cv, [(18, 36), (46, 36), (62, 64), (2, 64)], '#ffdc96')))
reg('storage-unit', 92, 92, lambda cv: (
    soft_shadow(cv, 46, 90, 42, 4, 95),
    box(cv, 3, 3, 86, 87, 12, '#6e4f30', 'wood'),
    [box(cv, 8, 10+i*27, 76, 4, 8, '#4a3423', 'wood') for i in range(3)],
    [box(cv, 12+(i % 3)*25, 16+(i//3)*27, 19, 17, 9, c, 'wood', seed=i)
     for i, c in enumerate(['#a97c50', '#8a6238', '#b56576', '#6aa8d8', '#c9a86a', '#7a9e7e', '#a97c50', '#8a6238'])],
    [sphere(cv, 20+i*24, 12, 5, '#e8c15a', ry=6) for i in range(3)]))
def _meat(cv, cx, cy, w, h):
    sphere(cv, cx, cy, w/2, '#c65b6b', ry=h/2)
    sphere(cv, cx-w*.12, cy-h*.14, w*.3, '#e08a96', ry=h*.16)
    sphere(cv, cx, cy-h/2-3, 4.4, '#f2ead8', ry=3.2)
reg('meat-rail', 112, 64, lambda cv: (
    box(cv, 2, 6, 108, 4, 4, '#4a4a52', 'metal'),
    [_meat(cv, 20+i*36, 40, 27, 36) for i in range(3)]))
reg('chopping-block', 142, 68, lambda cv: (
    soft_shadow(cv, 71, 66, 66, 4, 100),
    box(cv, 14, 34, 10, 32, 8, '#6f4a26', 'wood'), box(cv, 118, 34, 10, 32, 8, '#6f4a26', 'wood'),
    box(cv, 18, 54, 106, 5, 6, '#6f4a26', 'wood'),
    box(cv, 51, 42, 40, 20, 9, '#8a6238', 'wood'),
    box(cv, 2, 20, 138, 14, 14, '#b07a3f', 'wood'),
    box(cv, 6, 20, 130, 5, 8, '#c99a5e', 'wood'),
    _meat(cv, 62, 13, 72, 19)))
reg('mincer', 44, 78, lambda cv: (
    soft_shadow(cv, 22, 76, 18, 3.6, 90),
    box(cv, 11, 30, 22, 42, 10, '#8d99b8', 'metal'),
    cone(cv, 22, 32, 15, 16, '#5d6a80'),
    box(cv, 32, 40, 12, 3.4, 3, '#39445f', 'metal'),
    sphere(cv, 45, 39, 3.6, '#33465c')))
reg('cleaver-rack', 46, 64, lambda cv: (
    box(cv, 4, 4, 38, 56, 5, '#6e4f30', 'wood'),
    [box(cv, 12, 12+i*22, 24, 15, 3, '#c8d2dc', 'metal', seed=i) for i in range(2)],
    [box(cv, 8, 16+i*22, 10, 4, 3, '#5a4632', 'wood') for i in range(2)]))
reg('pose-cocoon', 56, 96, lambda cv: (
    sphere(cv, 28, 48, 23, '#e9e4d8', ry=44),
    sphere(cv, 28, 30, 18, '#f4efe2', ry=26),
    [box(cv, 8, 18+i*13, 40, 2.6, 2, '#b9b09a') for i in range(6)]))
reg('pose-web', 84, 110, cobweb(84, 110))
reg('pose-bat', 72, 48, lambda cv: (
    tri(cv, [(36, 22), (2, 6), (12, 30)], '#2c1c3a'),
    tri(cv, [(36, 22), (70, 6), (60, 30)], '#2c1c3a'),
    sphere(cv, 36, 26, 13, '#3a2a4a', ry=15),
    sphere(cv, 31, 22, 2.6, '#ff3b47'), sphere(cv, 41, 22, 2.6, '#ff3b47'),
    cone(cv, 30, 14, 4, 9, '#3a2a4a'), cone(cv, 42, 14, 4, 9, '#3a2a4a')))
reg('pose-blanket', 96, 40, lambda cv: (
    box(cv, 3, 10, 90, 27, 10, '#b56576', 'quilt'),
    box(cv, 3, 10, 90, 8, 6, '#d48a9c', 'quilt'),
    sphere(cv, 16, 14, 13, '#f2e3c2', ry=8)))
