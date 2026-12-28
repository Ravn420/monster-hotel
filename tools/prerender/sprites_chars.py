#!/usr/bin/env python3
"""Character mesh sprites: caretaker/guests/monsters, idle + 4 walk
frames. Configs mirror lpCharCfg in src/js/50-graphics.js.
Sprite box 96x140 game units, feet at y=140, centre x=48.
"""
import math
from lpmesh import (box, prism, sphere, cyl, cone, quad, tri, shade,
                    glow, soft_shadow, hash2)
from sprites_furniture import Shifted, render, PAD, SCALE

NAMES = [
    'caretaker', 'caretaker-neutral', 'caretaker-terrified',
    'guest-honeymooner', 'guest-backpacker', 'guest-businessman',
    'guest-generic-happy', 'guest-generic-scared', 'guest-generic-angry',
    'guest-grandma', 'guest-trucker', 'guest-kid', 'guest-priest',
    'guest-sceptic', 'guest-influencer', 'guest-podcaster',
    'guest-rival-owner', 'guest-undercover-cop',
    'boss-inspector', 'boss-detective', 'boss-influencer',
    'boss-darknet-auditor',
    'monster-vampire-bellhop', 'monster-werewolf', 'monster-ghost-maid',
    'monster-demon-manager', 'monster-witch-housekeeper',
    'monster-franken-handyman', 'monster-skeleton-concierge',
    'monster-mummy', 'monster-gargoyle', 'monster-pumpkin-head',
    'monster-zombie-porter', 'monster-vent-spider',
    'monster-generic-happy', 'monster-generic-scared',
    'monster-generic-angry',
    # staff/cook/doll/tall-figure aliases used by special draw paths
    'staff-cook', 'staff-cleaner', 'doll', 'tall-figure',
]


def cfg(name):
    c = dict(skin='#f2c49b', hair='#3a2a1c', top='#3a6ea8',
             bottom='#2c3a5e', eye='#241626', kind='human', acc='',
             expr='happy')
    n = name
    h = hash2(len(n), ord(n[0]) * 7 + ord(n[-1]))
    skins = ['#f2c49b', '#e8b08a', '#c98a5e', '#8a5a3a', '#f4e8dc']
    tops = ['#c1272d', '#2e7d6b', '#e8a13a', '#5b4a9e', '#3a6ea8',
            '#b56576', '#7a4a26']
    c['skin'] = skins[int(h * len(skins)) % len(skins)]
    c['top'] = tops[int(h * 7) % len(tops)]
    c['eye'] = ['#5a3a22', '#2c4a7a', '#2e6e4a', '#6e4a2c'][int(h * 13) % 4]
    def U(**kw):
        c.update(kw)
    if n.startswith('caretaker'):
        U(skin='#b9c4a8', hair='#14101f', top='#1d2440', bottom='#141824',
          eye='#8e1f30', kind='caretaker',
          expr='scared' if n == 'caretaker-terrified' else
          'stern' if n == 'caretaker-neutral' else 'grin')
    elif 'ghost' in n:
        U(kind='ghost', skin='#f4f1de', top='#e8e4f4')
    elif 'vampire' in n:
        U(kind='vampire', skin='#f4e8dc', hair='#14101f', top='#c1272d',
          bottom='#1c1426', eye='#8e1f30', expr='grin')
    elif 'werewolf' in n:
        U(kind='werewolf', skin='#7a8699', hair='#5b6675', top='#4a3a5e',
          eye='#ffc857', expr='grin')
    elif 'franken' in n or n == 'staff-cook':
        U(kind='franken', skin='#8ab57a', hair='#241626', top='#4a3423',
          expr='stern')
        if n == 'staff-cook':
            U(acc='chef', top='#f2e3c2')
    elif 'skeleton' in n:
        U(kind='skeleton', skin='#f2ecd8', hair='#f2ecd8', top='#241626',
          eye='#ff3b47')
    elif 'witch' in n or n == 'staff-cleaner':
        U(kind='witch', skin='#c9d8a8', hair='#5e2a6e', top='#3d2462',
          expr='grin')
    elif 'demon' in n or 'darknet' in n:
        U(kind='demon', skin='#c94a5e', hair='#241626', top='#2c1426',
          eye='#ffc857', expr='grin')
    elif 'mummy' in n:
        U(kind='mummy', skin='#e8dcc0', hair='#d8c8a8', top='#e8dcc0',
          expr='stern')
    elif 'gargoyle' in n:
        U(kind='gargoyle', skin='#8a93a8', hair='#5b6675', top='#39424f',
          eye='#ffc857', expr='stern')
    elif 'pumpkin' in n:
        U(kind='pumpkin', skin='#e87b2e', hair='#2e7d4f', top='#3a2c1c',
          eye='#ffc857', expr='grin')
    elif 'zombie' in n:
        U(kind='zombie', skin='#9ab57a', hair='#3a4a2c', top='#5e4a3a',
          expr='scared')
    elif 'spider' in n:
        U(kind='spider', skin='#4a3a5e', hair='#241626', top='#2c1c3a',
          eye='#ff3b47', expr='grin')
    elif n.startswith('monster-'):
        U(kind='monster',
          skin=['#8a5ec9', '#57b57a', '#e87b4a', '#4a9ec9', '#c94a8a'][int(h * 5) % 5],
          top=['#3d2462', '#2e5e4a', '#7a2a3a', '#2c3a5e'][int(h * 4) % 4],
          expr='grin' if h > .5 else 'happy')
    elif n == 'doll':
        U(kind='doll', skin='#f4d8dc', hair='#c9184a', top='#8e2a4a',
          expr='stern')
    elif n == 'tall-figure':
        U(kind='tall', skin='#d8d4e8', hair='#14101f', top='#1c1426',
          eye='#ff3b47', expr='stern')
    elif 'grandma' in n:
        U(acc='bun', hair='#d8d8d8', top='#b56576')
    elif 'priest' in n:
        U(acc='collar', top='#241626', hair='#d8d8d8')
    elif 'trucker' in n:
        U(acc='cap', top='#c94a2e')
    elif 'influencer' in n:
        U(acc='phone', top='#e85e9e')
    elif 'podcaster' in n:
        U(acc='phones', top='#5b4a9e')
    elif 'sceptic' in n or 'detective' in n or 'inspector' in n:
        U(acc='glasses', top='#4a4a5e', expr='stern')
    elif 'kid' in n:
        U(acc='cap', top='#e8a13a')
    elif 'scared' in n:
        c['expr'] = 'scared'
    elif 'angry' in n:
        c['expr'] = 'angry'
    return c


def draw_char(cv, name, frame):
    """frame -1 idle, 0..3 walk. Coords: centre x=48, feet y=140."""
    c = cfg(name)
    cx, feet = 48, 140
    swing = math.sin(frame / 4 * math.pi * 2) * 13 if frame >= 0 else 0
    bob = abs(math.sin(frame / 4 * math.pi * 2)) * 2.4 if frame >= 0 else 0
    tall = 1.18 if c['kind'] == 'tall' else 0.82 if c['kind'] == 'doll' else 1.0
    feet -= bob
    soft_shadow(cv, cx, 141, 30, 5, 100)
    # cape / wings / spider legs behind
    if c['kind'] in ('vampire', 'caretaker'):
        col = '#5e1220' if c['kind'] == 'vampire' else '#2c1c4a'
        quad(cv, [(cx - 20, feet - 96), (cx + 20, feet - 96),
                  (cx + 34, feet - 2), (cx - 34, feet - 2)], col, 'quilt')
        quad(cv, [(cx - 20, feet - 96), (cx, feet - 90), (cx, feet - 2),
                  (cx - 34, feet - 2)], shade(col, 1.3))
    if c['kind'] in ('demon', 'gargoyle'):
        for d in (-1, 1):
            tri(cv, [(cx + d * 11, feet - 86), (cx + d * 46, feet - 118),
                     (cx + d * 40, feet - 88)], '#7a2a3a')
            tri(cv, [(cx + d * 11, feet - 80), (cx + d * 40, feet - 88),
                     (cx + d * 33, feet - 62)], '#8e3448')
            tri(cv, [(cx + d * 11, feet - 72), (cx + d * 33, feet - 62),
                     (cx + d * 28, feet - 44)], '#5e1f2c')
    if c['kind'] == 'spider':
        for d in (-1, 1):
            for i in range(3):
                tri(cv, [(cx + d * 11, feet - 54 + i * 11),
                         (cx + d * (38 + i * 5), feet - 72 + i * 18),
                         (cx + d * (40 + i * 5), feet - 64 + i * 18)], '#2c1c3a')
    if c['kind'] == 'ghost':
        prism(cv, cx, feet - 4, 52, 100, 9, c['top'], taper=.78)
        for i in range(4):
            sphere(cv, cx - 19 + i * 13, feet - 6, 7.6, c['top'], ry=6.4)
        glow(cv, cx, feet - 70, 40, (200, 220, 255), 45)
    else:
        for d in (-1, 1):  # legs + shoes
            sw = d * swing
            prism(cv, cx + d * 9 + sw * .55, feet - 3 + abs(sw) * .22,
                  14, 36 * tall, 7, c['bottom'], taper=.86)
            sphere(cv, cx + d * 9 + sw * .8, feet - 4 + abs(sw) * .22,
                   9.4, '#241a12', ry=5.6)
        # torso
        ty = feet - 36 * tall
        prism(cv, cx, ty, 50, 54 * tall, 11, '#2a1830', taper=.84)
        prism(cv, cx, ty - 1, 46, 52 * tall, 11, c['top'],
              tex='quilt' if c['kind'] in ('mummy', 'doll') else None,
              taper=.84)
        quad(cv, [(cx - 20, ty - 50), (cx - 12, ty - 50),
                  (cx - 15, ty - 8), (cx - 21, ty - 8)], shade(c['top'], .8))
        for fx, ff in ((-14, .86), (-6, 1.14), (7, .88), (15, 1.1)):
            cv.line([(cx + fx, ty - 46), (cx + fx * 1.12, ty - 12)],
                    shade(c['top'], ff, 120), 1.7)
        tri(cv, [(cx - 12, ty - 52), (cx, ty - 38), (cx - 2, ty - 52)], '#fff6e0')
        tri(cv, [(cx + 12, ty - 52), (cx + 2, ty - 52), (cx, ty - 38)], '#f2e3c2')
        for i in range(3):
            sphere(cv, cx, ty - 34 + i * 10, 2.1, '#e8c15a')
        box(cv, cx - 18, ty - 8, 36, 6, 4, '#3a2412', 'wood')
        box(cv, cx - 5, ty - 8, 10, 6, 4, '#e8c15a')
        if c['kind'] == 'skeleton':
            for i in range(3):
                box(cv, cx - 15, ty - 48 + i * 12, 30, 4, 3, '#f2ecd8')
        if c['acc'] == 'collar':
            box(cv, cx - 7, ty - 58, 14, 8, 3, '#ffffff')
        if c['kind'] == 'caretaker':
            box(cv, cx - 2.6, ty - 56, 5.4, 42, 3, '#c9a86a')
            sphere(cv, cx, ty - 44, 3.2, '#e8c15a')
            sphere(cv, cx, ty - 31, 3.2, '#e8c15a')
        for d in (-1, 1):  # arms
            sw = -d * swing * .75
            quad(cv, [(cx + d * 19 - 6, ty - 50), (cx + d * 19 + 7, ty - 50),
                      (cx + d * 27 + 5 + sw * .4, ty - 14),
                      (cx + d * 27 - 6 + sw * .4, ty - 14)],
                 shade(c['top'], .9))
            sphere(cv, cx + d * 27 + sw * .4, ty - 11, 7.2, c['skin'])
        if c['kind'] == 'caretaker':  # giant gold key
            glow(cv, cx + 33, ty - 8, 16, (232, 193, 90), 55)
            cv.arc(cx + 33, ty - 8, 6.4, 6.4, 0, 360, shade('#e8c15a', 1), 3)
            box(cv, cx + 31.4, ty - 3, 3.4, 24, 3, '#e8c15a')
            box(cv, cx + 33, ty + 14, 10, 3.6, 3, '#e8c15a')
            box(cv, cx + 33, ty + 20, 8, 3.6, 3, '#e8c15a')
        if c['acc'] == 'phone':
            box(cv, cx + 25, ty - 40, 12, 20, 3, '#141824', 'metal')
            sphere(cv, cx + 31, ty - 30, 3, '#a8d8f0')
    # head
    hy = feet - (36 * tall + 52 * tall + 24)
    hr = 30
    if c['kind'] == 'monster' and hash2(len(name), 9) > .45:
        sphere(cv, cx, hy + 12, 34, c['skin'], ry=36)
        sphere(cv, cx, hy + 4, 14.4, '#ffffff')
        sphere(cv, cx + 2, hy + 4, 7.2, '#241626')
        sphere(cv, cx + 5, hy, 2.7, '#ffffff')
        sphere(cv, cx - 3, hy + 9, 1.5, '#ffffff')
        for d in (-1, 1):
            cone(cv, cx + d * 22, hy - 14, 7, 18, shade(c['skin'], .8))
        cv.arc(cx, hy + 22, 10, 7, 15, 165, shade('#5e2430', 1), 2.6)
        return
    sphere(cv, cx, hy, hr * 1.045, '#2a1830', ry=hr * 1.09)
    sphere(cv, cx, hy, hr, c['skin'], ry=hr * 1.04)
    if c['kind'] in ('werewolf', 'demon', 'gargoyle', 'vampire', 'caretaker'):
        for d in (-1, 1):
            cone(cv, cx + d * 22, hy - 11, 8.6, 23,
                 c['hair'] if c['kind'] == 'werewolf' else
                 '#e8dcc0' if c['kind'] in ('demon', 'gargoyle') else c['skin'])
            if c['kind'] in ('demon', 'gargoyle'):
                cone(cv, cx + d * 26, hy - 28, 5.6, 15, '#e8dcc0')
    if c['kind'] not in ('skeleton', 'ghost', 'pumpkin', 'werewolf'):
        sphere(cv, cx, hy - 16, hr * .96, c['hair'], ry=hr * .52)
        for i in range(5):
            sphere(cv, cx - 20 + i * 10, hy - 18, 8.6, c['hair'], ry=6.4)
        for d in (-1, 1):
            sphere(cv, cx + d * 27, hy - 8, 7.4, c['hair'], ry=10)
        for i in range(3):
            sphere(cv, cx - 15 + i * 9, hy - 24, 4.8,
                   shade(c['hair'], 1.55), ry=3.2)
        for i in range(6):
            hx0 = cx - 21 + i * 8.4
            cv.line([(hx0, hy - 27), (hx0 + 3.4, hy - 13)],
                    shade(c['hair'], 1.5, 130), 1.5)
            cv.line([(hx0 + 3.4, hy - 27), (hx0 + 6.4, hy - 14)],
                    shade(c['hair'], .72, 120), 1.3)
    if c['acc'] == 'bun':
        sphere(cv, cx, hy - 28, 10.4, c['hair'])
    if c['kind'] == 'pumpkin':
        cyl(cv, cx, hy - 22, 3.8, 11, '#2e7d4f')
        for i in range(5):
            cv.line([(cx - 20 + i * 10, hy - 24), (cx - 20 + i * 10, hy + 24)],
                    shade(c['skin'], .78, 120), 1.6)
    if c['kind'] == 'franken':
        for d in (-1, 1):
            box(cv, cx + d * 26 - 3, hy - 2, 7, 7, 4, '#aeb8c4', 'metal')
        box(cv, cx - 19, hy - 22, 38, 9, 5, '#241626')
        cv.line([(cx - 14, hy - 8), (cx + 2, hy - 8)], shade('#5e2430', 1, 200), 1.6)
    if c['kind'] == 'mummy':
        for i in range(3):
            box(cv, cx - 23, hy - 17 + i * 14, 46, 6, 3, '#d8c8a8')
    if c['kind'] == 'doll':
        for d in (-1, 1):
            sphere(cv, cx + d * 27, hy - 18, 9, c['hair'])
            sphere(cv, cx + d * 27, hy - 18, 3.4, '#e8c15a')
    # eyes
    eye_y, ex = hy - 1, 11.4
    if c['kind'] == 'ghost':
        for d in (-1, 1):
            sphere(cv, cx + d * ex, eye_y, 4.4, '#241626', ry=6.4)
    elif c['kind'] == 'pumpkin':
        glow(cv, cx, eye_y, 24, (255, 170, 60), 60)
        for d in (-1, 1):
            tri(cv, [(cx + d * ex - 6.6, eye_y + 5), (cx + d * ex + 6.6, eye_y + 5),
                     (cx + d * ex, eye_y - 6.6)], '#5e2c0e')
            tri(cv, [(cx + d * ex - 4.6, eye_y + 4), (cx + d * ex + 4.6, eye_y + 4),
                     (cx + d * ex, eye_y - 4.6)], '#ffc857')
    elif c['kind'] == 'skeleton':
        for d in (-1, 1):
            sphere(cv, cx + d * ex, eye_y, 7.4, '#241626', ry=8.4)
            glow(cv, cx + d * ex, eye_y, 9, (255, 59, 71), 70)
            sphere(cv, cx + d * ex, eye_y, 2.4, '#ff3b47')
    else:
        big = c['expr'] == 'scared'
        for d in (-1, 1):
            sphere(cv, cx + d * ex, eye_y, 7.6 if big else 6.6,
                   '#ffffff', ry=8.6 if big else 7.6)
            sphere(cv, cx + d * ex + 1.1, eye_y, 3.4, c['eye'])
            sphere(cv, cx + d * ex + 1.1, eye_y, 2.0, '#1a0f1e')
            sphere(cv, cx + d * ex + 2.3, eye_y - 1.8, 1.4, '#ffffff')
            sphere(cv, cx + d * ex - .4, eye_y + 2, .9, '#ffffff')
            tri(cv, [(cx + d * ex + d * 5.2, eye_y - 5.4),
                     (cx + d * ex + d * 9.6, eye_y - 8.2),
                     (cx + d * ex + d * 5.2, eye_y - 2.6)], '#241626')
    if c['expr'] in ('angry', 'stern') or c['kind'] == 'caretaker':
        for d in (-1, 1):
            cv.line([(cx + d * 16, eye_y - 10.4), (cx + d * 4, eye_y - 5.6)],
                    shade('#241626', 1), 2.5)
    if c['acc'] == 'glasses':
        for d in (-1, 1):
            cv.arc(cx + d * ex, eye_y, 8.6, 8.6, 0, 360, shade('#241626', 1), 2)
        cv.line([(cx - 2, eye_y), (cx + 2, eye_y)], shade('#241626', 1), 2)
    if c['acc'] == 'phones':
        cv.arc(cx, hy - 4, 26.6, 26.6, 189, 351, shade('#241626', 1), 3.8)
        for d in (-1, 1):
            sphere(cv, cx + d * 25.6, hy, 7.6, '#241626', ry=10.4)
    if c['kind'] == 'werewolf':
        box(cv, cx - 10.4, hy + 4, 20.8, 12.4, 8, shade(c['skin'], .85))
        sphere(cv, cx, hy + 7, 4.4, '#241626')
    else:
        sphere(cv, cx, hy + 5.6, 3.4, shade(c['skin'], .9))
    sphere(cv, cx, hy + 23, 15, shade(c['skin'], .88, 70), ry=7)
    for d in (-1, 1):
        sphere(cv, cx + d * 20, hy + 9.6, 6.2, '#ff9ec4', ry=3.8)
        sphere(cv, cx + d * 24, hy + 15, 5, shade(c['skin'], .9, 80), ry=8)
    # mouth
    my = hy + (22 if c['expr'] == 'angry' else 12.4)
    mw = 5.6 if c['expr'] == 'scared' else 10.4
    sag = -4.6 if c['expr'] == 'angry' else 4.6 if c['expr'] == 'scared' else 6.6
    pts = [(cx - mw + 2 * mw * i / 8, my + sag * math.sin(i / 8 * math.pi))
           for i in range(9)]
    cv.line(pts, shade('#5e2430', 1), 2.7)
    if c['kind'] in ('vampire', 'werewolf', 'caretaker', 'demon'):
        for d in (-1, 1):
            tri(cv, [(cx + d * 7.6 - 2.5, hy + 16), (cx + d * 7.6 + 2.5, hy + 16),
                     (cx + d * 7.6, hy + 22.6)], '#ffffff')
    # hats
    if c['kind'] == 'caretaker':
        cyl(cv, cx, hy - 19, 19, 29, '#14101f')
        sphere(cv, cx, hy - 19, 29.6, '#1d1830', ry=5.8)
        box(cv, cx - 19, hy - 26, 38, 7, 4, '#7a2a9e')
        sphere(cv, cx, hy - 22.6, 4.6, '#f2ecd8', ry=5)
        sphere(cv, cx - 1.9, hy - 23.4, 1.3, '#241626')
        sphere(cv, cx + 1.9, hy - 23.4, 1.3, '#241626')
        box(cv, cx - 2.4, hy - 19.4, 4.8, 2.4, 2, '#d8c8a8')
        sphere(cv, cx, hy - 40, 3.6, '#e8c15a')
    elif c['kind'] == 'witch':
        cone(cv, cx, hy - 15, 23, 42, '#241626')
        sphere(cv, cx, hy - 15, 27.6, '#2c1c3a', ry=5.8)
        box(cv, cx - 8, hy - 22, 16, 5, 4, '#7a2a9e')
    elif c['acc'] == 'chef':
        sphere(cv, cx, hy - 24, 17, '#ffffff', ry=13)
        box(cv, cx - 15, hy - 22, 30, 9, 5, '#f2e3c2')
    elif c['acc'] == 'cap':
        sphere(cv, cx, hy - 12, 24.6, c['top'], ry=14.4)
        box(cv, cx - 4, hy - 16, 30.6, 5, 6, shade(c['top'], .8))


def char_sprite(name, frame):
    return render(96, 140, lambda cv: draw_char(cv, name, frame))
