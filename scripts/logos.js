const { chromium } = require('playwright');
const sites = ['beyondledtechnology.com','beyondsolar.net','5secondsbrand.com','swatchix.com','nothingbutleds.com','malanelighting.com','arnaluxe.com'];
(async () => {
  const proxy = process.env.HTTPS_PROXY;
  const b = await chromium.launch({ proxy: { server: proxy }, args: ['--ignore-certificate-errors'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  for (const s of sites) {
    try {
      await p.goto('https://' + s, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await p.waitForTimeout(2500);
      const info = await p.evaluate(() => {
        const cands = [...document.querySelectorAll('header img, [class*="logo" i] img, img[class*="logo" i], a[href="/"] img, header svg, [class*="logo" i] svg')];
        const vis = cands.map(e => ({ e, r: e.getBoundingClientRect() })).filter(x => x.r.width > 30 && x.r.height > 10 && x.r.top < 250);
        if (!vis.length) return null;
        const { e, r } = vis[0];
        return { tag: e.tagName, src: e.currentSrc || e.src || null, svg: e.tagName.toLowerCase() === 'svg' ? e.outerHTML : null, w: r.width, h: r.height, x: r.x, y: r.y };
      });
      console.log(s, JSON.stringify({ ...info, svg: info && info.svg ? info.svg.length : null }));
      if (info) {
        await p.screenshot({ path: `/home/user/raw/logos/${s}-clip.png`, clip: { x: info.x, y: info.y, width: info.w, height: info.h } });
        if (info.svg) require('fs').writeFileSync(`/home/user/raw/logos/${s}.svg`, info.svg);
        if (info.src) require('fs').writeFileSync(`/home/user/raw/logos/${s}.url`, info.src);
      }
    } catch (e) { console.log('FAIL', s, e.message.split('\n')[0]); }
  }
  await b.close();
})();
