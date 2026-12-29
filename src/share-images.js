// Draws the picture that shows when a page is shared. Needs Playwright: node src/share-images.js
const { chromium } = require('playwright'), path = require('path');
const { names, lattice, tile } = require('../build.js');
const root = path.join(__dirname, '..');
const page = (ar, k, t, m) => `<style>
@font-face{font-family:Amiri;src:url(file://${root}/assets/fonts/amiri-arabic-400-normal.woff2)}
@font-face{font-family:Playfair;src:url(file://${root}/assets/fonts/playfair-italic-latin.woff2);font-style:italic;font-weight:400 700}
@font-face{font-family:Latin;src:url(file://${root}/assets/fonts/amiri-latin-400-normal.woff2)}
body{margin:0;width:1200px;height:630px;display:grid;grid-template-columns:590px 1fr;align-items:center;background:${tile},radial-gradient(90% 90% at 25% 45%,#93401f,#7d3318 55%,#642610)}
.s{position:relative;width:570px;height:570px;margin-left:24px}.s svg{width:100%}.strap{fill:none;stroke:#dcecd2}
.a{position:absolute;inset:0;display:grid;place-items:center;font:${97 * k}px/1.7 Amiri;color:#fff8e0;direction:rtl;white-space:nowrap;padding-bottom:18px}
b{display:block;font:italic 700 ${t.length > 14 ? 60 : 78}px/1.1 Playfair;color:#dcecd2}p{font:38px/1.3 Latin;color:#f6eddb;margin:18px 0 0}body>div:last-child{padding-right:50px}
</style><div class="s"><svg viewBox="70 70 660 660">${lattice(312, 13)}</svg><div class="a">${ar}</div></div><div><b>${t}</b><p>${m}</p><p style="color:#ebdeac;font-size:30px;margin-top:46px">Al-Husna, the 99 Names of Allah</p></div>`;
(async () => {
  const b = await chromium.launch();
  const jobs = [['home', page('الأسماء الحسنى', .62, 'The 99 Names of Allah', 'A page for each Name, with its meaning, verses and dua')], ...names.map(n => [n.slug, page(n.arabic, n.k, n.transliteration, n.meaning)])];
  await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    await p.goto('file://' + root + '/privacy.html');
    for (let j; (j = jobs.shift());) {
      await p.setContent(j[1]); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: `${root}/assets/share/${j[0]}.jpg`, type: 'jpeg', quality: 80 });
    }
  }));
  await b.close();
})();
