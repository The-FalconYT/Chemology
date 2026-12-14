// Helper for make_brand.py: node render_svg.js <dir> "file.svg|px|out.png|flatten" ...
// Renders each SVG at 4x in Chromium, then downsizes with Pillow (smoother edges than rendering at the target size).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const [dir, ...jobs] = process.argv.slice(2), { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage();
  for (const j of jobs) {
    const [f, px, out, flat] = j.split('|'), big = +px * 4, tmp = out + '.big.png';
    await p.setViewportSize({ width: big, height: big });
    await p.setContent(`<body style="margin:0;background:transparent">${fs.readFileSync(path.join(dir, f), 'utf8').replace('<svg ', `<svg width="${big}" height="${big}" `)}</body>`);
    await p.screenshot({ path: tmp, omitBackground: true, clip: { x: 0, y: 0, width: big, height: big } });
    execFileSync('python3', ['-c', `import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA').resize((${+px}, ${+px}), Image.LANCZOS)
(im.convert('RGB') if ${+flat} else im).save(sys.argv[2], optimize=True)`, tmp, out]);
    fs.unlinkSync(tmp);
  }
  await b.close();
})();
