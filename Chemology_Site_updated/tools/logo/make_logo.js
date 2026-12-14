// Chemology logo "Bond C": writes the master SVGs and renders every icon size.
//   node tools/logo/make_logo.js          (needs Playwright + Python Pillow; run from Chemology_Site_updated/)
// The C is an electron orbit left open; its ends are a + ion (amber) and a - ion (aqua) about to bond.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname);
const pt = (a, r = 33) => [60 + r * Math.cos(a * Math.PI / 180), 60 + r * Math.sin(a * Math.PI / 180)].map(v => +v.toFixed(2));
const defs = `<defs>
  <linearGradient id="sol" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a5ef0"/><stop offset=".55" stop-color="#123399"/><stop offset="1" stop-color="#0a1f66"/></linearGradient>
  <linearGradient id="arc" x1="0" y1="0" x2="0" y2="1"><stop offset=".08" stop-color="#ffb52e"/><stop offset=".92" stop-color="#3ee6d2"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>`;
// small = for 16/32 px: thicker orbit, bigger ions, no glyphs or bond dots (they turn to noise)
function mark(small) {
  const [x1, y1] = pt(-42), [x2, y2] = pt(42), w = small ? 16 : 13, r = small ? 14 : 11.5;
  let s = `<path d="M${x1} ${y1} A33 33 0 1 0 ${x2} ${y2}" fill="none" stroke="url(#arc)" stroke-width="${w}" stroke-linecap="round"/>
  <circle cx="60" cy="60" r="${small ? 9 : 7.5}" fill="#f2f6ff"/>
  <circle cx="${x1}" cy="${y1}" r="${r}" fill="#ffb52e"/><circle cx="${x2}" cy="${y2}" r="${r}" fill="#3ee6d2"/>`;
  if (!small) s += `
  <line x1="${x1}" y1="${(y1 + 13).toFixed(1)}" x2="${x2}" y2="${(y2 - 13).toFixed(1)}" stroke="#f2f6ff" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0.1 8.99"/>
  <path d="M${x1 - 5} ${y1}h10M${x1} ${y1 - 5}v10" stroke="#3a2200" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M${x2 - 5} ${y2}h10" stroke="#00332d" stroke-width="3.2" stroke-linecap="round"/>`;
  return s;
}
const tile = `<rect width="120" height="120" rx="28" fill="url(#sol)"/><rect width="120" height="120" rx="28" fill="url(#glow)"/>`;
const square = `<rect width="120" height="120" fill="url(#sol)"/><rect width="120" height="120" fill="url(#glow)"/>`;
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${defs}${body}</svg>\n`;
const SVG = {
  'bond-c.svg': svg(tile + mark(false)),                                                     // standard rounded tile
  'bond-c-small.svg': svg(tile + mark(true)),                                                // 16 / 32 px
  'bond-c-square.svg': svg(square + `<g transform="translate(60 60) scale(.78) translate(-60 -60)">${mark(false)}</g>`), // maskable / Apple: full bleed, mark inside the safe zone
};
for (const [f, s] of Object.entries(SVG)) fs.writeFileSync(path.join(OUT, f), s);

// render each at 4x then downscale with Pillow (smoother edges than rendering at the target size)
const JOBS = [ // [svg, size, output path relative to Chemology_Site_updated, flatten (no transparency)]
  ['bond-c.svg', 64, 'assets/img/logo-64.png'], ['bond-c.svg', 128, 'assets/img/logo-128.png'],
  ['bond-c.svg', 48, 'assets/img/favicon-48.png'], ['bond-c.svg', 192, 'assets/img/icon-192.png'], ['bond-c.svg', 512, 'assets/img/icon-512.png'],
  ['bond-c-square.svg', 512, 'assets/img/icon-maskable-512.png', 1], ['bond-c-square.svg', 180, 'assets/img/apple-touch-icon.png', 1],
  ['bond-c-small.svg', 16, 'tmp-ico-16.png'], ['bond-c-small.svg', 32, 'tmp-ico-32.png'], ['bond-c.svg', 48, 'tmp-ico-48.png'],
];
(async () => {
  const { chromium } = require('playwright'); const b = await chromium.launch(); const p = await b.newPage();
  const ROOT = path.join(__dirname, '..', '..');
  for (const [f, size, out, flat] of JOBS) {
    const big = size * 4;
    await p.setViewportSize({ width: big, height: big });
    await p.setContent(`<html><body style="margin:0;background:transparent">${SVG[f].replace('<svg ', `<svg width="${big}" height="${big}" `)}</body></html>`);
    const tmp = path.join(ROOT, out + '.big.png');
    await p.screenshot({ path: tmp, omitBackground: true, clip: { x: 0, y: 0, width: big, height: big } });
    execFileSync('python3', ['-c', `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA').resize((${size}, ${size}), Image.LANCZOS)
if ${flat ? 1 : 0}: im = im.convert('RGB')
im.save(sys.argv[2], optimize=True)`, tmp, path.join(ROOT, out)]);
    fs.unlinkSync(tmp);
  }
  await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image
ims = [Image.open('tmp-ico-%d.png' % s) for s in (16, 32, 48)]
ims[2].save('favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)], append_images=ims[:2])
import os
for s in (16, 32, 48): os.remove('tmp-ico-%d.png' % s)`], { cwd: ROOT });
  console.log('icons written');
})();
