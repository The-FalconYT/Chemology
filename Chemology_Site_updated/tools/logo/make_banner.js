// Renders the social share banner with the current logo.
//   node tools/logo/make_banner.js     (run from Chemology_Site_updated/ after tools/logo/make_brand.py; needs Playwright + Pillow)
// Writes assets/img/og-image.png (1200x630). The logo tile is tools/logo/bond-c.svg (the banner keeps the Bond C logo; the site uses Planet C).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const DIR = __dirname, ROOT = path.join(DIR, '..', '..');
(async () => {
  const { chromium } = require('playwright'); const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });   // 2x, downscaled for smooth edges
  const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(DIR, 'bond-c.svg')).toString('base64');
  const tmpHtml = path.join(DIR, '.banner.tmp.html');
  fs.writeFileSync(tmpHtml, fs.readFileSync(path.join(DIR, 'banner.html'), 'utf8').replace('<!--LOGO-->', logo));
  await p.goto('file://' + tmpHtml); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  const big = path.join(DIR, '.banner.big.png'); await p.screenshot({ path: big });
  fs.unlinkSync(tmpHtml); await b.close();
  execFileSync('python3', ['-c', `import sys
from PIL import Image
Image.open(sys.argv[1]).convert('RGB').resize((1200, 630), Image.LANCZOS).save(sys.argv[2], optimize=True)`, big, path.join(ROOT, 'assets/img/og-image.png')]);
  fs.unlinkSync(big); console.log('banner written');
})();
