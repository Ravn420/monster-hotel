#!/usr/bin/env python3
"""Build pre-rendered low-poly mesh sprite atlas(es) + JS chunk.

Usage: python3 tools/prerender/build_atlas.py
Writes src/js/05-prerender-atlas.js (generated; do not hand-edit)
and evidence sheets ~/workspace/your_files/lowpoly-a/{a-lobby,b-special}.png
Deterministic: seeded noise only, sorted sprite order.
"""
import base64
import io
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw  # noqa: E402
import sprites_furniture as F  # noqa: E402
import sprites_chars as C  # noqa: E402
import sprites_rooms as R  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(
    os.path.abspath(__file__))))
PAD = F.PAD


def collect():
    """name -> (unit_w, unit_h, image)"""
    out = {}
    for name in sorted(F.SPRITES):
        w, h, fn = F.SPRITES[name]
        out['furn:' + name] = (w, h, F.render(w, h, fn, scale=2))
    for name in C.NAMES:
        for frame in (-1, 0, 1, 2, 3):
            key = 'char:%s:%d' % (name, frame)
            out[key] = (96, 140, F.render(
                96, 140, lambda cv, n=name, fr=frame: C.draw_char(cv, n, fr),
                scale=1.6))
    for pal in sorted(R.PALETTES):
        out['shell:' + pal] = (190, 178, F.render(
            190, 178, R.shell_tile(pal), scale=1.5))
    for kind in R.OVERLAY_KINDS:
        w, h, fn = R.overlay(kind)
        scale = 1.0 if kind == 'lobby' else 1.25 if kind == 'dining' else 1.5
        out['room:' + kind] = (w, h, F.render(w, h, fn, scale=scale))
    return out


def pack(sprites, max_w=2048):
    """Shelf packing; returns (atlases, meta)."""
    items = sorted(sprites.items(), key=lambda kv: -kv[1][2].height)
    atlases = []          # list of [image, x, y, shelf_h]
    meta = {}
    for name, (uw, uh, im) in items:
        placed = False
        for ai, at in enumerate(atlases):
            img, x, y, shelf_h = at
            if x + im.width > max_w:
                x, y, shelf_h = 0, y + shelf_h + 2, 0
            if y + im.height <= 4096:
                if y + im.height > img.height:
                    img = img.crop((0, 0, max_w, y + im.height))
                    at[0] = img
                img.alpha_composite(im, (x, y))
                meta[name] = [ai, x, y, im.width, im.height, uw, uh, PAD]
                at[1], at[2] = x + im.width + 2, y
                at[3] = max(shelf_h, im.height)
                placed = True
                break
        if not placed:
            img = Image.new('RGBA', (max_w, im.height), (0, 0, 0, 0))
            img.alpha_composite(im, (0, 0))
            atlases.append([img, im.width + 2, 0, im.height])
            meta[name] = [len(atlases) - 1, 0, 0, im.width, im.height,
                          uw, uh, PAD]
    return [a[0] for a in atlases], meta


def compose_room(sprites, shell_key, room_key, w_units, scale=1.0):
    """Shell tiles + overlay at sheet scale (px per unit)."""
    img = Image.new('RGBA', (int(w_units * scale), int(178 * scale)),
                    (0, 0, 0, 0))
    sh = sprites['shell:' + shell_key][2]
    tile_w = int(190 * scale)
    x = 0
    while x < img.width:
        t = sh.resize((int((190 + PAD * 2) * scale),
                       int((178 + PAD * 2) * scale)), Image.LANCZOS)
        img.alpha_composite(t, (x - int(PAD * scale), -int(PAD * scale)))
        x += tile_w
    if room_key:
        uw, uh, ov = sprites['room:' + room_key]
        o = ov.resize((int((uw + PAD * 2) * scale),
                       int((uh + PAD * 2) * scale)), Image.LANCZOS)
        img.alpha_composite(o, (-int(PAD * scale), -int(PAD * scale)))
    # room border like in-game
    d = ImageDraw.Draw(img)
    d.rectangle([1, 1, img.width - 2, img.height - 2],
                outline=(192, 39, 61, 255), width=3)
    d.rectangle([4, 4, img.width - 5, img.height - 5],
                outline=(244, 197, 66, 200), width=1)
    return img


def paste_sprite(img, sprites, key, x_units, y_units, w_units, h_units,
                 scale):
    uw, uh, im = sprites[key]
    sx = w_units / uw
    sy = h_units / uh
    r = im.resize((int((uw + PAD * 2) * sx * scale),
                   int((uh + PAD * 2) * sy * scale)), Image.LANCZOS)
    img.alpha_composite(r, (int((x_units - PAD * sx) * scale),
                            int((y_units - PAD * sy) * scale)))


def sheets(sprites):
    out_dir = os.path.expanduser('~/workspace/your_files/lowpoly-a')
    os.makedirs(out_dir, exist_ok=True)
    bg = (26, 18, 44, 255)
    # --- sheet A: lobby / guest / darknet / cast ---
    S = 1.35
    lobby = compose_room(sprites, 'lobby', 'lobby', 878, S * 0.72)
    # claim furniture in lobby (positions mirror 50-graphics office)
    ls = S * 0.72
    paste_sprite(lobby, sprites, 'furn:sofa', 108, 175 - 78 - 68, 156, 68, ls)
    paste_sprite(lobby, sprites, 'furn:armchair', 36, 175 - 78 - 64, 72, 64, ls)
    paste_sprite(lobby, sprites, 'furn:coffee-table', 140, 175 - 30 - 40,
                 92, 40, ls)
    paste_sprite(lobby, sprites, 'furn:reception-desk', 552, 175 - 74 - 78,
                 176, 78, ls)
    paste_sprite(lobby, sprites, 'furn:grandfather-clock', 806,
                 175 - 76 - 104, 54, 104, ls)
    paste_sprite(lobby, sprites, 'furn:door-closed', 700, 175 - 10 - 118,
                 44, 118, ls)
    paste_sprite(lobby, sprites, 'char:monster-ghost-maid:-1', 300, 175 - 112,
                 77, 112, ls)
    paste_sprite(lobby, sprites, 'char:monster-vampire-bellhop:-1', 380,
                 175 - 112, 77, 112, ls)
    paste_sprite(lobby, sprites, 'char:caretaker:-1', 470, 175 - 138,
                 95, 138, ls)
    guest = compose_room(sprites, 'guest-day', 'guest-day', 190, S)
    paste_sprite(guest, sprites, 'furn:double-bed', 8, 175 - 22 - 54,
                 110, 54, S)
    paste_sprite(guest, sprites, 'furn:wardrobe', 138, 175 - 78 - 84,
                 40, 84, S)
    paste_sprite(guest, sprites, 'char:guest-grandma:-1', 84, 175 - 112,
                 77, 112, S)
    dark = compose_room(sprites, 'dark', 'dark', 190, S)
    paste_sprite(dark, sprites, 'furn:coffin-bed', 6, 175 - 24 - 70,
                 84, 70, S)
    paste_sprite(dark, sprites, 'furn:cage', 128, 175 - 44 - 64, 52, 64, S)
    paste_sprite(dark, sprites, 'char:monster-demon-manager:-1', 74,
                 175 - 118, 81, 118, S)
    cast_names = ['caretaker', 'guest-trucker', 'guest-grandma',
                  'monster-werewolf', 'monster-ghost-maid',
                  'monster-demon-manager', 'monster-mummy',
                  'monster-pumpkin-head']
    W = max(lobby.width, guest.width + dark.width + 24) + 32
    H = lobby.height + guest.height + 190
    sheet = Image.new('RGBA', (W, H), bg)
    sheet.alpha_composite(lobby, (16, 12))
    sheet.alpha_composite(guest, (16, lobby.height + 24))
    sheet.alpha_composite(dark, (guest.width + 40, lobby.height + 24))
    cx = 16
    for n in cast_names:
        im = sprites['char:%s:-1' % n][2]
        r = im.resize((int(im.width * .5), int(im.height * .5)),
                      Image.LANCZOS)
        sheet.alpha_composite(r, (cx, H - 178))
        cx += r.width + 8
    d = ImageDraw.Draw(sheet)
    d.text((16, H - 24),
           'v8.0 Low-Poly Dollhouse a7 — lobby / guest / darknet / cast',
           fill=(255, 240, 200))
    sheet.convert('RGB').save(os.path.join(out_dir, 'a-lobby.png'))
    # --- sheet B: special rooms 3x3 ---
    kinds = [('dining', 'lobby', 'dining', 380),
             ('morgue', 'morgue', 'morgue', 190),
             ('kitchen', 'kitchen', 'kitchen', 190),
             ('storage', 'storage', 'storage', 190),
             ('shop', 'shop', 'shop', 190),
             ('boarded', 'boarded', 'boarded', 190),
             ('shaft', 'storage', 'shaft', 190),
             ('seance', 'dark', 'seance', 190),
             ('crawl', 'crawl', 'crawl', 190)]
    cell_w, cell_h = 400, 330
    sheet = Image.new('RGBA', (cell_w * 3 + 32, cell_h * 3 + 48), bg)
    d = ImageDraw.Draw(sheet)
    for i, (label, shell, room, wu) in enumerate(kinds):
        sc = (cell_w - 24) / wu if wu > 190 else 1.55
        room_img = compose_room(sprites, shell, room, wu, sc)
        if label == 'dining':
            paste_sprite(room_img, sprites, 'furn:dining-table', 28,
                         175 - 74 - 50, 106, 50, sc)
            paste_sprite(room_img, sprites, 'furn:dining-table', 200,
                         175 - 74 - 50, 106, 50, sc)
            paste_sprite(room_img, sprites, 'char:monster-vampire-bellhop:-1',
                         150, 175 - 112, 77, 112, sc)
        if label == 'seance':
            paste_sprite(room_img, sprites, 'char:monster-witch-housekeeper:-1',
                         118, 175 - 112, 77, 112, sc)
        if label == 'shop':
            paste_sprite(room_img, sprites, 'char:guest-honeymooner:-1',
                         60, 175 - 112, 77, 112, sc)
        x = 16 + (i % 3) * cell_w
        y = 12 + (i // 3) * cell_h
        sheet.alpha_composite(room_img, (x, y))
        d.text((x + 4, y + room_img.height + 6), label, fill=(255, 240, 200))
    d.text((16, cell_h * 3 + 22),
           'v8.0 Low-Poly Dollhouse a7 — special rooms',
           fill=(255, 240, 200))
    sheet.convert('RGB').save(os.path.join(out_dir, 'b-special.png'))

    # --- gameplay composite: phone portrait, entry zoom ~2.3 rooms ---
    # 390px wide; room unit scale so 190wu room = ~170px (2.3 rooms across
    # with lobby crop), stacked floors like in-game building view.
    PW, PH = 390, 844
    sc = PW / 440.0  # 440 world units across = entry framing
    sheet = Image.new('RGBA', (PW, PH), (20, 12, 36, 255))
    floors = [('guest-day', 'guest-day', 380), ('dark', 'dark', 380),
              ('lobby', 'lobby', 878), ('morgue', 'morgue', 380)]
    y = 64
    for shell, room, wu in floors:
        img = compose_room(sprites, shell, room, wu, sc)
        sheet.alpha_composite(img, (0, y))
        y += img.height + 6
    # characters at game scale on lobby floor
    lobby_y = 64 + 2 * (int(178 * sc) + 6)
    for name, xu in [('char:monster-ghost-maid:-1', 60),
                     ('char:caretaker:-1', 190),
                     ('char:monster-vampire-bellhop:-1', 300)]:
        uw, uh, im = sprites[name]
        hh = 138 if 'caretaker' in name else 112
        ww = hh * 96 / 140
        r = im.resize((int((uw + PAD * 2) * ww / uw * sc),
                       int((uh + PAD * 2) * hh / uh * sc)), Image.LANCZOS)
        sheet.alpha_composite(r, (int((xu - PAD * ww / uw) * sc),
                                  lobby_y + int((178 - hh - PAD * hh / uh) * sc)))
    d = ImageDraw.Draw(sheet)
    d.rectangle([0, 0, PW, 56], fill=(36, 18, 54, 255))
    d.text((14, 12), 'Monster Hotel — Low-Poly Dollhouse a7', fill=(255, 233, 184))
    d.text((14, 32), 'gameplay composite (atlas sprites, entry zoom)', fill=(200, 180, 230))
    d.rectangle([0, PH - 54, PW, PH], fill=(36, 18, 54, 255))
    d.text((14, PH - 38), 'HUD-free composite — see gameplay-*.png for browser shots', fill=(200, 180, 230))
    sheet.convert('RGB').save(os.path.join(out_dir, 'gameplay-composite.png'))


def main():
    sprites = collect()
    print('sprites:', len(sprites))
    atlases, meta = pack(sprites)
    srcs = []
    total = 0
    for i, at in enumerate(atlases):
        buf = io.BytesIO()
        at.save(buf, 'WEBP', quality=78, method=6)
        data = buf.getvalue()
        total += len(data)
        print('atlas %d: %dx%d webp %d bytes' % (i, at.width, at.height,
                                                 len(data)))
        srcs.append('data:image/webp;base64,' +
                    base64.b64encode(data).decode())
    print('total webp:', total, 'base64:', sum(len(s) for s in srcs))
    js = ('/* GENERATED by tools/prerender/build_atlas.py — pre-rendered\n'
          '   low-poly mesh sprite atlas (v8.0 a7). Do not hand-edit;\n'
          '   rerun the pipeline. Meta: name -> [atlas,x,y,w,h,unitW,unitH,pad] */\n'
          'const LP_ATLAS_META=' +
          json.dumps(meta, separators=(',', ':'), sort_keys=True) + ';\n'
          'const LP_ATLAS_SRC=' + json.dumps(srcs) + ';\n')
    out = os.path.join(ROOT, 'src/js/05-prerender-atlas.js')
    with open(out, 'w') as fh:
        fh.write(js)
    print('wrote', out, len(js), 'bytes')
    sheets(sprites)
    print('sheets written')


if __name__ == '__main__':
    main()
