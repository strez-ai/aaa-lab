// ===== friends.js: compare revision time with friends (website only, needs an account) =====
// Off until the student turns it on. What friends see is one small document, board/<uid>: a nickname, and for each of the last 14 days
// the minutes timed in the app, cards and questions done. Never marks, answers, subjects, email or time added by hand.
// codes/<CODE> says whose friend code it is. links/<me>_<them> joins two people: made by whoever uses the other's code, removable by either.
// firestore.rules lets a board be read only by its owner and people linked to them.
const FR_TRY = 'aaalab.friendstry'; // set by opening #friends or a friend's invite link
let FRIENDS_ON = false; try { FRIENDS_ON = localStorage.getItem(FR_TRY) === '1'; } catch(e){} // still being tried out: set to true for everyone once two real accounts have been checked
const FR_PEND = 'aaalab.friend', FR_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', FR_MAX = 50;
const FRND = { uid:null, links:[], boards:{}, at:0, busy:false, err:'', wk:0, sent:'' };
const frPending = () => { try { return localStorage.getItem(FR_PEND) || ''; } catch(e){ return ''; } };
const frSetPending = (c) => { try { c ? localStorage.setItem(FR_PEND, c) : localStorage.removeItem(FR_PEND); } catch(e){} };
const frMe = () => (ACCOUNT.user && ACCOUNT.user.uid) || null;
const frCfg = () => { const f = S.settings.friends; return f && f.uid === frMe() ? f : null; }; // settings carried over from another account do not count
const cleanCode = (c) => String(c || '').toUpperCase().replace(/^.*#FRIEND=/, '').replace(/[^A-Z0-9]/g, '').slice(0, 8);
const frDoc = (...p) => FB.fs.doc(FB.db, ...p);
function takeFriendHash(){ const x = location.hash.match(/^#friend(?:s|=([A-Za-z0-9]{8}))$/); if (!x) return; FRIENDS_ON = true; try { localStorage.setItem(FR_TRY, '1'); } catch(e){} if (x[1]) frSetPending(cleanCode(x[1])); try { history.replaceState(null, '', location.pathname + location.search + '#progress'); } catch(e){} }
function frBoard(){ const dn = dayNum(), d = {}; for (let i = dn - 13; i <= dn; i++) { const v = S.days[i] || {}, row = [Math.round(sumT(dayTime(i, true)) / 60), v.c || 0, (v.x || 0) + (v.d || 0)]; if (row.some(Boolean)) d[i] = row; } return JSON.stringify(d); }
async function frPublish(){ const f = frCfg(); if (!FRIENDS_ON || !f || !FB) return; const d = frBoard(), sig = f.name + d; if (sig === FRND.sent) return; await FB.fs.setDoc(frDoc('board', f.uid), { v:1, name:f.name, d, at:Date.now() }); FRND.sent = sig; }
async function frLoad(){
  const me = frMe(); if (!FRIENDS_ON || !frCfg()) return; while (FRND.busy) await sleep(100); if (frMe() !== me) return; FRND.busy = true;
  try { await within(frPublish(), 15000);
    const snap = await within(FB.fs.getDocs(FB.fs.query(FB.fs.collection(FB.db, 'links'), FB.fs.where('users', 'array-contains', me))), 15000), links = [];
    snap.forEach(x => { const o = (x.data().users || []).find(u => u !== me); if (o && !links.some(l => l.uid === o)) links.push({ id:x.id, uid:o }); });
    const boards = {}; await Promise.all(links.slice(0, FR_MAX).map(async l => { try { const b = await within(FB.fs.getDoc(frDoc('board', l.uid)), 15000); if (b.exists()) boards[l.uid] = b.data(); } catch(e){} }));
    if (frMe() === me) Object.assign(FRND, { uid:me, links, boards, err:'' }); }
  catch(e){ FRND.err = navigator.onLine === false ? 'You are offline. Friends will load when you are back online.' : 'Friends could not load just now.'; }
  FRND.at = Date.now(); FRND.busy = false; const a = document.activeElement; if (VIEW === 'progress' && !STUDY && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) render();
}
async function frJoin(name){ const uid = frMe();
  for (let i = 0; ; i++) { const code = Array.from(crypto.getRandomValues(new Uint8Array(8)), n => FR_ABC[n % 32]).join('');
    try { await within(FB.fs.setDoc(frDoc('codes', code), { uid, at:Date.now() }), 15000); S.settings.friends = { uid, code, name }; save(); break; } catch(e){ if (i >= 2) throw e; } }
  FRND.sent = ''; }
async function frAdd(code){ const me = frMe(); code = cleanCode(code);
  if (code.length !== 8) return 'A friend code has 8 letters and numbers.';
  if (code === frCfg().code) return 'That is your own code. Send it to a friend.';
  const c = await within(FB.fs.getDoc(frDoc('codes', code)), 15000); if (!c.exists()) return 'No one has that code. Check it with your friend.';
  const them = c.data().uid; if (FRND.links.some(l => l.uid === them)) return 'You are already friends.';
  if (FRND.links.length >= FR_MAX) return `You can add up to ${FR_MAX} friends.`;
  await within(FB.fs.setDoc(frDoc('links', me + '_' + them), { users:[me, them], code, at:Date.now() }), 15000); return ''; }
async function frLeave(){ const f = frCfg(); for (const l of FRND.links) await FB.fs.deleteDoc(frDoc('links', l.id)); await FB.fs.deleteDoc(frDoc('codes', f.code)); await FB.fs.deleteDoc(frDoc('board', f.uid)); S.settings.friends = null; save(); Object.assign(FRND, { links:[], boards:{}, sent:'', at:0 }); }
function frRow(b, from, to){ let d = {}; try { d = JSON.parse(b.d) || {}; } catch(e){} const r = { name:String(b.name || 'Friend').slice(0, 24), min:0, c:0, q:0, days:0 }; for (let i = from; i <= to; i++) { const v = d[i]; if (!Array.isArray(v)) continue; const [a, c, q] = v.map(n => Math.max(0, +n || 0)); r.min += Math.min(a, 1440); r.c += c; r.q += q; r.days++; } return r; }
function friendsHTML(){
  if (!FRIENDS_ON) return ''; const hd = (p, right = '') => `<section class="panel" id="friendsPanel"><div class="panel-hd"><div><h2>Friends</h2><p class="small muted">${p}</p></div>${right}</div>`;
  if (IS_CLAUDE()) return hd('Comparing with friends works in the phone app, because it needs an AAA Lab account. Use <b>Make the link</b> in Settings below first, so your time from here counts there too.') + `<a class="btn sm" style="align-self:flex-start" href="${APP_URL}#progress" target="_blank" rel="noopener">Open the phone app</a></section>`;
  const pend = frPending();
  if (!frMe()) return hd(`${pend ? 'You have a friend invite. ' : ''}See who has revised the most this week. Sign in first, so your friends can find you.`) + accountHTML('settings') + '</section>';
  const f = frCfg(), sees = 'Friends see your nickname, and your revision time, cards and questions for each of the last 14 days. They never see your marks, answers, subjects, email or time you added by hand.';
  if (!f) return hd(`${pend ? 'You have a friend invite. Pick a nickname to accept it. ' : 'See who has revised the most this week. '}${sees}`) + `<div class="row" style="gap:8px"><input type="text" id="frName" maxlength="24" placeholder="Nickname" aria-label="Nickname" value="${esc((S.settings.name || '').slice(0, 24))}" style="max-width:220px"><button class="btn sm primary" id="frOn">Turn on friends</button></div></section>`;
  const mon = monday() - FRND.wk * 7, to = FRND.wk ? mon + 6 : dayNum(), rows = [Object.assign(frRow({ name:f.name, d:frBoard() }, mon, to), { me:true }), ...FRND.links.map(l => FRND.boards[l.uid] ? Object.assign(frRow(FRND.boards[l.uid], mon, to), { id:l.id }) : { name:'Friend', none:true, min:-1, id:l.id })].sort((a, b) => b.min - a.min);
  return hd('Most time first. Weeks start on Monday.', `<div class="seg" role="group" aria-label="Week">${['This week','Last week'].map((l, i) => `<button type="button" data-frwk="${i}" aria-pressed="${FRND.wk === i}">${l}</button>`).join('')}</div>`) + `
    ${FRND.err ? `<p class="small" style="color:var(--bad)">${esc(FRND.err)}</p>` : ''}
    ${FRND.links.length ? `<table class="fr-t"><thead><tr><th>Name</th><th>Time</th><th>Days</th><th>Cards</th><th>Questions</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td>${i + 1}. ${esc(r.name)}${r.me ? ' (you)' : ''}</td>${r.none ? '<td colspan="4" class="muted">not sharing now</td>' : `<td class="mono">${hm(r.min * 60)}</td><td class="mono">${r.days}</td><td class="mono">${r.c}</td><td class="mono">${r.q}</td>`}</tr>`).join('')}</tbody></table>` : `<p class="small muted">${FRND.at ? 'No friends added yet. Send someone your link, or type in their code.' : 'Loading…'}</p>`}
    <div class="row" style="gap:8px"><span class="small">Your code <b class="mono" id="frCode">${esc(f.code)}</b></span><button class="btn sm primary" id="frShare">Send my link</button></div>
    <div class="row" style="gap:8px"><input type="text" id="frIn" maxlength="80" placeholder="Friend's code" aria-label="Friend's code" value="${esc(pend)}" autocomplete="off" style="max-width:220px"><button class="btn sm" id="frAdd">Add friend</button></div>
    <details class="small"><summary>Manage</summary><div class="stack" style="gap:8px;margin-top:8px">${rows.filter(r => !r.me).map(r => `<div class="row between"><span>${esc(r.name)}</span><button class="btn sm ghost" data-frdel="${esc(r.id)}">Remove</button></div>`).join('')}
      <p class="tiny muted">${sees} Anyone with your code can add you, so only send it to people you know.</p><button class="btn sm ghost" id="frOff" style="align-self:flex-start;color:var(--bad)">Stop sharing and remove all friends</button></div></details></section>`;
}
function friendNudgeHTML(){ return FRIENDS_ON && frPending() && !IS_CLAUDE() ? `<section class="panel nudge row between" style="gap:12px"><div style="min-width:0"><h3>A friend invited you</h3><p class="small muted">Accept to compare revision time each week.</p></div><a class="btn primary sm" href="#progress">See invite</a></section>` : ''; }
function bindFriends(m){
  if (!FRIENDS_ON || IS_CLAUDE() || !m.querySelector('#friendsPanel')) return;
  if (FRND.uid && FRND.uid !== frMe()) Object.assign(FRND, { uid:null, links:[], boards:{}, at:0, sent:'', err:'' });
  if (frCfg() && !FRND.busy && Date.now() - FRND.at > 60000) frLoad();
  const go1 = async (btn, fn) => { btn.disabled = true; try { await fn(); } catch(e){ toast('That did not work. Check your connection and try again.', 4000); btn.disabled = false; } };
  on(m, '#frOn', 'click', e => { const n = m.querySelector('#frName').value.trim().slice(0, 24); if (!n) { toast('Pick a nickname first'); return; } go1(e.currentTarget, async () => { await frJoin(n); await frLoad(); render(); }); });
  on(m, '#frAdd', 'click', e => go1(e.currentTarget, async () => { const why = await frAdd(m.querySelector('#frIn').value); if (why) { toast(why, 4000); m.querySelector('#frAdd').disabled = false; return; } frSetPending(''); m.querySelector('#frIn').blur(); toast('Friend added'); await frLoad(); render(); }));
  on(m, '#frShare', 'click', async () => { const url = APP_URL + '#friend=' + frCfg().code, text = 'Revise with me on AAA Lab and see who does more this week:'; try { if (navigator.share) { await navigator.share({ title:'AAA Lab', text, url }); return; } await navigator.clipboard.writeText(text + ' ' + url); toast('Link copied. Paste it to a friend.'); } catch(e){ if (!e || e.name !== 'AbortError') toast('Could not share. Send them your code instead.', 4000); } });
  on(m, '[data-frwk]', 'click', e => { FRND.wk = +e.currentTarget.dataset.frwk; render(); });
  on(m, '[data-frdel]', 'click', e => { const id = e.currentTarget.dataset.frdel; go1(e.currentTarget, async () => { await FB.fs.deleteDoc(frDoc('links', id)); toast('Removed'); await frLoad(); render(); }); });
  on(m, '#frOff', 'click', e => { const b = e.currentTarget; if (!confirm('Stop sharing and remove all friends?')) return; go1(b, async () => { await frLeave(); toast('Sharing is off'); render(); }); });
}
setInterval(() => { if (timing()) frPublish().catch(() => {}); }, 5 * 60000);
document.addEventListener('visibilitychange', () => { if (document.hidden) frPublish().catch(() => {}); });
