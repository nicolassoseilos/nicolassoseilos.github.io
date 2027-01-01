'use strict';
{
const API = 'https://dlxplhhsjmwilgwwjryx.supabase.co/rest/v1/rpc/', PUB = 'sb_publishable_7G5H8UEOUuRb0Q4rZnebeA_zyBidQeW';
const root = document.getElementById('app');
const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } } };
const TK = 'agentium-app-token', HQ = 'agentium-hq-feed-token', LAST = 'agentium-app-last', PRIV = 'agentium-app-content';
// F: the numbers, asked for again and again. K: the pictures and words that only show after login, asked for when they change.
let token = mem.get(TK) || mem.get(HQ), F = null, K = null, stale = false, lastSig = '', say = null, quote = null;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rpc = async (f, b) => { const r = await fetch(API + f, { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); if (!r.ok) throw new Error('net'); return r.json(); };
const pct = (d, n) => n ? Math.floor(100 * d / n) : 0;
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Nicosia' }).format(new Date());
const day = s => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(new Date(s + 'T12:00:00Z'));
const num = (n, d = 0) => Number(n).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
const amt = (u, n) => u + num(n, Number.isInteger(+n) ? 0 : 2);
const eur = n => '€' + num(n);
const ago = s => { const m = Math.max(0, Math.round((Date.now() - Date.parse(s)) / 6e4)), p = (n, w) => `${n} ${w}${n === 1 ? '' : 's'} ago`; return m < 2 ? 'just now' : m < 60 ? p(m, 'minute') : m < 1440 ? p(Math.round(m / 60), 'hour') : p(Math.round(m / 1440), 'day'); };
const mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/* ---------- pictures ---------- */
// The Agentium robot. Moods: happy, sleep, worry, party.
const maria = (mood = 'happy') => `<img class="who" src="robot-${mood}.webp" width="520" height="456" alt="">`;
const okTick = '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#38b954"/><path d="m6.500 12.500 3.700 3.700 7.300-7.700" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const burger = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22313f" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
const flag = '<svg width="30" height="30" viewBox="0 0 30 30" role="img" aria-label="Ready for a pilot"><path d="M7 27V4" stroke="#063f45" stroke-width="3.500" stroke-linecap="round"/><path d="M9 4h17l-4 6 4 6H9Z" fill="#ffc02e"/></svg>';
const chev = '<svg class="chev" viewBox="0 0 12 20" aria-hidden="true"><path d="m2 2 8 8-8 8" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// An unseen button over a card, so the whole card can be tapped.
const tap = (k, label) => `<button class="tap" data-open="${esc(k)}" aria-label="${esc(label)}"></button>`;
const NAVPIC = {
  home: '<path d="M6 25 25 8l19 17v17a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" fill="#0fb5c4"/><path d="M3 26 25 6l22 20" fill="none" stroke="#0a7680" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="19" y="29" width="12" height="17" rx="3" fill="#fff"/>',
  money: '<circle cx="25" cy="28" r="19" fill="#d99a10"/><circle cx="25" cy="24" r="19" fill="#ffc02e"/><path d="M32 17a9 9 0 1 0 0 14M14 22h13M14 27h11" fill="none" stroke="#7a5200" stroke-width="3.600" stroke-linecap="round"/>',
  decisions: '<rect x="14" y="4" width="30" height="36" rx="7" fill="#5236c4"/><rect x="6" y="10" width="30" height="36" rx="7" fill="#9b82f5"/><path d="m13 28 6 6 11-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  team: '<path d="M25 11V5" stroke="#2b35b8" stroke-width="4" stroke-linecap="round"/><circle cx="25" cy="5" r="4" fill="#ffc02e"/><rect x="6" y="11" width="38" height="33" rx="12" fill="#3f4be0"/><rect x="11" y="18" width="28" height="19" rx="8" fill="#14163a"/><circle cx="19" cy="27" r="4" fill="#ffc02e"/><circle cx="31" cy="27" r="4" fill="#ffc02e"/>',
  ideas: '<path d="M25 4a16 16 0 0 0-9 29c2 2 2 3 2 5h14c0-2 0-3 2-5A16 16 0 0 0 25 4Z" fill="#ffd45e"/><path d="M19 42h12M21 47h8" stroke="#5f7080" stroke-width="4" stroke-linecap="round"/><path d="M17 19a8 8 0 0 1 7-7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  clients: '<path d="M8 22h34v20a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4Z" fill="#ff8d83"/><path d="M6 8h38l4 13a6 6 0 0 1-11 2 6 6 0 0 1-12 0 6 6 0 0 1-12 0 6 6 0 0 1-11-2Z" fill="#e0473b"/><rect x="20" y="30" width="11" height="16" rx="2" fill="#fff"/>',
  settings: '<path d="M25 5v8M25 37v8M5 25h8M37 25h8M11 11l5.500 5.500M33.500 33.500 39 39M39 11l-5.500 5.500M16.500 33.500 11 39" stroke="#8fa3b3" stroke-width="7" stroke-linecap="round"/><circle cx="25" cy="25" r="13" fill="#8fa3b3"/><circle cx="25" cy="25" r="5.500" fill="#fff"/>'
};
const SKILL = {
  phone: ['#fff3d1', '#ffc02e', '#ffe09a', '#e59a00', '<path d="M14 5h6l4 11-5 4c2 5 5 8 9 10l4-5 11 4v6c0 4-3 7-7 7C20 41 7 27 7 12c0-4 3-7 7-7Z" transform="translate(2 6)" fill="#d99a10" stroke="#d99a10" stroke-width="4" stroke-linejoin="round"/><path d="M14 5h6l4 11-5 4c2 5 5 8 9 10l4-5 11 4v6c0 4-3 7-7 7C20 41 7 27 7 12c0-4 3-7 7-7Z" transform="translate(2 3)" fill="#ffc02e" stroke="#ffc02e" stroke-width="4" stroke-linejoin="round"/><path d="M14 12c1-3 3-4 5-4" transform="translate(-1 3)" fill="none" stroke="#fff2cc" stroke-width="3" stroke-linecap="round"/>'],
  messages: ['#e2f7e7', '#6fd488', '#b5e6c1', '#2b9c45', '<path d="M8 13a7 7 0 0 1 7-7h22a7 7 0 0 1 7 7v15a7 7 0 0 1-7 7H25L14 45V35a7 7 0 0 1-6-7Z" transform="translate(0 4)" fill="#26913f"/><path d="M8 13a7 7 0 0 1 7-7h22a7 7 0 0 1 7 7v15a7 7 0 0 1-7 7H25L14 45V35a7 7 0 0 1-6-7Z" fill="#3cc45f"/><circle cx="18" cy="21" r="3" fill="#fff"/><circle cx="26" cy="21" r="3" fill="#fff"/><circle cx="34" cy="21" r="3" fill="#fff"/>'],
  inbox: ['#ffeae7', '#ff9d94', '#ffd0ca', '#b3362b', '<rect x="4" y="15" width="44" height="31" rx="7" fill="#d9473b"/><rect x="4" y="11" width="44" height="31" rx="7" fill="#ff8175"/><path d="m10 18 16 13 16-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>']
};
const ROLES = {
  boss: ['Boss', 'runs the night', '#0fb5c4', '#0a7f8b', '<path d="M4 18 3 7l5 4 4-7 4 7 5-4-1 11Z" fill="#ffc02e"/>'],
  researcher: ['Researcher', 'finds out', '#7a5af0', '#5236c4', '<path d="M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1Z" fill="#fff"/><path d="M12 6v14" stroke="#22313f" stroke-width="2"/>'],
  planner: ['Planner', 'makes the plan', '#ff7a6e', '#d9473b', '<rect x="5" y="4" width="14" height="17" rx="3" fill="#fff"/><path d="M8 10h8M8 15h6" stroke="#22313f" stroke-width="2.400" stroke-linecap="round"/>'],
  builder: ['Builder', 'builds it', '#ffae1f', '#d98500', '<path d="M20 7a5 5 0 0 1-7 5l-6 7a2.500 2.500 0 0 1-3-3l7-6a5 5 0 0 1 5-7l-3 4 3 3Z" fill="#fff"/>'],
  tester: ['Tester', 'tests it', '#3f4be0', '#2b35b8', '<circle cx="10.500" cy="10.500" r="5.500" fill="none" stroke="#fff" stroke-width="3"/><path d="m15 15 5 5" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>'],
  auditor: ['Auditor', 'double checks', '#38b954', '#26813b', '<path d="M12 3 20 6v6c0 5-4 8-8 10-4-2-8-5-8-10V6Z" fill="#fff"/><path d="m8.500 12 2.500 2.500 5-5" fill="none" stroke="#22313f" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>'],
  coach: ['Coach', 'learns', '#ff6bab', '#c93d7c', '<path d="M2 10 12 5l10 5-10 5Z" fill="#fff"/><path d="M6 13v4c3 3 9 3 12 0v-4" fill="none" stroke="#fff" stroke-width="2.400"/>']
};
// Only what the team truly cannot do, and always with a button. The database holds the same rule.
const mine = () => F.steps.filter(x => x.product === 'dental' && x.stage === 1 && x.status === 'you' && x.action_url);
const act = (url, label, cls = 'sea') => /^(https:\/\/|tel:\+)/.test(url || '') ? `<a class="btn ${cls}" href="${esc(url)}"${url.startsWith('tel:') ? '' : ' target="_blank" rel="noopener"'}>${esc(label)}</a>` : '';
const awake = r => { const w = F.awake?.role; return !!w && w !== 'asleep' && (w.split('+').includes(r) || r === 'boss'); };
const robot = (r, does) => { const [name, job, c, d, ic] = ROLES[r], on = awake(r); return `<div class="bot can ${on ? 'on' : ''}">${tap('robot:' + r, name)}<svg viewBox="0 0 72 80" role="img" aria-label="${name}, ${on ? 'working' : 'asleep'}"><g ${on ? '' : 'opacity=".62"'}><path d="M32 18V9" stroke="${d}" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="8" r="4.500" fill="#ffc02e"/><rect x="6" y="19" width="52" height="42" rx="15" fill="${d}"/><rect x="6" y="16" width="52" height="42" rx="15" fill="${c}"/><rect x="12" y="25" width="40" height="25" rx="11" fill="#14163a"/>${on ? '<g class="eyes"><circle cx="24" cy="38" r="5" fill="#ffc02e"/><circle cx="40" cy="38" r="5" fill="#ffc02e"/></g>' : '<path d="M19 38q5 4 10 0M35 38q5 4 10 0" fill="none" stroke="#8fa3b3" stroke-width="3" stroke-linecap="round"/>'}</g>${on ? '<circle cx="58" cy="14" r="8" fill="#38b954" stroke="#fff" stroke-width="3"/>' : '<path class="z" d="M54 6h8l-8 9h8" fill="none" stroke="#7d8f9d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'}<g transform="translate(40 48)"><circle cx="14" cy="14" r="14" fill="#22313f" stroke="#fff" stroke-width="2"/><g transform="translate(4.500 4.500) scale(.8)">${ic}</g></g></svg><b>${name}</b>${does ? `<span>${job}</span>` : ''}</div>`; };
// The mountain with the flag, behind every page. The hills run on to both sides, so a wide screen is filled too.
const wall = `<svg class="wall" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle cx="346" cy="722" r="22" fill="#ffd45e"/><path transform="translate(8 -8)" d="M20 716a15 15 0 0 1 15-15 20 20 0 0 1 38 3 13 13 0 0 1 0 27H33a14 14 0 0 1-13-15Z" fill="#fff"/><path class="wide" d="M-1700 844-1480 748-1390 790-1230 700-1000 844ZM-900 844-700 730-610 782-480 716-250 844ZM560 844 740 726 830 784 960 706 1200 844ZM1250 844 1440 740 1530 788 1660 720 1900 844Z" fill="#c0e8ee"/><path d="M-60 844 50 742 110 790 170 736 330 844Z" fill="#a9e0e7"/><g transform="translate(108 344) scale(.6)"><path d="M40 844 238 626q10-12 20 0L450 844Z" fill="#1aa7b5"/><path d="M248 621q-6 0-10 5L40 844H186L218 760 204 716 236 676Z" fill="#35c3d0"/><path d="M238 626q10-12 20 0l30 34-17 10-14-11-18 15-14-13-14 6Z" fill="#fff"/><path d="M248 624V570" stroke="#22313f" stroke-width="5" stroke-linecap="round"/><path d="M251 572c14-7 24 6 40 0v27c-16 6-26-7-40 0Z" fill="#ffc02e"/></g><path d="M-2400 800q600-40 1200 0t1180 6q90-36 200-22t230-28q500-20 1000 24t1200 0v90H-2400Z" fill="#38b954"/><path d="M-2400 822q600-26 1200 4t1180 0q130-30 230-12t200-26q500 40 1000 26t1200 0v60H-2400Z" fill="#2b9c45"/></svg>`;

/* ---------- sums ---------- */
const stage = p => { const a = F.steps.filter(x => x.product === p && x.stage === 1); return pct(a.filter(x => x.status === 'done').length, a.length); };
const cost = (key, d = today()) => { const a = F.costs.filter(c => c.key === key && c.from_date <= d); return a.length ? +a.at(-1).value : 0; };
const bundle = b => { const calls = b.minutes / cost('call_minutes'); return b.minutes * (cost('brain_min') + cost('voice_min') + cost('ears_min')) + calls * cost('grade_call') + cost('number') + +b.channels + cost('server') * b.servers + cost('phonebox'); };
const toEur = (u, n) => n * (u === '$' ? cost('usd_eur') : u === '£' ? cost('gbp_eur') : 1);
const nextOn = d => { const [y, m, dd] = today().split('-').map(Number); return new Date(Date.UTC(y, m - 1 + (d < dd ? 1 : 0), d)).toISOString().slice(0, 10); };
const claudeLeft = () => { const w = F.usage?.week; return !w ? null : w.resetsAt && Date.parse(w.resetsAt) < Date.now() ? 100 : Math.max(0, 100 - w.pct); };

const full = m => Math.max(4, Math.min(100, Math.round(100 * m.left / (m.usage ? 20 : m.monthly))));
// A battery that needs money today is nearly empty in the picture too, so red never looks like orange.
const batt = (m, cls = '') => { const w = m.due ? Math.min(10, full(m)) : full(m); return `<div class="batt ${cls}" role="img" aria-label="${w} percent full"><i data-h="${w}" style="background:${m.due || w < 20 ? '#ff5a4f' : w > 50 ? '#38b954' : '#ff9d2e'}"></i></div>`; };

/* ---------- decisions ---------- */
// What waits for his answer. What he picked and typed stays here until it is really sent, whatever happens to the page or the signal.
// The page lists them all. A tap opens one card; sending it, or going back, returns to the list.
const drafts = {}, sent = new Map(), waiting = () => F.decisions || []; let opened = null;
const typing = () => !!document.activeElement?.matches?.('.dec textarea');
const DPIC = {
  today: ['#0fb5c4', '<path d="M7 4h3l2 5-2.500 2c1 2.500 2.500 4 5 5l2-2.500 5 2v3c0 1.500-1.500 3-3 3C11 21 4 13 4 7c0-1.500 1.500-3 3-3Z" fill="#fff"/>'],
  asked: ['#38b954', '<path d="M6 4h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6l-5 4v-4H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" fill="#fff"/>'],
  problem: ['#ff6b5e', '<path d="M12 4v10" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="12" cy="20" r="2.400" fill="#fff"/>']
};
const DICON = {
  fix: ['#0fb5c4', '<path d="M20.500 6.500a5 5 0 0 1-6.500 6L7.500 19a2.300 2.300 0 0 1-3.200-3.200L10.800 9.300a5 5 0 0 1 6-6.500l-2.900 2.900.5 3 3 .5Z" fill="#fff"/>'],
  server: ['#ff9d2e', '<rect x="3" y="4" width="18" height="7" rx="2.500" fill="#fff"/><rect x="3" y="13" width="18" height="7" rx="2.500" fill="#fff"/><circle cx="7" cy="7.500" r="1.300" fill="#ff9d2e"/><circle cx="7" cy="16.500" r="1.300" fill="#ff9d2e"/>'],
  talk: ['#38b954', DPIC.asked[1]],
  calendar: ['#ff6b5e', '<path d="M8 3v4M16 3v4" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><rect x="3" y="5.500" width="18" height="15.500" rx="3.500" fill="#fff"/><path d="m9 11 6 6M15 11l-6 6" stroke="#ff6b5e" stroke-width="2.400" stroke-linecap="round"/>'],
  mail: ['#8b6fe0', '<rect x="2.500" y="5" width="19" height="14.500" rx="3.500" fill="#fff"/><path d="m5.500 8.500 6.500 5 6.500-5" fill="none" stroke="#8b6fe0" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>'],
  money: ['#24803a', '<circle cx="12" cy="12" r="9.500" fill="#fff"/><path d="M12 7v10M9 10l3-3 3 3" fill="none" stroke="#24803a" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>'],
  legal: ['#3f7fd6', '<path d="M6 2.500h8.500L19 7v12.500a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z" fill="#fff"/><path d="M8 10.500h7M8 14h7M8 17.500h4" stroke="#3f7fd6" stroke-width="2" stroke-linecap="round"/>'],
  other: ['#0b7f8a', '<path d="M8 9a4 4 0 1 1 5.500 3.700c-1 .5-1.500 1.200-1.500 2.300" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round"/><circle cx="12" cy="20" r="2.100" fill="#fff"/>']
};
const drow = d => { const [c, p] = DICON[d.icon] || DICON.other; return `<div class="card drow can"><button class="tap" data-decide="${esc(d.id)}" aria-label="${esc((d.short || d.question) + (d.about ? ', ' + d.about : ''))}"></button><i style="background:${c}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg></i><div><b>${esc(d.short || d.question)}</b>${d.about ? `<p>${esc(d.about)}</p>` : ''}</div>${chev}</div>`; };
const step = (k, t, x) => `<div class="ds"><i style="background:${DPIC[k][0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${DPIC[k][1]}</svg></i><div><b>${esc(t)}</b><p>${esc(x)}</p></div></div>`;
const decision = d => { const w = drafts[d.id] || {}, i = esc(d.id); return `<article class="card dec" data-dec="${i}"><h2 tabindex="-1">${esc(d.question)}</h2>${step('today', 'Today', d.today)}${step('asked', d.asked_label, d.asked)}${step('problem', 'The problem', d.problem)}
<div class="yn"><div class="ify"><b>If yes</b><p>${esc(d.if_yes)}</p></div><div class="ifn"><b>If no</b><p>${esc(d.if_no)}</p></div></div><div class="pick"><b>What I\u2019d do</b><p>${esc(d.pick)}</p></div>
<div class="yn">${['yes', 'no'].map(a => `<button class="btn plain ans ${a}" data-ans="${a}" aria-pressed="${w.pick === a}">${a === 'yes' ? 'Yes' : 'No'}</button>`).join('')}</div><label for="n-${i}">Tell the team something (optional)<textarea id="n-${i}" rows="2" maxlength="2000" placeholder="Write here" aria-describedby="m-${i}">${esc(w.note)}</textarea></label><div><button class="btn gold wideb" data-send ${w.busy ? 'disabled' : ''}>${w.busy ? 'Sending' : 'Send'}</button><p class="err dmsg" id="m-${i}" aria-live="polite">${esc(w.msg)}</p></div></article>`; };
const toTop = q => { scrollTo({ top: 0 }); document.querySelector(q)?.focus({ preventScroll: true }); };
async function decide(id) {
  const w = drafts[id] ||= {}, note = (w.note || '').trim(); if (w.busy) return;
  if (!w.pick && !note) { w.msg = 'Pick yes or no, or write something.'; return draw(true); }
  w.busy = true; w.msg = ''; draw(true);
  const r = await Promise.race([rpc('app_decide', { p_token: token, p_id: id, p_answer: w.pick || null, p_note: note }), new Promise(ok => setTimeout(ok, 15000))]).catch(() => null);
  w.busy = false; if (!F) return;
  if (!r?.ok) { w.msg = r?.error === 'gone' ? 'This one was already answered or closed. Nothing new was sent.' : r?.error === 'login' ? 'You were logged out, so it wasn\u2019t sent.' : 'It wasn\u2019t sent. Your answer is still here, so check your signal and tap Send again.'; draw(true); if (r?.error === 'login') load(); return; }
  sent.clear(); sent.set(id, { t: (w.pick ? `You said ${w.pick}${note ? ', with a note' : ''}.` : 'Your note is sent.') + ' The team picks it up on its next shift.' });
  delete drafts[id]; F.decisions = waiting().filter(x => x.id !== id); mem.set(LAST, JSON.stringify(F)); if (opened === id) opened = null; draw(true); toTop('.dsent'); load();
}

/* ---------- pages ---------- */
// What needs him shows only when there is something. A dead line is loud, on top. Anything else is one small row that opens.
const alarm = () => F.needs.filter(n => n.kind === 'line_down').map(n => `<section class="need line_down"><h2>${esc(n.title)}</h2>${n.body ? `<p>${esc(n.body)}</p>` : ''}</section>`).join('');
// Several things to pay at once are still one row on Home; it opens Money, where each has its own button.
const paying = n => n.kind === 'topup_today' ? F.money.some(m => m.account === n.account && m.due) : n.kind === 'bill_due' ? (F.bills || []).some(b => b.key === n.account && b.due) : false;
const needs = () => { const ups = F.needs.filter(paying); return (ups.length > 1 ? `<section class="only"><div class="card go2 can red"><a class="tap" href="#money" aria-label="${ups.length} things to pay"></a><i>${ups.length}</i><b>things to pay</b>${chev}</div></section>` : '') + F.needs.filter(n => n.kind !== 'line_down' && (paying(n) || !/^(topup_today|bill_due)$/.test(n.kind)) && !(n.action_url || '').endsWith('/app/#decisions') && !(ups.length > 1 && ups.includes(n))).map(n => { const m = n.kind === 'topup_today' && F.money.find(x => x.account === n.account); return `<section class="only"><div class="card go2 can red">${tap(m ? 'credit:' + m.account : n.kind === 'bill_due' ? 'bill:' + n.account : 'need:' + n.id, n.title)}${m ? batt(m, 'mini') + `<b>Top up ${esc(m.short)}</b><em>${esc(m.unit)}${num(m.add)}</em>` : `<i>!</i><b>${esc(n.title)}</b>`}${chev}</div></section>`; }).join(''); };
const typed = k => k === 'openai' || k === 'gemini';   // no program can read these two
const typeBox = (what, k, label, unit) => `<form class="card2 now" data-${what}="${esc(k)}"><label for="nowis">${label}</label><div><input id="nowis" inputmode="decimal" autocomplete="off" placeholder="${esc(unit)}" aria-describedby="nowmsg"><button class="btn sea">Save</button></div><p class="note" id="nowmsg" role="status"></p></form>`;
const doneBtn = n => n ? `<button class="btn plain" data-done="${esc(n.id)}">Done</button>` : '';
const fill = (w, c) => `<i data-w="${w}" style="background:${c}"></i>`;
const STAGES = ['Idea', 'Checked', 'Planned', 'Built', 'Done'], IDEA = { Idea: ['#fff0c7', '#6b4a00'], Checked: ['#fff0c7', '#6b4a00'], Planned: ['#d5f1f4', '#07565e'], Building: ['#e6e0ff', '#4a30ad'], Built: ['#dff5e4', '#1f6b2f'], Done: ['#dff5e4', '#1f6b2f'] };
const page = {
  home() {
    const w = stage('dental'), mood = !F.line.up && F.line.why !== 'unknown' ? 'worry' : 'happy';
    return `${alarm()}<div class="home"><section class="hero can">${tap('product:dental', 'Maria, see what is done and what is left')}${maria(mood)}<div class="t">Maria</div><h1>${w}%</h1><div class="r">ready for a pilot ${chev}</div><div class="go"><div class="bar" role="img" aria-label="${w} percent">${fill(w, '#fff')}</div>${flag}</div></section>
<section><h2>What Maria can do</h2><div class="skills">${K.skills.map(s => { const c = SKILL[s.id] || SKILL.inbox, p = s.product ? stage(s.product) : 0; return `<div class="skill can" style="background:${c[0]};border-color:${c[1]}">${tap('product:' + s.open, s.name)}<svg viewBox="0 0 52 54" aria-hidden="true">${c[4]}</svg><b>${esc(s.name)}</b>${s.product ? `<div class="bar" style="background:${c[2]}" role="img" aria-label="${p} percent">${fill(p, c[3])}</div>` : `<span style="color:${c[3]}">${esc(s.word)}</span>`}</div>`; }).join('')}</div></section>
${needs()}${waiting().length ? `<section class="only"><div class="card go2 can"><a class="tap" href="#decisions" aria-label="Decisions for you"></a><i>${waiting().length}</i><b>${waiting().length === 1 ? 'decision' : 'decisions'} for you</b>${chev}</div></section>` : ''}${mine().length ? `<section class="only"><div class="card go2 can">${tap('mine', 'Things only you can do')}<i>${mine().length}</i><b>${mine().length === 1 ? 'thing' : 'things'} only you can do</b>${chev}</div></section>` : ''}<section><h2>Team</h2><div class="card four">${['researcher', 'planner', 'builder', 'tester'].map(r => robot(r)).join('')}</div></section></div>`;
  },
  decisions() {
    const a = waiting(), d = opened && a.find(x => x.id === opened);
    if (d) return `<button class="dback" data-back><svg class="chev" viewBox="0 0 12 20" aria-hidden="true"><path d="m10 2-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>All decisions</button><div class="decs">${decision(d)}</div>`;
    opened = null;
    return `<div class="dhead"><h1>Decisions</h1>${a.length ? `<i aria-label="${a.length} waiting">${a.length}</i>` : ''}</div><div class="decs dlist">${[...sent].map(([id, x]) => `<div class="card dsent" id="sent-${esc(id)}" tabindex="-1" role="status">${okTick}<div><b>Sent</b><p>${esc(x.t)}</p></div></div>`).join('')}${a.map(drow).join('')}${a.length || sent.size ? '' : `<div class="card none">${maria('happy')}<h2>Nothing to decide</h2><p>When the team needs an answer from you, it shows up here.</p></div>`}</div>`;
  },
  money() {
    // What is due today comes first and is red. The amount is the same one the ping and the team's message use.
    const creds = F.money.filter(m => m.usage || (m.sub && m.left != null && !m.next_due)).sort((a, b) => !!b.due - !!a.due), cr = creds.map(m => `<div class="cell can">${tap('credit:' + m.account, m.short + ' credit')}${batt(m)}<b>${esc(m.unit)}${num(m.left, 2)}</b><span>${esc(m.short)}</span>${m.due && m.url && m.add ? act(m.url, 'Top up', 'red').replace('</a>', `<small>${esc(m.unit)}${num(m.add)}</small></a>`) : ''}</div>`).join('');
    const bills = F.bills || [], owing = bills.filter(b => b.due), coming = bills.filter(b => !b.due).sort((a, b) => a.on < b.on ? -1 : 1), when = b => b.due ? (b.late ? 'overdue' : 'today') : b.days === 0 ? 'today' : b.days === 1 ? 'tomorrow' : day(b.on);
    const line = b => `<div class="bill can${b.due ? ' due' : ''}">${tap('bill:' + b.key, b.name)}<i style="background:${esc(b.color)}" aria-hidden="true">${esc(b.name[0])}</i><div><b>${esc(b.name)}</b><span>${esc(b.sub)}</span></div><div class="n"><b>${esc(amt(b.unit, b.due ? b.pay : b.amount))}</b><span>${when(b)}</span></div>${chev}</div>`;
    return `<h1>Money</h1><div class="money"><div class="col"><section><h2>Credit left</h2><div class="card batts">${cr}</div></section>
${owing.length ? `<section><h2>To pay now</h2><div class="card bills">${owing.map(line).join('')}</div></section>` : ''}<section><div class="split"><h2>Next payments</h2><b>${eur(bills.reduce((s, b) => s + toEur(b.unit, +b.amount), 0))} a month</b></div><div class="card bills">${coming.map(line).join('')}</div></section></div>
<section class="col"><h2>Bundles, a month</h2><div class="bunds">${F.bundles.map(b => { const c = Math.round(bundle(b)), row = (t, w, col, n) => `<div class="row"><span>${t}</span><div>${fill(w, col)}</div><b>${eur(n)}</b></div>`; return `<div class="card bund can">${tap('bundle:' + b.name, b.name)}<div class="split"><h3>${esc(b.name)}</h3><em>you keep ${eur(b.price - c)}</em>${chev}</div>${row('it costs', Math.round(100 * c / b.price), '#ff8175', c)}${row('you charge', 100, '#38b954', b.price)}</div>`; }).join('')}</div></section></div>`;
  },
  team() {
    const c = claudeLeft();
    return `<h1>Team</h1><div class="card crew">${robot('boss', 1)}<div class="six">${['researcher', 'planner', 'builder', 'tester', 'auditor', 'coach'].map(r => robot(r, 1)).join('')}</div></div>${c == null ? '' : `<section><h2>Claude left this week</h2><div class="card left can">${tap('claude', 'Claude left this week')}<div class="bar" role="img" aria-label="${c} percent">${fill(c, c > 30 ? '#38b954' : c > 10 ? '#ff9d2e' : '#ff5a4f')}</div><b>${c}%</b>${chev}</div></section>`}`;
  },
  ideas() {
    const card = x => { const c = IDEA[x.state] || IDEA.Idea; return `<div class="card idea can">${tap('idea:' + x.id, x.name)}${x.pic}<b>${esc(x.name)}</b><em style="background:${c[0]};color:${c[1]}">${esc(x.state)}</em></div>`; };
    return `<h1>Ideas</h1>${[['On the way', ['Building', 'Planned']], ['Still ideas', ['Idea', 'Checked']], ['Built', ['Built', 'Done']]].map(([t, st]) => { const a = K.ideas.filter(x => st.includes(x.state)); return a.length ? `<section><h2>${t} <small>${a.length}</small></h2><div class="ideas">${a.map(card).join('')}</div></section>` : ''; }).join('')}`;
  },
  clients() {
    const c = K.clients;
    return `<div class="scene"><svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${esc(c.alt)}">${c.scene.replace(/<rect width="390" height="844"[^>]*>(<\/rect>)?/, '').replace('<path d="M-20 590', '<path class="wide" d="M-2400 600q600-40 1200-10t1180 0q110-60 220-30t210-40q400-50 1000 0t1200 30v600H-2400Z" fill="#7fd694"/><path d="M-20 590').replace('<path d="M-20 650', '<path class="wide" d="M-2400 660q600-40 1200-10t1180 0q120-60 230-40t200-40q400-20 1000 20t1200 20v600H-2400Z" fill="#38b954"/><path d="M-20 650')}</svg></div><div class="head"><h1>${esc(c.big)}</h1><p>${esc(c.small)}</p></div><div id="quote" aria-live="polite">${quoteCard()}</div><div class="foot"><button class="btn gold" data-quote>Get a quote</button><div class="chips">${[['market', 'Who needs her', K.market.rows[0].pic], ['whatif', 'What if', WHATIF]].map(([k, t, p]) => `<button class="chip" data-open="${k}">${p}<b>${t}</b></button>`).join('')}</div></div>`;
  },
  settings() {
    return `<h1>Settings</h1><div class="sets"><div class="card"><h2>Pings</h2><div id="push"></div></div><div class="card"><h2>Login</h2>${F.ceo_ready ? `<div class="calm">${okTick}<span>agentium-ceo</span></div>` : `<form id="link"><input type="text" name="username" autocomplete="username" value="agentium-ceo" hidden><label for="hqpass">Headquarters password<input id="hqpass" type="password" autocomplete="current-password" required></label><button class="btn sea">Use agentium-ceo</button><p id="linkmsg" class="err" role="status"></p></form>`}<button class="btn plain" data-out>Log out</button></div></div>`;
  }
};
const WHATIF = '<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42" fill="#e2f7e7"/><ellipse cx="32" cy="62" rx="15" ry="7" fill="#e59a00"/><ellipse cx="32" cy="56" rx="15" ry="7" fill="#ffc02e"/><ellipse cx="32" cy="48" rx="15" ry="7" fill="#e59a00"/><ellipse cx="32" cy="42" rx="15" ry="7" fill="#ffc02e"/><path d="M58 64V28M47 38l11-12 11 12" fill="none" stroke="#2b9c45" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- what opens when he taps ---------- */
// Everything he can tap opens a sheet from below. The page behind stays where it was.
let sheet = null, many = 10, plan = '';
const row = (pic, t, sub = '', end = '') => `<div class="li">${pic}<div><b>${esc(t)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>${end}</div>`;
const mark = st => st === 'done' ? okTick : st === 'doing' ? '<i class="mk doing" title="Being built"></i>' : st === 'you' ? '<i class="mk you">you</i>' : '<i class="mk"></i>';
const facts = a => `<div class="nums">${a.map(([n, t]) => `<div><b>${n}</b><span>${esc(t)}</span></div>`).join('')}</div>`;
const chapters = (p, st) => { const all = F.steps.filter(x => x.product === p && x.stage === st); return `<div class="chaps">${[...new Set(all.map(x => x.section))].map(sec => { const a = all.filter(x => x.section === sec), d = a.filter(x => x.status === 'done').length; return `<details><summary>${K.chapters[sec] || ''}<div><b>${esc(sec)}</b><div class="dots" role="img" aria-label="${d} of ${a.length} done">${a.map(x => `<i class="${x.status}"></i>`).join('')}</div></div>${chev}</summary>${a.map(x => `<div class="st">${mark(x.status)}<div><b>${esc(x.title)}</b>${x.proof ? `<span>${esc(x.proof)}</span>` : ''}</div></div>`).join('')}</details>`; }).join('')}</div>`; };
const top = (pic, name, what) => `<div class="top">${pic}<h1>${esc(name)}</h1>${what ? `<p>${esc(what)}</p>` : ''}</div>`;
const badge = b => `<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="42" fill="${esc(b.color)}"/><text x="42" y="57" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="44" fill="#fff">${esc(b.name[0])}</text></svg>`;
const open = {
  product(id) {
    const p = K.products[id], call = p.call ? `<a class="btn sea wideb" href="tel:${esc(p.call)}">Call Maria</a>` : '';
    if (id === 'inbox') return top(p.pic, p.name, p.what) + `<p class="note">${esc(p.next)}</p>`;
    const n = stage(id);
    return `${top(p.pic, p.name, p.what)}<div class="meter"><div class="bar">${fill(n, '#0fb5c4')}</div><b>${n}%</b></div>${call}${id === 'dental' ? facts([[num(F.calls), 'practice calls'], [num(F.booked), 'bookings made'], ['5', 'callers at once']]) : ''}${chapters(id, 1)}`;
  },
  mine: () => `<div class="top"><h1>Only you can do these</h1></div>${mine().map(x => `<div class="card2"><b>${esc(x.title)}</b><p>${esc(x.proof || '')}</p><div class="two">${act(x.action_url, x.action_label)}<button class="btn plain" data-stepdone="${esc(x.id)}">Done</button></div></div>`).join('')}`,
  robot(r) { const t = K.team[r], on = awake(r); return `<div class="top bigbot">${robot(r)}<em class="${on ? 'yes' : ''}">${on ? 'Working now' : 'Asleep'}</em><p>${esc(t[0])}</p></div><p class="note">${esc(t[1])}</p>${r === 'boss' ? `<h2>How a shift goes</h2><div class="flow">${['planner', 'builder', 'tester', 'coach'].map(x => robot(x, 1)).join(chev)}</div>` : ''}`; },
  need(id) { const n = F.needs.find(x => String(x.id) === id); return n ? `<div class="top"><h1>${esc(n.title)}</h1><p>${esc(n.body || '')}</p></div><div class="tu">${act(n.action_url, n.action_label)}${doneBtn(n)}</div><p class="note">${esc(n.blocks)}</p>` : ''; },
  credit(k) {
    const m = F.money.find(x => x.account === k); if (!m) return ''; const u = +F.used?.[k] || 0, days = u > 0 ? Math.floor(m.left / (u / 14)) : 0;
    return `<div class="top">${batt(m, 'huge')}<h1>${esc(m.short)}</h1><p>${esc(K.accounts[k] || '')}</p></div>${m.due && m.url && m.add ? `<div class="tu">${act(m.url, `Top up ${m.unit}${num(m.add)}`, 'red')}${typed(k) ? '' : doneBtn(F.needs.find(n => n.kind === 'topup_today' && n.account === k))}</div>${m.blocks ? `<p class="note">${esc(m.blocks)}</p>` : ''}${m.card_pays ? `<p class="note">With VAT your card pays ${esc(m.unit)}${num(m.card_pays, 2)}.</p>` : ''}${m.account_name ? `<p class="note">Check it says ${esc(m.account_name)} there before you pay.</p>` : ''}` : ''}${facts([[esc(m.unit) + num(m.left, 2), 'left'], ...(m.usage ? [[esc(m.unit) + num(u, 2), 'used in two weeks'], ...(days ? [[days > 60 ? '2 months' : days + ' days', days > 60 ? 'or more, at this pace' : 'at this pace']] : [])] : [[esc(m.unit) + num(m.next_due ?? m.monthly), 'next bill, ' + day(nextOn(m.day))]])])}${typed(k) ? typeBox('now', k, 'Topped up? Type what it shows now', m.unit) : ''}`;
  },
  bill(k) {
    const b = (F.bills || []).find(x => x.key === k); if (!b) return '';
    const m = F.money.find(x => x.account === k), next = k === 'zadarma' ? 'paid until' : 'next bill';
    return top(badge(b), b.name, K.accounts[k] || '') + (b.due ? `<div class="tu">${act(b.url, `Pay ${amt(b.unit, b.pay)}`, 'red')}</div><p class="note">${esc(b.blocks)}</p>${typeBox('paid', k, 'Paid it? Type how much', b.unit)}` : b.paid_on === today() ? `<div class="calm paidok" role="status">${okTick}<b>Paid ${esc(amt(b.unit, b.paid))} today</b></div>` : '')
      + facts([[esc(amt(b.unit, b.amount)), 'a month'], [day(b.on), next], ...(m?.left > 0 ? [[esc(m.unit) + num(m.left, 2), 'already in there']] : [])]);
  },
  bundle(name) {
    const b = F.bundles.find(x => x.name === name), calls = b.minutes / cost('call_minutes'), c = bundle(b), parts = [['Her brain', b.minutes * cost('brain_min'), '#0fb5c4'], ['Her voice and ears', b.minutes * (cost('voice_min') + cost('ears_min')), '#7a5af0'], ['Grading her calls', calls * cost('grade_call'), '#ffae1f'], ['Phone lines', cost('number') + +b.channels, '#ff8175'], ['Servers', cost('server') * b.servers + cost('phonebox'), '#2f6fed']], hi = Math.max(...parts.map(x => x[1])), lines = K.at_once?.[name];
    return `<div class="top"><h1>${esc(name)}</h1><p>${eur(b.price)} a month</p></div>${facts([...(lines ? [[lines, 'callers at once']] : []), [num(calls / 30), 'calls a day'], [eur(b.price - c), 'you keep']])}<h2>Where the ${eur(c)} goes</h2><div class="parts">${parts.map(([t, n, col]) => `<div><span>${t}</span><b>${eur(n)}</b><div class="bar">${fill(Math.max(2, Math.round(100 * n / hi)), col)}</div></div>`).join('')}</div><p class="note">If they use every minute.</p>`;
  },
  claude() { const w = F.usage.week, c = claudeLeft(); return `<div class="top"><h1>${c}% left</h1><p>${esc(K.accounts.claude)}</p></div><div class="meter"><div class="bar">${fill(c, c > 30 ? '#38b954' : c > 10 ? '#ff9d2e' : '#ff5a4f')}</div></div>${w.resetsAt && Date.parse(w.resetsAt) > Date.now() ? `<p class="note">Full again on ${new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Nicosia', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(w.resetsAt))}.</p>` : ''}`; },
  idea(id) {
    const x = K.ideas.find(i => i.id === id); if (!x) return '';
    const n = x.state === 'Building' ? 3 : STAGES.indexOf(x.state), light = { green: '#38b954', amber: '#ffb01f', red: '#ff5a4f' };
    return `${top(x.pic, x.name, x.what)}<div class="steps">${STAGES.map((s, i) => `<div class="${i <= n ? 'y' : ''} ${i === n ? 'at' : ''}"><i></i><span>${i === 3 && x.state === 'Building' ? 'Building' : s}</span></div>`).join('')}</div>${x.next ? `<div class="card2 next"><em>${n === 4 ? 'Now' : 'Next'}</em><p>${esc(x.next)}</p></div>` : ''}${x.facts?.length ? `<div class="facts">${x.facts.map(f => `<div>${f.pic}<b>${f.text}</b></div>`).join('')}</div>` : ''}${x.light ? `<div class="worth"><div><b>Worth it?</b>${light[x.light] ? '' : '<span>not checked yet</span>'}</div><div class="lights" role="img" aria-label="${light[x.light] ? esc(x.light) + ' light' : 'No light yet'}">${['red', 'amber', 'green'].map(k => `<i style="background:${x.light === k ? light[k] : '#55687a'}"></i>`).join('')}</div></div>` : ''}`;
  },
  market: () => `<div class="top"><h1>They all have a phone</h1></div>${K.market.rows.map(r => `<div class="mk3">${r.pic}<b>${num(r.n)}</b><span>${esc(r.t)}</span></div>`).join('')}<p class="note">${esc(K.market.note)}</p>`,
  whatif: () => `<div class="top"><h1>What if</h1></div><div class="picks">${F.bundles.map(b => `<button data-plan="${esc(b.name)}" aria-pressed="${b.name === (plan || F.bundles[0].name)}">${esc(b.name)}</button>`).join('')}</div><div id="sum">${sum()}</div><input id="many" type="range" min="1" max="200" value="${many}" aria-label="How many clients"><p class="note">After what Maria costs. Before Claude, ads and tax.</p>`
};
const sum = () => { const b = F.bundles.find(x => x.name === plan) || F.bundles[0], keep = (b.price - bundle(b)) * many; return `<p><b>${many}</b> ${many === 1 ? 'client' : 'clients'}</p><h1>${eur(keep)}</h1><p>a month, yours</p><p class="s">${eur(keep * 12)} a year</p>`; };
const box = document.createElement('div'); box.id = 'sheet'; document.body.append(box);
const grown = el => { el.querySelectorAll('[data-w]').forEach(i => i.style.width = i.dataset.w + '%'); el.querySelectorAll('[data-h]').forEach(i => i.style.height = i.dataset.h + '%'); };
let from = null;
function show(k, keep) {
  const i = k.indexOf(':'), f = i < 0 ? k : k.slice(0, i), html = open[f]?.(i < 0 ? '' : k.slice(i + 1)); if (!html) return close();
  if (keep) { const c = box.querySelector('.in'), y = c.scrollTop, op = [...c.querySelectorAll('details')].map(d => d.open); c.innerHTML = html; c.querySelectorAll('details').forEach((d, n) => d.open = op[n]); c.classList.add('still'); grown(c); c.scrollTop = y; return; }
  if (!sheet) from = document.activeElement; sheet = k;
  box.innerHTML = `<button class="dim" data-close tabindex="-1" aria-label="Close"></button><div class="panel" role="dialog" aria-modal="true" aria-label="Details" tabindex="-1"><div class="grab"><i></i><button data-close aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="#22313f" stroke-width="3.500" stroke-linecap="round"/></svg></button></div><div class="in s-${f}">${html}</div></div>`;
  document.body.classList.add('sheet'); root.inert = true; box.querySelector('.panel').focus({ preventScroll: true }); requestAnimationFrame(() => requestAnimationFrame(() => { box.classList.add('up'); grown(box); }));
}
function close() { if (!sheet) return; sheet = null; root.inert = false; document.body.classList.remove('sheet'); box.classList.remove('up'); const p = box.querySelector('.panel'); p.style.transform = ''; setTimeout(() => { if (!sheet) box.innerHTML = ''; }, 280); from?.isConnected && from.focus({ preventScroll: true }); }
const quoteCard = () => { if (!quote) return ''; const p = K.people.find(x => x.id === quote.who), [, , w, h] = p.box.split(' '); return `<div class="quote"><div><svg viewBox="${esc(p.box)}" style="aspect-ratio:${w}/${h}" role="img" aria-label="Cartoon of ${esc(p.name)}">${p.face}</svg><b>${esc(p.name)}</b><button class="btn gold nextq" data-quote>Next</button></div><p>${esc(quote.text)}</p></div>`; };
// Everyone comes once a round, and no quote comes back before all of theirs have shown.
let round = []; const bags = {};
function nextQuote() {
  if (!round.length) { round = mix(K.people.map(p => p.id)); if (round[0] === quote?.who) round.push(round.shift()); }
  const who = round.shift(); if (!bags[who]?.length) bags[who] = mix(K.people.find(p => p.id === who).quotes); quote = { who, text: bags[who].shift() };
}
let lines = []; const nextLine = () => { if (!lines.length) lines = mix(K.lines.filter(l => l !== say)); return lines.shift(); };

/* ---------- frame ---------- */
const NAV = { home: 'Home', decisions: 'Decisions', money: 'Money', team: 'Team', ideas: 'Ideas', clients: 'Clients', settings: 'Settings' };
// Pages change without leaving a trail behind, so a swipe from the edge has nothing to go back to.
const here = () => { const h = location.hash.slice(1); return NAV[h] ? h : 'home'; };
const go = k => { document.body.classList.remove('menu'); if (k === here() && !(k === 'decisions' && opened)) { scrollTo({ top: 0, behavior: 'smooth' }); return; } say = quote = opened = null; sent.clear(); close(); history.replaceState(null, '', '#' + k); draw(); };
const link = (k, h) => `<a href="#${k}" class="n-${k} ${h === k ? 'on' : ''}" ${h === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 50 50" aria-hidden="true">${NAVPIC[k]}</svg><span>${NAV[k]}</span>${k === 'decisions' && waiting().length ? `<em class="cnt" aria-label="${waiting().length} waiting">${waiting().length}</em>` : ''}</a>`;
function draw(keep) {
  const h = here(), y = scrollY;
  document.body.classList.toggle('full', h === 'clients');
  root.innerHTML = `${h === 'clients' ? '' : wall}<header><button data-menu aria-label="Menu">${burger}</button>${h === 'home' ? `<button class="cy" data-say aria-label="Say something to me">${K.cyprus}</button><div id="say" aria-live="polite">${say ? bubble() : ''}</div>` : ''}</header><button class="scrim" data-menu aria-label="Close the menu" tabindex="-1"></button><nav aria-label="Pages">${Object.keys(NAV).map(k => link(k, h)).join('')}</nav>
<main class="p-${h} ${keep ? '' : 'new'}">${stale ? `<div class="stale">No connection. This is from ${ago(F.now)}.</div>` : ''}${page[h]()}</main>`;
  document.title = NAV[h] ? `${NAV[h]} · Agentium` : 'Agentium';
  const grow = () => { root.querySelectorAll('[data-w]').forEach(i => i.style.width = i.dataset.w + '%'); root.querySelectorAll('[data-h]').forEach(i => i.style.height = i.dataset.h + '%'); };
  if (keep) { root.querySelectorAll('[data-w],[data-h]').forEach(i => i.style.transition = 'none'); grow(); scrollTo(0, y); } else { scrollTo(0, 0); requestAnimationFrame(() => requestAnimationFrame(grow)); }
  if (h === 'settings') pushBox();
  if (keep && sheet) show(sheet, true);
}
const bubble = () => `<button class="bubble" data-hide>${esc(say)}</button>`;

/* ---------- pings ---------- */
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const ready = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(no, 3000))]);
async function pushBox(msg) {
  const el = document.getElementById('push'); if (!el) return;
  if (!canPush()) { el.innerHTML = '<p class="m">Pings work once the app is on your Home Screen and opened from there.</p>'; return; }
  const sub = await ready().then(r => r.pushManager.getSubscription()).catch(() => null);
  if (!document.contains(el)) return;
  el.innerHTML = `${sub && Notification.permission === 'granted' ? `<div class="calm" style="margin-bottom:14px">${okTick}<span>Pings are on for this device</span></div><button class="btn plain" data-pushoff>Turn off here</button>` : '<button class="btn sea" data-pushon>Turn on pings on this device</button>'}${msg ? `<p class="err" style="margin-top:12px">${esc(msg)}</p>` : ''}`;
}
async function pushOn() {
  try {
    if (await Notification.requestPermission() !== 'granted') return pushBox('Your phone said no. Allow notifications for Agentium in your phone\u2019s Settings, then try again.');
    const k = F.push_key, raw = Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((k.length + 3) % 4)), c => c.charCodeAt(0));
    const s = await (await ready()).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
    const r = await rpc('app_push_save', { p_token: token, p_sub: s.toJSON(), p_device: /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Computer' }); if (!r.ok) { await s.unsubscribe(); throw 0; } pushBox();
  } catch { pushBox('That didn\u2019t work. Try once more.'); }
}
async function pushOff() { const s = await (await ready()).pushManager.getSubscription(); if (s) { await rpc('app_push_off', { p_token: token, p_endpoint: s.endpoint }).catch(() => { }); await s.unsubscribe(); } pushBox(); }

/* ---------- agentium-ceo ---------- */
// The same sum the headquarters gate does with the name and password. Only a fingerprint of the result leaves this device.
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), unhex = s => Uint8Array.from(s.match(/../g), x => parseInt(x, 16));
const stretch = async (pass, salt, iterations) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, await crypto.subtle.importKey('raw', new TextEncoder().encode('agentium-ceo\n' + pass), 'PBKDF2', false, ['deriveBits']), 256));
const print = async raw => hex(await crypto.subtle.digest('SHA-256', raw));
const opens = async (k, b) => { try { await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(20, 32) }, await crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['decrypt']), b.slice(36)); return true; } catch { return false; } };
// Opens the headquarters with the password here, then our own server repeats that check before it trusts it. True when agentium-ceo is ready.
async function linkCeo(pass) {
  const b = new Uint8Array(await (await fetch('/agentium-hq/app.bin')).arrayBuffer()), saved = mem.get('agentium-hq-key');
  if (new TextDecoder().decode(b.slice(0, 4)) !== 'AHQ1' || (!pass && !saved)) return false;
  // a stray space, a long dash or missing dashes should not lock him out
  const t = (pass || '').trim().replace(/[\u2010-\u2015\u2212]/g, '-'), bare = t.replace(/[-\s]/g, ''), tries = pass ? [...new Set([pass, t, bare.length === 20 ? bare.match(/.{5}/g).join('-') : t])] : [null];
  let raw = null;
  for (const x of tries) { const k = x === null ? Uint8Array.from(atob(saved), c => c.charCodeAt(0)) : await stretch(x, b.slice(4, 20), new DataView(b.buffer).getUint32(32)); if (await opens(k, b)) { raw = k; break; } }
  if (!raw) return false;
  const r = await (await fetch(API.replace('rest/v1/rpc/', 'functions/v1/agentium-link'), { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify({ key: hex(raw) }) })).json();
  return r.ok ? print(raw) : false;
}
let linking = false;
const autoLink = () => { if (F && !F.ceo_ready && !linking && mem.get('agentium-hq-key')) { linking = true; linkCeo().then(ok => ok && load()).catch(() => { }); } };

/* ---------- login and loading ---------- */
function login(msg) {
  close(); document.body.classList.remove('menu', 'full'); F = K = say = quote = opened = null; sent.clear(); document.title = 'Agentium';
  root.innerHTML = `${wall}<div class="login"><form id="login">${maria()}<h1>Agentium</h1><label for="name">Name<input id="name" name="username" type="text" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" value="agentium-ceo" required></label><label for="pass">Password<span><input id="pass" name="password" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" required><button type="button" data-show>Show</button></span></label>${msg ? `<p class="err" role="alert">${esc(msg)}</p>` : ''}<button class="btn sea">Log in</button><p class="s">Same name and password as Agentium HQ. You only do this once on each device.</p></form></div>`;
}
let busy = false;
const wipe = () => [TK, LAST, PRIV].forEach(k => mem.set(k, null));
async function load(first) {
  if (busy) return; busy = true;
  try {
    const [r, dec] = await Promise.all([rpc('app_feed', { p_token: token }), rpc('app_decisions_open', { p_token: token }).catch(() => null)]);
    if (!r.ok) { wipe(); if (token === mem.get(HQ)) mem.set(HQ, null); token = null; login(first ? '' : 'You were logged out. Log in again.'); return; }
    const have = K || JSON.parse(mem.get(PRIV) || 'null'); let c = have;
    if (!have || have.v !== r.content_v) { const q = await rpc('app_content', { p_token: token }); if (!q.ok) throw new Error('net'); c = { ...q.content, v: r.content_v }; mem.set(PRIV, JSON.stringify(c)); }
    r.decisions = (dec?.ok ? dec.list : F?.decisions || []).filter(x => !sent.has(x.id));
    mem.set(TK, token); const was = stale; stale = false; F = r; K = c; mem.set(LAST, JSON.stringify(r));
    const sig = JSON.stringify([r.steps.map(s => s.status), r.needs, (r.bills || []).map(b => [b.key, b.due, b.pay, b.on, b.late]), r.costs, r.bundles, r.money.map(m => [m.left, m.next_due, m.monthly, m.due, m.add]), r.usage?.week, r.line.up, r.line.why, r.awake?.role, r.content_v, r.calls, r.used, r.decisions]);
    if (typing() || document.activeElement?.id === 'nowis') lastSig = '';   // never pull the page away while he is typing
    else if (first || was || sig !== lastSig) { lastSig = sig; draw(!first); }
    autoLink();
  } catch {
    if (!F) { const f = JSON.parse(mem.get(LAST) || 'null'), c = JSON.parse(mem.get(PRIV) || 'null'); if (f && c?.market && token) { F = f; K = c; stale = true; draw(); } else login('No connection. Try again in a moment.'); }
    else if (!stale && !typing()) { stale = true; draw(true); }
  } finally { busy = false; }
}
document.addEventListener('click', async e => {
  const t = e.target.closest('a,button'); if (!t) { if (say && F) { say = null; const s = document.getElementById('say'); if (s) s.innerHTML = ''; } return; } const d = t.dataset;
  if (t.getAttribute('href')?.startsWith('#')) { e.preventDefault(); go(t.getAttribute('href').slice(1)); }
  else if ('open' in d) show(d.open);
  else if ('close' in d) close();
  else if (d.ans) { const c = t.closest('[data-dec]'), w = drafts[c.dataset.dec] ||= {}; w.pick = w.pick === d.ans ? null : d.ans; w.msg = ''; c.querySelector('.dmsg').textContent = ''; c.querySelectorAll('[data-ans]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ans === w.pick)); }
  else if (d.decide) { opened = d.decide; sent.clear(); draw(true); toTop('.dec h2'); }
  else if ('back' in d) { const id = opened; opened = null; draw(true); scrollTo({ top: 0 }); [...document.querySelectorAll('[data-decide]')].find(b => b.dataset.decide === id)?.focus({ preventScroll: true }); }
  else if ('send' in d) decide(t.closest('[data-dec]').dataset.dec);
  else if (d.plan) { plan = d.plan; box.querySelectorAll('[data-plan]').forEach(b => b.setAttribute('aria-pressed', b === t)); document.getElementById('sum').innerHTML = sum(); }
  else if ('show' in d) { const i = document.getElementById('pass'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; t.textContent = on ? 'Hide' : 'Show'; i.focus(); }
  else if ('menu' in d) document.body.classList.toggle('menu');
  else if ('say' in d) { say = nextLine(); document.getElementById('say').innerHTML = bubble(); }
  else if ('hide' in d) { say = null; document.getElementById('say').innerHTML = ''; }
  else if ('quote' in d) { const more = t.matches('.nextq'), q = document.getElementById('quote'); nextQuote(); q.innerHTML = quoteCard(); if (more) { q.firstChild.classList.add('swap'); q.querySelector('.nextq').focus({ preventScroll: true }); } }
  else if (d.done) { t.disabled = true; await rpc('app_need_done', { p_token: token, p_id: d.done }).catch(() => { }); load(); }
  else if (d.stepdone) {
    t.disabled = true; const r = await rpc('app_step_done', { p_token: token, p_id: d.stepdone }).catch(() => null);
    if (!r?.ok) { t.disabled = false; t.textContent = 'Try again'; load(); return; }
    const x = F.steps.find(s => s.id === d.stepdone); if (x) x.status = 'done'; if (!mine().length) close(); draw(true); load();
  }
  else if ('pushon' in d) pushOn(); else if ('pushoff' in d) pushOff();
  else if ('out' in d) { if (canPush()) await pushOff().catch(() => { }); rpc('hq_logout', { p_token: token }).catch(() => { }); wipe(); mem.set(HQ, null); token = null; Object.keys(drafts).forEach(k => delete drafts[k]); login(); }
  else if (t.matches('nav a')) document.body.classList.remove('menu');
});
root.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'link') { const b = e.target.querySelector('button'), m = document.getElementById('linkmsg'); b.disabled = true; m.textContent = 'Checking'; const ok = await linkCeo(document.getElementById('hqpass').value).catch(() => false); b.disabled = false; if (ok) load(true); else m.textContent = 'That didn\u2019t open the headquarters. Try the password again.'; return; }
  const b = e.target.querySelector('.btn'), em = e.target.querySelector('#name').value.trim(), pw = e.target.querySelector('#pass').value; b.disabled = true; b.textContent = 'Logging in';
  try { let proof = null; if (em.toLowerCase() === 'agentium-ceo') { const c = await rpc('app_ceo_params', {}); if (c.salt) proof = await print(await stretch(pw, unhex(c.salt), c.iter)); }
    let r = await rpc('app_login', { p_user: em, p_proof: proof, p_pass: pw });
    if (!r.ok && em.toLowerCase() === 'agentium-ceo') { const p = await linkCeo(pw).catch(() => false); if (p) r = await rpc('app_login', { p_user: em, p_proof: p, p_pass: pw }); else r.error = 'That password doesn\u2019t open Agentium HQ. Check it and try again.'; } if (!r.ok) { login(r.error); document.getElementById('name').value = em; document.getElementById('pass').value = pw; return; } token = r.token; mem.set(TK, token); await load(true); } catch { login('No connection. Try again in a moment.'); }
});
document.addEventListener('submit', async e => {
  const { now, paid } = e.target.dataset || {}; if (!now && !paid) return; e.preventDefault();
  const i = e.target.querySelector('input'), b = e.target.querySelector('button'), m = e.target.querySelector('.note'), n = parseFloat(i.value.replace(',', '.').replace(/[^0-9.]/g, ''));
  if (!(now ? n >= 0 : n > 0)) { m.textContent = 'Type the number, like 16.16.'; return; }
  b.disabled = true; b.textContent = 'Saving'; m.textContent = '';
  const r = await (now ? rpc('hq_set_balance', { p_token: token, p_account: now, p_amount: n }) : rpc('app_bill_paid', { p_token: token, p_key: paid, p_amount: n })).catch(() => null);
  if (r?.ok) i.blur();
  if (now && r?.ok) { b.textContent = 'Saved'; m.textContent = 'Saved. It shows here in about two minutes.'; return; }   // the button stays off, so one tap is enough
  if (r?.bills) { F.bills = r.bills; draw(true); const t = document.getElementById('nowmsg'); if (r.left > 0 && t) t.textContent = `Saved. ${amt(F.bills.find(x => x.key === paid).unit, r.left)} is still to pay.`; load(); return; }
  b.disabled = false; b.textContent = 'Save'; m.textContent = r?.error === 'amount' ? 'That doesn\u2019t look like this bill. Check the number.' : r?.error === 'login' ? 'You were logged out. Log in again.' : 'It wasn\u2019t saved. Check your signal and try again.';
});
addEventListener('keydown', e => { if (e.key === 'Escape') close(), document.body.classList.remove('menu'); });
addEventListener('hashchange', () => { document.body.classList.remove('menu'); say = quote = opened = null; sent.clear(); close(); if (F) draw(); });
document.addEventListener('input', e => { const c = e.target.closest?.('[data-dec]'); if (c) { const w = drafts[c.dataset.dec] ||= {}; w.note = e.target.value; w.msg = ''; c.querySelector('.dmsg').textContent = ''; } if (e.target.id === 'many') { many = +e.target.value; document.getElementById('sum').innerHTML = sum(); } });
navigator.serviceWorker?.addEventListener('message', e => { if (e.data === 'home' && F) go('home'); });
// Fingers: from the left edge the menu comes out, left closes it, and down closes a sheet.
let g = null;
document.addEventListener('touchstart', e => {
  g = null; if (e.touches.length > 1 || !F) return; const t = e.touches[0], menu = document.body.classList.contains('menu'), nav = root.querySelector('nav'), panel = box.querySelector('.panel');
  if (sheet) { if (panel.contains(e.target) && !e.target.closest('input') && (e.target.closest('.grab') || box.querySelector('.in').scrollTop <= 0)) g = { k: 'sheet', el: panel }; else if (t.clientX < 28) g = { k: 'none' }; }
  else if (innerWidth < 1000 && menu) g = { k: 'shut', el: nav, w: nav.offsetWidth }; else if (innerWidth < 1000 && t.clientX < 28) g = { k: 'menu', el: nav, w: nav.offsetWidth };
  if (g) { g.x = t.clientX; g.y = t.clientY; g.at = Date.now(); g.d = 0; if (t.clientX < 28 && e.cancelable && !e.target.closest('a,button,input')) e.preventDefault(); }
}, { passive: false });
document.addEventListener('touchmove', e => {
  if (!g) return; const t = e.touches[0], x = t.clientX - g.x, y = t.clientY - g.y;
  if (!g.on) { if (Math.hypot(x, y) < 8) return; const side = Math.abs(x) > Math.abs(y); if (g.k === 'none' ? !side : g.k === 'sheet' ? side || y < 0 : !side) { g = null; return; } g.on = true; if (g.el) g.el.style.transition = 'none'; }
  if (e.cancelable) e.preventDefault(); if (g.k === 'none') return;
  if (g.k === 'sheet') { g.d = Math.max(0, y); g.el.style.transform = `translateY(${g.d}px)`; }
  else { g.d = g.k === 'menu' ? Math.max(0, Math.min(g.w, x)) : Math.max(-g.w, Math.min(0, x)); g.el.style.visibility = 'visible'; g.el.style.transform = `translateX(${g.k === 'menu' ? g.d - g.w : g.d}px)`; }
}, { passive: false });
const lift = () => {
  const q = g; g = null; if (!q?.on || !q.el) return; const fast = Math.abs(q.d) / Math.max(1, Date.now() - q.at) > .4 && Math.abs(q.d) > 24; q.el.style.transition = q.el.style.visibility = ''; q.el.offsetWidth; q.el.style.transform = '';
  if (q.k === 'sheet') { if (fast || q.d > 110) close(); } else if (fast || Math.abs(q.d) > q.w / 3) document.body.classList.toggle('menu', q.k === 'menu');
};
document.addEventListener('touchend', lift); document.addEventListener('touchcancel', lift);
document.addEventListener('visibilitychange', () => { if (!document.hidden && token && F) load(); });
setInterval(() => { if (!document.hidden && token && F) load(); }, 40000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
['agentium-app-seen', 'agentium-app-open', 'agentium-app-read'].forEach(k => mem.set(k, null));   // left over from the first version
token ? load(true) : login();
}
