// Builds the site from src/. Run: node build.js
//   node build.js                 writes index.html, the tabs, names/*/index.html, assets/site.css, assets/site.js, sitemap.xml
//   node build.js --preview FILE  writes the whole site as one self-contained HTML file
const fs = require('fs'), path = require('path');
const R = p => path.join(__dirname, p), read = p => fs.readFileSync(R(p), 'utf8');
const SITE = 'https://sabrahim10.github.io/al-husna-web/';
const APP = 'https://apps.apple.com/app/al-husna/id6761642038';
const names = JSON.parse(read('src/names.json')), extra = JSON.parse(read('src/extra.json')), moments = JSON.parse(read('src/moments.json'));
const previewAt = process.argv.indexOf('--preview'), preview = previewAt > 0 && process.argv[previewAt + 1];
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Two Names are spelled Al-Majid in English (48 and 65), so the second one's address carries its number.
const seen = {};
for (const n of names) {
  const s = n.transliteration.toLowerCase().replace(/[^a-z]+/g, '-');
  n.slug = seen[s] ? s + '-' + n.number : s; seen[s] = 1;
  const len = n.arabic.normalize('NFD').replace(/\p{M}/gu, '').length;
  n.k = len > 12 ? .43 : len > 9 ? .74 : len > 7 ? .88 : 1;
  const m = n.root.match(/^([^(]+?)\s*(\([\s\S]*)$/);
  n.letters = m[1].split('/').map(r => r.trim().split('-').map(x => x.trim())); n.rootText = m[2];
}
const key = l => l.join('').replace(/[أآ]/g, 'ا');
const kin = n => names.filter(m => m !== n && m.letters.some(a => n.letters.some(b => key(a) === key(b))));

/* ---------- drawing ---------- */
const pt = (r, a, c = 400) => [(c + r * Math.sin(a)).toFixed(1), (c - r * Math.cos(a)).toFixed(1)].join(' ');
// After the app icon: two overlapping squares, their strapwork, and an open round centre.
let masks = 0;
const lattice = (R0, w) => {
  const id = 'hole' + masks++;
  const d = Math.PI / 4, rn = R0 * Math.cos(d) / Math.cos(d / 2), hole = R0 * .6;
  const P = (r, a) => [400 + r * Math.sin(a), 400 - r * Math.cos(a)], f = p => p.map(v => v.toFixed(1)).join(' ');
  const outline = [], lines = [];
  for (let i = 0; i < 8; i++) {
    const T = P(R0, i * d), A = P(rn, i * d - d / 2), B = P(rn, i * d + d / 2);
    outline.push(f(T), f(B));
    for (const [M, N] of [[A, B], [B, A]]) for (const t of [.5, 1]) {
      const q = [T[0] + (M[0] - T[0]) * t, T[1] + (M[1] - T[1]) * t];
      lines.push(`M${f(q)}L${f([q[0] + N[0] - T[0], q[1] + N[1] - T[1]])}`);
    }
  }
  return `<mask id="${id}"><rect width="800" height="800" fill="#fff"/><circle cx="400" cy="400" r="${hole}" fill="#000"/></mask><path class="strap" stroke-width="${w}" d="M${outline.join('L')}Z"/><path class="strap" mask="url(#${id})" stroke-width="${w * .6}" d="${lines.join('')}"/><circle class="strap" cx="400" cy="400" r="${hole}" stroke-width="${w * .75}"/>`;
};
const logo = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6L63 19H81V37L94 50L81 63V81H63L50 94L37 81H19V63L6 50L19 37V19H37Z"/></svg>';
const tile = "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" fill="none" stroke="#f3d9b8" stroke-opacity=".075" stroke-width="1.5"><path d="M48 14L58 24H72V38L82 48L72 58V72H58L48 82L38 72H24V58L14 48L24 38V24H38ZM48 0V14M48 82V96M0 48H14M82 48H96M0 0L24 24M96 0L72 24M0 96L24 72M96 96L72 72"/></svg>') + "\")";
const beads = () => {
  // A misbaha has 99 beads, with a marker after each 33.
  const gap = .034, span = 2 * Math.PI - gap * 6, step = span / 99;
  let s = '', a = gap;
  for (let i = 1; i <= 99; i++) {
    const [x, y] = pt(366, a + step / 2).split(' ');
    s += `<circle class="bead" data-n="${i}" cx="${x}" cy="${y}" r="9.6"/>`;
    a += step;
    if (i === 33 || i === 66) { const [mx, my] = pt(366, a + gap).split(' '); s += `<circle cx="${mx}" cy="${my}" r="5" fill="#ebdeac"/>`; a += gap * 2; }
  }
  return `<circle cx="400" cy="400" r="366" fill="none" stroke="#4d1c0b" stroke-width="2"/>${s}<path d="M400 14v34M400 14l-9-16M400 14l0-20M400 14l9-16" stroke="#ebdeac" stroke-width="3" fill="none"/><rect x="394" y="14" width="12" height="38" rx="6" fill="#ebdeac"/>`;
};

/* ---------- pages ---------- */
const url = (n, up) => preview ? '#' + n.slug : up + 'names/' + n.slug + '/';
const TABS = [['', 'Home'], ['names', 'All 99 Names'], ['moments', 'For this moment'], ['app', 'The app']];
const tab = (up, t) => preview ? '#' + (t || 'home') : t ? up + t + '/' : up || './';
const mail = 'smabp3@gmail.com';
const nav = (up, on) => `<nav class="nav wrap" aria-label="Main"><a class="logo" href="${tab(up, '')}">${logo}Al-Husna</a><div class="tabs">${TABS.map(([t, l]) => `<a href="${tab(up, t)}"${t === on ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</div></nav>`;
const foot = up => `<footer><div class="wrap"><span>© 2026 Al-Husna</span><a href="${preview ? '#sources' : (up || './') + '#sources'}">Sources</a><a href="${preview ? SITE : up}privacy.html">Privacy policy</a><a href="mailto:${mail}">Support</a></div></footer>`;
const arab = (n, tag = 'span') => `<${tag} class="ar" lang="ar">${n.arabic}</${tag}>`;

const getApp = `<section class="rust"><div class="get wrap"><h2>See a Name on your home screen, every day</h2><a class="btn" href="${APP}">Get the free iPhone app</a></div></section>`;
const homePage = () => {
  const f = names[0];
  const data = names.map(n => ({ u: url(n, ''), k: n.k, a: n.arabic, t: n.transliteration, m: n.meaning }));
  return `<header class="rust">${nav('', '')}<div class="hero wrap"><div><h1>The 99 Names of Allah</h1><p class="lead">Slide around the beads to meet each Name, then open it for its meaning, its verses and how to call on Allah by it.</p><div class="acts"><a class="btn" href="${APP}">Get the free iPhone app</a><a class="btn line" href="${tab('', 'names')}">See all 99</a></div></div>
<div class="ringbox"><div class="ring"><svg viewBox="0 0 800 800" aria-hidden="true"><g class="turn">${lattice(312, 13)}</g>${beads()}</svg><a class="mid" href="${url(f, '')}">${arab(f)}<b>${f.transliteration}</b><i>${f.meaning}</i></a></div><div class="steps"><button id="prev" aria-label="Previous Name">‹</button><span aria-live="polite">1 of 99</span><button id="next" aria-label="Next Name">›</button></div></div></div></header>
<main><section class="sec wrap" id="sources"><div class="about"><h2>Where these Names come from</h2><div><blockquote>“Allah has ninety-nine Names, one-hundred less one; and he who memorized them all by heart will enter Paradise.”</blockquote><p><a href="https://sunnah.com/bukhari:7392">Sahih al-Bukhari 7392</a></p><p>That hadith is authentic, but it doesn’t list the Names. The well-known list used here comes from a narration in <a href="https://sunnah.com/tirmidhi:3507">Jami at-Tirmidhi 3507</a>, which hadith scholars grade as weak. Ibn Taymiyyah wrote that the list was <a href="https://akramnadwi.com/?p=5360">gathered by a later narrator</a>, so other scholars’ lists differ in places.</p><p>The Quran text and its Saheeh International translation come from <a href="https://quran.com">Quran.com</a>. Each verse and hadith links to its source. The reflections and dua suggestions are written for the Al-Husna app, and they aren’t a religious ruling. If you spot a mistake, please write to <a href="mailto:${mail}">${mail}</a>.</p></div></div></section>${getApp}</main>${foot('')}<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
};
const listPage = up => {
  const cell = n => `<li><a href="${url(n, up)}" data-n="${n.number}" data-k="${n.k}" data-s="${e(n.rootText)}"><span class="n">${n.number}</span><span class="ar${n.k < .7 ? ' long' : ''}" lang="ar">${n.arabic}</span><b>${e(n.transliteration)}</b><i>${e(n.meaning)}</i></a></li>`;
  return `<header class="rust">${nav(up, 'names')}<div class="head gh wrap"><h1>All 99 Names</h1><input id="find" type="search" placeholder="Search a name, meaning or number" aria-label="Search the Names"></div></header>
<main><section class="list wrap"><ul class="names">${names.map(cell).join('')}</ul><p class="none" hidden>No Name matches that. Try part of the meaning, such as “mercy” or “light”.</p></section></main>${foot(up)}`;
};
const momentsPage = up => `<header class="rust">${nav(up, 'moments')}</header>
<main><section class="mint sec"><div class="wrap"><h1>What are you carrying today?</h1><p class="sub">Choose what fits, and find a Name to call on in dua.</p><div class="chips">${moments.map(([t], i) => `<button data-m="m${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div>${moments.map(([, l], i) => `<div class="moms" id="m${i}"${i ? ' hidden' : ''}>${l.map(([k, j]) => { const n = names[k - 1]; return `<a href="${url(n, up)}"><span>${e(n.duaGuidance.situations[j])}</span>${arab(n)}<b>${n.transliteration}</b></a>`; }).join('')}</div>`).join('')}</div></section></main>${foot(up)}`;
const appPage = up => `<div class="rust">${nav(up, 'app')}<main><div class="app wrap"><div><h1>A Name on your home screen, every day</h1><ul><li><b>Name of the Day.</b> A new Name each day, the same one for everyone.</li><li><b>Widgets.</b> See it on your home or lock screen without opening the app.</li><li><b>Dua guide.</b> Search what you’re going through and find a Name for it.</li><li><b>Reminders.</b> Gentle notifications, at the times you choose.</li><li><b>Private.</b> It collects no data about you.</li></ul><a class="btn" href="${APP}">Get the free iPhone app</a></div><div class="phones"><img src="${preview ? '' : up}assets/app-today.jpg" width="640" height="1214" loading="lazy" alt="The app’s Today screen, showing Al-Hayy, The Ever-Living"><img src="${preview ? '' : up}assets/app-dua.jpg" width="640" height="1214" loading="lazy" alt="The app’s Dua Guide, listing situations and a Name for each"></div></div></main></div>${foot(up)}`;

const namePage = n => {
  const up = '../../', prev = names[(n.number + 97) % 99], next = names[n.number % 99];
  const own = n.quranRefs.length, vs = extra.verses[n.number], hs = extra.hadith[n.number] || [], sib = kin(n);
  return `<header class="rust">${nav(up, 'names')}<div class="top wrap"><div><h1>${e(n.transliteration)}</h1><p class="mean">${e(n.meaning)}</p><p class="say">Name ${n.number} of 99, said “${e(n.phonetic)}”</p><div class="acts"><button class="btn" data-know="${n.number}" aria-pressed="false">I know this Name</button>${preview ? '' : `<button class="btn line" data-share="${n.slug}" data-title="${e(n.transliteration)}, ${e(n.meaning)}">Share</button>`}</div></div><div class="star" style="--k:${n.k}"><svg viewBox="70 70 660 660" aria-hidden="true">${lattice(312, 13)}</svg>${arab(n)}</div></div></header>
<main><div class="body wrap"><div><section><h2>Reflection</h2><div class="refl">${n.reflection.split(/\n+/).map(p => `<p>${e(p)}</p>`).join('')}</div></section>
${vs.length ? `<section><h2>In the Quran</h2>${own ? '' : `<p class="note">The app lists no verse for this Name itself. This verse uses the same root.</p>`}${vs.map(v => `<div class="verse"><div class="q" lang="ar">${v.text}</div><p>${e(v.translation)}</p><a class="src" href="https://quran.com/${v.surah}/${v.ayah}">Surah ${e(v.name)} ${v.surah}:${v.ayah}</a></div>`).join('')}</section>` : ''}</div>
<div><section><h2>The root</h2>${n.letters.map(l => `<div class="root" lang="ar">${l.map(x => `<span>${x}</span>`).join('')}</div>`).join('')}<p>${e(n.rootText.replace(/^\(([^()]*)\)$/, '$1'))}</p></section>
${sib.length ? `<section class="sib"><h2>From the same root</h2>${sib.map(m => `<a href="${url(m, up)}"><span><b>${e(m.transliteration)}</b><small>${e(m.meaning)}</small></span>${arab(m)}</a>`).join('')}</section>` : ''}
${hs.length ? `<section><h2>In the hadith</h2>${hs.map(h => `<div class="hd">${h.intro ? `<div class="in">${e(h.intro)}</div><div class="t">“${e(h.text.replace(/"/g, '’'))}”</div>` : `<div class="t">${e(h.text)}</div>`}<a class="src" href="${h.url}">${h.source}${h.grade ? ', graded ' + h.grade : ''}</a></div>`).join('')}</section>` : ''}</div></div>
<section class="mint sec"><div class="when wrap"><div><h2>When to call on this Name</h2><ul>${n.duaGuidance.situations.map(s => `<li>${e(s)}</li>`).join('')}</ul></div><div><h2>In your dua</h2><p class="dua">${e(n.duaGuidance.suggestion)}</p></div></div></section>
<nav class="pn" aria-label="Other Names"><a href="${url(prev, up)}"><small>Previous</small><b>${e(prev.transliteration)}</b></a><a href="${url(next, up)}"><small>Next</small><b>${e(next.transliteration)}</b></a></nav>
${getApp}</main>${foot(up)}`;
};

const css = read('src/style.css').replace(':root{', `:root{--tile:${tile};`), js = read('src/site.js');
const head = (title, desc, canon, up, img) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${canon}"><meta name="apple-itunes-app" content="app-id=6761642038"><meta name="theme-color" content="#7d3318"><meta property="og:type" content="website"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${SITE}assets/share/${img}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="${up}assets/favicon.png"><link rel="apple-touch-icon" href="${up}assets/icon-180.png"><link rel="stylesheet" href="${up}assets/site.css"></head><body>
`;
const HT = 'The 99 Names of Allah | Al-Husna', HD = 'Explore the 99 Names of Allah: the meaning and root of each Name, its verses and hadith with sources, a reflection, and how to call on Allah by it in dua.';

if (preview) {
  const b64 = f => fs.readFileSync(R('assets/' + f)).toString('base64');
  const c = css.replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
  const h = appPage('').replace(/src="assets\/(app-[^"]+)"/g, (_, f) => `src="data:image/jpeg;base64,${b64(f)}"`);
  const router = `{const go=()=>{const id=decodeURIComponent(location.hash.slice(1)),p=document.getElementById('p-'+id);document.querySelectorAll('.page').forEach(x=>{x.hidden=x!==(p||document.getElementById('p-home'))});const t=!p&&id&&document.getElementById(id);t?t.scrollIntoView():scrollTo({top:0,behavior:'instant'})};addEventListener('hashchange',go);go()}`;
  fs.writeFileSync(preview, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Al-Husna website preview</title><meta name="claude:search" content="A website for the 99 Names of Allah. Slide around a ring of 99 prayer beads to meet each Name, search all of them, find one for what you are facing, and open a page for each with its root, verses, hadith, reflection and dua guidance."><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="${SITE}"><style>${c}[hidden]{display:none!important}</style></head><body><div class="page" id="p-home">${homePage()}</div><div class="page" id="p-names" hidden>${listPage('')}</div><div class="page" id="p-moments" hidden>${momentsPage('')}</div><div class="page" id="p-app" hidden>${h}</div>${names.map(n => `<div class="page" id="p-${n.slug}" hidden>${namePage(n)}</div>`).join('\n')}<script>${js}${router}</script></body></html>`);
} else {
  const out = (p, s) => { fs.mkdirSync(path.dirname(R(p)), { recursive: true }); fs.writeFileSync(R(p), s); };
  out('assets/site.css', css); out('assets/site.js', js);
  out('index.html', head(HT, HD, SITE, '', 'home') + homePage() + '<script src="assets/site.js"></script></body></html>\n');
  const sub = (t, title, desc, body) => out(t + '/index.html', head(title, desc, SITE + t + '/', '../', 'home') + body + '<script src="../assets/site.js"></script></body></html>\n');
  sub('names', 'All 99 Names of Allah with meanings | Al-Husna', 'The full list of the 99 Names of Allah in Arabic and English. Search by name, meaning or number.', listPage('../'));
  sub('moments', 'A Name of Allah for what you are facing | Al-Husna', 'Anxious, grieving or waiting on an answer? Find a Name of Allah to call on in dua.', momentsPage('../'));
  sub('app', 'The Al-Husna app for iPhone | The 99 Names of Allah', HD, appPage('../'));
  for (const n of names) out(`names/${n.slug}/index.html`, head(`${n.transliteration}: ${n.meaning} | Al-Husna`, `${n.transliteration} (${n.arabic}), ${n.meaning}. Its root, verses, a reflection, and when to call on Allah by this Name.`, `${SITE}names/${n.slug}/`, '../../', n.slug) + namePage(n) + '<script src="../../assets/site.js"></script></body></html>\n');
  out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'names/', 'moments/', 'app/', 'privacy.html', ...names.map(n => `names/${n.slug}/`)].map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
}
module.exports = { names, lattice, tile };
