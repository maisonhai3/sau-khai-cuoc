/* Phần riêng của bản web: "Thế cờ hôm nay", "Đi gì nữa?", link mở thẳng, đếm người quay lại.
   Để ở file riêng, nên khi app có bản mới chỉ cần thay src/app.html rồi chạy build.py. */
if (!window.__app) {                    // máy không có đồ họa 3D: nói rõ thay vì để người ta đợi mãi
  const box = document.getElementById('load'), vi = document.documentElement.lang === 'vi';
  if (box) box.textContent = vi ? 'Trình duyệt này chưa bật đồ họa 3D. Hãy mở trang bằng Chrome hoặc Safari.' : 'This browser has no 3D graphics. Please open the page in Chrome or Safari.';
} else {
const COUNTER = 'maisonhai3';           // tên tài khoản GoatCounter. Để trống thì không gửi gì đi đâu cả.
const A = window.__app, $ = id => document.getElementById(id), L = A.L, P2 = A.P2;
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
/* Máy của người làm app: mở #khong-dem một lần là không đếm nữa, #dem-lai để đếm lại. */
if (location.hash === '#khong-dem') keep('skc.nocount', true);
if (location.hash === '#dem-lai') keep('skc.nocount', false);
const counting = COUNTER && location.hostname === 'maisonhai3.github.io' && !load('skc.nocount', false);
const send = q => { if (counting) new Image().src = `https://${COUNTER}.goatcounter.com/count?${new URLSearchParams({ ...q, rnd: Math.random().toString(36).slice(2) })}` };
const track = name => send({ p: name, t: name, e: 'true' });
send({ p: location.pathname, t: document.title, r: document.referrer, q: location.search });   // một lượt mở app

/* ---- ngày: theo giờ của người dùng ---- */
const dayNo = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const mod = (a, n) => ((a % n) + n) % n;
const GAMES = A.LESSONS.flatMap((x, i) => x.games.map((g, j) => ({ kind: 'pos', i, j, id: g.k })));
const MATES = A.ALLM.map(m => ({ kind: 'mate', ...m }));
/* ngày chẵn: chiếu hết, ngày lẻ: thế trận. Bước nhảy nguyên tố cùng nhau với độ dài nên đi hết mới lặp lại */
function pickFor(n) { const k = Math.floor(n / 2); return mod(n, 2) ? GAMES[mod(k * 17, GAMES.length)] : MATES[mod(k * 23, MATES.length)] }

/* ---- đếm ngày ghé thăm: đây là định nghĩa "người dùng" của chiến dịch ---- */
{
  const v = load('skc.visits', { first: 0, last: 0, days: 0, back: false }), n = dayNo();
  if (v.last !== n) { v.days++; v.last = n; if (!v.first) { v.first = n; track('mo-app-lan-dau') } }
  if (!v.back && v.days > 1 && n - v.first <= 7) { v.back = true; track('quay-lai-trong-7-ngay') }
  keep('skc.visits', v);
}

const css = document.createElement('style');
css.textContent = `
#day{display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:12px;align-items:center;width:100%;min-height:62px;margin:0 0 14px;padding:8px 12px 8px 8px;border:0;border-radius:12px;background:var(--brass);color:var(--ink);font:inherit;text-align:left;cursor:pointer}
#day:hover{background:#f1d6a9}#day.ok{background:#cde5cb}#day.ok:hover{background:#bfdfbe}
#day .leaf{display:block;border-radius:8px;overflow:hidden;background:#fff;text-align:center;font:600 20px/1 "Instrument Sans",sans-serif;padding-bottom:6px}
#day .leaf small{display:block;background:var(--bad);color:#fff;font-size:11px;padding:3px 0;margin-bottom:5px}#day.ok .leaf small{background:var(--go)}
#day b{display:block;font-weight:600;font-size:15px;line-height:1.25}#day .t{display:block;font-size:14px;line-height:1.3;color:#3d322a}
#day svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#more{background:var(--go);color:var(--paper);border-radius:12px;padding:14px 16px 16px;margin:0 0 14px}
#more p{margin:0;font-size:14px;line-height:1.4}#more .h{font:italic 500 23px/1.15 Newsreader,Georgia,serif;margin:0 0 6px}
#more div{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}#more .btn{flex:1 1 130px;border:0}
#day:focus-visible,#more .btn:focus-visible{outline:2px solid var(--route);outline-offset:2px}`;
document.head.append(css);

/* ---- Thế cờ hôm nay ---- */
const day = document.createElement('button'); day.id = 'day'; day.type = 'button';
$('setP').after(day);
let log = load('skc.daily', { last: 0, run: 0, id: '' });
const today = () => pickFor(dayNo());
const WD = { vi: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
const teaser = p => {
  if (p.kind === 'pos') return P2(A.LESSONS[p.i].t);
  const z = A.MATES[p.i].p[p.j], n = (z.m.length + 1) / 2, w = z.f.split(' ')[1] === 'w';
  return L(`${w ? 'White' : 'Black'} to play, mate in ${n}`, `${w ? 'Trắng' : 'Đen'} đi, chiếu hết trong ${n} nước`);
};
function paintDay() {
  const d = new Date(), ok = log.last === dayNo(), en = L('e', 'v') === 'e';
  day.className = ok ? 'ok' : '';
  const leaf = document.createElement('span'), m = document.createElement('small'), mid = document.createElement('span'), b = document.createElement('b'), t = document.createElement('span');
  leaf.className = 'leaf'; m.textContent = WD[en ? 'en' : 'vi'][d.getDay()]; leaf.append(m, String(d.getDate()));
  b.textContent = ok ? L('Solved. A new one tomorrow.', 'Xong rồi. Mai có thế mới.') : L("Today's position", 'Thế cờ hôm nay');
  t.className = 't'; t.textContent = ok ? (log.run > 1 ? L(`${log.run} days in a row`, `${log.run} ngày liền`) : L('Come back to start a streak', 'Mai quay lại để nối chuỗi ngày')) : teaser(today());
  mid.append(b, t); day.replaceChildren(leaf, mid);
  day.insertAdjacentHTML('beforeend', ok ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>');
}
function openToday(tries = 20) {
  const p = today(), done = p.kind === 'mate' ? A.openMate(p.i, p.j) : A.openLesson(p.i, p.j);
  if (!done && tries) return setTimeout(() => openToday(tries - 1), 200);   // đợi quân đi xong
  track('mo-the-co-hom-nay'); if (matchMedia('(max-width:760px)').matches) scrollTo({ top: 0, behavior: 'smooth' });
}
day.onclick = () => openToday();
addEventListener('skc:solved', e => {
  const n = dayNo(); if (log.last === n || e.detail !== today().id) return;
  log = { last: n, run: log.last === n - 1 ? log.run + 1 : 1, id: e.detail }; keep('skc.daily', log); paintDay(); track('giai-the-co-hom-nay');
});

/* ---- Đi gì nữa? ---- */
const more = document.createElement('div'); more.id = 'more'; more.hidden = true;
$('sug').after(more);
function paintMore() {
  const h = document.createElement('p'), s = document.createElement('p'), r = document.createElement('div');
  h.className = 'h'; h.textContent = L('The opening is over. What now?', 'Khai cuộc xong rồi, đi gì nữa?');
  s.textContent = L('This is where games are won: a plan for your pieces, and a way to finish.', 'Ván cờ thắng thua từ đây: cần một kế hoạch cho quân mình, và một cách kết thúc.');
  for (const [en, vi, id, ev] of [['Learn to plan', 'Học thế trận', 'mPos', 'di-gi-nua-the-tran'], ['Learn to mate', 'Luyện chiếu hết', 'mMate', 'di-gi-nua-chieu-het']]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = L(en, vi);
    b.onclick = () => { $(id).click(); track(ev); if (matchMedia('(max-width:760px)').matches) scrollTo({ top: 0, behavior: 'smooth' }) }; r.append(b);
  }
  more.replaceChildren(h, s, r);
}
const showMore = () => { more.hidden = A.game.history().length < 5 };
new MutationObserver(showMore).observe($('line'), { childList: true, characterData: true, subtree: true });
new MutationObserver(() => { paintDay(); paintMore() }).observe($('lgV'), { attributes: true, attributeFilter: ['aria-pressed'] });
document.addEventListener('visibilitychange', () => { if (!document.hidden) paintDay() });   // để qua đêm thì đổi thế mới

paintDay(); paintMore(); showMore();

/* ---- link từ clip: #the-tran, #chieu-het, #khai-cuoc, #hom-nay ---- */
const go = () => { const h = location.hash; if (h === '#hom-nay') return openToday(); const b = { '#the-tran': 'mPos', '#chieu-het': 'mMate', '#khai-cuoc': 'mOpen' }[h]; if (b) $(b).click() };
addEventListener('hashchange', go); go();
}
