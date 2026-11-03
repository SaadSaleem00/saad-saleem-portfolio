const { chromium } = require('playwright');
const pages = JSON.parse(process.argv[2]);
(async () => {
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  const b = await chromium.launch({ proxy: proxy ? { server: proxy } : undefined, args: ['--ignore-certificate-errors'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'en-US', timezoneId: 'America/New_York' });
  for (const [name, url0] of pages) {
    const [url, sc] = url0.split('|scroll=');
    const p = await ctx.newPage();
    try {
      await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await p.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
      await p.waitForTimeout(+(process.env.WAIT||3500));
      await p.keyboard.press('Escape').catch(() => {});
      // hide chat widgets / popups / cookie bars that cover content
      await p.addStyleTag({ content: `[id*="tawk"],[class*="tawk"],iframe[title*="chat" i],#shopify-chat,[id*="klaviyo"] .needsclick,[class*="kl-private"],.shopify-pc__banner,#shopify-pc__banner,[id*="cookie" i][class*="banner" i],[aria-modal="true"]:not(body){display:none!important}` }).catch(()=>{});
      if (sc) { await p.mouse.move(700,450); for (let k=0;k<+sc;k+=100){ await p.mouse.wheel(0,100); await p.waitForTimeout(40);} await p.waitForTimeout(1800); }
      await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.position !== 'fixed') continue; const r = el.getBoundingClientRect(); if (r.top > innerHeight * 0.45 && r.width < 520 && r.height < 600) el.style.setProperty('display','none','important'); } });
      await p.waitForTimeout(500);
      await p.screenshot({ path: `/home/user/raw/live/${name}.png` });
      console.log('ok', name, await p.title());
    } catch (e) { console.log('FAIL', name, e.message.split('\n')[0]); }
    await p.close();
  }
  await b.close();
})();
