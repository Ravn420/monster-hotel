#!/usr/bin/env python3
"""Room shell tiles + per-kind dressing overlays (front-facing
dollhouse, Concept A). Tile/overlay box 190x178 game units
(lobby 878, dining 380); origin at room rect corner.
Palettes mirror lpRoomPalette in 50-graphics.js.
"""
import math
from lpmesh import (box, prism, sphere, cyl, cone, quad, tri, shade,
                    glow, soft_shadow, tex_overlay, gradient_poly,
                    vignette_grade, floor_pool)
import sprites_furniture as F
from sprites_furniture import Shifted

PALETTES = {
    'guest-day': dict(wall='#5e3790', wall2='#43256e', wains='#eed9b8',
                      trim='#4e2f1a', floorA='#e9e0ca', floorB='#8b98b4',
                      rug='#a3132e'),
    'guest-night': dict(wall='#402464', wall2='#3a2160', wains='#eed9b8',
                        trim='#4e2f1a', floorA='#e9e0ca', floorB='#8b98b4',
                        rug='#a3132e'),
    'dark': dict(wall='#3d2462', wall2='#261740', wains='#eed9b8',
                 trim='#4e2f1a', floorA='#d8cfb8', floorB='#2c3a5e',
                 rug='#6e1428'),
    'morgue': dict(wall='#33456e', wall2='#26355c', wains='#c8d4e4',
                   trim='#2c3a4a', floorA='#d8cfb8', floorB='#3a5a7a',
                   rug='#2c4a6e'),
    'dollhouse': dict(wall='#8a4a6e', wall2='#743a5c', wains='#eed9b8',
                      trim='#4e2f1a', floorA='#e9e0ca', floorB='#8b98b4',
                      rug='#c94a7a'),
    'crawl': dict(wall='#1c1c2c', wall2='#141422', wains='#3a3a4a',
                  trim='#23233a', floorA='#5a5a66', floorB='#23233a',
                  rug='#3a2c3a'),
    'lair': dict(wall='#6e6e7e', wall2='#565664', wains='#d8d8e0',
                 trim='#3a3a4a', floorA='#d8d8e0', floorB='#4a4a5e',
                 rug='#6e1428'),
    'kitchen': dict(wall='#6e3a4a', wall2='#5a2c3c', wains='#eed9b8',
                    trim='#4e2f1a', floorA='#e9e0ca', floorB='#8b98b4',
                    rug='#a3132e'),
    'storage': dict(wall='#4a3a2c', wall2='#3a2c20', wains='#8a7a5e',
                    trim='#33241a', floorA='#d3c6ae', floorB='#6e6455',
                    rug='#6e4a2c'),
    'shop': dict(wall='#2c5e5a', wall2='#214a46', wains='#eed9b8',
                 trim='#4e2f1a', floorA='#e9e0ca', floorB='#8b98b4',
                 rug='#c9971f'),
    'boarded': dict(wall='#2a2138', wall2='#1e1830', wains='#4a4038',
                    trim='#33241a', floorA='#5a5a66', floorB='#2c3550',
                    rug='#3a2c3a'),
    'lobby': dict(wall='#5e3790', wall2='#43256e', wains='#eed9b8',
                  trim='#4e2f1a', floorA='#e9e0ca', floorB='#8b98b4',
                  rug='#a3132e'),
}


def shell_tile(pal_key):
    P = PALETTES[pal_key]

    def f(cv):
        x0, top, W, H = 3, 3, 184, 172
        bot, floor_y = top + H, top + 96
        # wallpaper
        quad(cv, [(x0, top), (x0 + W, top), (x0 + W, floor_y), (x0, floor_y)],
             P['wall'], 'stripes')
        # side-wall returns + corner AO
        dep = 26
        quad(cv, [(x0, top), (x0 + dep, top + 9), (x0 + dep, floor_y),
                  (x0, floor_y)], shade(P['wall2'], .8))
        quad(cv, [(x0 + W - dep, top + 9), (x0 + W, top), (x0 + W, floor_y),
                  (x0 + W - dep, floor_y)], shade(P['wall2'], .66))
        quad(cv, [(x0, top + 64), (x0 + dep, top + 69), (x0 + dep, floor_y),
                  (x0, floor_y)], shade(P['wains'], .78), 'panels')
        quad(cv, [(x0 + W - dep, top + 69), (x0 + W, top + 64),
                  (x0 + W, floor_y), (x0 + W - dep, floor_y)],
             shade(P['wains'], .64), 'panels')
        # wainscot + rails
        quad(cv, [(x0, top + 64), (x0 + W, top + 64), (x0 + W, floor_y),
                  (x0, floor_y)], P['wains'], 'panels')
        box(cv, x0, top + 62, W, 4, 6, '#c9a86a')
        box(cv, x0, floor_y - 4, W, 4, 6, '#8e1f30')
        # cornice + posts
        box(cv, x0, top, W, 11, 10, P['trim'], 'wood')
        box(cv, x0, top + 11, W, 5, 8, shade(P['trim'], 1.3), 'wood')
        box(cv, x0, top, 10, floor_y - top, 8, P['trim'], 'wood')
        box(cv, x0 + W - 10, top, 10, floor_y - top, 8, P['trim'], 'wood')
        # ceiling beams (depth) + skirting shadow line
        for bx in (0.30, 0.52, 0.74):
            box(cv, x0 + W*bx - 4, top + 14, 8, 7, 12, shade(P['trim'], .82), 'wood')
        for i in range(6):
            cv.rect(x0, floor_y - 3 - i*1.6, W, 1.6, (8, 3, 18, int(64*(1-i/6))))
        # checker floor, perspective rows
        rows = [0.13, 0.15, 0.16, 0.17, 0.19, 0.20]
        ry = floor_y
        for r, rw in enumerate(rows):
            rh = (bot - floor_y) * rw
            cw = 21 + r * 3.4
            off = (r % 2) * cw / 2
            cx = x0 - off
            i = 0
            while cx < x0 + W:
                a, b = max(x0, cx), min(x0 + W, cx + cw)
                if b > a:
                    quad(cv, [(a, ry), (b, ry), (b, ry + rh + .5),
                              (a, ry + rh + .5)],
                         shade(P['floorB'] if (i + r) % 2 else P['floorA'],
                               .9 + r * .04))
                cx += cw; i += 1
            ry += rh
        # AO: cornice + wall/floor junction
        for i in range(10):
            t = i / 10
            cv.rect(x0, top + 16 + i * 2.2, W, 2.2, (10, 4, 22, int(52 * (1 - t))))
            cv.rect(x0, floor_y - 14 + i * 2.6, W, 2.6,
                    (10, 4, 22, int(46 * math.sin(t * math.pi))))
        # warm glow pools + grading
        cold = pal_key == 'morgue'
        for gx in (0.26, 0.74):
            glow(cv, x0 + W * gx, top + 58, 74,
                 (150, 200, 255) if cold else (255, 186, 110), 82)
        for i in range(12):
            t = i / 12
            cv.rect(x0, bot - i * 3, W, 3, (10, 4, 22, int(40 * (1 - t))))
        floor_pool(cv, x0 + W * .5, bot - 26, 86,
                   (150, 200, 255) if cold else (255, 196, 120), 44)
        # floor perspective gradient (far darker, near warmer)
        for i in range(14):
            t = i / 14
            cv.rect(x0, floor_y + t*(bot-floor_y), W, (bot-floor_y)/14 + 1,
                    (16, 8, 34, int(58*(1-t))) if t < .5 else (255, 190, 120, int(26*(t-.5)*2)))
        # window light shaft (day warm / night cool) + string-light bokeh
        shaft = (170, 205, 255, 34) if ('night' in pal_key or pal_key in ('dark','crawl','morgue')) else (255, 214, 150, 42)
        cv.poly([(x0+W*.58, top+18), (x0+W*.82, top+18),
                 (x0+W*.96, bot-8), (x0+W*.62, bot-8)], shaft)
        for i, (bx, by, br) in enumerate([(0.18,0.16,7),(0.42,0.11,5),(0.66,0.15,8),(0.86,0.10,5)]):
            glow(cv, x0+W*bx, top+H*by, br*2.2, (255, 205, 130), 38)
            sphere(cv, x0+W*bx, top+H*by, 1.6, '#ffe9b8')
        vignette_grade(cv, x0, top, W, H,
                       warm=(150, 200, 255) if cold else (255, 176, 96),
                       strength=.55 if cold else 1.18)
    return f


def _rug(cv, cx, bot, w, col):
    F.rug(w, 27)(Shifted(cv, cx - w / 2, bot - 37))


def overlay(kind):
    """Dressing overlay; box width by kind."""
    W = 878 if kind == 'lobby' else 380 if kind == 'dining' else 190
    x0, top, bot = 3, 3, 175
    inner = W - 6

    def f(cv):
        P = PALETTES.get(kind, PALETTES['guest-day'])
        if kind == 'boarded':
            F.cobweb(46, 46)(Shifted(cv, x0 + 6, top + 12))
            for by in (53, 89, 125):
                box(cv, x0 + 10, top + by, inner - 20, 16, 8, '#7a5a3a', 'wood')
            quad(cv, [(x0 + 16, top + 128), (x0 + inner - 16, top + 44),
                      (x0 + inner - 16, top + 60), (x0 + 16, top + 144)],
                 '#6e4f30', 'wood')
            for nx in (.12, .5, .88):
                sphere(cv, x0 + inner * nx, top + 61, 2.4, '#aeb8c4')
            cv.rect(x0, top, inner, 172, (8, 10, 22, 96))
            return
        if kind not in ('morgue', 'shaft'):
            _rug(cv, x0 + inner / 2, bot, min(inner * .56, 240),
                 P.get('rug', '#a3132e'))
        if kind == 'lobby':
            F.window(104, 84, night=True, devil=True)(Shifted(cv, x0 + 292, top + 10))
            F.picture(40, 50, True)(Shifted(cv, x0 + 248, top + 16))
            F.clock(40, 44)(Shifted(cv, x0 + 418, top + 16))
            F.shelf(78, 40, 'jars')(Shifted(cv, x0 + 462, top + 28))
            F.key_rack(52, 62)(Shifted(cv, x0 + 740, top + 32))
            F.plant(40, 62)(Shifted(cv, x0 + 20, bot - 72))
            F.plant(38, 58)(Shifted(cv, x0 + 800, bot - 68))
            F.lamp(32, 72, '#c1272d')(Shifted(cv, x0 + 208, bot - 84))
            F.string_lights(300, 36)(Shifted(cv, x0 + 40, top + 14))
            F.string_lights(300, 36)(Shifted(cv, x0 + 470, top + 14))
        elif kind == 'dining':
            F.window(62, 72)(Shifted(cv, x0 + 60, top + 12))
            F.picture(40, 50, True)(Shifted(cv, x0 + inner - 116, top + 16))
            F.SPRITES['chandelier'][2](Shifted(cv, x0 + 52, top))
            F.SPRITES['chandelier'][2](Shifted(cv, x0 + 252, top))
            box(cv, x0 + inner / 2 - 32, top + 14, 64, 38, 5, '#241626', 'panels')
            for i in range(3):
                box(cv, x0 + inner / 2 - 23, top + 22 + i * 9, 46, 2.6, 2, '#e8c15a')
            F.plant(38, 58)(Shifted(cv, x0 + 6, bot - 66))
            glow(cv, x0 + inner / 2, top + 52, 80, (255, 200, 120), 60)
        elif kind in ('seance', 'worship', 'temple'):
            F.window(56, 66, night=True)(Shifted(cv, x0 + 62, top + 12))
            F.picture(34, 44, True)(Shifted(cv, x0 + 118, top + 16))
            F.shelf(68, 36, 'jars')(Shifted(cv, x0 + 104, top + 56))
            box(cv, x0 + 8, top + 13, inner - 16, 2.6, 2, '#ff5470')
            box(cv, x0 + 8, top + 18, inner - 16, 1.8, 2, '#3ee6c4')
            F.table(84, 48, '#3a2c4a')(Shifted(cv, x0 + 48, bot - 82))
            glow(cv, x0 + inner / 2, bot - 92, 52, (179, 136, 255), 85)
            sphere(cv, x0 + inner / 2, bot - 92, 14, '#b388ff')
            sphere(cv, x0 + inner / 2 - 4, bot - 98, 5, '#e0c3fc')
            for d in (-1, 1):
                F.SPRITES['candle'][2](Shifted(cv, x0 + inner / 2 + d * 44 - 12,
                                                bot - 84))
            for i in range(5):
                F.SPRITES['candle'][2](Shifted(cv, x0 + 22 + i * 34, bot - 48))
        elif kind == 'crawl':
            F.cobweb(56, 56)(Shifted(cv, x0 + 6, top + 12))
            F.cobweb(50, 50)(Shifted(cv, x0 + inner - 58, top + 12))
            for i in range(3):
                box(cv, x0 + 32 + i * 44, top + 16, 2, 34 + i * 10, 2, '#8a93a8')
                sphere(cv, x0 + 33 + i * 44, top + 62 + i * 10, 12,
                       '#d8e4d0', ry=17)
                sphere(cv, x0 + 33 + i * 44, top + 58 + i * 10, 7,
                       '#b9c4a8', ry=10)
            sphere(cv, x0 + inner * .72, bot - 22, 10, '#e8dcc0', ry=8)
            sphere(cv, x0 + inner * .69, bot - 24, 2.6, '#241626')
            sphere(cv, x0 + inner * .75, bot - 24, 2.6, '#241626')
        elif kind == 'dollhouse':
            box(cv, x0 + 22, bot - 98, 66, 74, 10, '#f6a5bb', 'panels')
            cone(cv, x0 + 55, bot - 98, 42, 27, '#c9184a')
            F.window(38, 44)(Shifted(cv, x0 + 36, bot - 90))
            F.picture(34, 44, True)(Shifted(cv, x0 + 118, top + 16))
            F.shelf(62, 34, 'jars')(Shifted(cv, x0 + 106, top + 62))
        elif kind == 'lair':
            box(cv, x0 + 16, bot - 94, 60, 70, 12, '#8a93a8', 'metal')
            glow(cv, x0 + 46, bot - 72, 26, (62, 230, 196), 70)
            sphere(cv, x0 + 46, bot - 72, 12, '#3ee6c4')
            box(cv, x0 + inner - 92, bot - 82, 46, 58, 10, '#565664', 'metal')
            F.cobweb(44, 44)(Shifted(cv, x0 + 8, top + 12))
        elif kind == 'security':
            for i in range(3):
                box(cv, x0 + 16 + i * 54, top + 20, 46, 36, 5, '#141824', 'metal')
                quad(cv, [(x0 + 20 + i * 54, top + 24), (x0 + 58 + i * 54, top + 24),
                          (x0 + 58 + i * 54, top + 52), (x0 + 20 + i * 54, top + 52)],
                     '#0b3a34', 'stone')
                glow(cv, x0 + 39 + i * 54, top + 38, 18, (62, 230, 196), 55)
            F.desk(96, 52)(Shifted(cv, x0 + 44, bot - 76))
        elif kind == 'dark':
            F.window(56, 66, night=True)(Shifted(cv, x0 + 62, top + 12))
            F.shelf(56, 34, 'jars')(Shifted(cv, x0 + 122, top + 58))
            glow(cv, x0 + inner / 2, top + 16, 92, (255, 84, 112), 62)
            glow(cv, x0 + inner / 2, top + 20, 80, (62, 230, 196), 44)
            box(cv, x0 + 8, top + 13, inner - 16, 2.6, 2, '#ff8fa3')
            box(cv, x0 + 8, top + 18, inner - 16, 1.8, 2, '#8ff5e0')
            F.SPRITES['dresser'][2](Shifted(cv, x0 + 82, bot - 86))
            F.SPRITES['helltronic-computer'][2](Shifted(cv, x0 + 94, bot - 138))
            F.chair(40, 58, '#2c3a5e')(Shifted(cv, x0 + 90, bot - 58))
        elif kind == 'morgue':
            F.shelf(66, 38, 'jars')(Shifted(cv, x0 + 60, top + 54))
            F.cobweb(44, 44)(Shifted(cv, x0 + 6, top + 12))
            F.window(50, 60, night=True)(Shifted(cv, x0 + 118, top + 12))
            box(cv, x0 + 16, bot - 60, 112, 14, 14, '#aeb8c4', 'metal')
            box(cv, x0 + 24, bot - 46, 10, 34, 8, '#7e8a99', 'metal')
            box(cv, x0 + 104, bot - 46, 10, 34, 8, '#7e8a99', 'metal')
            box(cv, x0 + 32, bot - 72, 60, 12, 10, '#c8d4e4', 'quilt')
            box(cv, x0 + 16, bot - 48, 112, 4, 12, '#5b6d84', 'metal')
            glow(cv, x0 + 60, top + 50, 66, (150, 200, 255), 60)
            for r in range(3):
                for c2 in range(3):
                    box(cv, x0 + 126 + c2 * 20, top + 64 + r * 24, 18, 21, 6,
                        '#8a9ab5', 'metal')
                    box(cv, x0 + 131 + c2 * 20, top + 72 + r * 24, 8, 3, 3,
                        '#39424f')
            box(cv, x0 + 96, bot - 42, 46, 8, 10, '#7e8a99', 'metal')
            for i in range(3):
                F.soul_jar(cv, x0 + 106 + i * 15, bot - 42, 4.6,
                           ['#9fd8e8', '#c4b5fd', '#a7e8c8'][i], '#eaf6ff')
        elif kind == 'kitchen':
            F.window(56, 66)(Shifted(cv, x0 + 62, top + 12))
            F.picture(34, 44, True)(Shifted(cv, x0 + 140, top + 16))
            F.shelf(64, 36, 'jars')(Shifted(cv, x0 + 114, top + 60))
            F.plant(38, 56)(Shifted(cv, x0 + 6, bot - 64))
            box(cv, x0 + 52, bot - 64, 64, 16, 14, '#8a6a4a', 'wood')
            box(cv, x0 + 58, bot - 48, 10, 36, 8, '#5d4030', 'wood')
            box(cv, x0 + 100, bot - 48, 10, 36, 8, '#5d4030', 'wood')
            box(cv, x0 + 122, bot - 68, 48, 56, 12, '#6e3a2e', 'stone')
            cyl(cv, x0 + 136, bot - 68, 13, 16, '#39424f')
            cyl(cv, x0 + 156, bot - 68, 10, 12, '#7e8a99')
            glow(cv, x0 + 146, bot - 44, 24, (255, 140, 60), 80)
            box(cv, x0 + 130, bot - 52, 32, 30, 5, '#2c1c14')
            box(cv, x0 + 134, bot - 48, 24, 20, 4, '#ff7b3d')
            for i in range(3):
                sphere(cv, x0 + 128 + i * 16, top + 44, 9, '#5b6675', ry=11)
                box(cv, x0 + 126 + i * 16, top + 20, 3, 14, 2, '#39424f')
        elif kind in ('storage', 'shop'):
            F.cobweb(44, 44)(Shifted(cv, x0 + 6, top + 12))
            F.shelf(104, 92, 'jars' if kind == 'shop' else 'books')(
                Shifted(cv, x0 + 12, bot - 116))
            box(cv, x0 + inner - 92, bot - 60, 52, 48, 12, '#a67c52', 'wood')
            box(cv, x0 + inner - 80, bot - 98, 40, 38, 10, '#b98a5e', 'wood')
            box(cv, x0 + inner - 48, bot - 22, 38, 20, 10, '#b98a5e', 'wood')
            F.plant(34, 52, monster=(kind == 'shop'))(
                Shifted(cv, x0 + inner - 36, bot - 58))
            if kind == 'shop':
                F.SPRITES['neon-open'][2](Shifted(cv, x0 + inner - 100, top + 14))
                F.desk(104, 54)(Shifted(cv, x0 + 70, bot - 78))
        elif kind == 'shaft':
            quad(cv, [(x0 + 56, top + 14), (x0 + 128, top + 14),
                      (x0 + 128, top + 140), (x0 + 56, top + 140)],
                 '#39424f', 'metal')
            box(cv, x0 + 82, top + 28, 20, 96, 6, '#232a3d', 'metal')
            sphere(cv, x0 + 92, top + 32, 10, '#e8c15a')
            for i in range(4):
                box(cv, x0 + 62, top + 52 + i * 30, 60, 3, 3, '#7e8a99')
            box(cv, x0 + 66, bot - 98, 52, 86, 10, '#4a3a5e', 'metal')
            box(cv, x0 + 90, bot - 98, 3, 86, 4, '#e8c15a')
            box(cv, x0 + 74, bot - 90, 36, 26, 4, '#ffe9b8')
            glow(cv, x0 + 92, bot - 82, 44, (255, 210, 140), 65)
            F.cobweb(40, 40)(Shifted(cv, x0 + 6, top + 12))
        else:  # guest day/night
            night = kind == 'guest-night'
            F.window(62, 72, night=night)(Shifted(cv, x0 + 62, top + 10))
            F.picture(34, 44, True)(Shifted(cv, x0 + 16, top + 16))
            F.SPRITES['ac-unit'][2](Shifted(cv, x0 + 124, top + 4))
            F.shelf(52, 32, 'jars')(Shifted(cv, x0 + 126, top + 58))
            F.plant(38, 58)(Shifted(cv, x0 + 4, bot - 68))
            F.lamp(30, 66)(Shifted(cv, x0 + 148, bot - 76))
            F.string_lights(150, 36)(Shifted(cv, x0 + 18, top + 12))
        # soft shadows under dressing
        soft_shadow(cv, x0 + inner * .3, bot - 10, min(inner * .36, 140), 5, 70)
        soft_shadow(cv, x0 + inner * .72, bot - 10, min(inner * .36, 140), 5, 70)
    return W, 178, f


OVERLAY_KINDS = ['lobby', 'dining', 'guest-day', 'guest-night', 'dark',
                 'seance', 'crawl', 'dollhouse', 'lair', 'security',
                 'morgue', 'kitchen', 'storage', 'shop', 'shaft', 'boarded']
