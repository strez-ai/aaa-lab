// ===== time.js: how long you have revised, timed while you study, plus time added by hand =====
// S.time[day][device][subject] = seconds. Each device only ever raises its own numbers, so copies are combined by taking the larger
// of each and adding devices up: two devices on one day both count, and syncing the same copy twice counts once.
// S.tlog[id] = { d:day, s:subject, m:minutes, k:'me'|'pp', at, del } holds time added by hand and past papers done on paper.
const DEV_KEY = 'aaalab.dev', TICK = 10;
const DEV_ID = (() => { let v = ''; try { v = localStorage.getItem(DEV_KEY) || ''; if (!v) localStorage.setItem(DEV_KEY, v = Math.random().toString(36).slice(2, 8)); } catch(e){} return v || Math.random().toString(36).slice(2, 8); })();
const CLOCK = { sub:'_', act:Date.now(), last:Date.now(), unsaved:0 };
// Longest gap without a tap or key that still counts: written answers are often worked out on paper first.
function timeIdle(){ return STUDY ? (STUDY.keep ? 15 : 5) : 2; }
function timing(leaving){ if ((document.hidden && !leaving) || !S.settings.onboarded || (STUDY && STUDY.ownClock)) return false;
  return !!(STUDY || VIEW === 'topic' || (typeof TUTOR !== 'undefined' && TUTOR.open)) && Date.now() - CLOCK.act < timeIdle() * 60000; }
function timeSub(){ const s = STUDY ? CLOCK.sub : VIEW === 'topic' && CUR_TOPIC ? CUR_TOPIC.s : '_'; return SUBJ[s] ? s : '_'; }
function timeTick(leaving){
  const now = Date.now(), gap = Math.min((now - CLOCK.last) / 1000, TICK * 2); CLOCK.last = now;
  if (gap < 1 || !timing(leaving)) return;
  const dev = ((S.time ||= {})[dayNum()] ||= {})[DEV_ID] ||= {}, k = timeSub(); dev[k] = Math.round((dev[k] || 0) + gap);
  CLOCK.unsaved += gap; SYNC.rev++; SYNC.dirty = true; if (CLOCK.unsaved >= 30 || leaving) { CLOCK.unsaved = 0; storeLocal(); }
}
setInterval(() => timeTick(), TICK * 1000);
for (const ev of ['pointerdown','keydown','wheel','touchmove']) document.addEventListener(ev, () => { CLOCK.act = Date.now(); }, { passive:true, capture:true });
// On leaving, count the last few seconds before the sync code saves. On coming back, time away is not counted.
document.addEventListener('visibilitychange', () => { if (document.hidden) timeTick(true); else CLOCK.last = CLOCK.act = Date.now(); }, true);
function mergeTime(out, b){
  out.time ||= {}; for (const [d, devs] of Object.entries(b.time||{})) for (const [dev, subs] of Object.entries(devs)) { const cur = (out.time[d] ||= {})[dev] ||= {}; for (const [k, n] of Object.entries(subs)) cur[k] = Math.max(cur[k]||0, +n||0); }
  out.tlog ||= {}; for (const [id, e] of Object.entries(b.tlog||{})) { const cur = out.tlog[id]; if (!cur) out.tlog[id] = e; else if (e.del && !cur.del) cur.del = true; }
}
function logTime(min, s, day, k = 'me'){ const id = rid('t'); (S.tlog ||= {})[id] = { d:day, s: SUBJ[s] ? s : '_', m: Math.round(min), k, at: Date.now() }; save(); return id; }
// Seconds by subject for one day. appOnly leaves out what was typed in by hand.
function dayTime(d, appOnly){ const out = {}; for (const subs of Object.values((S.time||{})[d] || {})) for (const [k, n] of Object.entries(subs)) out[k] = (out[k]||0) + n;
  for (const e of Object.values(S.tlog||{})) if (!e.del && e.d === d && !(appOnly && e.k === 'me')) out[e.s] = (out[e.s]||0) + e.m * 60; return out; }
const sumT = (o) => Object.values(o).reduce((a, b) => a + b, 0);
function rangeTime(from, to, appOnly){ const out = {}; for (let d = from; d <= to; d++) for (const [k, n] of Object.entries(dayTime(d, appOnly))) out[k] = (out[k]||0) + n; return out; }
const monday = (dn = dayNum()) => weekNo(dn) * 7 - 3;
function timeDays(){ return [...new Set([...Object.keys(S.time||{}).map(Number), ...Object.values(S.tlog||{}).filter(e => !e.del).map(e => e.d)])].filter(d => sumT(dayTime(d)) > 0).sort((a, b) => a - b); }
function hm(sec){ const m = Math.round(sec / 60); return m < 60 ? (sec > 0 && m < 1 ? 'under 1 min' : m + ' min') : `${Math.floor(m / 60)}h${m % 60 ? ' ' + m % 60 + 'm' : ''}`; }
const dayName = (d, o) => new Date(d * DAY).toLocaleDateString('en-GB', Object.assign({ timeZone:'UTC' }, o));
const timeState = { add:false };
function timePanelHTML(){
  const dn = dayNum(), days = timeDays(), mon = monday(), wk = rangeTime(mon, dn), last = sumT(rangeTime(mon - 7, dn - 7)), all = days.length ? sumT(rangeTime(days[0], dn)) : 0;
  const bars = Array.from({ length:7 }, (_, i) => { const d = dn - 6 + i; return { d, t: sumT(dayTime(d)) }; }), top = Math.max(1800, ...bars.map(b => b.t));
  const subs = Object.entries(wk).filter(([, n]) => n >= 30).sort((a, b) => b[1] - a[1]), most = subs.length ? subs[0][1] : 1, wkT = sumT(wk);
  const hand = Object.entries(S.tlog||{}).filter(([, e]) => !e.del).sort((a, b) => b[1].at - a[1].at).slice(0, 4);
  const nm = (k) => SUBJ[k] ? SUBJ[k].name : 'Mixed or general';
  return `<section class="panel" id="timePanel"><div class="panel-hd"><div><h2>Time revised</h2><p class="small muted">${days.length ? `Counting since ${dayName(days[0], { day:'numeric', month:'long' })}.` : 'Starts counting from your next session.'} Runs by itself while you study here and stops when you do.</p></div><button class="btn sm" id="tAdd" aria-expanded="${timeState.add}">Add time</button></div>
    ${timeState.add ? `<div class="feedback stack" style="gap:10px"><b class="small">Revised away from the app?</b><div class="row" style="gap:8px"><input type="number" id="tMin" min="1" max="720" inputmode="numeric" placeholder="Minutes" aria-label="Minutes" style="width:110px"><select id="tSub" aria-label="Subject">${mySubj().map(s => `<option value="${s}">${esc(SUBJ[s].name)}</option>`).join('')}<option value="_">Mixed or general</option></select><select id="tDay" aria-label="Day">${[0,1,2,3,4,5,6].map(i => `<option value="${dn - i}">${i === 0 ? 'Today' : i === 1 ? 'Yesterday' : dayName(dn - i, { weekday:'long' })}</option>`).join('')}</select><button class="btn sm primary" id="tSave">Add</button></div>
      ${hand.length ? `<div class="stack" style="gap:4px">${hand.map(([id, e]) => `<div class="row between small"><span>${hm(e.m * 60)} · ${esc(nm(e.s))} · ${dayName(e.d, { weekday:'short', day:'numeric', month:'short' })}${e.k === 'pp' ? ' · past paper' : ''}</span><button class="btn sm ghost" data-tdel="${id}">Remove</button></div>`).join('')}</div>` : ''}</div>` : ''}
    <div class="wk-k tmr-k"><div><b class="mono">${hm(bars[6].t)}</b><span>today</span></div><div><b class="mono">${hm(wkT)}</b><span>this week</span></div><div><b class="mono">${hm(all)}</b><span>in total</span></div></div>
    ${last ? `<p class="small muted">${Math.abs(wkT - last) < 300 ? 'About the same as this point last week.' : `${hm(Math.abs(wkT - last))} ${wkT > last ? 'more' : 'less'} than by this point last week.`}</p>` : ''}
    ${all ? `<div class="tmr-bars" role="img" aria-label="Last 7 days: ${bars.map(b => dayName(b.d, { weekday:'long' }) + ' ' + hm(b.t)).join(', ')}">${bars.map(b => `<div title="${dayName(b.d, { weekday:'long', day:'numeric', month:'short' })}: ${hm(b.t)}"><span class="tmr-v">${b.t >= 30 ? hm(b.t).replace('under 1 min', '<1m').replace(' min', 'm') : ''}</span><div><i style="height:${b.t ? Math.max(3, b.t / top * 100) : 0}%"></i></div><span class="tmr-d">${b.d === dn ? 'Today' : dayName(b.d, { weekday:'short' })}</span></div>`).join('')}</div>` : ''}
    ${subs.length ? `<div class="stack" style="gap:8px"><b class="small">This week by subject</b>${subs.map(([k, n]) => `<div class="tmr-s ${SUBJ[k] ? 's-' + k : ''}"><span class="small">${esc(nm(k))}</span><div class="bar"><i style="width:${Math.max(2, n / most * 100)}%${SUBJ[k] ? '' : ';background:var(--muted)'}"></i></div><span class="mono small">${hm(n)}</span></div>`).join('')}</div>` : ''}
    <details class="tiny muted"><summary>What counts</summary><p style="margin:6px 0 0">Time on cards, questions, drills, papers, topic pages and with the tutor, while the app is on screen. It pauses after 5 minutes without a tap (15 while you are writing an answer, 2 on a topic page). Timed past papers count from their own timer.</p></details></section>`;
}
function bindTime(m){
  on(m, '#tAdd', 'click', () => { timeState.add = !timeState.add; render(); });
  on(m, '#tSave', 'click', () => { const n = Math.round(+m.querySelector('#tMin').value); if (!(n >= 1 && n <= 720)) { toast('Enter the minutes, from 1 to 720'); return; } logTime(n, m.querySelector('#tSub').value, +m.querySelector('#tDay').value); toast(`${hm(n * 60)} added`); render(); });
  on(m, '[data-tdel]', 'click', e => { const x = S.tlog[e.currentTarget.dataset.tdel]; if (x) { x.del = true; save(); render(); } });
}
