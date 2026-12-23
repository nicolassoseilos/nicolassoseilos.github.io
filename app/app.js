'use strict';
{
const API = 'https://dlxplhhsjmwilgwwjryx.supabase.co/rest/v1/rpc/', PUB = 'sb_publishable_7G5H8UEOUuRb0Q4rZnebeA_zyBidQeW';
const root = document.getElementById('app');
const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } } };
const TK = 'agentium-app-token', HQ = 'agentium-hq-feed-token';
let token = mem.get(TK) || mem.get(HQ), F = null, stale = false, open = JSON.parse(mem.get('agentium-app-open') || '{"products":true,"money":false}'), costDay = null, draft = '', asked = false, lastSig = '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rpc = async (f, b) => { const r = await fetch(API + f, { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); if (!r.ok) throw new Error('net'); return r.json(); };
const pct = (d, n) => n ? Math.floor(100 * d / n) : 0;
const plural = (n, w, m) => `${n} ${n === 1 ? w : m || w + 's'}`;
const CY = o => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Nicosia', ...o });
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Nicosia' }).format(new Date());
const day = (s, o = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(new Date(s.slice(0, 10) + 'T12:00:00Z'));
const eur = (n, d = 0) => '€' + Number(n).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
const amt = (u, n) => u + Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ---------- pictures ---------- */
const P = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const I = {
  tooth: P('<path d="M7.5 3.5C5 3.500 3.800 5.600 4.200 8.300c.300 2.200 1.300 3.200 1.600 5.700.300 2.600.700 6.500 2.200 6.500 1.700 0 1.500-5.500 4-5.500s2.300 5.500 4 5.500c1.500 0 1.900-3.900 2.200-6.500.300-2.500 1.300-3.500 1.600-5.700.400-2.700-.800-4.800-3.300-4.800-2 0-2.700 1-4.500 1s-2.500-1-4.500-1z"/>'),
  scissors: P('<circle cx="6" cy="6" r="2.700"/><circle cx="6" cy="18" r="2.700"/><path d="M8.300 7.600 20 17M8.300 16.400 20 7"/>'),
  comb: P('<path d="M4 6h16v4H4zM5 10v8M8.500 10v8M12 10v8M15.500 10v8M19 10v8"/>'),
  spine: P('<circle cx="14.500" cy="4.500" r="2"/><path d="M5 9.500l5-1.500 3.500 3-3 4 4 2 .5 4M10.500 15 7 20M13.500 11l4.500 1"/>'),
  paw: P('<ellipse cx="12" cy="16" rx="4.500" ry="3.800"/><circle cx="5.500" cy="11" r="1.600"/><circle cx="9.300" cy="6.500" r="1.700"/><circle cx="14.700" cy="6.500" r="1.700"/><circle cx="18.500" cy="11" r="1.600"/>'),
  sofa: P('<path d="M5 11V8a2.500 2.500 0 0 1 2.500-2.500h9A2.500 2.500 0 0 1 19 8v3M3 12.500a2 2 0 0 1 4 0V14h10v-1.500a2 2 0 0 1 4 0V18H3zM6 18v2M18 18v2"/>'),
  chat: P('<path d="M4 5h16v11h-9l-5 4v-4H4z"/><path d="M8.500 10.500h.01M12 10.500h.01M15.500 10.500h.01"/>'),
  home: P('<path d="M4 11 12 4l8 7v9h-5.500v-5h-5v5H4z"/>'), box: P('<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>'),
  coin: P('<circle cx="12" cy="12" r="8.500"/><path d="M15 8.800a4 4 0 1 0 0 6.400M7.800 11h5M7.800 13.300h4"/>'), cal: P('<rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>'),
  user: P('<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c.7-4 3.700-6 7.500-6s6.800 2 7.500 6"/>'), tank: P('<rect x="6" y="6" width="12" height="15" rx="2.500"/><path d="M10 3h4v3h-4zM6 13.500h12"/>'),
  moon: P('<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>'), gear: P('<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/>'),
  menu: P('<path d="M4 7h16M4 12h16M4 17h16"/>'), lock: P('<rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), chev: P('<path d="m9 5 7 7-7 7"/>', 'class="chev"'),
  check: P('<path d="m5 12.500 4.500 4.500L19 7.500"/>', 'style="stroke-width:3.400"'), hand: P('<path d="M12 6v7M12 17.500v.01"/>', 'style="stroke-width:3.400"'), send: P('<path d="M5 12h13M12 5.500l6.500 6.500-6.500 6.500"/>', 'style="stroke-width:3"')
};
const flame = on => `<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M21 1c2 8 13 12 13 26 0 10-6 17-14 17S6 38 6 28c0-6 3-9 5-13 1 4 3 5 4 6 3-6 2-13 6-20z" fill="${on ? '#ff8a1f' : 'var(--track)'}"/><path d="M20 24c1 4 6 6 6 12 0 4-3 7-6 7s-6-3-6-7c0-5 5-7 6-12z" fill="${on ? '#ffd24a' : 'var(--bg)'}"/></svg>`;
// The Agentium robot, rendered in 3D. Moods: happy, sleep, worry, party.
const maria = (mood = 'happy') => `<img class="who" src="robot-${mood}.webp" width="520" height="456" alt="">`;
const COL = { dental: ['#1cc3d3', '#0d97a5', '#05363c'], barber: ['#ff8177', '#d9564c', '#4a0f0a'], salon: ['#ff93c2', '#d9649a', '#4d0d2b'], physio: ['#ffae42', '#d98418', '#4a2a00'], vet: ['#7fcf5f', '#59a63b', '#173a08'], therapist: ['#b19bff', '#8a72dd', '#22145a'], chat: ['#6fa8ff', '#4a80d8', '#0a2450'] };
const paint = id => { const c = COL[id] || COL.dental; return `--c:${c[0]};--cd:${c[1]};--ci:${c[2]}`; };
const tick = s => `<span class="tick ${s}" aria-label="${{ done: 'Done', doing: 'Being worked on', you: 'Waiting for you', todo: 'Not started' }[s]}">${s === 'done' ? I.check : s === 'you' ? I.hand : ''}</span>`;
const bar = (w, cls = '') => `<div class="bar ${cls}" role="progressbar" aria-valuenow="${w}" aria-valuemin="0" aria-valuemax="100"><i data-w="${w}"></i></div>`;

/* ---------- sums ---------- */
const stage = (p, s) => { const a = F.steps.filter(x => x.product === p && x.stage === s), d = a.filter(x => x.status === 'done').length; return { a, d, n: a.length, w: pct(d, a.length) }; };
const now = () => F.products.find(p => stage(p.id, 1).w < 100) || F.products.at(-1);
const locked = p => p.ord > now().ord;
const streak = () => { let n = 0; for (const x of F.nights) { if (!x.moved) break; n++; } return n; };
const cost = (key, d) => { const a = F.costs.filter(c => c.key === key && c.from_date <= d); return a.length ? +a.at(-1).value : 0; };
const bundle = (b, d) => {
  const calls = b.minutes / cost('call_minutes', d), parts = [
    ['Maria thinking', b.minutes * cost('brain_min', d), '#1cc3d3'], ['Her voice and ears', b.minutes * (cost('voice_min', d) + cost('ears_min', d)), '#6fa8ff'],
    ['Grading every call', calls * cost('grade_call', d), '#ff8177'], ['Phone number and lines', cost('number', d) + +b.channels, '#ffc02e'], ['Servers', cost('server', d) * b.servers + cost('phonebox', d), '#b19bff']];
  const total = parts.reduce((s, x) => s + x[1], 0); return { parts, total, keep: b.price - total, times: b.price / total };
};
const toEur = (u, n) => u === '$' ? n * cost('usd_eur', today()) : u === '£' ? n * cost('gbp_eur', today()) : +n;
const bills = () => [...F.money.filter(m => +m.monthly).map(m => ({ name: m.label, what: m.about || m.purpose, unit: m.unit, n: +m.monthly, day: m.day, m })), { name: F.costs.find(c => c.key === 'claude_month').label, what: F.costs.find(c => c.key === 'claude_month').note, unit: '€', n: cost('claude_month', today()) }];
const nextOn = d => { const t = today(), [y, m, dd] = t.split('-').map(Number), x = new Date(Date.UTC(y, m - 1 + (d < dd ? 1 : 0), d)); return x.toISOString().slice(0, 10); };
const daysTo = s => Math.round((Date.parse(s) - Date.parse(today())) / 864e5);
const ago = s => { const m = Math.max(0, Math.round((Date.now() - Date.parse(s)) / 6e4)); return m < 2 ? 'just now' : m < 60 ? `${m} minutes ago` : m < 1440 ? `${plural(Math.round(m / 60), 'hour')} ago` : `${plural(Math.round(m / 1440), 'day')} ago`; };

/* ---------- pages ---------- */
const needCards = () => F.needs.map(n => `<section class="need ${esc(n.kind)}"><h2>${esc(n.title)}</h2>${n.body ? `<p>${esc(n.body)}</p>` : ''}<p class="s m" style="margin-top:6px">${esc(n.blocks)}</p>${n.kind === 'line_down' ? '' : `<div class="row"><button class="btn sea" data-done="${esc(n.id)}">Done</button><button class="btn plain" data-reply="${esc(n.title)}">Reply</button></div>`}</section>`).join('');
const calm = () => `<div class="calm">${tick('done')}<span>Nothing needs you.</span></div>`;
const lineTxt = () => F.line.up ? 'Maria is answering' : F.line.why === 'unknown' ? 'Line not checked yet' : 'Maria\u2019s line is down';
const disc = (p, w, lk) => `<span class="disc"><svg class="ring" viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="46"/><circle cx="52" cy="52" r="46" stroke-dasharray="289" stroke-dashoffset="289" data-off="${289 - 289 * w / 100}" ${w ? '' : 'style="visibility:hidden"'}/></svg><b>${I[p.icon] || I.box}</b>${lk ? `<span class="lk">${I.lock}</span>` : ''}</span>`;
const chips = k => `<div class="seg narrow" style="margin:0 0 18px;display:flex">${[['money', 'This month'], ['cost', 'Per client'], ['credits', 'Credits']].map(x => `<a href="#${x[0]}" ${x[0] === k ? 'aria-current="page"' : ''}>${x[1]}</a>`).join('')}</div>`;
const page = {
  home() {
    const p = now(), s = stage(p.id, 1), left = s.n - s.d, next = s.a.find(x => x.status === 'doing') || s.a.find(x => x.status === 'todo'), h = +CY({ hour: '2-digit', hour12: false }).format(new Date());
    const mood = !F.line.up && F.line.why !== 'unknown' ? 'worry' : h < 7 ? 'sleep' : 'happy', xs = [0, 26, 40, 22, 2, 24, 38];
    return `${needCards()}<div class="two"><div>
<section class="hero" style="${paint(p.id)}"><div class="txt"><div class="cut"><p>Working on now</p><h1>${esc(p.name)}</h1><div class="big num">${s.w}%</div></div>${bar(s.w)}<p class="cut">${s.w === 100 ? 'Ready for a pilot' : `ready for a pilot, ${plural(left, 'thing')} left`}</p><a class="btn" href="#p-${p.id}">See what\u2019s left</a></div>${maria(mood)}</section>
${next ? `<a class="nextup" href="#p-${p.id}" style="color:inherit;text-decoration:none">${tick(next.status)}<span><span class="s m">${next.status === 'doing' ? 'The team is on this' : 'Up next'}</span><br><b>${esc(next.title)}</b></span></a>` : ''}
${F.needs.length ? '' : `<div class="box narrow" style="margin-top:14px">${calm()}</div>`}<div class="path" id="path"><svg class="road" aria-hidden="true"></svg>${F.products.map((q, i) => { const a = stage(q.id, 1), lk = locked(q); return `<a class="stop ${lk ? 'locked' : ''} ${q.id === p.id ? 'now' : ''}" href="#p-${q.id}" style="${lk ? '' : paint(q.id) + ';'}--x:${xs[i % 7]}">${disc(q, a.w, lk)}<span><h3>${esc(q.name)}</h3><span class="s m">${lk ? `Opens after ${esc(F.products[i - 1].name.toLowerCase())}${a.d ? `. ${a.d} of ${a.n} done already` : ''}` : a.w === 100 ? 'Ready for a pilot' : `${a.d} of ${a.n} done`}</span></span></a>`; }).join('')}</div></div>
<aside class="rail">${F.needs.length ? '' : `<div class="box hide">${calm()}</div>`}
<div class="box"><div class="calm">${tick(F.line.up ? 'done' : 'you')}<span>${lineTxt()}</span></div><p class="s m" style="margin-top:6px">${F.line.checked ? `${F.line.up ? `${F.line.ready} of ${F.line.copies} lines free to pick up. ` : esc(F.line.why) + '. '}Checked ${ago(F.line.checked)}.` : 'The first check comes in a minute.'}</p></div>
<a class="box" href="#nights" style="color:inherit;text-decoration:none">${streakBox()}</a></aside></div>`;
  },
  product(id) {
    const p = F.products.find(x => x.id === id); if (!p) return page.home();
    const a = stage(id, 1), b = stage(id, 2), lk = locked(p), i = F.products.indexOf(p), left = a.a.filter(x => x.status !== 'done'), hist = F.progress.filter(g => g.product === id && g.stage === 1).slice(-12).reverse();
    const chapters = arr => { const by = new Map(); arr.forEach(x => by.set(x.section, [...(by.get(x.section) || []), x])); return [...by].map(([t, l]) => { const d = l.filter(x => x.status === 'done').length, k = `${id}:${t}`; return `<details class="chap" data-k="${esc(k)}" ${(k in open ? open[k] : false) ? 'open' : ''}><summary><h3>${esc(t)}</h3><span class="m num s"><b>${d} of ${l.length}</b></span>${I.chev}${bar(pct(d, l.length), 'thin')}</summary>${l.map(step).join('')}</details>`; }).join(''); };
    return `<div style="${paint(id)}"><div class="head">${disc(p, a.w, lk)}<div><h1>${esc(p.name)}</h1><p class="m">${esc(p.tagline)}</p></div></div>
${lk ? `<div class="stale">${i ? `Locked until ${esc(F.products[i - 1].name.toLowerCase())} is ready for a pilot.` : ''} Nobody is working on it yet.</div>` : ''}${p.note ? `<p class="m" style="margin-bottom:18px">${esc(p.note)}</p>` : ''}
<div class="stages"><div class="box"><h3>Ready for a pilot</h3><span class="big num">${a.w}%</span>${bar(a.w)}<span class="s m">${a.d} of ${a.n} done. ${a.n - a.d ? `${a.n - a.d} left` : 'Finished'}</span></div><div class="box ${b.d ? '' : 'off'}"><h3>Real client</h3><span class="big num">${b.w}%</span>${bar(b.w)}<span class="s m">Only a real client and real calls fill this one</span></div></div>
<h2>${left.length ? 'What\u2019s left' : 'Nothing left here'}</h2><div class="legend"><span>${tick('doing')}Being worked on</span><span>${tick('todo')}Not started</span><span>${tick('you')}Yours, no rush</span></div>
<div class="chap">${[...left].sort((x, y) => ['doing', 'todo', 'you'].indexOf(x.status) - ['doing', 'todo', 'you'].indexOf(y.status)).map((x, n) => step(x, n)).join('')}</div>
<section class="sec"><h2>Everything, done and not done</h2><p class="m s">Tap a part to open it. Done only counts when it was tested or you said so.</p>${chapters(a.a)}</section>
<section class="sec"><h2>Then, with a real client</h2>${chapters(b.a)}</section>
<section class="sec"><h2>How the number has moved</h2><p class="m s">It can go down. That means the team found more work and added it.</p>${hist.map(g => `<div class="chg"><div class="f">${CY({ day: 'numeric', month: 'short' }).format(new Date(g.at))}</div><div><b class="num">${pct(g.done, g.total)}%</b> <span class="m">${g.done} of ${g.total}</span><br>${esc(g.what)}</div></div>`).join('')}</section></div>`;
  },
  nights() {
    const n = F.nights; return `<h1>What the team did</h1><p class="m" style="margin-top:6px">One entry for each night they worked. A night only gets the flame if it moved something callers notice or your plan needs. Tidying their own tools doesn\u2019t count.</p><div class="box" style="margin:20px 0 10px;max-width:460px">${streakBox()}</div>
${n.map(x => `<article class="night"><div class="d">${day(x.night, { day: 'numeric' })}<small>${day(x.night, { month: 'short' })}</small></div><div><span class="tag ${x.moved ? '' : 'no'}">${x.moved ? esc(x.moved_what) : 'Didn\u2019t move forward'}</span><p>${esc(x.done)}</p>${x.broken ? `<p class="m s">${esc(x.broken)}</p>` : ''}</div></article>`).join('')}`;
  },
  money() {
    const b = bills(), tot = b.reduce((s, x) => s + toEur(x.unit, x.n), 0), wk = F.spend.length ? F.spend.at(-1).w : null, sp = F.spend.filter(x => x.w === wk).reduce((s, x) => s + toEur(x.unit, +x.s), 0);
    const mon = (() => { const d = new Date(today() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); })(), cur = wk === mon ? sp : 0;
    const next = b.filter(x => x.day).map(x => { const on = nextOn(x.day); let n = x.n, note = x.what; if (x.m.role === 'servers' && x.m.left != null) { n = Math.max(0, x.m.pending - x.m.left); note = `Both servers so far, after your ${amt(x.unit, x.m.left)} credit`; } if (x.m.role === 'phone' && x.m.left != null) note = +x.m.left >= x.n ? 'The money is already there' : `${amt(x.unit, x.m.left)} is there now`; return { ...x, on, n, note }; }).sort((p, q) => p.on < q.on ? -1 : 1);
    const mx = Math.max(...b.map(x => toEur(x.unit, x.n)));
    return `${needCards()}${chips('money')}<h1>This month</h1><p class="m" style="margin-top:6px">What Agentium costs you to keep running, before any client.</p><div style="margin:20px 0 6px"><span class="huge num">${eur(tot)}</span> <span class="m">a month in fixed bills</span></div>
<div class="box" style="margin-top:14px">${b.sort((x, y) => toEur(y.unit, y.n) - toEur(x.unit, x.n)).map(x => `<div style="padding:9px 0"><div style="display:flex;justify-content:space-between;gap:12px"><span><b>${esc(x.name)}</b> <span class="m s">${esc(x.what)}</span></span><b class="num">${eur(toEur(x.unit, x.n))}</b></div><div style="--c:#ffc02e;margin-top:6px">${bar(Math.round(100 * toEur(x.unit, x.n) / mx), 'thin')}</div></div>`).join('')}</div>
<div class="grid2"><div class="box"><h3>Calls and tests this week</h3><span class="huge num" style="font-size:40px">${eur(cur, 2)}</span><p class="s m" style="margin-top:6px">Of the ${eur(cost('team_week', today()))} a week you gave the team. Counted from every request, Monday to now.</p></div><div class="box"><h3>The team\u2019s plan</h3><span class="huge num" style="font-size:40px">${F.usage?.week?.pct ?? '?'}%</span><p class="s m" style="margin-top:6px">used this week.${F.usage?.week?.resetsAt ? ` Starts again ${CY({ weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(F.usage.week.resetsAt))}.` : ''}</p></div></div>
<section class="sec"><h2>Coming up</h2><p class="m s">Nothing to do here. If one needs you, it shows at the top and pings your phone that day.</p>${next.map(x => `<div class="pay"><div class="d">${day(x.on, { day: 'numeric' })}<small>${day(x.on, { month: 'short' })}</small></div><div><b>${esc(x.name)}</b><div class="s m">${esc(x.note)}</div></div><b class="num">${amt(x.unit, x.n)}</b></div>`).join('')}</section>`;
  },
  cost() {
    const t = today(), fut = [...new Set(F.costs.filter(c => c.from_date > t).map(c => c.from_date))].sort()[0], d = costDay && costDay === fut ? fut : t;
    const call = x => cost('call_minutes', x) * (cost('brain_min', x) + cost('voice_min', x) + cost('ears_min', x)) + cost('grade_call', x);
    const changes = F.costs.filter(c => F.costs.some(o => o.key === c.key && o.from_date < c.from_date)).sort((x, y) => x.from_date < y.from_date ? 1 : -1);
    const before = s => { const q = new Date(s + 'T12:00:00Z'); q.setUTCDate(q.getUTCDate() - 1); return q.toISOString().slice(0, 10); };
    return `${chips('cost')}<h1>Cost per client</h1><p class="m" style="margin-top:6px">What each bundle costs you if the client uses every minute they paid for. If they use less, you keep more.</p>
${fut ? `<div class="seg" role="group" aria-label="Which prices"><button data-day="" aria-pressed="${d === t}">Today</button><button data-day="${fut}" aria-pressed="${d === fut}">From ${day(fut)}</button></div>` : ''}
${F.bundles.map(b => { const r = bundle(b, d); return `<section class="bund"><div class="t"><h2>${esc(b.name)}</h2><span class="m s">${b.lines} callers at once, ${b.minutes.toLocaleString('en-GB')} minutes</span></div><div class="trio num"><div><b>${eur(b.price)}</b>they pay</div><div><b>${eur(r.total)}</b>it costs you</div><div><b style="color:var(--good)">${eur(r.keep)}</b>you keep</div></div><div class="stack" role="img" aria-label="${r.parts.map(p => `${p[0]} ${eur(p[1])}`).join(', ')}, you keep ${eur(r.keep)}">${r.parts.map(p => `<i style="width:${100 * p[1] / b.price}%;background:${p[2]}"></i>`).join('')}</div><div class="keyl">${r.parts.map(p => `<span><i style="background:${p[2]}"></i>${p[0]} <b class="num">${eur(p[1])}</b></span>`).join('')}</div><p class="s m" style="margin-top:10px">The price is ${r.times.toFixed(1)} times what it costs you.</p></section>`; }).join('')}
<section class="sec"><h2>One average call</h2><p style="margin-top:6px">A call of ${cost('call_minutes', d)} minutes costs you <b>${(call(d) * 100).toFixed(1)} cents</b>, and ${Math.round(100 * cost('grade_call', d) / call(d))}% of that is grading it afterwards.</p></section>
<section class="sec"><h2>What changed</h2>${changes.map(c => { const o = before(c.from_date), diff = F.bundles.map(b => `${esc(b.name)} ${bundle(b, c.from_date).total >= bundle(b, o).total ? '+' : '\u2212'}${eur(Math.abs(bundle(b, c.from_date).total - bundle(b, o).total))}`).join(', '); return `<div class="chg"><div class="f">${day(c.from_date)}</div><div><b>${esc(c.label)}: ${eur(cost(c.key, o), 3)} to ${eur(c.value, 3)} ${esc(c.unit.replace('€ ', ''))}</b><p class="m s">${esc(c.note)}. Your cost each month: ${diff}.</p></div></div>`; }).join('') || '<p class="m">No price has changed yet.</p>'}</section>
<section class="sec"><details class="chap" data-k="costs:parts" ${open['costs:parts'] ? 'open' : ''}><summary><h3>Every price behind these sums</h3><span></span>${I.chev}</summary>${[...new Set(F.costs.map(c => c.key))].filter(k => !['claude_month', 'team_week'].includes(k)).map(k => { const c = F.costs.filter(x => x.key === k && x.from_date <= d).at(-1); return `<div class="st" style="grid-template-columns:minmax(0,1fr) auto"><span><b>${esc(c.label)}</b><span class="m s">${esc(c.note)}</span></span><span class="num">${c.unit.startsWith('€') ? '€' : ''}${+c.value} <span class="m s">${esc(c.unit.replace('€ ', ''))}</span></span></div>`; }).join('')}</details></section>`;
  },
  credits() {
    const a = F.money.filter(m => m.usage);
    return `${needCards()}${chips('credits')}<h1>Credits</h1><p class="m" style="margin-top:6px">The accounts you top up by hand. You\u2019ll only hear about one on the day it has to be done.</p>${a.map(m => { const d = Math.floor((m.left - m.floor) / Math.max(m.per_day, .05)), w = Math.max(3, Math.min(100, Math.round(d / 60 * 100))); return `<section class="bund" style="--c:${d < 3 ? 'var(--badfill)' : d < 10 ? 'var(--warnfill)' : 'var(--goodfill)'}"><div class="t"><h2>${esc(m.label)}</h2><b class="num f" style="font-size:24px">${amt(m.unit, m.left)}</b></div><p class="m s" style="margin:2px 0 10px">${esc(m.purpose[0].toUpperCase() + m.purpose.slice(1))}</p>${bar(w)}<p class="s" style="margin-top:8px">${d > 60 ? 'More than two months' : `About ${plural(Math.max(0, d), 'day')}`} at this week\u2019s pace, tests included.</p></section>`; }).join('')}
<section class="sec"><h2>The phone account</h2>${F.money.filter(m => m.role === 'phone').map(m => `<p style="margin-top:6px">${amt(m.unit, m.left)} in ${esc(m.label)}. ${esc(m.unit)}${m.monthly} goes out on ${day(nextOn(m.day))}. You\u2019ll get one ping the day before if the money isn\u2019t there.</p>`).join('')}</section>`;
  },
  talk() {
    const c = F.chat, wait = c.length && c.at(-1).who === 'nicolas'; let last = '';
    return `<div class="talk"><h1>Talk to the team</h1><div class="msgs" id="msgs" aria-live="polite">${c.length ? c.map(m => { const d = CY({ weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(m.at)), h = d !== last ? `<div class="when">${d}</div>` : ''; last = d; return h + `<div class="msg ${m.who}">${esc(m.body)}</div>${m.who === 'nicolas' && m.status === 'sent' && m.id ? `<button class="unsend" data-unsend="${m.id}">Unsend</button>` : ''}`; }).join('') : `<div style="margin:auto;text-align:center;display:grid;gap:14px;justify-items:center"><div style="width:170px">${maria()}</div><p class="m">You never have to use this. It\u2019s here for when you want to ask something or change something without opening a chat.<br>${F.chat_live ? 'Someone answers in a minute or two.' : 'They read it when they start at 00:35, and answer here.'}</p><div class="asks">${['What are you doing tonight?', 'What\u2019s the biggest thing left?', 'Is anything broken?'].map(x => `<button class="btn plain" data-ask="${x}">${x}</button>`).join('')}</div></div>`}
${wait ? `<div class="typing">${maria()}<span>${c.at(-1).status === 'reading' ? 'Reading it now' : !F.chat_live ? 'Sent. The team reads it when they start tonight, at 00:35.' : Date.now() - Date.parse(c.at(-1).at) > 9e5 ? 'Nobody free right now. The team reads it when they start tonight, at 00:35.' : 'Getting someone. It takes a minute or two.'}</span></div>` : ''}</div>
<form class="say" id="say"><label for="txt" style="position:absolute;left:-9999px">Your message</label><textarea id="txt" rows="1" maxlength="4000" placeholder="Type to the team">${esc(draft)}</textarea><button class="btn sea" aria-label="Send" style="width:54px;padding:0;flex:none">${I.send.replace('<svg', '<svg width="26" height="26"')}</button></form></div>`;
  },
  settings() {
    return `<h1>Settings</h1><section class="sec"><h2>Phone pings</h2><p style="margin:6px 0 10px">Only these four things can ever ping you. The list is locked, so nothing else gets through.</p><div class="box">${[['Maria\u2019s line is down', 'Any time, day or night'], ['A top-up has to happen today', 'With how much to add'], ['A decision of yours is blocking today\u2019s work', 'With what it blocks'], ['A test needs you on your phone', '']].map((x, i) => `<div class="kv"><span><b>${x[0]}</b>${x[1] ? `<br><span class="m s">${x[1]}</span>` : ''}</span></div>`).join('')}</div><div id="push" style="margin-top:16px"></div></section>
<section class="sec"><h2>Put it on your phone</h2><p style="margin-top:6px">On your iPhone, open this page in Safari, tap the Share button, then Add to Home Screen. Open it from there, log in once, then come back here and turn on pings.</p></section>
<section class="sec"><h2>Your login</h2>${F.ceo_ready ? `<div class="calm" style="margin:10px 0 16px">${tick('done')}<span>agentium-ceo, with your headquarters password</span></div>` : `<p style="margin:6px 0 12px">Type your headquarters password once, so agentium-ceo works here too. It stays on this device.</p><form id="link" style="display:grid;gap:12px;max-width:380px;margin-bottom:22px"><input type="text" name="username" autocomplete="username" value="agentium-ceo" hidden><label for="hqpass" style="font-weight:700">Headquarters password<input id="hqpass" type="password" autocomplete="current-password" required style="margin-top:6px"></label><button class="btn sea">Use agentium-ceo</button><p id="linkmsg" class="err" role="status"></p></form>`}<button class="btn plain" data-out>Log out</button></section>`;
  }
};
const step = (x, n) => `<div class="st" ${n === 0 ? 'style="border-top:0"' : ''}>${tick(x.status)}<div><b>${esc(x.title)}</b>${x.proof ? `<span class="m s">${esc(x.proof)}</span>` : ''}${x.count_goal ? `${bar(pct(x.count_now, x.count_goal), 'thin')}<span class="m s num">${x.count_now} of ${x.count_goal}</span>` : ''}</div></div>`;
const streakBox = () => { const s = streak(), l = F.nights.slice(0, 7).reverse(); return `<div class="streak">${flame(s > 0)}<div><span class="big num">${s}</span><br><b>good ${s === 1 ? 'night' : 'nights'} in a row</b></div></div><div class="wk" role="img" aria-label="Last ${l.length} nights they worked, ${l.filter(x => x.moved).length} moved forward">${l.map(x => `<i class="${x.moved ? 'y' : ''}"></i>`).join('')}</div><p class="s m" style="margin-top:8px">The last ${l.length} nights the team worked</p>`; };

/* ---------- frame ---------- */
const NAV = { home: 'Home', nights: 'What the team did', money: 'This month', cost: 'Cost per client', credits: 'Credits', talk: 'Talk to the team', settings: 'Settings' };
const here = () => { const h = location.hash.slice(1); return h.startsWith('p-') ? h : NAV[h] ? h : 'home'; };
const link = (k, ic, t, x = '') => `<a class="nv ${here() === k ? 'on' : ''}" href="#${k}" ${here() === k ? 'aria-current="page"' : ''}>${ic}<span>${esc(t)}</span>${x}</a>`;
const isOpen = k => !!open[k] || (k === 'money' && ['money', 'cost', 'credits'].includes(here()));
const fold = (k, ic, t, kids) => `<button class="nv" data-fold="${k}" aria-expanded="${isOpen(k)}">${ic}<span>${t}</span>${I.chev}</button><div class="kids" ${isOpen(k) ? '' : 'hidden'}>${kids}</div>`;
function draw(keep) {
  const h = here(), id = h.startsWith('p-') ? h.slice(2) : null, y = scrollY, unread = F.chat.filter(c => c.who === 'team' && c.id > +(mem.get('agentium-app-read') || 0)).length, badge = unread && h !== 'talk' ? `<span class="dot">${unread}</span>` : '', nd = F.needs.length ? `<span class="dot">${F.needs.length}</span>` : '';
  const tab = (k, ic, t, on, b = '') => `<a href="#${k}" class="${on ? 'on' : ''}" ${on ? 'aria-current="page"' : ''}>${ic}${t}${b}</a>`;
  root.innerHTML = `<div class="top"><button data-menu aria-label="Open the menu">${I.menu}</button><a href="#nights" aria-label="${streak()} good nights in a row">${flame(streak() > 0)}${streak()}</a><a href="#home" style="font-size:15px">${tick(F.line.up ? 'done' : 'you').replace('class="tick', 'style="width:24px;height:24px" class="tick')}${F.line.up ? 'Line up' : F.line.why === 'unknown' ? 'Line?' : 'Line down'}</a></div><button class="scrim" data-menu aria-label="Close the menu"></button>
<div class="frame"><nav class="side" aria-label="Pages"><div class="logo"><img src="icon-192.png" width="46" height="46" alt="">Agentium</div>${link('home', I.home, 'Home', nd)}
${fold('products', I.box, 'Products', F.products.map(p => link('p-' + p.id, locked(p) ? I.lock : I[p.icon], p.name, `<span class="pc num">${stage(p.id, 1).w}%</span>`)).join(''))}
${fold('money', I.coin, 'Money', link('money', I.cal, 'This month') + link('cost', I.user, 'Cost per client') + link('credits', I.tank, 'Credits'))}
${link('nights', I.moon, 'What the team did')}${link('talk', I.chat, 'Talk to the team', badge)}<div class="foot">${link('settings', I.gear, 'Settings')}</div></nav>
<main id="main">${stale ? `<div class="stale">No connection. This is from ${ago(F.now)}.</div>` : ''}${id ? page.product(id) : page[h]()}</main></div>
<div class="tabs">${tab('home', I.home, 'Home', h === 'home', nd)}${tab('p-' + now().id, I.box, 'What\u2019s left', !!id)}${tab('money', I.coin, 'Money', ['money', 'cost', 'credits'].includes(h))}${tab('talk', I.chat, 'Talk', h === 'talk', badge)}</div>`;
  document.title = (id ? F.products.find(p => p.id === id)?.name : NAV[h]) + ' · Agentium';
  const fill = () => { root.querySelectorAll('.bar i').forEach(i => i.style.width = i.dataset.w + '%'); root.querySelectorAll('[data-off]').forEach(c => c.style.strokeDashoffset = c.dataset.off); };
  if (keep) { root.querySelectorAll('.bar i,[data-off]').forEach(e => e.style.transition = 'none'); fill(); scrollTo(0, y); } else { scrollTo(0, 0); requestAnimationFrame(() => requestAnimationFrame(fill)); }
  if (h === 'talk') { const m = document.getElementById('msgs'); m.scrollTop = m.scrollHeight; const l = F.chat.filter(c => c.who === 'team').at(-1); if (l) mem.set('agentium-app-read', l.id); }
  if (h === 'settings') pushBox(); road();
}
function road() {
  const p = document.getElementById('path'); if (!p) return; const s = p.querySelector('.road'), b = p.getBoundingClientRect(), c = [...p.querySelectorAll('.disc')].map(d => { const r = d.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
  s.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); s.innerHTML = `<path d="${c.map((q, i) => i ? `C${c[i - 1][0]} ${(c[i - 1][1] + q[1]) / 2} ${q[0]} ${(c[i - 1][1] + q[1]) / 2} ${q[0]} ${q[1]}` : `M${q[0]} ${q[1]}`).join('')}" fill="none" stroke="var(--track)" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 22"/>`;
}
addEventListener('resize', road); document.fonts?.ready.then(() => F && road());

/* ---------- what's new since last time ---------- */
function celebrate() {
  const was = JSON.parse(mem.get('agentium-app-seen') || 'null'), cur = Object.fromEntries(F.steps.map(s => [s.id, s.status === 'done' ? 1 : 0])); mem.set('agentium-app-seen', JSON.stringify(cur)); if (!was) return;
  const p = now(), fresh = F.steps.filter(s => s.status === 'done' && was[s.id] !== 1), added = F.steps.filter(s => !(s.id in was)), touched = fresh[0] || added[0]; if (!touched) return;
  const pid = fresh.find(s => s.product === p.id) ? p.id : touched.product, prod = F.products.find(x => x.id === pid), a = stage(pid, 1), olds = a.a.filter(s => s.id in was), old = pct(olds.filter(s => was[s.id] === 1).length, olds.length);
  const f = fresh.filter(s => s.product === pid), ad = added.filter(s => s.product === pid), up = f.length > 0, d = document.createElement('div'); d.className = 'cele'; d.style.cssText = paint(pid); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = `${up ? Array.from({ length: 34 }, (_, i) => `<i class="conf" style="left:${(i * 37) % 100}%;background:${['#ffc02e', '#ff6b5e', '#1cc3d3', '#7fcf5f', '#b19bff'][i % 5]};animation-delay:${(i % 9) * .13}s"></i>`).join('') : ''}<div class="in">${maria(up ? 'party' : 'happy')}<h1>${up ? (a.w === 100 ? `${esc(prod.name)} is ready for a pilot!` : `${plural(f.length, 'more thing')} done`) : `The team found ${plural(ad.length, 'more thing')} to do`}</h1><ul>${(up ? f : ad).slice(0, 4).map(s => `<li>${esc(s.title)}</li>`).join('')}${(up ? f : ad).length > 4 ? `<li class="m">and ${(up ? f : ad).length - 4} more</li>` : ''}</ul>${bar(a.w)}<p class="huge num">${a.w}%</p><p class="m">${esc(prod.name)} was at ${old}% last time you looked${up && ad.length ? `. They also found ${plural(ad.length, 'new thing')} to do` : ''}.</p><button class="btn sea">Continue</button></div>`;
  document.body.append(d); const i = d.querySelector('.bar i'); i.style.transition = 'none'; i.style.width = old + '%'; setTimeout(() => { i.style.transition = ''; i.style.width = a.w + '%'; }, 700);
  const b = d.querySelector('button'); b.focus(); b.onclick = () => d.remove();
}

/* ---------- pings ---------- */
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function pushBox(msg) {
  const el = document.getElementById('push'); if (!el) return;
  if (!canPush()) { el.innerHTML = '<p class="m">Pings work once the app is on your Home Screen and opened from there.</p>'; return; }
  const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription().catch(() => null);
  if (!document.contains(el)) return;
  el.innerHTML = `${sub && Notification.permission === 'granted' ? `<div class="calm" style="margin-bottom:14px">${tick('done')}<span>Pings are on for this device</span></div><button class="btn plain" data-pushoff>Turn off here</button>` : '<button class="btn sea" data-pushon>Turn on pings on this device</button>'}${msg ? `<p class="err" style="margin-top:12px">${esc(msg)}</p>` : ''}`;
}
async function pushOn() {
  try {
    if (await Notification.requestPermission() !== 'granted') return pushBox('Your phone said no. Allow notifications for Agentium in your phone\u2019s Settings, then try again.');
    const k = F.push_key, raw = Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((k.length + 3) % 4)), c => c.charCodeAt(0));
    const s = await (await navigator.serviceWorker.ready).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
    const r = await rpc('app_push_save', { p_token: token, p_sub: s.toJSON(), p_device: /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Computer' }); if (!r.ok) { await s.unsubscribe(); throw 0; } pushBox();
  } catch { pushBox('That didn\u2019t work. Try once more.'); }
}
async function pushOff() { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) { await rpc('app_push_off', { p_token: token, p_endpoint: s.endpoint }).catch(() => { }); await s.unsubscribe(); } pushBox(); }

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
  document.body.classList.remove('menu'); F = null; document.title = 'Agentium';
  root.innerHTML = `<div class="login"><form id="login">${maria()}<h1 style="text-align:center">Agentium</h1><label for="name">Name<input id="name" name="username" type="text" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" value="agentium-ceo" required></label><label for="pass">Password<span style="position:relative;display:block"><input id="pass" name="password" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" required style="padding-right:74px"><button type="button" data-show class="s" style="position:absolute;right:4px;top:4px;bottom:4px;border:0;background:none;padding:0 12px;font-weight:700;color:var(--sea)">Show</button></span></label>${msg ? `<p class="err" role="alert">${esc(msg)}</p>` : ''}<button class="btn sea">Log in</button><p class="s m" style="text-align:center">Same name and password as Agentium HQ. You only do this once on each device.</p></form></div>`;
}
let busy = false;
async function load(first) {
  if (busy) return; busy = true;
  try {
    const r = await rpc('app_feed', { p_token: token });
    if (!r.ok) { mem.set(TK, null); mem.set('agentium-app-last', null); if (token === mem.get(HQ)) mem.set(HQ, null); token = null; login(first ? '' : 'You were logged out. Log in again.'); return; }
    mem.set(TK, token); stale = false; F = r; mem.set('agentium-app-last', JSON.stringify(r));
    const sig = JSON.stringify({ ...r, now: 0, line: { ...r.line, checked: 0 }, money: r.money.map(m => [m.left, m.pending]) });
    if (first || sig !== lastSig) { lastSig = sig; const t = document.activeElement?.id === 'txt'; draw(!first); if (t) focusTxt(); }
    if (!asked) { asked = true; celebrate(); }
    autoLink();
  } catch {
    if (!F) { const c = mem.get('agentium-app-last'); if (c && token) { F = JSON.parse(c); stale = true; draw(); } else { login('No connection. Try again in a moment.'); } }
    else if (!stale) { stale = true; draw(true); }
  } finally { busy = false; }
}
const focusTxt = () => { const t = document.getElementById('txt'); if (t) { t.focus(); t.selectionStart = t.value.length; grow(t); } };
const grow = t => { t.style.height = 'auto'; t.style.height = Math.min(180, t.scrollHeight + 4) + 'px'; };
async function send(text) {
  text = text.trim(); if (!text) return; draft = '';
  const tmp = { id: 0, at: new Date().toISOString(), who: 'nicolas', body: text, status: 'sent' }; F.chat.push(tmp); lastSig = ''; draw(true); focusTxt();
  try { const r = await rpc('app_send', { p_token: token, p_text: text }); if (!r.ok) throw new Error(r.error); await load(); }
  catch (e) { F.chat = F.chat.filter(c => c !== tmp); draft = text; draw(true); focusTxt(); const p = document.createElement('p'); p.className = 'err'; p.style.paddingTop = '8px'; p.textContent = e.message && !['net', 'Failed to fetch', 'login'].includes(e.message) ? e.message : 'It didn\u2019t send. Your message is still here, try again.'; document.getElementById('say').after(p); }
}
root.addEventListener('click', async e => {
  const t = e.target.closest('a,button'); if (!t) return; const d = t.dataset;
  if ('show' in d) { const i = document.getElementById('pass'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; t.textContent = on ? 'Hide' : 'Show'; i.focus(); }
  else if ('menu' in d) document.body.classList.toggle('menu');
  else if (d.fold) { open[d.fold] = t.getAttribute('aria-expanded') !== 'true'; mem.set('agentium-app-open', JSON.stringify(open)); t.setAttribute('aria-expanded', open[d.fold]); t.nextElementSibling.hidden = !open[d.fold]; }
  else if ('day' in d) { costDay = d.day; draw(true); }
  else if (d.done) { t.disabled = true; await rpc('app_need_done', { p_token: token, p_id: d.done }).catch(() => { }); load(); }
  else if (d.reply) { draft = `About "${d.reply}": `; location.hash = 'talk'; setTimeout(focusTxt, 50); }
  else if (d.ask) { draft = d.ask; const x = document.getElementById('txt'); x.value = draft; focusTxt(); }   // fills the box, never sends by itself
  else if (d.unsend) { t.disabled = true; const q = await rpc('app_unsend', { p_token: token, p_id: +d.unsend }).catch(() => ({})); lastSig = ''; await load(); if (!q.ok) { const p = document.createElement('p'); p.className = 'err'; p.textContent = 'Too late, they\u2019ve already read it.'; document.getElementById('say')?.after(p); } }
  else if ('pushon' in d) pushOn(); else if ('pushoff' in d) pushOff();
  else if ('out' in d) { if (canPush()) await pushOff().catch(() => { }); rpc('hq_logout', { p_token: token }).catch(() => { }); [TK, HQ, 'agentium-app-last'].forEach(k => mem.set(k, null)); token = null; login(); }
  else if (t.matches('nav a')) document.body.classList.remove('menu');
});
root.addEventListener('toggle', e => { const k = e.target.dataset?.k; if (k) { open[k] = e.target.open; mem.set('agentium-app-open', JSON.stringify(open)); } }, true);
root.addEventListener('input', e => { if (e.target.id === 'txt') { draft = e.target.value; grow(e.target); } });
root.addEventListener('keydown', e => { if (e.target.id === 'txt' && e.key === 'Enter' && !e.shiftKey && matchMedia('(hover:hover)').matches) { e.preventDefault(); send(e.target.value); } });
root.addEventListener('submit', async e => {
  e.preventDefault(); if (e.target.id === 'say') return send(document.getElementById('txt').value);
  if (e.target.id === 'link') { const b = e.target.querySelector('button'), m = document.getElementById('linkmsg'); b.disabled = true; m.textContent = 'Checking'; const ok = await linkCeo(document.getElementById('hqpass').value).catch(() => false); b.disabled = false; if (ok) load(true); else m.textContent = 'That didn\u2019t open the headquarters. Try the password again.'; return; }
  const b = e.target.querySelector('.btn'), em = e.target.querySelector('#name').value.trim(), pw = e.target.querySelector('#pass').value; b.disabled = true; b.textContent = 'Logging in';
  try { let proof = null; if (em.toLowerCase() === 'agentium-ceo') { const c = await rpc('app_ceo_params', {}); if (c.salt) proof = await print(await stretch(pw, unhex(c.salt), c.iter)); }
    let r = await rpc('app_login', { p_user: em, p_proof: proof, p_pass: pw });
    if (!r.ok && em.toLowerCase() === 'agentium-ceo') { const p = await linkCeo(pw).catch(() => false); if (p) r = await rpc('app_login', { p_user: em, p_proof: p, p_pass: pw }); else r.error = 'That password doesn\u2019t open Agentium HQ. Check it and try again.'; } if (!r.ok) { login(r.error); document.getElementById('name').value = em; document.getElementById('pass').value = pw; return; } token = r.token; mem.set(TK, token); await load(true); } catch { login('No connection. Try again in a moment.'); }
});
addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('menu'); });
addEventListener('hashchange', () => { document.body.classList.remove('menu'); if (F) { draw(); if (here() === 'talk') load(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && token && F) load(); });
let n = 0; setInterval(() => { n++; if (!document.hidden && token && F && ((here() === 'talk' && F.chat.at(-1)?.who === 'nicolas') || n % 10 === 0)) load(); }, 4000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
token ? load(true) : login();
}
