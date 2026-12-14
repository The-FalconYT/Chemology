#!/usr/bin/env python3
"""Chemology logo "Planet C": writes every brand file from one set of measurements.

    python3 tools/logo/make_brand.py        (run from Chemology_Site_updated/)

Needs: fontTools + uharfbuzz (pip), Node + Playwright, Pillow. Not part of the site build.
Writes brand/*.svg and *.png, and copies the web icons into assets/img/, favicon.ico and favicon.svg.

The mark, on a 48-unit grid:
  - the C is the real "C" glyph of the wordmark font (Recombo NBP Square), 33 units tall;
  - one orbit, an ellipse 45.2 x 18 tilted -28 deg, coloured amber -> teal (interpolated in OKLCH);
  - the orbit passes behind the C at the top (hidden only by the C's own strokes) and in front of it at the bottom;
  - a + ion (amber) sits on the right end of the orbit, beside the C's open mouth; a - ion (teal) on the left end.
"""
import io, math, os, shutil, subprocess, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
BRAND = os.path.join(ROOT, 'brand')
FONTS = os.path.join(ROOT, 'assets', 'fonts')
os.makedirs(BRAND, exist_ok=True)

def f2(v):
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s

# ---------------------------------------------------------------- colours (site tokens, plus darker steps for light backgrounds)
AMBER, TEAL, INK, NAVY = '#ffb52e', '#3ee6d2', '#f2f6ff', '#081a5c'
AMBER_D, TEAL_D = '#b86e00', '#00877a'
BLUE_1, BLUE_2 = '#1b4fe0', '#0b2378'

# ---------------------------------------------------------------- geometry (48-unit grid)
GLYPH = [(64, 576), (0, 512), (0, 64), (64, 0), (448, 0), (512, 64), (512, 128), (192, 128), (128, 192),
         (128, 384), (192, 448), (512, 448), (512, 512), (448, 576)]          # Recombo "C", font units, y down
CH = 33.0; S = CH / 576; CW = 512 * S
X0 = 24 - CW / 2 - 0.6                  # -0.6: optical shift, the open side of a C is lighter
Y0 = 24 - CH / 2 - 1.6                  # -1.6: the whole mark is lifted so the ring's lower half is balanced
TILT = -28.0; RX, RY, RW = 22.6, 9.0, 2.7; CX, CY = 24.0, 28.8
GAP = 1.5                               # clear space where the orbit crosses the C
R_ION, ION_GAP = 4.0, 1.3

def ring(t):
    a, t = math.radians(TILT), math.radians(t)
    x, y = RX * math.cos(t), RY * math.sin(t)
    return CX + x * math.cos(a) - y * math.sin(a), CY + x * math.sin(a) + y * math.cos(a)

PX, PY = ring(0)       # + ion
MX, MY = ring(180)     # - ion
C_PATH = 'M' + 'L'.join(f'{f2(X0 + x * S)} {f2(Y0 + y * S)}' for x, y in GLYPH) + 'Z'
BACK = f'M{f2(PX)} {f2(PY)}A{f2(RX)} {f2(RY)} {f2(TILT)} 0 0 {f2(MX)} {f2(MY)}'    # upper half: behind the C
FRONT = f'M{f2(PX)} {f2(PY)}A{f2(RX)} {f2(RY)} {f2(TILT)} 0 1 {f2(MX)} {f2(MY)}'   # lower half: in front of the C

# ---------------------------------------------------------------- OKLCH gradient (keeps the amber -> teal middle bright, no olive)
def _lin(c): c /= 255; return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def _gam(c): return 255 * (12.92 * c if c <= .0031308 else 1.055 * c ** (1 / 2.4) - .055)
def to_lch(h):
    r, g, b = (_lin(int(h[i:i + 2], 16)) for i in (1, 3, 5))
    l = (.4122214708 * r + .5363325363 * g + .0514459929 * b) ** (1 / 3)
    m = (.2119034982 * r + .6806995451 * g + .1073969566 * b) ** (1 / 3)
    s = (.0883024619 * r + .2817188376 * g + .6299787005 * b) ** (1 / 3)
    L = .2104542553 * l + .793617785 * m - .0040720468 * s
    A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s
    B = .0259040371 * l + .7827717662 * m - .808675766 * s
    return L, math.hypot(A, B), math.atan2(B, A)
def from_lch(L, C, H):
    A, B = C * math.cos(H), C * math.sin(H)
    l, m, s = (L + .3963377774 * A + .2158037573 * B) ** 3, (L - .1055613458 * A - .0638541728 * B) ** 3, (L - .0894841775 * A - 1.291485548 * B) ** 3
    rgb = (4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
           -.0041960863 * l - .7034186147 * m + 1.707614701 * s)
    return '#' + ''.join(f'{round(min(255, max(0, _gam(v)))):02x}' for v in rgb)
def oklch_stops(a, b, n=8):
    A, B = to_lch(a), to_lch(b); dh = B[2] - A[2]
    if dh > math.pi: dh -= 2 * math.pi
    if dh < -math.pi: dh += 2 * math.pi
    return ''.join(f'<stop offset="{f2(k / n)}" stop-color="{from_lch(A[0] + (B[0] - A[0]) * k / n, A[1] + (B[1] - A[1]) * k / n, A[2] + dh * k / n)}"/>' for k in range(n + 1))

# ---------------------------------------------------------------- the mark
def mask(i, black):
    return f'<mask id="{i}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="56" height="56"><rect x="-4" y="-4" width="56" height="56" fill="#fff"/>{black}</mask>'

def ions_black(r):
    return f'<circle cx="{f2(PX)}" cy="{f2(PY)}" r="{f2(r)}"/><circle cx="{f2(MX)}" cy="{f2(MY)}" r="{f2(r)}"/>'

def signs():
    s, w = 2.2, 1.65
    return (f'<path d="M{f2(PX - s)} {f2(PY)}H{f2(PX + s)}M{f2(PX)} {f2(PY - s)}V{f2(PY + s)}M{f2(MX - s)} {f2(MY)}H{f2(MX + s)}" '
            f'stroke="#000" stroke-width="{w}" stroke-linecap="round"/>')

def mark(ink, amber, teal, p='chm', small=False, grad=True):
    """Returns (defs, body) for the mark on the 48 grid. ink/amber/teal may be 'currentColor'."""
    ring_paint = f'url(#{p}-r)' if grad else ink
    defs = f'<linearGradient id="{p}-r" gradientUnits="userSpaceOnUse" x1="{f2(PX)}" y1="{f2(PY)}" x2="{f2(MX)}" y2="{f2(MY)}">{oklch_stops(amber, teal)}</linearGradient>' if grad else ''
    if small:   # 16-32 px: no back arc, no signs, thicker orbit, bigger ions
        rw, ri = 3.4, 4.9
        defs += mask(f'{p}-c', f'<path d="{FRONT}" fill="none" stroke="#000" stroke-width="{f2(rw + 2 * 1.2)}"/>') + mask(f'{p}-f', ions_black(ri + 1.1))
        body = (f'<path d="{C_PATH}" fill="{ink}" mask="url(#{p}-c)"/>'
                f'<path d="{FRONT}" fill="none" stroke="{ring_paint}" stroke-width="{rw}" mask="url(#{p}-f)"/>'
                f'<circle cx="{f2(PX)}" cy="{f2(PY)}" r="{ri}" fill="{amber}"/><circle cx="{f2(MX)}" cy="{f2(MY)}" r="{ri}" fill="{teal}"/>')
        return defs, body
    defs += (mask(f'{p}-b', f'<path d="{C_PATH}" fill="#000" stroke="#000" stroke-width="{f2(GAP * 2)}" stroke-linejoin="round"/>' + ions_black(R_ION + ION_GAP))
             + mask(f'{p}-c', f'<path d="{FRONT}" fill="none" stroke="#000" stroke-width="{f2(RW + GAP * 2)}"/>')
             + mask(f'{p}-f', ions_black(R_ION + ION_GAP))
             + mask(f'{p}-i', signs()))
    body = (f'<path d="{BACK}" fill="none" stroke="{ring_paint}" stroke-width="{RW}" mask="url(#{p}-b)"/>'
            f'<path d="{C_PATH}" fill="{ink}" mask="url(#{p}-c)"/>'
            f'<path d="{FRONT}" fill="none" stroke="{ring_paint}" stroke-width="{RW}" mask="url(#{p}-f)"/>'
            f'<circle cx="{f2(PX)}" cy="{f2(PY)}" r="{R_ION}" fill="{amber}" mask="url(#{p}-i)"/>'
            f'<circle cx="{f2(MX)}" cy="{f2(MY)}" r="{R_ION}" fill="{teal}" mask="url(#{p}-i)"/>')
    return defs, body

def svg(vb, defs, body, extra=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{extra}><defs>{defs}</defs>{body}</svg>\n'

# ---------------------------------------------------------------- text to outlines
def woff_to_ttf_bytes(name):
    f = TTFont(os.path.join(FONTS, name)); f.flavor = None; b = io.BytesIO(); f.save(b); return b.getvalue(), f

def text_path(fontfile, text, size, x, baseline, tracking=0.0, rtl=False):
    """Shapes `text` with HarfBuzz (correct Arabic joining) and returns (svg path d, advance width) in grid units."""
    data, tt = woff_to_ttf_bytes(fontfile)
    upm = tt['head'].unitsPerEm; k = size / upm
    font = hb.Font(hb.Face(data)); buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, {})
    gs = tt.getGlyphSet(); order = tt.getGlyphOrder(); pen = SVGPathPen(gs, ntos=lambda v: f2(v)); cur = 0.0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        gx = x + (cur + pos.x_offset) * k; gy = baseline - pos.y_offset * k
        gs[order[info.codepoint]].draw(TransformPen(pen, (k, 0, 0, -k, gx, gy)))
        cur += pos.x_advance + tracking * upm
    width = (cur - tracking * upm) * k
    return pen.getCommands(), width

# ---------------------------------------------------------------- files
def write(name, text):
    with open(os.path.join(BRAND, name), 'w', encoding='utf-8') as fh: fh.write(text)

def build_svgs():
    out = {}
    d, b = mark(INK, AMBER, TEAL); out['logo-mark.svg'] = svg('0 0 48 48', d, b)                      # on dark / brand blue
    d, b = mark(NAVY, AMBER_D, TEAL_D); out['logo-mark-light.svg'] = svg('0 0 48 48', d, b)          # on white
    d, b = mark('currentColor', 'currentColor', 'currentColor', grad=False); out['logo-mark-mono.svg'] = svg('0 0 48 48', d, b)
    d, b = mark(INK, AMBER, TEAL, small=True); out['logo-mark-small.svg'] = svg('0 0 48 48', d, b)
    # app icon tile (also used by the share banner): brand-blue rounded square, mark at 62 %, optically centred
    tile_d, tile_b = mark(INK, AMBER, TEAL, p='ai')
    k = .62 * 1024 / 48; ox, oy = (1024 - 48 * k) / 2, (1024 - 48 * k) / 2 + 8   # +8: visual mass sits high, nudge down
    def tile(rx):
        return svg('0 0 1024 1024', f'<linearGradient id="ai-bg" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="{BLUE_1}"/><stop offset="1" stop-color="{BLUE_2}"/></linearGradient>' + tile_d,
                   f'<rect width="1024" height="1024" rx="{rx}" fill="url(#ai-bg)"/><svg x="{f2(ox)}" y="{f2(oy)}" width="{f2(48 * k)}" height="{f2(48 * k)}" viewBox="0 0 48 48">{tile_b}</svg>')
    out['app-icon.svg'] = tile(230)
    out['_app-icon-square.svg'] = tile(0)
    kp = .66 * 1024 / 48; op = (1024 - 48 * kp) / 2   # profile picture: full bleed, mark safe inside a circle crop
    out['_pfp.svg'] = svg('0 0 1024 1024', f'<linearGradient id="ai-bg" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="{BLUE_1}"/><stop offset="1" stop-color="{BLUE_2}"/></linearGradient>' + tile_d,
                          f'<rect width="1024" height="1024" fill="url(#ai-bg)"/><svg x="{f2(op)}" y="{f2(op + 8)}" width="{f2(48 * kp)}" height="{f2(48 * kp)}" viewBox="0 0 48 48">{tile_b}</svg>')               # apple-touch (iOS rounds it itself)
    km = .70 * 512 / 48 * 2; om = (1024 - 48 * km) / 2  # maskable: mark kept inside the central 80 % circle
    out['_maskable.svg'] = svg('0 0 1024 1024', f'<linearGradient id="ai-bg" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="{BLUE_1}"/><stop offset="1" stop-color="{BLUE_2}"/></linearGradient>' + tile_d,
                               f'<rect width="1024" height="1024" fill="url(#ai-bg)"/><svg x="{f2(om)}" y="{f2(om + 8)}" width="{f2(48 * km)}" height="{f2(48 * km)}" viewBox="0 0 48 48">{tile_b}</svg>')
    # lockups: wordmark cap height = 0.5 x the C, centred on the C
    cap = CH * .5; fs = cap / 576 * 1024; base = Y0 + CH / 2 + cap / 2
    word, ww = text_path('recombo-nbp-square.woff', 'CHEMOLOGY', fs, 54, base, tracking=.03)
    for suffix, ink, a, t in (('', INK, AMBER, TEAL), ('-light', NAVY, AMBER_D, TEAL_D)):
        d, b = mark(ink, a, t, p='lk')
        out[f'logo-lockup-horizontal{suffix}.svg'] = svg(f'0 0 {f2(54 + ww + 2)} 48', d, b + f'<path d="{word}" fill="{ink}"/>')
    # bilingual: CHEMOLOGY on top, the Arabic name under it, both starting at the same edge next to the mark
    # English cap height 9.5 u on the C's top; Arabic 19 u, baseline placed so its tall letters (ك ل) clear the English line by ~4 u
    cap2 = 9.5; fs2 = cap2 / 576 * 1024
    word2, ww2 = text_path('recombo-nbp-square.woff', 'CHEMOLOGY', fs2, 54, Y0 + cap2, tracking=.03)
    ar, aw = text_path('plexar-bold.woff', 'كميولوجي', 19, 54, Y0 + 29)
    for suffix, ink, a, t, arc in (('', INK, AMBER, TEAL, TEAL), ('-light', NAVY, AMBER_D, TEAL_D, TEAL_D)):
        d, b = mark(ink, a, t, p='lb')
        out[f'logo-lockup-bilingual{suffix}.svg'] = svg(f'0 0 {f2(54 + max(ww2, aw) + 2)} 48', d, b + f'<path d="{word2}" fill="{ink}"/><path d="{ar}" fill="{arc}"/>')
    # favicon.ico 16 / 32: the small mark, large on a blue tile (a transparent white C would vanish on light tabs)
    sd, sb = mark(INK, AMBER, TEAL, p='ic', small=True)
    out['_ico-small.svg'] = svg('0 0 48 48', '<linearGradient id="ic-bg" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#1b4fe0"/><stop offset="1" stop-color="#0b2378"/></linearGradient>' + sd,
                                f'<rect width="48" height="48" rx="10" fill="url(#ic-bg)"/><svg x="2.4" y="3" width="43.2" height="43.2" viewBox="0 0 48 48">{sb}</svg>')
    out['favicon.svg'] = out['_ico-small.svg']   # same tile: a bare mark loses its C on one tab colour or the other
    # UI tile (header, auth pages, favicon-48): the app icon's tile with the mark at 86 %, so the ions stay legible at 40 px
    uk = .86; uo = (48 - 48 * uk) / 2
    ud, ub = mark(INK, AMBER, TEAL, p='ui')
    out['_ui-tile.svg'] = svg('0 0 48 48', '<linearGradient id="ui-bg" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#1b4fe0"/><stop offset="1" stop-color="#0b2378"/></linearGradient>' + ud,
                              f'<rect width="48" height="48" rx="10.8" fill="url(#ui-bg)"/><svg x="{f2(uo)}" y="{f2(uo + .4)}" width="{f2(48 * uk)}" height="{f2(48 * uk)}" viewBox="0 0 48 48">{ub}</svg>')
    for n, s in out.items(): write(n, s)
    return out

def render(jobs):
    """jobs: [(svg file in brand/, px, out path, flatten)]. Renders at 4x with Chromium, downsizes with Pillow."""
    js = os.path.join(HERE, 'render_svg.js')
    subprocess.run(['node', js, BRAND] + [f'{a}|{b}|{c}|{int(d)}' for a, b, c, d in jobs], check=True,
                   env={**os.environ, 'NODE_PATH': subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()})

def construction():
    """Construction drawing: grid, the C's box, the orbit's axes and angle, ion circles, gaps."""
    a = math.radians(TILT); ca, sa = math.cos(a), math.sin(a)
    ax = lambda L: f'M{f2(CX - L * ca)} {f2(CY - L * sa)}L{f2(CX + L * ca)} {f2(CY + L * sa)}'
    bx = lambda L: f'M{f2(CX + L * sa)} {f2(CY - L * ca)}L{f2(CX - L * sa)} {f2(CY + L * ca)}'
    grid = ''.join(f'<path d="M{i} 0V48M0 {i}H48" stroke="#9fb3ff" stroke-opacity="{.5 if i % 12 == 0 else .18}" stroke-width="{.08 if i % 12 else .12}"/>' for i in range(0, 49, 2))
    d, b = mark(INK, AMBER, TEAL, p='cs')
    o = '#ff5ca8'
    over = (grid + f'<rect x="{f2(X0)}" y="{f2(Y0)}" width="{f2(CW)}" height="{f2(CH)}" fill="none" stroke="{o}" stroke-width=".12" stroke-dasharray=".6 .4"/>'
            f'<path d="{ax(RX + 2)}" stroke="{o}" stroke-width=".12"/><path d="{bx(RY + 2)}" stroke="{o}" stroke-width=".12"/>'
            f'<path d="M{f2(CX)} {f2(CY)}H{f2(CX + 14)}" stroke="{o}" stroke-width=".12" stroke-dasharray=".5 .4"/>'
            f'<path d="M{f2(CX + 9)} {f2(CY)}A9 9 0 0 0 {f2(CX + 9 * ca)} {f2(CY + 9 * sa)}" fill="none" stroke="{o}" stroke-width=".15"/>'
            f'<ellipse cx="{CX}" cy="{CY}" rx="{RX}" ry="{RY}" transform="rotate({TILT} {CX} {CY})" fill="none" stroke="{o}" stroke-width=".1" stroke-dasharray=".3 .3"/>'
            f'<circle cx="{f2(PX)}" cy="{f2(PY)}" r="{R_ION + ION_GAP}" fill="none" stroke="{o}" stroke-width=".1"/><circle cx="{f2(MX)}" cy="{f2(MY)}" r="{R_ION + ION_GAP}" fill="none" stroke="{o}" stroke-width=".1"/>'
            f'<circle cx="{CX}" cy="{CY}" r=".35" fill="{o}"/>'
            f'<g font-family="sans-serif" font-size="1.1" fill="{o}"><text x="{f2(CX + 9.6)}" y="{f2(CY - 1.6)}">28°</text>'
            f'<text x="{f2(X0)}" y="{f2(Y0 - .6)}">C = wordmark glyph, 33 u</text><text x="1" y="47">48 u grid · orbit 45.2×18 u at −28° · ring 2.7 · ions r4, gap 1.3 · crossing gap 1.5</text></g>')
    write('_construction.svg', svg('0 0 48 48', d, f'<rect width="48" height="48" fill="#0a1230"/>' + b + over))

if __name__ == '__main__':
    build_svgs(); construction()
    IMG = os.path.join(ROOT, 'assets', 'img'); B = lambda n: os.path.join(BRAND, n)
    render([('app-icon.svg', 1024, B('app-icon-1024.png'), 0), ('app-icon.svg', 512, B('icon-512.png'), 0),
            ('app-icon.svg', 192, B('icon-192.png'), 0), ('_app-icon-square.svg', 180, B('apple-touch-icon.png'), 1),
            ('_maskable.svg', 512, B('icon-maskable-512.png'), 1), ('_construction.svg', 1440, B('construction.png'), 1), ('_pfp.svg', 1024, B('profile-picture-1024.png'), 1),
            ('_ico-small.svg', 16, B('_i16.png'), 0), ('_ico-small.svg', 32, B('_i32.png'), 0), ('_ui-tile.svg', 48, B('_i48.png'), 0),
            ('_ui-tile.svg', 128, os.path.join(IMG, 'logo-128.png'), 0), ('_ui-tile.svg', 64, os.path.join(IMG, 'logo-64.png'), 0),
            ('_ui-tile.svg', 48, os.path.join(IMG, 'favicon-48.png'), 0)])
    from PIL import Image
    ims = [Image.open(B(f'_i{n}.png')) for n in (16, 32, 48)]
    ims[2].save(B('favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)], append_images=ims[:2])
    for n in os.listdir(BRAND):
        if n.startswith('_'): os.remove(B(n))
    # web copies (same file names the site already uses)
    for n in ('icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'): shutil.copy(B(n), os.path.join(IMG, n))
    shutil.copy(B('favicon.ico'), os.path.join(ROOT, 'favicon.ico')); shutil.copy(B('favicon.svg'), os.path.join(ROOT, 'favicon.svg'))
    print('brand files written to', BRAND)
