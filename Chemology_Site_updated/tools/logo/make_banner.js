// Renders the social share banner and the profile picture.
//   node tools/logo/make_banner.js     (run from Chemology_Site_updated/ after make_logo.js; needs Playwright + Pillow)
// Writes assets/img/og-image.png (1200x630) and tools/logo/chemology-pfp-1024.png (square, full bleed, safe for circle crops).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const DIR = __dirname, ROOT = path.join(DIR, '..', '..');
const inner = f => fs.readFileSync(path.join(DIR, f), 'utf8').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

(async () => {
  const { chromium } = require('playwright'); const b = await chromium.launch();
  // banner: rendered at 2x, downscaled for smooth edges
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  const tmpHtml = path.join(DIR, '.banner.tmp.html');
  fs.writeFileSync(tmpHtml, fs.readFileSync(path.join(DIR, 'banner.html'), 'utf8').replace('<!--LOGO-->', inner('bond-c.svg')));
  await p.goto('file://' + tmpHtml); await p.evaluate(() => document.fonts.ready);
  const big = path.join(DIR, '.banner.big.png'); await p.screenshot({ path: big });
  fs.unlinkSync(tmpHtml);
  // profile picture: the full-bleed square logo at 1024
  const q = await b.newPage({ viewport: { width: 2048, height: 2048 } });
  await q.setContent(`<body style="margin:0">${fs.readFileSync(path.join(DIR, 'bond-c-square.svg'), 'utf8').replace('<svg ', '<svg width="2048" height="2048" ')}</body>`);
  const pbig = path.join(DIR, '.pfp.big.png'); await q.screenshot({ path: pbig });
  await b.close();
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
Image.open(sys.argv[1]).convert('RGB').resize((1200, 630), Image.LANCZOS).save(sys.argv[2], optimize=True)
Image.open(sys.argv[3]).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(sys.argv[4], optimize=True)`,
    big, path.join(ROOT, 'assets/img/og-image.png'), pbig, path.join(DIR, 'chemology-pfp-1024.png')]);
  fs.unlinkSync(big); fs.unlinkSync(pbig);
  console.log('banner + pfp written');
})();
