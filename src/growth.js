// ===== growth.js: landing page, onboarding, first session, weekly summary, reminders, plans, on-device usage counts =====
// Inlined into index.html at /*GROWTH*/ by tools/build.py. Everything here works from saved progress (S);
// the only new saved fields are S.settings.prio, S.settings.diag and S.settings.remind.

const IS_CLAUDE = () => !!(window.claude && window.claude.use);

// ---------- usage counts (this device only) ----------
// A tally of which steps and screens are used, kept in this browser. Nothing here is sent anywhere.
// The measurement plan (docs) says how this could feed shared stats later, only with each student's consent.
const EV_KEY = 'aaalab.ev';
function evGet(){ try { return JSON.parse(localStorage.getItem(EV_KEY) || 'null') || { v:1, first: Date.now(), n:{}, at:{} }; } catch(e){ return { v:1, first: Date.now(), n:{}, at:{} }; } }
function track(name){ try { const e = evGet(); e.n[name] = (e.n[name] || 0) + 1; if (!e.at[name]) e.at[name] = Date.now(); localStorage.setItem(EV_KEY, JSON.stringify(e)); } catch(_){} }
function trackDaily(name){ const k = name + '@' + dayNum(), e = evGet(); if (!e.at[k]) { track(name); try { const f = evGet(); f.at[k] = 1; localStorage.setItem(EV_KEY, JSON.stringify(f)); } catch(_){} } }
function evClear(){ try { localStorage.removeItem(EV_KEY); } catch(_){} }
const EV_WORDS = { landing:'Opened the welcome page', start_free:'Pressed Start free', ob_1:'Onboarding: subjects', ob_2:'Onboarding: exams', ob_3:'Onboarding: priorities', ob_done:'Finished onboarding', diag_start:'Started the quick check', diag_done:'Finished the quick check', first_rec:'Started the first recommended session', plans:'Looked at plans', remind_ics:'Made a calendar reminder' };
function evHTML(){ const e = evGet(), rows = Object.entries(e.n).filter(([k]) => !k.includes('@')).sort((a, b) => b[1] - a[1]);
  return `<div class="stack" style="gap:8px"><h3>Usage counts on this device</h3>
    <p class="small muted">AAA Lab keeps a simple tally of which steps and screens you use, in this browser only. It is not sent anywhere and has no name or email in it. It is there so, if shared stats are ever switched on, you will be asked first and can see exactly what would be counted.</p>
    ${rows.length ? `<details><summary class="small"><b>See what is counted (${rows.length})</b></summary><ul class="small" style="margin:6px 0 0;padding-left:18px">${rows.map(([k, n]) => `<li>${esc(EV_WORDS[k] || k.replace(/^view:/, 'Opened ').replace(/^mode:/, 'Studied with '))}: ${n}</li>`).join('')}</ul></details>` : '<p class="tiny muted">Nothing counted yet.</p>'}
    <button class="btn sm ghost" id="evClear" style="align-self:flex-start">Clear these counts</button></div>`; }

// ---------- plans ----------
// No billing exists. Plus is described as coming soon, with no price and nothing to buy.
function plansHTML(where){
  const row = (t, f, p) => `<tr><td>${t}</td><td>${f}</td><td>${p}</td></tr>`, yes = '<span class="pl-y">Included</span>', same = '<span class="pl-y">Included</span>';
  return `<div class="plans ${where === 'land' ? 'land' : ''}">
    <table class="pl-t"><thead><tr><th></th><th><b>Free</b><span>Available now</span></th><th><b>Plus</b><span class="pill warn">Coming soon</span></th></tr></thead><tbody>
      ${row('Flashcards with spaced repetition', yes, same)}
      ${row('Built-in exam questions with mark schemes', yes, same)}
      ${row('Maths drills with worked solutions', yes, same)}
      ${row(`Ready-made packs for ${new Set(LIB.map(p => p.name)).size || 'more'} other subjects, or add any subject`, yes, same)}
      ${row('Daily plan, topic map and exam countdown', yes, same)}
      ${row('Sign in to save progress across devices', yes, same)}
      ${row('Claude marking, tutor and explanations', '<span class="small">Opens Claude with your own Claude account, or runs in the app with your own API key</span>', '<span class="small">Runs inside the app, no account or key of your own needed</span>')}
    </tbody></table>
    <p class="small muted">Plus is not on sale. It has no price yet and nothing can be bought, so there is nothing to cancel. Before anyone can pay, this page will show the price, how often it renews and the date it renews, and how to cancel in one step from Settings.</p></div>`;
}

// ---------- landing page ----------
const LAND_SHOTS = { home:'img/shot-home.webp', phone:'img/shot-phone.webp', marking:'img/shot-marking.webp', progress:'img/shot-progress.webp' };
function vLanding(m){
  trackDaily('landing');
  const back = S.settings.onboarded;
  const packs = LIB.slice().sort((a, b) => a.name.localeCompare(b.name)), names = [...new Set(packs.map(p => p.name))];
  const cta = (id, label) => `<button class="btn primary lg" data-start="${id}">${label || (back ? 'Back to my revision' : 'Start free')} ${ic('arrow')}</button>`;
  m.innerHTML = `<div class="land">
    <nav class="land-nav"><span class="brand"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>AAA Lab</span><span class="top-sp"></span>
      <a href="#how" class="hide-sm">How it works</a><a href="#tutor" class="hide-sm">AI tutor</a><a href="#plans" class="hide-sm">Plans</a>
      ${back ? '' : '<button class="btn sm ghost" data-start="signin">Sign in</button>'}${cta('nav', back ? 'My revision' : 'Start free')}</nav>

    <header class="land-hero">
      <div class="lh-copy"><p class="eyebrow">A-level revision app · Year 12 and Year 13</p>
        <h1>Revise the right topic today, and see where your marks are lost.</h1>
        <p class="lead">AAA Lab turns your exam board's specification into flashcards that space themselves, exam-style questions with mark schemes, and a daily plan built from your own marks. Claude can mark your written answers by skill and tell you what to add for more marks.</p>
        <div class="row" style="gap:10px;margin-top:20px">${cta('hero')}<a class="btn ghost lg" href="#how">See how it works</a></div>
        <p class="tiny muted" style="margin-top:12px">${back ? 'You are already set up. This is the page new students see.' : 'Free. No card details. Setup takes about two minutes, then a three-minute check of where you stand.'}</p></div>
      <figure class="lh-shot"><div class="lh-frame"><img src="${LAND_SHOTS.home}" alt="The AAA Lab home screen: a 'Do this next' step, today's plan with a reason for each task, daily review and an exam countdown" width="1280" height="860"><img class="lh-phone" src="${LAND_SHOTS.phone}" alt="The same home screen on a phone" width="390" height="844" loading="lazy"></div><figcaption class="tiny muted">The real app, with a made-up student's sample progress.</figcaption></figure>
    </header>

    <section class="land-sec" aria-labelledby="who"><h2 id="who">Who it is for</h2>
      <div class="land-grid g3">
        <div class="lc"><h3>A-level students in England and Wales</h3><p>For Year 12 and Year 13, revising for the summer exams or for school mocks. You pick your own subjects and exam boards.</p></div>
        <div class="lc"><h3>Three full courses built in</h3><p>AQA Psychology 7182, Edexcel Maths 9MA0 and Edexcel Economics A 9EC0 come with cards, exam-style questions with mark schemes, past-paper style sets and, for maths, drills tagged by Pearson textbook chapter.</p></div>
        <div class="lc"><h3>Any other subject</h3><p>${names.length ? `${names.length} more subjects have ready-made topic lists and flashcards: ${esc(names.join(', '))}.` : 'Ready-made packs cover many more subjects.'} For anything else, add your subject and Claude writes the cards with you.</p></div>
      </div></section>

    <section class="land-sec" id="how" aria-labelledby="howh"><h2 id="howh">How personalised revision works</h2>
      <ol class="land-steps">
        <li><b>Tell it your subjects, boards and exam dates.</b><span>The app loads your specification's topics, and your exam dates set the countdown and how urgent each topic is.</span></li>
        <li><b>Take a three-minute check.</b><span>A few quick cards from across each subject show which topics you already know and where the gaps might be. Then it suggests your first session.</span></li>
        <li><b>Follow today's plan.</b><span>Each day you get a short list: due cards, a topic to learn, a drill or an exam question. Every line says why it was picked, from your recent marks, how long since you last looked, and how close the exam is.</span></li>
        <li><b>Watch your topics move.</b><span>Each topic is marked secure, developing or needs work from evidence: recent exam marks count most, then drills, then cards. A weekly summary shows what moved.</span></li>
      </ol>
      <figure class="land-fig"><img src="${LAND_SHOTS.progress}" alt="The Progress page: subjects compared, a weekly trend of marks, and topics that need work" width="1280" height="900" loading="lazy"><figcaption class="tiny muted">Progress, with sample data.</figcaption></figure></section>

    <section class="land-sec split" id="tutor" aria-labelledby="tut">
      <div><h2 id="tut">How the AI tutor works</h2>
        <p>Write an answer to an exam-style question, typed or drawn. Claude marks it the way the mark scheme does: the level, the mark, what earned credit and exactly what to add. It splits the mark by skill, so you can see if you lose marks on knowledge, application or evaluation, and the plan gives you more of what you are weakest at.</p>
        <ul class="land-list"><li><b>Hint</b> gives you one nudge at a time when you are stuck, without the answer.</li><li><b>Examiner</b> questions your answer the way a marker would.</li><li><b>Live</b> talks through a question with you step by step.</li></ul>
        <p class="small muted">Claude can be wrong. Every mark shows how sure it is and you can change it before you save. On this website, Claude features open Claude with your answer ready, using your own Claude account, or run inside the app if you add your own Anthropic API key in Settings. Everything else works without either.</p></div>
      <figure class="land-fig"><img src="${LAND_SHOTS.marking}" alt="A marking card: 11 out of 16, Level 3, what earned credit, what to add, and marks by skill" width="760" height="820" loading="lazy"><figcaption class="tiny muted">The marking card, shown with an example answer's result.</figcaption></figure></section>

    <section class="land-sec" aria-labelledby="diff"><h2 id="diff">What is different</h2>
      <div class="land-grid g2">
        <div class="lc"><h3>Built around your specification</h3><p>Topics follow your board's spec, not a generic syllabus. Maths questions and drills are tagged by Pearson Edexcel book and chapter, so you can revise exactly what your mock covers.</p></div>
        <div class="lc"><h3>Marks, not just ticks</h3><p>Flashcards are only part of it. Exam-style questions with mark schemes, timed papers and marking by skill show whether you can use what you know.</p></div>
        <div class="lc"><h3>One clear next step</h3><p>The home screen shows one thing to do next and today's short plan, so you spend your time revising, not deciding what to revise.</p></div>
        <div class="lc"><h3>Honest about what it knows</h3><p>No grade promises. A grade estimate only appears once there are enough marked answers, as a range with how certain it is, next to your school's predicted grade.</p></div>
      </div></section>

    <section class="land-sec" aria-labelledby="ben"><h2 id="ben">What you get from it</h2>
      <ul class="land-list two"><li>Less time deciding what to revise: the plan picks, and says why.</li><li>Practice that matches the exam: questions in your board's style, with its mark schemes.</li><li>Feedback on written answers within a minute, instead of waiting for a teacher.</li><li>Topics you have not touched in a while come back before you forget them.</li><li>Works on a phone, offline once it has loaded, and can be added to your home screen.</li><li>Your progress stays on your device, or in your account if you sign in. No ads.</li></ul></section>

    <section class="land-sec" id="plans" aria-labelledby="plh"><h2 id="plh">Plans</h2>${plansHTML('land')}</section>

    <section class="land-sec land-end"><h2>Start with your subjects</h2><p>Two minutes to set up, three minutes to see where you stand.</p>${cta('end')}</section>
    <footer class="land-foot tiny muted">AAA Lab is an independent revision app. It is not made by or connected to AQA, Pearson Edexcel, OCR or any exam board. Claude is made by Anthropic.</footer>
  </div>`;
  on(m, '[data-start]', 'click', e => { const k = e.currentTarget.dataset.start; if (back) { go('home'); return; } track('start_free'); WELCOME.go = true; WELCOME.signin = k === 'signin'; WELCOME.step = 1; render(); window.scrollTo(0, 0); });
  on(m, 'a[href^="#"]:not(.btn.primary)', 'click', e => { const id = e.currentTarget.getAttribute('href').slice(1); const el = document.getElementById(id); if (el) { e.preventDefault(); el.scrollIntoView({ behavior:'smooth', block:'start' }); if (id === 'plans') track('plans'); } });
}

// ---------- onboarding: subjects, exams, priorities ----------
const WELCOME = { subjects: null, goal: 30, step: 1, prio: [] };
const PRIOS = [['learn','Cover topics I have not learnt yet'],['weak','Fix my weakest topics'],['exam','Practise exam questions and timing'],['keep','Stop forgetting what I have learnt'],['mock','Get ready for my mocks']];
function vWelcome(m){
  const W = WELCOME; if (!W.subjects) W.subjects = new Set(); W.step ||= 1; trackDaily('ob_' + W.step);
  const g = S.settings.grades, chosen = [...W.subjects].length + (W.extra || []).length;
  const stepper = `<ol class="ob-steps" aria-label="Setup steps">${['Subjects','Exams','Priorities'].map((x, i) => `<li class="${i + 1 < W.step ? 'd' : i + 1 === W.step ? 'n' : ''}" ${i + 1 === W.step ? 'aria-current="step"' : ''}><span>${i + 1}</span>${x}</li>`).join('')}</ol>`;
  const account = FIREBASE_CONFIG && !IS_CLAUDE() ? (ACCOUNT.user ? `<p class="small">Signed in as <b>${esc(ACCOUNT.user.email || ACCOUNT.user.displayName || 'you')}</b>. Finish setting up below.</p>` : `<details class="ob-acc" ${W.signin ? 'open' : ''}><summary class="small"><b>Already use AAA Lab?</b> Sign in to load your progress</summary><div style="margin-top:10px">${accountHTML('welcome')}</div></details>`) : '';
  let body = '';
  if (W.step === 1) body = `
      <div class="stack" style="gap:6px"><span class="small muted">Which year are you in?</span>${yearSegHTML('data-wyear', W.year)}</div>
      <div class="stack" style="gap:6px"><span class="small muted">Which of these do you take? They come with cards, exam questions and mark schemes.</span>
        ${ALL_SUBJ.map(x => `<label class="ob-sub s-${x}"><input type="checkbox" data-wsub="${x}" ${W.subjects.has(x) ? 'checked' : ''}><span><b>${SUBJ[x].name}</b> <span class="small muted">${SUBJ[x].board}</span></span></label>`).join('')}</div>
      ${W.subjects.has('psych') ? psychOptsHTML() : ''}
      <div class="stack" style="gap:6px"><span class="small muted">Your other subjects, with their exam board</span>
        ${LIB.length ? `<select id="wLib" aria-label="Add a ready-made subject"><option value="">Add a ready-made subject…</option>${LIB.filter(p => !(W.extra || []).some(c => c.pack === p.id)).slice().sort((a, b) => a.name.localeCompare(b.name) || a.board.localeCompare(b.board)).map(p => `<option value="${p.id}">${esc(p.name)} · ${esc((p.boards || []).length > 2 ? 'any board' : (p.boards || [p.board]).join(' or '))}${LIB.filter(q => q.name === p.name && q.board === p.board).length > 1 ? esc(' ' + p.code + (packYears(p) ? ' (' + packYears(p) + ')' : '')) : ''}</option>`).join('')}</select>` : ''}
        ${(W.extra || []).map((c, i) => `<div class="row between small"><span><b>${esc(c.name)}</b> <span class="muted">${esc([boardLabel(c), c.options].filter(Boolean).join(' · '))}</span>${findPack(c) ? ' <span class="pill" style="font-size:.7rem">Ready-made</span>' : ''}</span><button class="btn sm ghost" data-wdel="${i}">Remove</button></div>`).join('')}
        ${W.adding ? courseFormHTML(null) : `<button class="btn sm" id="wAdd" style="align-self:flex-start">+ A subject not in the list</button>`}</div>
      <div class="row between ob-foot"><span class="tiny muted">${!W.year ? 'Pick your year group.' : chosen ? `${plural(chosen, 'subject')} chosen` : 'Pick at least one subject.'}</span><button class="btn primary" data-step="2" ${chosen && W.year ? '' : 'disabled'}>Next: exams ${ic('arrow')}</button></div>`;
  if (W.step === 2) { const yr = W.year || examYear(), built = (BASE_EXAMS || EXAMS).filter(e => W.subjects.has(e.s) && e.d.startsWith(String(yr)));
    body = `
      ${[...W.subjects].length ? `<div class="stack" style="gap:6px"><span class="small muted">Your summer ${yr} exams${built.length ? ', from the boards\' timetables' : ''}</span>
        ${built.length ? `<ul class="ob-exams">${built.map(e => `<li class="s-${e.s}"><b>${esc(SUBJ[e.s].name)} ${esc(e.p)}</b><span>${fmtDate(e.d, { weekday:'short', day:'numeric', month:'short', year:'numeric' })}${e.title ? ' · ' + esc(e.title) : ''}</span></li>`).join('')}</ul>` : `<p class="small muted">The ${yr} timetable is not published yet. The countdown uses the usual May to June window until it is.</p>`}</div>` : ''}
      ${(W.extra || []).map((c, i) => `<div class="stack" style="gap:6px"><span class="small muted"><b>${esc(c.name)}</b> exam dates, if you know them</span>${[0, 1].map(k => { const e = (c.exams || [])[k] || {}; return `<div class="row" style="gap:8px;flex-wrap:nowrap"><input type="text" data-xl="${i}:${k}" value="${esc(e.label || '')}" placeholder="Paper ${k + 1}" style="max-width:140px"><input type="date" data-xd="${i}:${k}" value="${esc(e.d || '')}"></div>`; }).join('')}</div>`).join('')}
      <label class="stack" style="gap:4px;max-width:280px"><span class="small muted">School mocks start (optional)</span><input type="date" id="wMock" value="${esc(W.mock || '')}"><span class="tiny muted">The app switches to a mock focus until then.</span></label>
      <div class="stack" style="gap:6px"><span class="small muted">Predicted grade → target grade (optional)</span>${[...W.subjects].map(x => `<div class="row s-${x}" style="gap:8px;flex-wrap:nowrap"><span class="small" style="min-width:110px">${SUBJ[x].name}</span>${[0, 1].map(i => `<select data-wgrade="${x}" data-i="${i}">${['A*','A','B','C','D','E','U'].map(gr => `<option ${g[x][i] === gr ? 'selected' : ''}>${gr}</option>`).join('')}</select>`).join('<span class="muted">→</span>')}</div>`).join('')}<span class="tiny muted">A bigger gap means that subject comes up more often in your plan.</span></div>
      <div class="row between ob-foot"><button class="btn ghost" data-step="1">Back</button><button class="btn primary" data-step="3">Next: priorities ${ic('arrow')}</button></div>`; }
  if (W.step === 3) body = `
      <div class="stack" style="gap:6px"><span class="small muted">What matters most right now? Pick up to two.</span>
        <div class="ob-prio">${PRIOS.filter(([k]) => k !== 'mock' || W.mock).map(([k, l]) => `<button type="button" data-prio="${k}" aria-pressed="${W.prio.includes(k)}">${esc(l)}</button>`).join('')}</div>
        <span class="tiny muted">Your plan puts these first. Change them any time in Progress, Settings.</span></div>
      <div class="stack" style="gap:6px"><span class="small muted">How much time most days?</span><div class="seg" role="group" aria-label="Daily cards">${[[15,'About 10 min'],[30,'About 20 min'],[60,'About 40 min'],[100,'An hour or more']].map(([v, l]) => `<button type="button" data-wgoal="${v}" aria-pressed="${W.goal === v}">${l}</button>`).join('')}</div></div>
      <label class="stack" style="gap:4px;max-width:320px"><span class="small muted">Your first name (optional, for the greeting)</span><input type="text" id="wName" value="${esc(W.name ?? S.settings.name ?? '')}" autocomplete="given-name"></label>
      <div class="row between ob-foot"><button class="btn ghost" data-step="2">Back</button><button class="btn primary" id="wGo">Finish and see my subjects ${ic('arrow')}</button></div>`;
  m.innerHTML = `<div class="ob">
    <div class="row between" style="align-items:flex-start;gap:10px"><div><p class="eyebrow">Set up · about two minutes</p><h1>${['Your subjects','Your exams','Your priorities'][W.step - 1]}</h1></div>${IS_CLAUDE() ? '' : '<a class="small" href="#about" id="wAbout">What is AAA Lab?</a>'}</div>
    ${stepper}${W.step === 1 ? account : ''}
    <section class="card pad-lg stack">${body}</section></div>`;
  bindAccount(m);
  on(m, '#wAbout', 'click', e => { e.preventDefault(); W.go = false; render(); window.scrollTo(0, 0); });
  on(m, '[data-step]', 'click', e => { W.step = +e.currentTarget.dataset.step; render(); window.scrollTo(0, 0); });
  on(m, '#wName', 'input', e => { W.name = e.target.value; });
  on(m, '#wAdd', 'click', () => { W.adding = true; render(); });
  on(m, '#wLib', 'change', e => { const p = packInfo(e.target.value); if (!p) return; (W.extra ||= []).push({ id: rid('c'), created: Date.now(), topics: [], name: p.name, board: p.board, code: p.code, options: '', grades: ['B','A'], exams: [], pack: p.id }); render(); toast(`${p.name} added`); });
  if (W.adding) bindPackHint(m);
  on(m, '[data-wdel]', 'click', e => { W.extra.splice(+e.currentTarget.dataset.wdel, 1); render(); });
  on(m, '#cCancel', 'click', () => { W.adding = false; render(); });
  on(m, '#cSave', 'click', () => { const c = readCourseForm(m, null); if (!c) return; (W.extra ||= []).push(c); W.adding = false; render(); });
  on(m, '[data-xd],[data-xl]', 'change', e => { const [i, k] = (e.target.dataset.xd || e.target.dataset.xl).split(':').map(Number), c = W.extra[i]; const ex = [0, 1].map(j => (c.exams || [])[j] || { label:'', d:'' }); if (e.target.dataset.xd) ex[k].d = e.target.value; else ex[k].label = e.target.value.trim(); ex.forEach((x, j) => { if (!x.label) x.label = `Paper ${j + 1}`; }); c.exams = ex.filter(x => x.d); if (!e.target.dataset.xd) c._lab = ex; });
  on(m, '#wMock', 'change', e => { W.mock = e.target.value; });
  on(m, '[data-wsub]', 'change', e => { const x = e.target.dataset.wsub; e.target.checked ? W.subjects.add(x) : W.subjects.delete(x); render(); });
  on(m, '[data-wgrade]', 'change', e => { g[e.target.dataset.wgrade][+e.target.dataset.i] = e.target.value; });
  on(m, '[data-wgoal]', 'click', e => { W.goal = +e.currentTarget.dataset.wgoal; render(); });
  on(m, '[data-prio]', 'click', e => { const k = e.currentTarget.dataset.prio, i = W.prio.indexOf(k); if (i >= 0) W.prio.splice(i, 1); else { W.prio.push(k); if (W.prio.length > 2) W.prio.shift(); } render(); });
  on(m, '[data-wyear]', 'click', e => { W.year = S.settings.examYear = +e.currentTarget.dataset.wyear; CUSTOM_SIG = null; render(); });
  bindPsychOpts(m, render);
  on(m, '#wGo', 'click', () => {
    S.settings.name = (W.name ?? S.settings.name ?? '').trim(); S.settings.goal = W.goal; S.settings.examYear = examYear(); S.settings.psychOpts = psychOpts();
    S.settings.subjects = ALL_SUBJ.filter(x => W.subjects.has(x)); S.settings.prio = W.prio.slice();
    (W.extra || []).forEach((c, i) => { delete c._lab; c.created = Date.now() + i; S.settings.grades[c.id] = c.grades.slice(); c.at = Date.now(); S.custom.courses[c.id] = c; });
    if ((W.extra || []).length && !W.subjects.size) SETS_FILTER = W.extra[0].id;
    CUSTOM_SIG = null; applyCustom();
    S.settings.mock = { title:'Mocks', date: W.mock || '', topics: W.mock ? myTopics().map(t => t.id) : [] };
    S.settings.onboarded = true; S.settings.diag = { at: Date.now(), done: false }; save(); track('ob_done');
    DIAG.phase = 'intro'; go('start'); window.scrollTo(0, 0);
  });
}

// ---------- first session: your subjects, a short check, a first recommendation ----------
const DIAG = { phase:'intro', items:null, i:0, shown:false, res:{} };
function diagItems(){
  const subs = mySubj(), per = subs.length >= 4 ? 2 : 3, out = [];
  subs.forEach(s => { const ts = liveTopics(s).filter(t => (BYTOPIC[t.id] || []).length); if (!ts.length) return;
    const pick = ts.length <= per ? ts : Array.from({ length: per }, (_, k) => ts[Math.floor((k + .5) * ts.length / per)]);
    pick.forEach(t => { const ids = BYTOPIC[t.id].filter(id => !cs(id)); const pool = ids.length ? ids : BYTOPIC[t.id]; out.push({ s, t: t.id, id: pool[Math.floor(Math.random() * Math.min(pool.length, 8))] }); }); });
  return out.slice(0, 10);
}
function subjIntroHTML(s){
  const ts = liveTopics(s), c = courseOf(s), exams = EXAMS.filter(e => e.s === s && daysTo(e.d) >= 0), loading = c && c.pack && !PACKS[c.pack] && PACK_LOADING[c.pack] !== 'failed';
  const nq = EXAMQ.filter(q => q.s === s).length, nc = ts.reduce((a, t) => a + (BYTOPIC[t.id] || []).length, 0);
  return `<section class="card stack s-${s} st-sub"><div class="row between" style="align-items:baseline"><h3>${esc(SUBJ[s].name)}</h3><span class="tiny muted">${esc(SUBJ[s].board)}</span></div>
    <p class="small muted">${loading ? 'Loading topics…' : ts.length ? `${plural(ts.length, 'topic')} · ${plural(nc, 'card')}${nq ? ` · ${plural(nq, 'exam question')}` : ''}` : 'No topics yet. Add them in Sets after this, and Claude can write the cards.'}${exams.length ? ` · first exam ${fmtDate(exams[0].d, { day:'numeric', month:'short' })}` : ''}</p>
    ${ts.length ? `<details><summary class="small"><b>See the specification topics</b></summary><ol class="spec-list small">${ts.map(t => `<li>${t.spec ? `<span class="mono tiny muted">${esc(t.spec)}</span> ` : ''}${esc(t.name)}</li>`).join('')}</ol></details>` : ''}</section>`;
}
function diagResults(){ return Object.entries(DIAG.res).map(([tid, g]) => ({ t: TOPIC[tid], g })).filter(x => x.t); }
function firstRec(){
  const res = diagResults(), prio = S.settings.prio || [], gaps = res.filter(x => x.g < 2).sort((a, b) => a.g - b.g || weakness(b.t) - weakness(a.t));
  const target = gaps[0] ? gaps[0].t : myTopics().filter(t => (BYTOPIC[t.id] || []).length).sort((a, b) => weakness(b) - weakness(a))[0];
  if (!target) return null;
  const why = gaps[0] ? (gaps[0].g === 0 ? 'You did not know its card in the check' : 'You partly knew its card in the check') : 'Your check went well, so this is the topic with least evidence so far';
  const q = EXAMQ.filter(x => x.t === target.id).sort((a, b) => a.marks - b.marks)[0];
  if (prio[0] === 'exam' && q) return { t: target, title: `Exam question: ${target.name}`, sub: `${why}. A ${q.marks}-mark question with its mark scheme, about ${minsFor(q)} minutes.`, go: () => openExam(q.id) };
  if (prio[0] === 'keep') return { t: target, title: 'Your first daily review', sub: 'Cards from the check come back at the right time. This short review starts the habit.', go: () => startReview() };
  if (target.s === 'maths' && GEN[target.id] && GEN[target.id].length && prio[0] !== 'learn') return { t: target, title: `Maths drill: ${target.name}`, sub: `${why}. Ten questions with worked solutions.`, go: () => startDrill(target.id) };
  const n = (BYTOPIC[target.id] || []).length;
  return { t: target, title: `Learn: ${target.name}`, sub: `${why}. ${plural(Math.min(n, 20), 'card')} in small steps, about ${Math.max(5, Math.round(Math.min(n, 20) * .6))} minutes.`, go: () => startMode('learn', setFromTopic(target.id), 'learn-' + target.id) };
}
function vStart(m){
  if (!S.settings.onboarded) { go('home'); return; }
  const subs = mySubj(), D = DIAG; if (LIB.length) loadPacks();
  const skip = `<button class="btn ghost" id="dSkip">Skip, go to my dashboard</button>`;
  if (D.phase === 'intro') { trackDaily('view:start');
    m.innerHTML = `<div class="ob wide"><div><p class="eyebrow">Your first session</p><h1>${S.settings.name ? `Here are your subjects, ${esc(S.settings.name)}` : 'Here are your subjects'}</h1><p class="muted" style="margin-top:6px">Everything below follows your exam board's specification. Next, a quick check of a few cards from across each subject shows where to start.</p></div>
      <div class="grid g2">${subs.map(subjIntroHTML).join('')}</div>
      <section class="card pad-lg stack st-cta"><h2>Quick check: about three minutes</h2><p class="small muted">You will see up to ten cards, spread across your topics. For each, think of the answer, then say how well you knew it. Be honest: it only sets where you start, and nothing is graded.</p>
        <div class="row">${diagItems().length ? `<button class="btn primary" id="dGo">Start the check ${ic('arrow')}</button>` : '<span class="small muted">Your subjects have no cards yet, so there is nothing to check.</span>'}${skip}</div></section></div>`;
  } else if (D.phase === 'q') {
    const it = D.items[D.i], card = CARD[it.id];
    if (!card) { D.i++; if (D.i >= D.items.length) D.phase = 'res'; vStart(m); return; }
    m.innerHTML = `<div class="ob"><div class="row between"><p class="eyebrow">Quick check · ${D.i + 1} of ${D.items.length}</p><button class="btn ghost sm" id="dSkip">Stop the check</button></div>
      <div class="hero-prog light" aria-hidden="true">${D.items.map((_, k) => `<i class="${k < D.i ? 'd' : k === D.i ? 'n' : ''}"></i>`).join('')}</div>
      <section class="card pad-lg stack s-${it.s}"><span class="pill subj" style="align-self:flex-start">${esc(SUBJ[it.s].short)} · ${esc(TOPIC[it.t].name)}</span>
        <p class="dq">${esc(card[2])}</p>
        ${D.shown ? `<div class="feedback">${esc(card[3])}</div><p class="small muted">How well did you know it?</p><div class="d-rate"><button class="btn" data-dg="0">Didn't know it</button><button class="btn" data-dg="1">Partly</button><button class="btn primary" data-dg="2">Knew it</button></div>` : `<button class="btn primary" id="dShow" style="align-self:flex-start">Show the answer</button>`}</section></div>`;
  } else {
    if (!S.settings.diag || !S.settings.diag.done) { S.settings.diag = { at: Date.now(), done: true, n: Object.keys(D.res).length }; save(); track('diag_done'); }
    const res = diagResults(), rec = firstRec(), bySub = {};
    res.forEach(x => (bySub[x.t.s] ||= []).push(x));
    const word = ['Didn\'t know', 'Partly', 'Knew it'], cls = ['bad', 'warn', 'good'];
    m.innerHTML = `<div class="ob wide"><div><p class="eyebrow">Quick check done</p><h1>Where to start</h1><p class="muted" style="margin-top:6px">${res.length ? `From ${plural(res.length, 'card')}, one per topic. That is a first guess, not a verdict: your plan updates every time you study.` : 'You skipped the check, so the plan starts from your exam dates and your specification order.'}</p></div>
      ${rec ? `<section class="hero s-${rec.t.s}"><div><p class="eyebrow">Recommended first session</p><h2>${esc(rec.title)}</h2><p>${esc(rec.sub)}</p></div><button class="btn go" id="dRec">Start ${ic('arrow')}</button></section>` : ''}
      ${res.length ? `<div class="grid g2">${Object.entries(bySub).map(([s, xs]) => `<section class="card stack s-${s}"><h3>${esc(SUBJ[s].name)}</h3><ul class="d-res">${xs.map(x => `<li><span class="small">${esc(x.t.name)}</span><span class="pill ${cls[x.g]}">${word[x.g]}</span></li>`).join('')}</ul></section>`).join('')}</div>` : ''}
      ${res.some(x => x.g < 2) ? `<p class="small muted">Possible gaps: ${esc(res.filter(x => x.g < 2).map(x => x.t.name).join(', '))}. These come up in your daily plan first.</p>` : ''}
      <section class="card stack">${remindHTML('start')}</section>
      <div class="row"><button class="btn ghost" id="dHome">Go to my dashboard</button></div></div>`;
  }
  on(m, '#dGo', 'click', () => { D.items = diagItems(); D.i = 0; D.shown = false; D.res = {}; D.phase = 'q'; track('diag_start'); render(); });
  on(m, '#dShow', 'click', () => { D.shown = true; render(); });
  on(m, '[data-dg]', 'click', e => { const g = +e.currentTarget.dataset.dg, it = D.items[D.i]; grade(it.id, g); D.res[it.t] = g; D.i++; D.shown = false; if (D.i >= D.items.length) D.phase = 'res'; render(); window.scrollTo(0, 0); });
  on(m, '#dSkip', 'click', () => { if (D.phase === 'q' && Object.keys(D.res).length) { D.phase = 'res'; render(); return; } S.settings.diag = { at: Date.now(), done: false, skipped: true }; save(); go('home'); });
  on(m, '#dRec', 'click', () => { track('first_rec'); rec_go(); });
  on(m, '#dHome', 'click', () => go('home'));
  bindRemind(m);
  function rec_go(){ const r = firstRec(); if (r) { VIEW = 'home'; history.replaceState(null, '', '#home'); r.go(); } }
}
// Home: a small nudge until the check is done or dismissed.
function diagNudgeHTML(){ const d = S.settings.diag; if (!d || d.done || d.hide) return '';
  return `<section class="panel nudge row between" style="gap:12px"><div style="min-width:0"><h3>Take the three-minute check</h3><p class="small muted">A few cards from across your subjects show where your gaps might be, so today's plan starts in the right place.</p></div><div class="row" style="gap:6px"><button class="btn primary sm" id="nDiag">Start</button><button class="btn ghost sm" id="nHide" aria-label="Hide this">${ic('x')}</button></div></section>`; }
function bindDiagNudge(m){ on(m, '#nDiag', 'click', () => { DIAG.phase = 'intro'; go('start'); }); on(m, '#nHide', 'click', () => { S.settings.diag.hide = true; save(); render(); }); }

// ---------- priorities shape the order of today's plan ----------
const PRIO_ICON = { learn:['learn'], weak:['learn','drills','exam'], exam:['exam'], keep:['review','shuffle'], mock:['flash'] };
function prioOrder(tasks){ const p = S.settings.prio || []; if (!p.length || tasks.length < 3) return tasks;
  const score = (x) => { const i = p.findIndex(k => (PRIO_ICON[k] || []).includes(x.icon) && (k !== 'weak' || /weak|marks|lowest|need/i.test(x.sub))); return i < 0 ? 9 : i; };
  // The first task (usually the daily review) stays first: due cards fade if they wait.
  const [first, ...rest] = tasks; return [first, ...rest.map((x, i) => [x, i]).sort((a, b) => score(a[0]) - score(b[0]) || a[1] - b[1]).map(x => x[0])]; }
function prioSettingsHTML(){ const p = S.settings.prio || [];
  return `<div class="stack" style="gap:6px"><span class="small muted">Revision priorities (up to two, they go first in your plan)</span><div class="ob-prio">${PRIOS.map(([k, l]) => `<button type="button" data-sprio="${k}" aria-pressed="${p.includes(k)}">${esc(l)}</button>`).join('')}</div></div>`; }
function bindPrioSettings(m){ on(m, '[data-sprio]', 'click', e => { const k = e.currentTarget.dataset.sprio, p = (S.settings.prio || []).slice(), i = p.indexOf(k); if (i >= 0) p.splice(i, 1); else { p.push(k); if (p.length > 2) p.shift(); } S.settings.prio = p; save(); render(); }); }

// ---------- reminders: a repeating event in the student's own calendar ----------
// A web page cannot send notifications when it is closed without a server, so reminders go in the student's calendar,
// where they control and delete them. Nothing is sent by AAA Lab.
const DAYS3 = ['MO','TU','WE','TH','FR','SA','SU'], DAYW = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function remindCfg(){ return Object.assign({ days:['MO','TU','WE','TH','SU'], time:'17:30' }, S.settings.remind || {}); }
function remindHTML(where){ const r = remindCfg(), set = S.settings.remind && S.settings.remind.at;
  return `<div class="stack" style="gap:8px" id="remindBox"><h3>${where === 'start' ? 'Want a reminder to revise?' : 'Revision reminders'}</h3>
    <p class="small muted">Optional. Pick the days and time, and AAA Lab makes a repeating event for your phone's or computer's calendar. Your calendar does the reminding, so you can change or delete it there at any time. AAA Lab never messages you.</p>
    <div class="row" style="gap:6px" role="group" aria-label="Reminder days">${DAYS3.map((d, i) => `<button type="button" class="chipbtn" data-rday="${d}" aria-pressed="${r.days.includes(d)}">${DAYW[i]}</button>`).join('')}</div>
    <div class="row" style="gap:8px"><label class="row small" style="gap:6px">At <input type="time" id="rTime" value="${esc(r.time)}"></label>${!IS_CLAUDE() ? `<button class="btn sm ${where === 'start' ? 'primary' : ''}" id="rIcs" ${r.days.length ? '' : 'disabled'}>Add to my calendar</button>` : r.days.length ? `<a class="btn sm" data-rlink href="${esc(remindGoogle(r))}" target="_blank" rel="noopener">Google Calendar</a><a class="btn sm" data-rlink href="${esc(APP_URL + '#cal=' + r.days.join('.') + '-' + r.time.replace(':', ''))}" target="_blank" rel="noopener">Apple or Outlook</a>` : ''}</div>${IS_CLAUDE() ? '<span class="tiny muted">Google Calendar opens with the event filled in, so just press Save. Apple or Outlook opens the AAA Lab website, which gives you the calendar file.</span>' : ''}
    ${set ? `<span class="tiny muted">Last made ${dayAgo(S.settings.remind.at)}: ${esc(r.days.map(d => DAYW[DAYS3.indexOf(d)]).join(', '))} at ${esc(r.time)}. To stop reminders, delete the event "Revise with AAA Lab" in your calendar.</span>` : ''}</div>`; }
// The next time a chosen day and time comes round.
function remindStart(r){ const [hh, mm] = r.time.split(':').map(Number), d = new Date(); d.setHours(hh, mm, 0, 0); while (!r.days.includes(DAYS3[(d.getDay() + 6) % 7]) || d < new Date()) d.setDate(d.getDate() + 1); return d; }
const icsLocal = (x) => { const p = (n) => String(n).padStart(2, '0'); return `${x.getFullYear()}${p(x.getMonth() + 1)}${p(x.getDate())}T${p(x.getHours())}${p(x.getMinutes())}00`; };
// Claude does not let an app inside it save calendar files, so there the reminder is a link instead.
function remindGoogle(r){ const d = remindStart(r), q = new URLSearchParams({ action:'TEMPLATE', text:'Revise with AAA Lab', details:"Open AAA Lab and do the first step of today's plan: " + APP_URL, dates: icsLocal(d) + '/' + icsLocal(new Date(d.getTime() + 25 * 60000)), recur: 'RRULE:FREQ=WEEKLY;BYDAY=' + r.days.join(','), ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/London' }); return 'https://calendar.google.com/calendar/render?' + q; }
// The website end of that link: #cal=MO.TU-1730 offers the file for those days and time.
function takeCalHash(){ const x = location.hash.match(/^#cal=([A-Z.]+)-(\d\d)(\d\d)$/); if (!x) return null; try { history.replaceState(null, '', location.pathname + location.search + '#home'); } catch(e){} const days = DAYS3.filter(d => x[1].split('.').includes(d)); return days.length && +x[2] < 24 && +x[3] < 60 ? { days, time: x[2] + ':' + x[3] } : null; }
function calDialog(r){ document.getElementById('calDlg')?.remove(); const d = document.createElement('dialog'); d.id = 'calDlg'; d.className = 'card pad-lg'; d.style.cssText = 'max-width:min(420px,92vw);border:1px solid var(--line);color:var(--fg)';
  d.innerHTML = `<div class="stack"><h2>Your revision reminder</h2><p class="small">${esc(r.days.map(x => DAYW[DAYS3.indexOf(x)]).join(', '))} at ${esc(r.time)}</p><p class="small muted">Download the file, then open it to add the event to your calendar.</p><div class="row"><button class="btn primary" id="calGet">Get the calendar file</button><button class="btn ghost" id="calNo">Close</button></div></div>`;
  document.body.appendChild(d); on(d, '#calGet', 'click', () => { saveICS(r); toast('Open the file to add it to your calendar'); d.remove(); }); on(d, '#calNo', 'click', () => d.remove()); d.showModal(); }
function saveICS(r){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([remindICS(r)], { type:'text/calendar' })); a.download = 'aaa-lab-reminder.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
function remindICS(r){
  const pad = (n) => String(n).padStart(2, '0'), d = remindStart(r), loc = icsLocal, end = new Date(d.getTime() + 25 * 60000);
  const z = new Date(), utc = `${z.getUTCFullYear()}${pad(z.getUTCMonth() + 1)}${pad(z.getUTCDate())}T${pad(z.getUTCHours())}${pad(z.getUTCMinutes())}00Z`, url = location.origin + location.pathname;
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AAA Lab//Revision reminder//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:aaalab-remind-${Date.now()}@aaa-lab`,`DTSTAMP:${utc}`,`DTSTART:${loc(d)}`,`DTEND:${loc(end)}`,`RRULE:FREQ=WEEKLY;BYDAY=${r.days.join(',')}`,'SUMMARY:Revise with AAA Lab',`DESCRIPTION:Open AAA Lab and do the first step of today's plan: ${url}`,`URL:${url}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Revise with AAA Lab','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n') + '\r\n';
}
function bindRemind(m){
  on(m, '[data-rday]', 'click', e => { const r = remindCfg(), d = e.currentTarget.dataset.rday, i = r.days.indexOf(d); if (i >= 0) r.days.splice(i, 1); else r.days.push(d); r.days.sort((a, b) => DAYS3.indexOf(a) - DAYS3.indexOf(b)); S.settings.remind = Object.assign({}, S.settings.remind, { days: r.days, time: r.time }); save(); render(); });
  on(m, '#rTime', 'change', e => { S.settings.remind = Object.assign({}, remindCfg(), S.settings.remind && { at: S.settings.remind.at }, { time: e.target.value || '17:30' }); save(); if (IS_CLAUDE()) render(); });
  on(m, '#rIcs', 'click', () => { const r = remindCfg(); if (!r.days.length) return; saveICS(r);
    S.settings.remind = Object.assign({}, r, { at: Date.now() }); save(); track('remind_ics'); toast('Open the file to add it to your calendar'); render(); });
  on(m, '[data-rlink]', 'click', () => { S.settings.remind = Object.assign({}, remindCfg(), { at: Date.now() }); save(); track('remind_ics'); });
}

// ---------- weekly summary and milestones ----------
// Levels are compared with a snapshot taken the first time the app opens each week (kept on this device).
const WK_KEY = 'aaalab.wk', LV_RANK = { n:0, w:1, d:2, s:3 };
const weekNo = (d = dayNum()) => Math.floor((d + 3) / 7); // weeks start on Monday
function wkSnap(){ let o = null; try { o = JSON.parse(localStorage.getItem(WK_KEY) || 'null'); } catch(e){}
  if (!o || o.wk !== weekNo()) { const lv = {}; myTopics().forEach(t => { lv[t.id] = masteryLevel(t.id).k; }); o = { wk: weekNo(), lv, first: !o }; try { localStorage.setItem(WK_KEY, JSON.stringify(o)); } catch(e){} }
  return o; }
function weekStats(from, to){ let c = 0, x = 0, days = 0; for (let d = from; d <= to; d++) { const v = S.days[d]; if (v && ((v.c || 0) + (v.x || 0) + (v.d || 0) > 0)) { days++; c += v.c || 0; x += v.x || 0; } }
  const t0 = dateOf0(from), t1 = dateOf0(to + 1), ms = answerLog().filter(a => a.at >= t0 && a.at < t1), avg = ms.length ? Math.round(ms.reduce((a, b) => a + b.frac, 0) / ms.length * 100) : null;
  return { c, x, days, avg, n: ms.length }; }
function dateOf0(dn){ const d = new Date(dn * DAY); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).getTime(); }
function milestones(){ const log = answerLog(), secure = myTopics().filter(t => masteryLevel(t.id).k === 's').length, learnt = Object.keys(S.cards).length;
  return [
    [learnt >= 100, '100 cards studied', `${Math.min(learnt, 100)}/100 cards studied`],
    [log.length >= 10, '10 answers marked', `${Math.min(log.length, 10)}/10 answers marked`],
    [secure >= 1, 'First topic secure', 'Get a topic to secure'],
    [secure >= 5, '5 topics secure', `${Math.min(secure, 5)}/5 topics secure`],
    [log.filter(a => a.timed).length >= 1, 'First timed answer', 'Answer a question in exam time'],
    [mySubj().some(s => { const ts = liveTopics(s).filter(t => (BYTOPIC[t.id] || []).length); return ts.length && ts.every(t => masteryLevel(t.id).k !== 'n'); }), 'Every topic of a subject started', 'Start every topic in one subject'],
  ]; }
function weeklyHTML(){
  const snap = wkSnap(), dn = dayNum(), mon = weekNo() * 7 - 3, cur = weekStats(mon, dn), prev = weekStats(mon - 7, mon - 1);
  const up = myTopics().map(t => ({ t, a: snap.lv[t.id], b: masteryLevel(t.id).k })).filter(x => x.a && x.a !== 'n' && LV_RANK[x.b] > LV_RANK[x.a]);
  const ms = milestones(), got = ms.filter(x => x[0]), next = ms.find(x => !x[0]);
  const cmp = (a, b) => b == null || a === b ? '' : `<span class="tiny ${a > b ? 'up' : 'dn'}">${a > b ? '▲' : '▼'} ${Math.abs(a - b)}</span>`;
  return `<section class="panel week"><div class="panel-hd"><div><h2>This week</h2><p class="small muted">Since Monday${prev.days ? ', with last week for comparison' : ''}. Days count when you studied at all.${sumT(rangeTime(mon, dn)) >= 60 ? ` You have revised for <b>${hm(sumT(rangeTime(mon, dn)))}</b>.` : ''}</p></div></div>
    <div class="wk-k"><div><b class="mono">${cur.days}</b><span>days studied ${cmp(cur.days, prev.days)}</span></div><div><b class="mono">${cur.c}</b><span>cards ${cmp(cur.c, prev.c)}</span></div><div><b class="mono">${cur.x}</b><span>exam answers ${cmp(cur.x, prev.x)}</span></div><div><b class="mono">${cur.avg == null ? '–' : cur.avg + '%'}</b><span>average mark${cur.avg != null && prev.avg != null ? ' ' + cmp(cur.avg, prev.avg) : ''}</span></div></div>
    ${up.length ? `<p class="small"><b>Moved up a level:</b> ${up.slice(0, 5).map(x => `<a href="#sets" data-topic="${x.t.id}">${esc(x.t.name)}</a> <span class="muted">(${LEVEL_WORD[x.a].toLowerCase()} → ${LEVEL_WORD[x.b].toLowerCase()})</span>`).join(', ')}${up.length > 5 ? ` and ${up.length - 5} more` : ''}</p>` : `<p class="small muted">${snap.first ? 'Topic levels are compared from today, so next week you will see which moved up.' : 'No topic has moved up a level yet this week. Exam questions on a topic move it fastest.'}</p>`}
    <div class="wk-ms">${got.map(x => `<span class="pill good">${ic('check')} ${esc(x[1])}</span>`).join('')}${next ? `<span class="pill neutral">Next: ${esc(next[2])}</span>` : ''}</div></section>`;
}
