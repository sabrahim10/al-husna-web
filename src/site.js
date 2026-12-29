{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'al-husna-known';
let known = new Set();
try { known = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...known])); } catch {} };

// Same formula as the app and its widget (al-husna/utils/islamicCalendar.js). Change them together.
const now = new Date();
const day = Math.floor((now - now.getTimezoneOffset() * 60000) / 864e5);
const today = ((day * 43 + 13) % 99 + 99) % 99 + 1;

const cells = $$('.names a'), ring = $('.ring');
const paint = () => {
  cells.forEach(a => a.classList.toggle('known', known.has(+a.dataset.n)));
  $$('.bead').forEach(b => b.classList.toggle('known', known.has(+b.dataset.n)));
  $$('[data-know]').forEach(b => {
    const on = known.has(+b.dataset.know);
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? 'You know this Name' : 'I know this Name';
  });
};

if (ring) {
  const mid = $('.mid'), count = $('.steps span');
  let cur = 0;
  const show = n => {
    if (n === cur) return;
    cur = n;
    const a = cells[n - 1];
    mid.href = a.getAttribute('href');
    $('.ar', mid).textContent = $('.ar', a).textContent;
    mid.style.setProperty('--k', a.dataset.k);
    $('b', mid).textContent = $('b', a).textContent;
    $('i', mid).textContent = $('i', a).textContent;
    count.textContent = (n === today ? 'Today’s Name, ' : '') + n + ' of 99';
    $$('.bead').forEach(b => b.classList.toggle('on', +b.dataset.n === n));
  };
  const at = e => {
    const r = ring.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) < r.width * .37 || Math.hypot(x, y) > r.width * .54) return 0;
    let best = 0, d = 1e9;
    for (const b of $$('.bead')) {
      const q = Math.hypot((b.getAttribute('cx') / 800 - .5) * r.width - x, (b.getAttribute('cy') / 800 - .5) * r.height - y);
      if (q < d) { d = q; best = +b.dataset.n; }
    }
    return best;
  };
  let drag = false;
  ring.addEventListener('pointerdown', e => { const n = at(e); if (n) { drag = true; show(n); } });
  addEventListener('pointermove', e => {
    if (!drag && !(e.pointerType === 'mouse' && ring.contains(e.target))) return;
    const n = at(e); if (n) show(n);
  });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { drag = false; });
  // Keep the page still while a finger follows the beads.
  ring.addEventListener('touchmove', e => { if (drag) e.preventDefault(); }, { passive: false });
  $('#prev').onclick = () => show((cur + 97) % 99 + 1);
  $('#next').onclick = () => show(cur % 99 + 1);
  cells[today - 1].classList.add('today');
  show(today);
}

const find = $('#find');
if (find) {
  const plain = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const bare = s => s.normalize('NFD').replace(/\p{M}/gu, '');
  find.addEventListener('input', () => {
    const raw = find.value.trim(), q = plain(raw), ar = bare(raw).replace(/[^\u0621-\u064a]/g, '');
    let hits = 0;
    for (const a of cells) {
      const ok = !raw || (/^\d+$/.test(q) ? a.dataset.n === q
        : ar ? bare($('.ar', a).textContent).includes(ar)
        : !!q && plain($('b', a).textContent + $('i', a).textContent + a.dataset.s).includes(q));
      a.parentNode.hidden = !ok;
      hits += ok;
    }
    $('.none').hidden = hits > 0;
  });
}

for (const c of $$('.chips button')) c.onclick = () => {
  $$('.chips button').forEach(b => b.setAttribute('aria-pressed', b === c));
  $$('.moms').forEach(m => { m.hidden = m.id !== c.dataset.m; });
};

document.addEventListener('click', async e => {
  const k = e.target.closest('[data-know]');
  if (k) { const n = +k.dataset.know; known.has(n) ? known.delete(n) : known.add(n); save(); paint(); }
  const s = e.target.closest('[data-share]');
  if (s) {
    const url = $('link[rel=canonical]')?.href.replace(/names\/.*|$/, '') + 'names/' + s.dataset.share + '/';
    try {
      if (navigator.share) await navigator.share({ title: s.dataset.title, url });
      else { await navigator.clipboard.writeText(url); s.textContent = 'Link copied'; setTimeout(() => { s.textContent = 'Share'; }, 2000); }
    } catch {}
  }
});
paint();
}
