// ---------- drawing pad + Claude tutor (inlined into index.html by tools/build.py) ----------
(function(){ const css = `
.pad{border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden}
.pad-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px;border-bottom:1px solid var(--line);background:var(--surface-2)}
@media (max-width:560px){.pad-bar{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.pad-bar::-webkit-scrollbar{display:none}.pad-bar>*{flex:none}.pad-bar [data-pf],.pad-bar [data-pscr]{order:-1}}
.pad-bar .sep{width:1px;align-self:stretch;background:var(--line);margin:0 2px}
.pad-b{min-width:40px;min-height:40px;border-radius:9px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:600 .8rem var(--f-body);display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:0 9px;cursor:pointer}
.pad-b[aria-pressed="true"]{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft);color:var(--accent)}
.pad-b svg{width:18px;height:18px}
select.pad-b{width:auto;min-height:40px}
.pad-dot{width:18px;height:18px;border-radius:50%;display:block}
.pad-wrap{position:relative;width:100%;background:#fff}
.pad-view{display:flex;background:#fff}
.pad-scroll{flex:1;min-width:0;overflow:hidden;position:relative;touch-action:none;overscroll-behavior:contain}
.pad-scroll canvas{display:block;width:100%;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.pad.scrolling .pad-scroll canvas{cursor:grab}
.pad-rail{flex:none;width:26px;position:relative;background:var(--surface-2);border-left:1px solid var(--line);touch-action:none;cursor:grab;user-select:none}
.pad-thumb{position:absolute;left:4px;right:4px;top:0;min-height:40px;border-radius:9px;background:var(--accent);opacity:.5}
.pad-rail.drag .pad-thumb,.pad-rail:hover .pad-thumb{opacity:.8}
.pad-more{display:flex;gap:6px;align-items:center;justify-content:center;padding:6px;border-top:1px dashed var(--line);background:var(--surface-2)}
.pad-more .tiny{flex:1;text-align:center}
.pad.full{position:fixed;inset:0 var(--tutor-r,0px) var(--tutor-b,0px) var(--tutor-l,0px);z-index:80;border-radius:0;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
.pad.full .pad-wrap{flex:1;min-height:0;display:flex;flex-direction:column;background:var(--surface-2)}
.pad.full .pad-view{flex:1;min-height:0;width:100%;max-width:1100px;margin:0 auto}
.pad-box>summary{cursor:pointer;font-weight:600;font-size:.92rem;padding:8px 0;list-style-position:inside}
.pad-img{width:100%;max-width:640px;border:1px solid var(--line);border-radius:10px;background:#fff}
.qimg-grid{display:flex;flex-wrap:wrap;gap:8px}.qimg-th{position:relative;width:96px;height:96px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}.qimg-th img{width:100%;height:100%;object-fit:cover;display:block}.qimg-x{position:absolute;top:4px;right:4px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:17px;line-height:26px;padding:0;cursor:pointer}
.qimg-wrap{position:relative}.qimg-wrap .qimg-full{display:block}.qimg-ink{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:10px}
.hlw.on{background:rgba(255,222,40,.6);box-shadow:0 0 0 1px rgba(255,222,40,.6);border-radius:2px;color:inherit}
.hlx{display:block}
.qtab-wrap{overflow-x:auto;margin:6px 0}.qtab{border-collapse:collapse;white-space:normal;font-variant-numeric:tabular-nums;background:var(--surface,#fff)}.qtab th,.qtab td{border:1px solid var(--line);padding:5px 10px;text-align:left;vertical-align:top}.qtab th{font-weight:600;background:var(--surface-2,#f3f4f8)}
body.hl-on .hlx{cursor:text;user-select:none;-webkit-user-select:none;touch-action:pan-y;outline:2px dashed rgba(230,190,0,.55);outline-offset:4px;border-radius:4px}
body.hl-on .qimg-ink{pointer-events:auto;touch-action:none;cursor:crosshair}
.hl-tog[aria-pressed=true]{background:#ffe45c;border-color:#e6c200;color:#1a1a1a}.hl-clr{display:none}body.hl-on .hl-clr{display:inline-flex}
.qimg-full{width:100%;border:1px solid var(--line);border-radius:10px;background:#fff;display:block}
.tutor-fab{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:40;display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;border:0;background:var(--accent);color:var(--accent-ink);font:700 .92rem var(--f-body);box-shadow:0 6px 20px rgba(20,24,60,.25);cursor:pointer}
.tutor-fab svg{width:18px;height:18px}
@media (min-width:821px){.tutor-fab{bottom:24px}}
body.setup .tutor-fab{display:none}
.tutor{position:fixed;z-index:85;right:0;top:0;bottom:0;width:min(460px,100vw);background:var(--surface);border-left:1px solid var(--line);box-shadow:-8px 0 30px rgba(20,24,40,.12);display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}

.tutor-hd{display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid var(--line);cursor:grab;touch-action:none;user-select:none}
.tutor-hd button{cursor:pointer}
.tutor.float{border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px rgba(20,24,40,.28);resize:both;overflow:hidden;min-width:300px;min-height:260px;padding:0}
.tutor.sheet{top:auto;left:0;right:0;width:100vw;border-left:0;border-top:1px solid var(--line);border-radius:16px 16px 0 0;box-shadow:0 -10px 30px rgba(20,24,40,.18)}
.tutor.sheet .tutor-hd{cursor:ns-resize}
.tutor.sheet .tutor-hd::before{content:"";position:absolute;left:50%;top:5px;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:var(--line)}
.tutor.sheet .tutor-hd{position:relative;padding-top:14px}
.tutor-grip{position:absolute;left:-4px;top:0;bottom:0;width:8px;cursor:ew-resize;touch-action:none}
.tutor.left .tutor-grip{left:auto;right:-4px}
.tutor.left{right:auto;left:0;border-left:0;border-right:1px solid var(--line)}
.tutor-in textarea{min-height:52px}
.tutor-hd h3{margin:0;flex:1}
.tutor-ctx{padding:8px 14px;border-bottom:1px solid var(--line);background:var(--surface-2);font-size:.82rem;color:var(--muted)}
.tutor-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.tmsg{max-width:92%;padding:10px 13px;border-radius:14px;line-height:1.55;font-size:.93rem;overflow-wrap:anywhere}
.tmsg.u{align-self:flex-end;background:var(--accent);color:var(--accent-ink);border-bottom-right-radius:4px;white-space:pre-wrap}
.tmsg.a{align-self:flex-start;background:var(--surface-2);border:1px solid var(--line);border-bottom-left-radius:4px}
.tmsg.a p{margin:0 0 8px}.tmsg.a p:last-child{margin:0}.tmsg.a ul{margin:4px 0 8px;padding-left:18px}
.tmsg.w{align-self:center;max-width:100%;background:none;border:1px dashed var(--line);color:var(--muted);font-size:.78rem;padding:3px 10px;border-radius:999px}
.twatch{padding:8px 14px;border-bottom:1px solid var(--line);font-size:.8rem;color:var(--muted);gap:10px;flex-wrap:nowrap}
.tutor.watching .tutor-in textarea{min-height:42px}
.tutor.watching .tutor-in{padding:8px 10px;gap:6px}
.twatch.on{background:var(--accent-soft);color:var(--fg)}
.twatch .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--faint);margin-right:6px;vertical-align:1px}
.tmode{display:flex;gap:4px;padding:8px 14px 0}.tmode button{flex:1;min-height:34px;border-radius:9px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:600 .8rem var(--f-body);cursor:pointer}.tmode button[aria-pressed="true"]{border-color:var(--accent);background:var(--accent-soft);color:var(--accent)}
.twatch.on .dot{background:var(--good,#2a9d5c);animation:twp 1.6s ease-in-out infinite}
@keyframes twp{50%{opacity:.35}}
.tmsg img{max-width:100%;border-radius:8px;margin-top:6px;background:#fff;display:block}
.tutor-in{border-top:1px solid var(--line);padding:10px;display:flex;flex-direction:column;gap:8px;max-height:70vh;overflow-y:auto}
.tutor-in textarea{min-height:64px;max-height:160px}
.tmist{display:flex;flex-direction:column;gap:8px}
.tmist button{text-align:left;padding:10px 12px;border:1px solid var(--line);border-radius:11px;background:var(--surface);color:var(--fg);font:inherit;cursor:pointer}
.tmist button:hover{border-color:var(--accent)}

/* tutor v2 */
.tutor{background:var(--surface);border-left:1px solid var(--line);box-shadow:-20px 0 50px -30px rgba(0,0,0,.35)}
.tutor-hd{padding:12px 14px;gap:8px;border-bottom:1px solid var(--line)}
.tutor-hd h3{font-size:1.02rem;display:flex;align-items:center;gap:8px}
.t-av{width:28px;height:28px;border-radius:8px;background:var(--accent);color:var(--accent-ink);display:inline-grid;place-items:center;flex:none}
.t-av svg{width:16px;height:16px}
.tutor-ctx{background:var(--surface);border-bottom:0;padding:10px 14px 0;color:var(--muted)}
.tmode{padding:10px 14px 0;gap:6px}
.tmode button{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:8px 10px;min-height:48px;border-radius:10px;text-align:left;font:600 .84rem var(--f-body)}
.tmode button small{font-weight:500;font-size:.7rem;color:var(--muted)}
.tmode button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
.tmode button[aria-pressed="true"] small{color:inherit;opacity:.75}
.tmode button[data-tmode="live"][aria-pressed="true"]{background:var(--hot);border-color:var(--hot);color:#fff}
.twatch{border-bottom:1px solid var(--line);padding:8px 14px 10px;font-size:.78rem}
.twatch.on{background:transparent}
.tcard{margin:10px 14px 0;border:1px solid var(--line);border-radius:12px;background:var(--surface-2);font-size:.82rem}
.tcard summary{cursor:pointer;padding:9px 12px;display:flex;gap:8px;align-items:center;list-style:none;font-weight:600}
.tcard summary::-webkit-details-marker{display:none}
.tcard summary .tiny{margin-left:auto;font-weight:500}
.tcard .tc-b{padding:0 12px 10px;display:flex;flex-direction:column;gap:6px;color:var(--fg)}
.tcard .tc-q{white-space:pre-line;max-height:160px;overflow:auto;line-height:1.5}
.tcard .tc-f{color:var(--warn);font-weight:600}
.tutor-log{padding:16px 14px;gap:14px}
.tmsg{font-size:.94rem;line-height:1.6}
.tmsg.a{background:transparent;border:0;padding:0 2px;max-width:100%}
.tmsg.a::before{content:"Claude";display:block;font-size:.72rem;font-weight:700;color:var(--muted);margin-bottom:3px}
.tmsg.u{border-radius:14px 14px 4px 14px}
.tutor-log .row .btn.sm{border-radius:999px}
.tutor-in{background:var(--surface);padding:10px 12px 12px}
.tutor-in textarea{border-radius:12px;background:var(--surface-2)}
.tutor.sheet .twatch,.tutor.sheet .tmode small{display:none}.tutor.sheet .tmode button{min-height:38px;align-items:center}.tutor.sheet.qctx .tutor-ctx{display:none}.tutor.sheet .tutor-ctx{padding-top:6px}
/* tutor v3: each mode has its own colour, carried through the panel */
.tutor{--tmc:var(--accent)}
.tutor[data-tm="hint"]{--tmc:#b86e00}.tutor[data-tm="examiner"]{--tmc:#2747a8}.tutor[data-tm="live"]{--tmc:var(--hot)}
:root[data-theme="dark"] .tutor[data-tm="hint"]{--tmc:#e8a73c}:root[data-theme="dark"] .tutor[data-tm="examiner"]{--tmc:#8aa6ff}
.tutor[data-tm] .tutor-hd{box-shadow:inset 0 3px 0 var(--tmc)}
.tutor[data-tm] .t-av{background:var(--tmc);color:#fff}
.tmode .tm-l{display:flex;align-items:center;gap:7px}
.tmode .tm-l i{width:9px;height:9px;border-radius:50%;flex:none}
.tmode [data-tmode="hint"] .tm-l i{background:#b86e00}.tmode [data-tmode="examiner"] .tm-l i{background:#2747a8}.tmode [data-tmode="live"] .tm-l i{background:var(--hot)}
.tmode button{border:1.5px solid var(--line)}
.tmode button[aria-pressed="true"],.tmode button[data-tmode="live"][aria-pressed="true"]{background:color-mix(in srgb,var(--tmc) 12%,var(--surface));border-color:var(--tmc);color:var(--fg)}
.tmode button[aria-pressed="true"] small{color:var(--muted);opacity:1}
.tmode button[aria-pressed="true"] .tm-l{color:var(--tmc)}
.tutor[data-tm] .twatch{border-left:3px solid var(--tmc);margin:8px 14px 0;padding:6px 10px;border-bottom:0;border-radius:0 8px 8px 0;background:color-mix(in srgb,var(--tmc) 7%,var(--surface));color:var(--fg)}
.tutor[data-tm] .tmsg.a::before{color:var(--tmc)}
.tutor[data-tm="hint"] .tmsg.a::before{content:"Claude · Hint"}.tutor[data-tm="examiner"] .tmsg.a::before{content:"Claude · Examiner"}.tutor[data-tm="live"] .tmsg.a::before{content:"Claude · Live"}
.tutor[data-tm] .tutor-log .row .btn.sm:not(.ghost){border-color:color-mix(in srgb,var(--tmc) 45%,var(--line))}
.tmsg.a strong{color:var(--fg)}
.tmsg.a{color:var(--fg)}
.tutor-ctx{color:var(--muted);font-size:.84rem}
.tutor-fab{background:var(--accent);color:var(--accent-ink);box-shadow:0 10px 28px -8px rgba(0,0,0,.45)}
/* phones and tablets: the button sits in the top bar, where it can never cover another button */
@media (max-width:820px){.top .tutor-fab{position:static;box-shadow:none;padding:8px 13px;font-size:.85rem;min-height:40px;flex:none}.top .tutor-fab svg{width:17px;height:17px}}
.tutor-fab i{font-style:normal;white-space:pre}@media (max-width:480px){.top .tutor-fab i{display:none}}
`; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); })();

// ----- drawing pad -----
// Strokes are stored in coordinates relative to the pad width (0..1 across, 0..h down), so the drawing survives resizing.
// The pad is a window onto a long page, like an exercise book: you write in the window and scroll the page inside it
// (two fingers, the bar on the right, the arrows, or a mouse wheel). h is how far down the page reaches, as a fraction of its width;
// the page always runs at least a screen past your lowest ink and grows as you scroll towards the end.
const PAD_KEY = 'aaalab.pads', PAD_COLORS = [['#16181f','Black'],['#1f4fd6','Blue'],['#d02b2b','Red'],['#11834a','Green']];
const PADS = {};
function padStore(){ try { return JSON.parse(localStorage.getItem(PAD_KEY) || '{}'); } catch(e){ return {}; } }
function padGet(key){ if (!PADS[key]) { const saved = padStore()[key]; PADS[key] = { strokes: saved ? saved.s : [], tpl: saved ? saved.t : 'blank', h: saved && saved.h || 0, tool:'pen', color:PAD_COLORS[0][0], size:'m', undo:[], full:false, penSeen:false }; } return PADS[key]; }
function padPersist(key){ const p = PADS[key]; if (!p) return; try { const all = padStore(); if (p.strokes.length) all[key] = { s:p.strokes, t:p.tpl, h:p.h || undefined, at:Date.now() }; else delete all[key]; const keys = Object.keys(all).sort((a,b)=>(all[b].at||0)-(all[a].at||0)); keys.slice(25).forEach(k=>delete all[k]); localStorage.setItem(PAD_KEY, JSON.stringify(all)); } catch(e){} }
function padHasInk(key){ const p = PADS[key] || (padStore()[key] ? padGet(key) : null); return !!(p && p.strokes.length); }
function padClear(key){ const p = padGet(key); p.strokes = []; p.undo = []; p.tplSet = false; p.open = false; p.h = 0; p.sy = 0; if (p.full) { p.full = false; document.body.style.overflow = ""; } padPersist(key); }
const PAD_MAXH = 40;
const padDefH = () => (window.innerWidth || 800) < 700 ? 1.35 : 0.9;
// Lowest point with ink on it, in pad units.
function padInkBottom(p){ let b = 0; for (const s of p.strokes) for (let i = 1; i < s.p.length; i += 2) b = Math.max(b, s.p[i] + s.w); return b; }
// The page height with ink on it: at least the default, and always below the lowest ink.
function padH(p){ return Math.min(PAD_MAXH + 0.5, Math.max(p.h || 0, padDefH(), padInkBottom(p) + 0.1)); }
const PAD_TPL = [['blank','Plain'],['grid','Squared'],['axes','Axes']];
const PAD_SVG = {
  pen:'<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/>', line:'<path d="M5 19L19 5"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="5" r="1.6"/>',
  erase:'<path d="M8 20h12M5 15l8-8 6 6-6 6H9z"/>', undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>',
  hand:'<path d="M12 3v18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3"/>', full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', shrink:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'
};
const padIc = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PAD_SVG[k]}</svg>`;
function padHTML(key){
  const p = padGet(key);
  return `<div class="pad${p.full?' full':''}${p.scrollMode?' scrolling':''}" data-pad="${esc(key)}"><div class="pad-bar" role="toolbar" aria-label="Drawing tools">
    <button type="button" class="pad-b" data-pt="pen" aria-pressed="${p.tool==='pen'}" title="Pen">${padIc('pen')}</button>
    <button type="button" class="pad-b" data-pt="line" aria-pressed="${p.tool==='line'}" title="Straight line">${padIc('line')}</button>
    <button type="button" class="pad-b" data-pt="erase" aria-pressed="${p.tool==='erase'}" title="Eraser">${padIc('erase')}</button>
    <span class="sep"></span>
    ${PAD_COLORS.map(([c,n])=>`<button type="button" class="pad-b" data-pc="${c}" aria-pressed="${p.color===c && p.tool!=='erase'}" title="${n}" aria-label="${n} ink"><span class="pad-dot" style="background:${c}"></span></button>`).join('')}
    <button type="button" class="pad-b" data-ps title="Pen size">${p.size==='s'?'Thin':p.size==='l'?'Thick':'Medium'}</button>
    <span class="sep"></span>
    <select class="pad-b" data-ptpl aria-label="Paper" style="padding:0 6px">${PAD_TPL.map(([k,l])=>`<option value="${k}" ${p.tpl===k?'selected':''}>${l}</option>`).join('')}</select>
    <button type="button" class="pad-b" data-pu title="Undo" aria-label="Undo">${padIc('undo')}</button>
    <button type="button" class="pad-b" data-pclr title="Clear the page">Clear</button>
    <span style="flex:1"></span>
    ${!(window.claude && window.claude.use) ? `<button type="button" class="pad-b" data-psave title="Save as a picture">Save image</button>` : ''}
    <button type="button" class="pad-b" data-pscr aria-pressed="${!!p.scrollMode}" title="Scroll mode: one finger moves the page instead of drawing">${padIc('hand')} Scroll</button>
    <button type="button" class="pad-b" data-pf title="${p.full?'Exit full screen':'Full screen'}" aria-label="${p.full?'Exit full screen':'Full screen'}">${padIc(p.full?'shrink':'full')}</button>
  </div><div class="pad-wrap"><div class="pad-view"><div class="pad-scroll"><canvas aria-label="Drawing area. Draw with your finger, a stylus or a mouse. Move down the page with two fingers, the Scroll button or the bar on the right."></canvas></div><div class="pad-rail" title="Drag to move down the page"><div class="pad-thumb"></div></div></div>
    <div class="pad-more"><button type="button" class="pad-b" data-pup title="Up the page" aria-label="Up the page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><span class="tiny muted" data-pinfo>Two fingers, Scroll or the side bar move the page</span><button type="button" class="pad-b" data-pdown title="Down the page" aria-label="Down the page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div></div></div>`;
}
// Paints the page from y0 to y1 (in pixels; the whole page when left out). The pad on screen paints only the part in view.
const PAD_BOX = new WeakMap();
function padBox(s){ let b = PAD_BOX.get(s); if (!b) { let lo = Infinity, hi = -Infinity; for (let i = 1; i < s.p.length; i += 2) { lo = Math.min(lo, s.p[i]); hi = Math.max(hi, s.p[i]); } b = [lo - s.w, hi + s.w]; PAD_BOX.set(s, b); } return b; }
function padPaint(ctx, p, W, H, y0, y1){
  H = H || W * padH(p); const A = Math.min(H, W * 0.75); // the axes keep their usual size at the top of a tall page
  y0 = Math.max(0, y0 || 0); y1 = Math.min(H, y1 == null ? H : y1);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, y0, W, y1 - y0);
  if (p.tpl === 'grid') { ctx.strokeStyle = '#d5def0'; ctx.lineWidth = Math.max(1, W/1000); const g = W/24; ctx.beginPath(); for (let x = g; x < W; x += g) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); } for (let y = Math.max(g, Math.floor(y0 / g) * g); y < y1 + g; y += g) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke(); }
  if (p.tpl === 'axes' && y0 < A) { const ox = W*0.1, oy = A*0.88, tx = W*0.94, ty = A*0.07, a = W*0.015; ctx.strokeStyle = '#2b2f3a'; ctx.lineWidth = W/450; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ox, ty); ctx.lineTo(ox, oy); ctx.lineTo(tx, oy); ctx.moveTo(ox-a, ty+a*1.4); ctx.lineTo(ox, ty); ctx.lineTo(ox+a, ty+a*1.4); ctx.moveTo(tx-a*1.4, oy-a); ctx.lineTo(tx, oy); ctx.lineTo(tx-a*1.4, oy+a); ctx.stroke(); ctx.fillStyle = '#2b2f3a'; ctx.font = `${Math.round(W/40)}px Inter, sans-serif`; ctx.fillText('O', ox - W*0.035, oy + W*0.03); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of p.strokes) { const b = padBox(s); if (b[1] * W < y0 || b[0] * W > y1) continue; padStroke(ctx, s, W); }
}
function padStroke(ctx, s, W){
  const pts = s.p; if (!pts.length) return;
  ctx.strokeStyle = s.c; ctx.lineWidth = s.w * W; ctx.beginPath(); ctx.moveTo(pts[0]*W, pts[1]*W);
  if (pts.length === 2) { ctx.lineTo(pts[0]*W + 0.01, pts[1]*W); }
  else if (s.l) ctx.lineTo(pts[2]*W, pts[3]*W);
  else { for (let i = 2; i < pts.length - 2; i += 2) { const mx = (pts[i]+pts[i+2])/2*W, my = (pts[i+1]+pts[i+3])/2*W; ctx.quadraticCurveTo(pts[i]*W, pts[i+1]*W, mx, my); } ctx.lineTo(pts[pts.length-2]*W, pts[pts.length-1]*W); }
  ctx.stroke();
}
function bindPad(root, key, onChange){
  const el = root.querySelector(`.pad[data-pad="${CSS.escape(key)}"]`); if (!el) return;
  const p = padGet(key), cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
  const sc = el.querySelector('.pad-scroll'), rail = el.querySelector('.pad-rail'), thumb = el.querySelector('.pad-thumb');
  // The pad scrolls itself (no browser scrolling inside it), so it behaves the same on iPhone, Android and desktop.
  // W: page width in pixels. V: height of the window onto the page. page: page height in pad units. oy: how far down the page the window is, in pixels.
  let W = 0, V = 0, page = 0, dpr = 1, oy = 0, cur = null, raf = 0, glide = 0;
  const inTutor = !!el.closest('.tutor');
  // On a phone the window fills nearly the whole screen below the toolbar, so you write on a full page and scroll on down.
  const winH = (w) => { if (p.full) return sc.clientHeight; const ih = window.innerHeight || 700;
    if (inTutor) return Math.round(Math.max(200, ih * 0.42));
    if ((window.innerWidth || 800) < 700) return Math.round(Math.max(260, ih - 190));
    return Math.round(Math.max(260, Math.min(w * 0.9, ih * 0.7))); };
  // The page always runs at least most of a window past the lowest ink, and is at least three windows long.
  const pageNeed = () => Math.min(PAD_MAXH, Math.max(p.h || 0, padInkBottom(p) + (V / W) * 0.9, (V / W) * 3));
  // How far scrolling can stretch the page: four windows past your lowest ink, so the bar on the right stays useful.
  const reach = () => Math.min(PAD_MAXH, Math.max(padInkBottom(p), 0) + (V / W) * 4);
  const maxY = () => Math.max(0, page * W - V);
  const thumbPos = () => { const H = page * W, r = rail.clientHeight; if (!H || !r) return; const th = Math.max(40, r * Math.min(1, V / H)); thumb.style.height = th + 'px'; thumb.style.transform = `translateY(${(r - th) * (H > V ? oy / (H - V) : 0)}px)`; };
  const draw = () => { raf = 0; if (!W) return; ctx.setTransform(dpr, 0, 0, dpr, 0, -oy * dpr); padPaint(ctx, p, W, page * W, oy, oy + V); if (cur && !cur.erase) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; padStroke(ctx, cur, W); } thumbPos(); };
  const later = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const regrow = () => { page = Math.max(pageNeed(), V / W); };
  // Moves the window to y (pixels down the page). Returns how much of the move could not happen (at the top or bottom).
  const scrollTo = (y) => { if (!W) return 0;
    if (y + V > page * W - V * 0.6 && page < reach()) { p.h = Math.min(reach(), Math.max(page, (y + V) / W) + (V / W) * 2); regrow(); padPersist(key); } // more page appears as you near the end
    const ny = Math.max(0, Math.min(maxY(), y)), left = y - ny; if (ny !== oy) { oy = ny; p.sy = oy / W; later(); } return left; };
  const layout = () => { const w = sc.clientWidth; if (!w) return; W = w; if (!p.full) sc.style.height = winH(W) + 'px'; V = sc.clientHeight || winH(W); regrow();
    cv.style.height = V + 'px'; dpr = Math.min(3, window.devicePixelRatio || 1); const cw = Math.round(W * dpr), ch = Math.round(V * dpr); if (cv.width !== cw) cv.width = cw; if (cv.height !== ch) cv.height = ch;
    oy = Math.max(0, Math.min(maxY(), (p.sy || 0) * W)); draw(); };
  let lastW = 0, lastHt = 0;
  const ro = new ResizeObserver(() => { const w = sc.clientWidth, h = p.full ? sc.clientHeight : window.innerHeight; if (w === lastW && h === lastHt) return; lastW = w; lastHt = h; layout(); });
  ro.observe(sc); if (p.full) ro.observe(el);
  // The page around the pad, so a scroll that reaches the pad's top or bottom carries on moving the page.
  const outer = () => { for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) { const o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight) return n; } return document.scrollingElement || document.documentElement; };
  const spill = (d) => { if (!d || p.full) return; const o = outer(); o.scrollTop += d; };
  const stopGlide = () => { if (glide) cancelAnimationFrame(glide); glide = 0; };
  const animateTo = (y) => { stopGlide(); const from = oy, t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / 260), e = 1 - Math.pow(1 - k, 3); scrollTo(from + (y - from) * e); glide = k < 1 ? requestAnimationFrame(step) : 0; }; glide = requestAnimationFrame(step); };
  const fling = (v) => { stopGlide(); let last = performance.now(); const step = (t) => { const dt = t - last; last = t; v *= Math.pow(0.95, dt / 16); if (Math.abs(v) < 0.05) { glide = 0; return; } scrollTo(oy + v * dt); glide = requestAnimationFrame(step); }; glide = requestAnimationFrame(step); };
  // Mouse wheel and trackpad.
  sc.addEventListener('wheel', e => { if (cur) { e.preventDefault(); return; } const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * V : e.deltaY; const left = scrollTo(oy + d); if (Math.abs(left) < Math.abs(d)) e.preventDefault(); }, { passive:false });
  // The bar on the right: drag it, or tap where you want to go.
  let railDrag = null;
  const railTo = (cy) => { const r = rail.getBoundingClientRect(), th = thumb.offsetHeight; const f = Math.max(0, Math.min(1, (cy - r.top - railDrag.grab - th / 2) / Math.max(1, r.height - th))); scrollTo(f * maxY()); };
  const railStart = (cy) => { stopGlide(); rail.classList.add('drag'); const tb = thumb.getBoundingClientRect(); railDrag = { grab: (cy >= tb.top && cy <= tb.bottom) ? cy - (tb.top + tb.height / 2) : 0 }; if (!railDrag.grab) railTo(cy); };
  const railEnd = () => { railDrag = null; rail.classList.remove('drag'); };
  rail.addEventListener('touchstart', e => { e.preventDefault(); railStart(e.touches[0].clientY); }, { passive:false });
  rail.addEventListener('touchmove', e => { e.preventDefault(); if (railDrag) railTo(e.touches[0].clientY); }, { passive:false });
  rail.addEventListener('touchend', railEnd); rail.addEventListener('touchcancel', railEnd);
  rail.addEventListener('mousedown', e => { e.preventDefault(); railStart(e.clientY); const mv = ev => railDrag && railTo(ev.clientY); const up = () => { railEnd(); removeEventListener('mousemove', mv); removeEventListener('mouseup', up); }; addEventListener('mousemove', mv); addEventListener('mouseup', up); });
  el.querySelector('[data-pup]').addEventListener('click', () => animateTo(oy - V * 0.8));
  el.querySelector('[data-pdown]').addEventListener('click', () => { if (oy >= maxY() - 2) { if (page >= PAD_MAXH) { toast('That is as long as the page goes'); return; } p.h = Math.min(PAD_MAXH, page + (V / W) * 2); regrow(); padPersist(key); } animateTo(oy + V * 0.8); });
  const pos = (cx, cy) => { const r = cv.getBoundingClientRect(); return [ (cx - r.left) / r.width, (cy - r.top + oy) / r.width ]; };
  const widths = { s:0.0028, m:0.0045, l:0.008 };
  const snap = () => { p.undo.push(JSON.stringify(p.strokes)); if (p.undo.length > 60) p.undo.shift(); };
  const eraseAt = ([x, y]) => { const rad = 0.018; const keep = p.strokes.filter(s => { for (let i = 0; i < s.p.length; i += 2) if (Math.hypot(s.p[i]-x, s.p[i+1]-y) < rad + s.w) return false; if (s.l) { const [x1,y1,x2,y2] = s.p; const dx = x2-x1, dy = y2-y1, L = dx*dx+dy*dy || 1; const t = Math.max(0, Math.min(1, ((x-x1)*dx+(y-y1)*dy)/L)); if (Math.hypot(x1+t*dx-x, y1+t*dy-y) < rad + s.w) return false; } return true; }); if (keep.length !== p.strokes.length) { p.strokes = keep; draw(); } };
  // A stroke: begin, add points, finish. Used by fingers (touch events) and by a stylus or mouse (pointer events).
  const begin = (pt, pen, pressure) => { stopGlide(); snap(); if (p.tool === 'erase') { cur = { erase:true }; eraseAt(pt); return; }
    cur = { c:p.color, w:widths[p.size] * (pen && pressure ? 0.6 + pressure * 0.8 : 1), p:[pt[0], pt[1]], l: p.tool === 'line' }; draw(); };
  const extend = (pts) => { if (!cur) return; if (cur.erase) { pts.forEach(eraseAt); return; } if (cur.l) { const pt = pts[pts.length-1]; cur.p = [cur.p[0], cur.p[1], pt[0], pt[1]]; draw(); return; }
    for (const pt of pts) { const n = cur.p.length; if (Math.hypot(pt[0]-cur.p[n-2], pt[1]-cur.p[n-1]) > 0.0015) cur.p.push(pt[0], pt[1]); } draw(); };
  const finish = () => { if (!cur) return; if (!cur.erase) { cur.p = cur.p.map(v => Math.round(v * 10000) / 10000); cur.w = Math.round(cur.w * 100000) / 100000; p.strokes.push(cur); } else if (p.undo.length && p.undo[p.undo.length-1] === JSON.stringify(p.strokes)) p.undo.pop(); cur = null;
    regrow(); draw(); padPersist(key); onChange && onChange(); };
  const abandon = () => { if (!cur) return; if (p.undo.length) p.strokes = JSON.parse(p.undo.pop()); cur = null; draw(); };
  // Fingers. One finger draws (or scrolls, in Scroll mode or once a stylus has been used); two fingers always scroll.
  let pan = null, penUntil = 0; // some phones also send a stylus as touches: ignore those while the stylus is down
  const avgY = (ts) => { let y = 0; for (const t of ts) y += t.clientY; return y / ts.length; };
  const fingers = (e) => [...e.touches].filter(t => t.touchType !== 'stylus');
  sc.addEventListener('touchstart', e => {
    if ([...e.changedTouches].some(t => t.touchType === 'stylus') || performance.now() < penUntil) return; // the stylus draws through pointer events
    const fs = fingers(e); if (!fs.length) return; e.preventDefault(); stopGlide();
    if (fs.length >= 2 || p.scrollMode || p.penSeen) { abandon(); pan = { y: avgY(fs), n: fs.length, v: 0, t: performance.now() }; return; }
    pan = null; const t = fs[0]; begin(pos(t.clientX, t.clientY), false, 0);
  }, { passive:false });
  sc.addEventListener('touchmove', e => {
    if (performance.now() < penUntil) { e.preventDefault(); return; }
    const fs = fingers(e); if (!fs.length) return; e.preventDefault();
    if (pan) { if (fs.length !== pan.n) { pan.y = avgY(fs); pan.n = fs.length; return; } const y = avgY(fs), dy = y - pan.y, now = performance.now(); pan.y = y;
      const left = scrollTo(oy - dy); spill(left); pan.v = pan.v * 0.6 + (-dy / Math.max(1, now - pan.t)) * 0.4; pan.t = now; return; }
    if (fs.length === 1) extend([...e.changedTouches].filter(t => t.touchType !== 'stylus').map(t => pos(t.clientX, t.clientY)));
  }, { passive:false });
  const touchEnd = (e) => { if (performance.now() < penUntil) return; const fs = fingers(e);
    if (pan) { if (!fs.length) { const v = pan.v, fresh = performance.now() - pan.t < 80; pan = null; if (fresh && Math.abs(v) > 0.3) fling(v); } else { pan.y = avgY(fs); pan.n = fs.length; } return; }
    if (!fs.length) finish(); };
  sc.addEventListener('touchend', touchEnd); sc.addEventListener('touchcancel', e => { if (pan) { if (!fingers(e).length) pan = null; return; } finish(); });
  // Stylus and mouse.
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return; // fingers are handled above
    if (e.pointerType === 'pen') { p.penSeen = true; penUntil = Infinity; }
    if (e.button > 0) return;
    if (p.scrollMode && e.pointerType === 'mouse') { e.preventDefault(); stopGlide(); const sy = e.clientY, so = oy; const mv = ev => scrollTo(so - (ev.clientY - sy)); const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); return; }
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch(_){}
    begin(pos(e.clientX, e.clientY), e.pointerType === 'pen', e.pressure);
  });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !cur) return; e.preventDefault(); const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; extend((evs.length ? evs : [e]).map(ev => pos(ev.clientX, ev.clientY))); });
  const pend = (e) => { if (e.pointerType === 'touch') return; if (e.pointerType === 'pen') penUntil = performance.now() + 300; finish(); };
  cv.addEventListener('pointerup', pend); cv.addEventListener('pointercancel', pend); cv.addEventListener('lostpointercapture', pend);
  const rerender = () => { const box = document.createElement('div'); box.innerHTML = padHTML(key); const fresh = box.firstElementChild; ro.disconnect(); el.replaceWith(fresh); bindPad(fresh.parentElement, key, onChange); };
  el.querySelectorAll('[data-pt]').forEach(b => b.addEventListener('click', () => { p.tool = b.dataset.pt; rerender(); }));
  el.querySelectorAll('[data-pc]').forEach(b => b.addEventListener('click', () => { p.color = b.dataset.pc; if (p.tool === 'erase') p.tool = 'pen'; rerender(); }));
  el.querySelector('[data-ps]').addEventListener('click', () => { p.size = p.size === 's' ? 'm' : p.size === 'm' ? 'l' : 's'; rerender(); });
  el.querySelector('[data-ptpl]').addEventListener('change', e => { p.tpl = e.target.value; p.tplSet = true; draw(); padPersist(key); });
  el.querySelector('[data-pu]').addEventListener('click', () => { if (!p.undo.length) return; p.strokes = JSON.parse(p.undo.pop()); regrow(); draw(); padPersist(key); onChange && onChange(); });
  el.querySelector('[data-pclr]').addEventListener('click', () => { if (!p.strokes.length) return; snap(); p.strokes = []; p.h = 0; p.sy = 0; layout(); padPersist(key); onChange && onChange(); toast('Page cleared. Undo brings it back.'); });
  el.querySelector('[data-pscr]').addEventListener('click', () => { p.scrollMode = !p.scrollMode; rerender(); toast(p.scrollMode ? 'Scroll mode: one finger moves the page. Tap Scroll again to write.' : 'Writing mode'); });
  el.querySelector('[data-pf]').addEventListener('click', () => { p.full = !p.full; document.body.style.overflow = p.full ? 'hidden' : ''; rerender(); });
  const sv = el.querySelector('[data-psave]'); if (sv) sv.addEventListener('click', async () => { const b = await padBlob(key); if (!b) { toast('Draw something first'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'aaa-lab-drawing.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href), 4000); });
}
// The picture Claude sees: the whole page down to just below the lowest ink, never shorter than the old 4:3 page.
function padCanvas(key, w = 1200){ const p = padGet(key); const h = Math.min(padH(p), Math.max(0.75, padInkBottom(p) + 0.06)); if (w * h > 6000) w = Math.floor(6000 / h); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * h); padPaint(c.getContext('2d'), p, w, c.height); return c; }
function padDataURL(key, w = 900){ return padHasInk(key) ? padCanvas(key, w).toDataURL('image/png') : ''; }
function padBlob(key){ if (!padHasInk(key)) return Promise.resolve(null); return new Promise(res => padCanvas(key).toBlob(b => res(b), 'image/png')); }
// The pad inside a <details>, for answer screens. Remembers whether it was opened.
function padBoxHTML(key, label, tpl){ const pp = padGet(key); if (tpl && !pp.strokes.length && !pp.tplSet) pp.tpl = tpl; const open = padHasInk(key) || (PADS[key] && PADS[key].open); return `<details class="pad-box" data-padbox="${esc(key)}" ${open?'open':''}><summary>${esc(label || 'Draw a graph or show your working')}</summary>${padHTML(key)}<p class="tiny muted" style="margin:6px 0 0">${claudeSees() ? 'Claude sees this drawing when it marks your answer or when you ask the tutor.' : 'Works with a finger, a stylus or a mouse. In the Claude version, Claude reads and marks your drawing.'}</p></details>`; }
function bindPadBox(m, key, onChange){ const d = m.querySelector(`[data-padbox="${CSS.escape(key)}"]`); if (!d) return; d.addEventListener('toggle', () => { padGet(key).open = d.open; }); bindPad(d, key, onChange); }
function padShowHTML(key, label){ const u = padDataURL(key); return u ? `<div class="stack" style="gap:6px"><span class="small muted">${esc(label || 'Your drawing')}</span><img class="pad-img" src="${u}" alt="Your drawing"></div>` : ''; }

// ----- asking Claude, with or without images -----
let CAN_IMG = null;
async function claudeImages(){ if (CAN_IMG !== null) return CAN_IMG; try { CAN_IMG = !!(SAMPLE && !SAMPLE.offline && SAMPLE.limits && (await SAMPLE.limits()).images); } catch(e){ CAN_IMG = false; } if (SAMPLE && SAMPLE.offline) CAN_IMG = !!getKey(); return CAN_IMG; }
function claudeSees(){ return !!(SAMPLE && ((!SAMPLE.offline && CAN_IMG !== false) || (SAMPLE.offline && getKey()))); }
const asText = (r) => typeof r === 'string' ? r : (r && r.text) || '';
// Marks with Claude and includes the student's drawing when there is one.
async function markWithDrawing(prompt, padKey, opts = {}){
  const blob = padKey ? await padBlob(padKey) : null;
  const qi = opts.qImages || []; // photos or screenshots of the question itself, sent before the drawing
  if (!blob && !qi.length) return SAMPLE.json(prompt, opts);
  const notes = [];
  if (qi.length) notes.push(`The question itself is attached as ${qi.length > 1 ? qi.length + ' images (screenshots or photos, in order)' : 'an image (a screenshot or photo)'}${blob ? ', before the drawing' : ''}. Read all of it, including any source, extract, data, table or figure, and mark against that.`);
  if (blob) notes.push(`The student also drew part of the answer by hand (a diagram, graph or working). It is attached as ${qi.length ? 'the last image' : 'an image'}: mark it as part of the answer, for example correct, labelled axes and curves, shifts and new equilibria, or method steps.`);
  const note = '\n\n' + notes.join('\n');
  if (SAMPLE.offline && !getKey()) return SAMPLE.json(prompt, Object.assign({}, opts, { handoffText: (opts.handoffText || 'Give me: the mark out of the total, the level, what earned credit, and exactly what I should add or change to get more marks. Address me as "you".') + (qi.length ? ` The question is in ${qi.length > 1 ? 'some screenshots' : 'a screenshot'}, which I will attach.` : '') + (blob ? ' I drew part of my answer, so I will attach a picture of it.' : '') }));
  if (!(await claudeImages())) {
    if (qi.length) throw { code:'no_images' };
    return SAMPLE.json(prompt.replace(/\nReply with JSON only/, '\n(The student also drew a diagram that you cannot see; do not penalise anything that might be in it, and say so in the summary.)\nReply with JSON only'), opts);
  }
  const r = await SAMPLE(prompt.replace(/\nReply with JSON only/, note + '\nReply with JSON only'), Object.assign({}, opts, { images:[...qi, ...(blob ? [blob] : [])] }));
  const m = asText(r).match(/\{[\s\S]*\}/); if (!m) throw { code:'parse' }; return JSON.parse(m[0]);
}

// ----- question pictures: screenshots or photos of a question, shrunk on the phone and kept in IndexedDB (not synced) -----
const QIMG_MAX = 4;
function qimgDB(){ return new Promise((res, rej) => { if (!window.indexedDB) return rej(new Error('no idb')); const r = indexedDB.open('aaalab-img', 1); r.onupgradeneeded = () => r.result.createObjectStore('q'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function qimgGet(id){ try { const db = await qimgDB(); return await new Promise(res => { const t = db.transaction('q').objectStore('q').get(id); t.onsuccess = () => res(t.result || []); t.onerror = () => res([]); }); } catch(e){ return []; } }
async function qimgPut(id, urls){ try { const db = await qimgDB(); await new Promise((res, rej) => { const tx = db.transaction('q', 'readwrite'); urls && urls.length ? tx.objectStore('q').put(urls, id) : tx.objectStore('q').delete(id); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); return true; } catch(e){ return false; } }
// Any picture file (camera roll, screenshot, paste) becomes a JPEG data URL, at most 2000px on its long side.
function qimgFromFile(file){ return new Promise((res, rej) => { const u = URL.createObjectURL(file); const im = new Image(); im.onload = () => { const k = Math.min(1, 2400 / im.naturalWidth, Math.sqrt(6e6 / (im.naturalWidth * im.naturalHeight))); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.85)); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('bad image')); }; im.src = u; }); }
// Claude sees each picture at about 1.2 megapixels, which makes the small print of a long screenshot unreadable.
// So for reading a question, a picture is cut into overlapping strips that each fit that size, top to bottom.
function qimgTiles(url, maxTiles = 16){ return new Promise((res, rej) => { const im = new Image(); im.onload = () => {
  const W = Math.min(im.naturalWidth, 1600), k = W / im.naturalWidth, H = Math.round(im.naturalHeight * k);
  let th = Math.floor(1.15e6 / W); const ov = 60; if (H > th && Math.ceil((H - ov) / (th - ov)) > maxTiles) th = Math.ceil((H - ov) / maxTiles) + ov;
  const out = []; for (let y = 0; y < H; y += th - ov) { const h = Math.min(th, H - y); const c = document.createElement('canvas'); c.width = W; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, h); g.drawImage(im, 0, -y, W, H); out.push(c.toDataURL('image/jpeg', 0.9)); if (y + h >= H) break; }
  res(out.map(qimgBlob)); }; im.onerror = rej; im.src = url; }); }
function qimgBlob(url){ if (!/^data:/.test(url || '')) return null; const [h, d] = url.split(','); const bin = atob(d); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: (h.match(/data:([^;]+)/) || [,'image/jpeg'])[1] }); }

// Question pictures across devices. In the Claude version they go to the artifact's own file store (the URLs sync with your progress);
// signed in to an account on the web version, to Firestore beside your progress. Otherwise they stay on this device.
let QASSETS;
async function qAssets(){ if (QASSETS !== undefined) return QASSETS; try { QASSETS = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('assets') : null; } catch(e){ QASSETS = null; } return QASSETS; }
function qimgSyncs(){ return !!(QASSETS || (typeof SYNC !== 'undefined' && SYNC.fbRef)); }
async function qimgUpload(id, urls){
  const a = await qAssets();
  if (a) { const out = []; for (const u of urls) { const r = await a.upload(qimgBlob(u)); out.push(r.url || ('/_blob/' + r.id)); } return { imgu: out }; }
  if (SYNC.fbRef && FB) { await Promise.all(urls.map((u, i) => FB.fs.setDoc(FB.fs.doc(FB.db, 'users', SYNC.fbRef.id, 'qimg', id + '_' + i), { d: u, at: Date.now() }))); return { imgr: 'fb' }; }
  return null;
}
const blobToDataURL = (b) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); });
// The pictures of a saved question: from this device if it has them, otherwise from sync (then kept here too).
async function qimgFetch(rec){
  let u = await qimgGet(rec.id); if (u && u.length) return u;
  u = [];
  try {
    if (rec.imgu && rec.imgu.length) u = await Promise.all(rec.imgu.map(x => fetch(x).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(blobToDataURL)));
    else if (rec.imgr === 'fb' && SYNC.fbRef && FB) { for (let i = 0; i < (rec.img || 0); i++) { const sn = await FB.fs.getDoc(FB.fs.doc(FB.db, 'users', SYNC.fbRef.id, 'qimg', rec.id + '_' + i)); if (sn.exists()) u.push(sn.data().d); } }
  } catch(e){ u = rec.imgu && rec.imgu.length ? rec.imgu.slice() : []; } // can show them even if it cannot read them
  if (u.length && u.every(x => /^data:/.test(x))) qimgPut(rec.id, u);
  return u;
}

// ----- highlighter: tap or drag across words in a question or extract, or swipe over a screenshot, like a highlighter pen on paper -----
// Highlights are kept on this device per question (localStorage), so they are still there when you come back.
const HL_KEY = 'aaalab.hl';
const HL = { on:false, drag:null };
function hlStore(){ try { return JSON.parse(localStorage.getItem(HL_KEY) || '{}'); } catch(e){ return {}; } }
function hlGet(k){ const v = hlStore()[k]; return v ? v.d : null; }
function hlSet(k, d){ try { const all = hlStore(); if (d && (d.length)) all[k] = { d, at:Date.now() }; else delete all[k]; const ks = Object.keys(all).sort((a,b)=>all[b].at-all[a].at); ks.slice(400).forEach(x=>delete all[x]); localStorage.setItem(HL_KEY, JSON.stringify(all)); } catch(e){} }
// Question or extract text as highlightable words. Whitespace is kept, so pre-line text looks the same.
function hlText(k, text){ const on = new Set(hlGet(k) || []); let i = 0; return `<span class="hlx" data-hlx="${esc(k)}">${String(text).split(/(\s+)/).map(p => !p ? '' : /^\s+$/.test(p) ? esc(p) : `<span class="hlw${on.has(i) ? ' on' : ''}" data-w="${i++}">${esc(p)}</span>`).join('')}</span>`; }
// A screenshot with a highlighter layer on top.
// The same for an extract that may hold a table (rows of cells separated by " | "): the table is drawn as a real table.
function hlRich(k, text){ const on = new Set(hlGet(k) || []); let i = 0; const words = t => String(t).split(/(\s+)/).map(p => !p ? '' : /^\s+$/.test(p) ? esc(p) : `<span class="hlw${on.has(i) ? ' on' : ''}" data-w="${i++}">${esc(p)}</span>`).join('');
  let out = '', tbl = []; const flush = () => { if (!tbl.length) return; out += `<div class="qtab-wrap"><table class="qtab">${tbl.map((r, ri) => `<tr>${r.map(c => ri === 0 ? `<th>${words(c.trim())}</th>` : `<td>${words(c.trim())}</td>`).join('')}</tr>`).join('')}</table></div>`; tbl = []; };
  for (const L of String(text).split('\n')) { if (/ \| /.test(L)) { tbl.push(L.replace(/^\s*\|\s*|\s*\|\s*$/g, '').split('|')); continue; } flush(); out += words(L) + '\n'; }
  flush(); return `<div class="hlx" data-hlx="${esc(k)}">${out.replace(/\n$/, '')}</div>`; }
function hlImg(k, src, alt){ return `<div class="qimg-wrap"><img class="qimg-full" src="${src}" alt="${esc(alt || 'Question picture')}"><canvas class="qimg-ink" data-hli="${esc(k)}"></canvas></div>`; }
// The Highlight switch (one mode for the whole page) and a Clear for the given keys.
function hlBtn(keys){ return `<span class="row" style="gap:6px;flex-wrap:nowrap"><button type="button" class="btn ghost sm hl-tog" aria-pressed="${HL.on}" title="Highlight: tap or drag across words, or swipe over a screenshot">${ic('write','style="width:15px;height:15px"')} Highlight</button><button type="button" class="btn ghost sm hl-clr" data-hlclr="${esc(keys.join('|'))}">Clear</button></span>`; }
function hlMode(v){ HL.on = v; document.body.classList.toggle('hl-on', v); document.querySelectorAll('.hl-tog').forEach(b => b.setAttribute('aria-pressed', v)); if (v) toast('Highlighter on: tap or drag across words, or swipe over a screenshot'); }
function hlPaintOne(cv){ const im = cv.previousElementSibling; if (!im || !im.complete || !im.naturalWidth) { if (im) im.addEventListener('load', () => hlPaintOne(cv), { once:true }); return; }
  const r = im.getBoundingClientRect(); if (!r.width) return; const dpr = window.devicePixelRatio || 1; cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,215,0,.42)'; g.lineWidth = Math.max(10 * dpr, cv.width * 0.028);
  const strokes = (hlGet(cv.dataset.hli) || []).concat(HL.drag && HL.drag.cv === cv ? [HL.drag.pts] : []);
  for (const pts of strokes) { if (!pts.length) continue; g.beginPath(); g.moveTo(pts[0][0] * cv.width, pts[0][1] * cv.height); if (pts.length === 1) g.lineTo(pts[0][0] * cv.width + 0.5, pts[0][1] * cv.height); for (const [x, y] of pts.slice(1)) g.lineTo(x * cv.width, y * cv.height); g.stroke(); } }
function hlPaint(root){ (root || document).querySelectorAll('canvas[data-hli]').forEach(hlPaintOne); }
(function(){
  const wordAt = (x, y, k) => { const el = document.elementFromPoint(x, y); const w = el && el.closest && el.closest('.hlw'); return w && w.closest('[data-hlx]').dataset.hlx === k ? w : null; };
  const setWord = (w, v) => w.classList.toggle('on', v);
  const saveWords = (box) => hlSet(box.dataset.hlx, [...box.querySelectorAll('.hlw.on')].map(w => +w.dataset.w));
  const pt = (cv, e) => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))].map(v => Math.round(v * 1000) / 1000); };
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.hl-tog, .hl-clr'); if (!t) return;
    if (t.classList.contains('hl-tog')) { hlMode(!HL.on); return; }
    t.dataset.hlclr.split('|').forEach(k => { hlSet(k, null); document.querySelectorAll(`[data-hlx="${CSS.escape(k)}"] .hlw.on`).forEach(w => setWord(w, false)); }); hlPaint(); toast('Highlights cleared');
  });
  document.addEventListener('pointerdown', e => {
    if (!HL.on || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const cv = e.target.closest && e.target.closest('canvas[data-hli]');
    if (cv) { e.preventDefault(); HL.drag = { cv, pts:[pt(cv, e)] }; try { cv.setPointerCapture(e.pointerId); } catch(err){} hlPaintOne(cv); return; }
    const w = e.target.closest && e.target.closest('.hlw'); if (!w) return;
    const box = w.closest('[data-hlx]'); e.preventDefault(); const v = !w.classList.contains('on'); setWord(w, v); HL.drag = { box, v, k: box.dataset.hlx, i0: +w.dataset.w, was: [...box.querySelectorAll('.hlw')].map(x => x.classList.contains('on')) };
  });
  document.addEventListener('pointermove', e => { const d = HL.drag; if (!d) return;
    if (d.cv) { const p = pt(d.cv, e); const l = d.pts[d.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.004) { d.pts.push(p); hlPaintOne(d.cv); } return; }
    const w = wordAt(e.clientX, e.clientY, d.k); if (!w) return; // like selecting text: every word from where you started to here
    const i1 = +w.dataset.w, lo = Math.min(d.i0, i1), hi = Math.max(d.i0, i1);
    d.box.querySelectorAll('.hlw').forEach((x, j) => setWord(x, j >= lo && j <= hi ? d.v : d.was[j])); });
  const end = () => { const d = HL.drag; if (!d) return; HL.drag = null;
    if (d.cv) { const k = d.cv.dataset.hli, all = hlGet(k) || [];
      if (d.pts.length === 1) { const [x, y] = d.pts[0]; const hit = all.findIndex(st => st.some(([a, b]) => Math.hypot(a - x, b - y) < 0.03)); if (hit >= 0) { all.splice(hit, 1); hlSet(k, all); hlPaintOne(d.cv); return; } } // a tap on a highlight rubs it out
      if (d.pts.length) hlSet(k, [...all, d.pts.slice(0, 400)].slice(-60)); hlPaintOne(d.cv); }
    else saveWords(d.box); };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => hlPaint(), 150); });
})();

// ----- tutor -----
// Context: the screen that is open sets TUTOR.here with what Claude should know. Opening the tutor starts a chat about it.
const TUTOR = { mode:'hint', open:false, here:null, ctx:null, msgs:[], busy:false, view:'chat', draw:false, draft:'', ctrl:null, watch:false, wLast:0, wSig:null, wTimer:null };
// Watch me answer: with the tutor open on a question, Claude looks at the question, what the student has typed and what they have drawn
// whenever they pause, and gives a short nudge. Screens call tutorWatchPoke() when the answer or drawing changes.
const WATCH_IDLE = 9000, WATCH_GAP = 30000;
const WATCH_ASK = "[Live check: sent by the app because I paused, not typed by me] Look at the question I am on and everything I have written and drawn for it so far. Reply in at most 2 short lines. If I'm on track, say so in a few words and name the next thing to do for marks. If there's a mistake, or a mark I'm about to miss, nudge me towards it with a hint or a question. Don't write any of the answer for me. If there is nothing useful to add, reply only: Keep going 👍";
function tutorLive(){ return !!(SAMPLE && !(SAMPLE.offline && !getKey())); }
function watchSig(){ const c = TUTOR.here; if (!c) return null; const a = typeof c.ans === 'function' ? c.ans() : ''; const pk = c.padKey; const n = pk && padHasInk(pk) ? padGet(pk).strokes.length : 0; return { key:c.key + (typeof c.cur === 'function' ? ':' + c.cur() : ''), a, n }; }
function watchChanged(o, n){ if (!n) return false; if (!o || o.key !== n.key) return n.a.trim().length >= 15 || n.n > 0; const d = Math.abs(n.a.length - o.a.length) + (n.a !== o.a && n.a.length === o.a.length ? 20 : 0); return d >= 25 || Math.abs(n.n - o.n) >= 2 || (n.n !== o.n && d >= 10); }
function tutorWatchPoke(delay){ clearTimeout(TUTOR.wTimer); if (!TUTOR.watch) return; TUTOR.wTimer = setTimeout(tutorWatchFire, delay != null ? delay : WATCH_IDLE); }
function tutorWatchFire(){
  if (!TUTOR.watch || !TUTOR.open || TUTOR.view !== 'chat' || !tutorLive()) return;
  const c = TUTOR.here; if (!c || c.kind !== 'question') return;
  if (TUTOR.busy || document.activeElement && document.activeElement.id === 'tq' || (TUTOR.draft || '').trim()) { tutorWatchPoke(); return; }
  const wait = WATCH_GAP - (Date.now() - TUTOR.wLast); if (wait > 0) { tutorWatchPoke(wait + 200); return; }
  const sig = watchSig(); if (!watchChanged(TUTOR.wSig, sig)) return;
  TUTOR.wSig = sig; TUTOR.wLast = Date.now();
  tutorSend(WATCH_ASK, false, { watch:true });
}
function tutorWatchSet(v){ TUTOR.watch = !!v; clearTimeout(TUTOR.wTimer); if (v) { TUTOR.wSig = TUTOR.wSig && TUTOR.here && TUTOR.wSig.key === TUTOR.here.key ? TUTOR.wSig : { key: TUTOR.here ? TUTOR.here.key : '', a:'', n:0 }; tutorWatchPoke(1500); } }
// The Watch me button on a question screen: opens the tutor beside the question with watching on.
function tutorWatchStart(){
  if (!tutorLive()) { toast('Watching needs Claude inside the app: use the Claude version, or add an API key in Progress, Settings.'); return; }
  tutorOpen(); TUTOR.view = 'chat';
  if (!TUTOR.watch) TUTOR.msgs.push({ role:'assistant', content:"I'm watching this question with you. Each time you pause, I'll look at what you've written and drawn and give you a quick nudge. I won't write it for you. Ask me anything, any time.", local:true });
  tutorWatchSet(true); tutorRender();
}
function watchCtaHTML(){ return tutorLive() ? `<div class="feedback small row between noprint watch-cta" style="gap:10px;flex-wrap:nowrap"><span>${TUTOR.watch && TUTOR.open ? '<b>Claude is watching.</b> It looks at your answer and drawing each time you pause.' : '<b>Want Claude beside you?</b> It sees this question, your answer and your drawing, and nudges you as you go.'}</span><button type="button" class="btn sm ${TUTOR.watch && TUTOR.open ? 'ghost' : 'primary'}" data-watchme style="white-space:nowrap">${ic('spark')} ${TUTOR.watch && TUTOR.open ? 'Open chat' : 'Watch me answer'}</button></div>` : ''; }
function watchCtaRefresh(){ document.querySelectorAll('.watch-cta').forEach(el => { const box = document.createElement('div'); box.innerHTML = watchCtaHTML(); if (box.firstElementChild) el.replaceWith(box.firstElementChild); else el.remove(); }); }
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-watchme]')) tutorWatchStart(); });
function tutorCtxRefresh(){ const el = document.querySelector('#tutor .tutor-ctx > span'); if (el) el.innerHTML = tutorCtxLine(); }
const TUTOR_PAD = 'tutor';
function tutorHere(ctx){ TUTOR.here = ctx; }
const TOPBAR = matchMedia('(max-width:820px)');
function tutorFab(){ let b = TUTOR.fab; if (!b) { b = TUTOR.fab = document.createElement('button'); b.id = 'tutorFab'; b.className = 'tutor-fab noprint'; b.type = 'button'; b.innerHTML = `${ic('spark')}<span>Ask<i> Claude</i></span>`; b.title = 'Ask Claude'; b.setAttribute('aria-label', 'Ask Claude'); b.addEventListener('click', () => tutorOpen()); TOPBAR.addEventListener('change', tutorFab); } const spot = TOPBAR.matches ? document.querySelector('.top-in') : document.getElementById('rail'); if (b.parentNode !== spot) spot.insertBefore(b, spot.querySelector('.rail-foot')); b.hidden = TUTOR.open || !SAMPLE || !CARDS.length; }
function tutorOpen(opts = {}){
  const ctx = opts.ctx !== undefined ? opts.ctx : TUTOR.here;
  if (!TUTOR.msgs.length || (ctx && (!TUTOR.ctx || TUTOR.ctx.key !== ctx.key)) || opts.fresh) { TUTOR.ctx = ctx; TUTOR.msgs = []; TUTOR.draw = false; padClear(TUTOR_PAD); }
  TUTOR.view = opts.view || 'chat'; TUTOR.open = true; tutorRender();
  if (opts.ask) tutorSend(opts.ask, opts.withPad);
}
function tutorClose(){ TUTOR.open = false; clearTimeout(TUTOR.wTimer); if (TUTOR.ctrl) try { TUTOR.ctrl.abort(); } catch(e){} const d = document.getElementById('tutor'); if (d) d.remove(); document.body.style.overflow = ''; document.body.style.paddingRight = ''; document.body.style.paddingLeft = ''; document.body.style.paddingBottom = ''; ['--tutor-r','--tutor-l','--tutor-b'].forEach(k => document.body.style.removeProperty(k)); tutorFab(); watchCtaRefresh(); }
// Where the tutor sits. Wide screens: docked beside the page (the page shrinks so nothing is hidden) or a floating window you can drag and resize.
// Phones: a sheet at the bottom; drag its top bar to make it taller or shorter, and the page scrolls above it.
const TPOS_KEY = 'aaalab.tutorPos';
function tPos(){ let p = {}; try { p = JSON.parse(localStorage.getItem(TPOS_KEY) || '{}'); } catch(e){} return Object.assign({ mode:'dock', side:'right', w:420, x:null, y:80, fw:420, fh:560, sh:0.5 }, p); }
function tPosSet(p){ try { localStorage.setItem(TPOS_KEY, JSON.stringify(p)); } catch(e){} }
const tPhone = () => window.innerWidth < 760;
function tutorPlace(d){
  const p = tPos(), b = document.body, W = window.innerWidth, H = window.innerHeight;
  d.classList.remove('float','sheet','left'); d.style.cssText = ''; b.style.paddingRight = ''; b.style.paddingLeft = ''; b.style.paddingBottom = ''; ['--tutor-r','--tutor-l','--tutor-b'].forEach(k => b.style.removeProperty(k));
  if (tPhone()) { const h = Math.round(Math.min(.92, Math.max(.3, p.sh)) * H); d.classList.add('sheet'); d.style.height = h + 'px'; b.style.paddingBottom = h + 'px'; b.style.setProperty('--tutor-b', h + 'px'); return; }
  if (p.mode === 'float') { const w = Math.min(p.fw, W - 20), h = Math.min(p.fh, H - 20); const x = p.x == null ? W - w - 24 : Math.max(0, Math.min(W - 80, p.x)), y = Math.max(0, Math.min(H - 60, p.y)); d.classList.add('float'); Object.assign(d.style, { left:x+'px', top:y+'px', right:'auto', bottom:'auto', width:w+'px', height:h+'px' }); return; }
  const w = Math.max(320, Math.min(p.w, Math.round(W * .6))); d.style.width = w + 'px';
  if (p.side === 'left') { d.classList.add('left'); b.style.paddingLeft = w + 'px'; b.style.setProperty('--tutor-l', w + 'px'); } else { b.style.paddingRight = w + 'px'; b.style.setProperty('--tutor-r', w + 'px'); }
}
function tutorDrag(d){
  const hd = d.querySelector('.tutor-hd'); if (!hd) return;
  hd.addEventListener('pointerdown', e => {
    if (e.target.closest('button,input,label')) return;
    const p = tPos(); if (!tPhone() && p.mode !== 'float') return;
    e.preventDefault(); hd.setPointerCapture(e.pointerId);
    const r = d.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    const mv = ev => { if (tPhone()) { const h = Math.min(innerHeight * .92, Math.max(innerHeight * .3, r.height - (ev.clientY - sy))); d.style.height = h + 'px'; document.body.style.paddingBottom = h + 'px'; } else { d.style.left = Math.max(0, Math.min(innerWidth - 80, r.left + ev.clientX - sx)) + 'px'; d.style.top = Math.max(0, Math.min(innerHeight - 50, r.top + ev.clientY - sy)) + 'px'; } };
    const up = () => { hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); const q = tPos(), rr = d.getBoundingClientRect(); if (tPhone()) q.sh = rr.height / innerHeight; else { q.x = rr.left; q.y = rr.top; } tPosSet(q); };
    hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
  });
  const g = d.querySelector('.tutor-grip'); if (g) g.addEventListener('pointerdown', e => { e.preventDefault(); g.setPointerCapture(e.pointerId); const left = tPos().side === 'left';
    const mv = ev => { const w = Math.max(320, Math.min(innerWidth * .6, left ? ev.clientX : innerWidth - ev.clientX)); d.style.width = w + 'px'; document.body.style[left ? 'paddingLeft' : 'paddingRight'] = w + 'px'; };
    const up = () => { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); const q = tPos(); q.w = d.getBoundingClientRect().width; tPosSet(q); };
    g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up); });
  // Remember a floating window's size after the corner handle is used.
  if (d.classList.contains('float') && !d._ro) { d._ro = new ResizeObserver(() => { if (!d.classList.contains('float')) return; const q = tPos(), rr = d.getBoundingClientRect(); if (Math.abs(rr.width - q.fw) > 4 || Math.abs(rr.height - q.fh) > 4) { q.fw = Math.round(rr.width); q.fh = Math.round(rr.height); tPosSet(q); } }); d._ro.observe(d); }
}
window.addEventListener('resize', () => { const d = document.getElementById('tutor'); if (d && TUTOR.open) tutorPlace(d); });
function mdLite(s){
  const lines = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').split('\n');
  let out = '', list = false, para = [];
  const flush = () => { if (para.length) { out += `<p>${para.join('<br>')}</p>`; para = []; } };
  for (const l of lines) {
    const m = l.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)$/);
    if (m) { flush(); if (!list) { out += '<ul>'; list = true; } out += `<li>${m[1]}</li>`; continue; }
    if (list) { out += '</ul>'; list = false; }
    if (!l.trim()) { flush(); continue; }
    para.push(l.replace(/^#+\s*/, ''));
  }
  flush(); if (list) out += '</ul>'; return out;
}
function tutorCtxLine(){ const c = TUTOR.ctx; return c ? `About: ${esc(c.title)}` : 'Ask anything about your subjects, or go through what you got wrong.'; }
function tutorRender(){
  if (!TUTOR.open) return;
  let d = document.getElementById('tutor');
  if (!d) { d = document.createElement('aside'); d.id = 'tutor'; d.className = 'tutor noprint'; d.setAttribute('aria-label', 'Claude tutor'); document.body.appendChild(d); }
  tutorFab();
  const c = TUTOR.ctx, viaLink = SAMPLE && SAMPLE.offline && !getKey();
  let body = '';
  if (TUTOR.view === 'mistakes') {
    const items = mistakeItems();
    body = `<div class="tutor-log"><p class="small muted" style="margin:0">Pick one and Claude goes through it with you: why it was wrong, what the examiner wants, and a quick check that it has stuck.</p>
      ${items.length ? `<div class="tmist">${items.map((x,i)=>`<button type="button" data-mi="${i}"><div class="small"><b>${esc(x.label)}</b></div><div class="tiny muted">${esc(x.sub)}</div></button>`).join('')}</div>` : '<p class="small">Nothing to go through yet. Cards you get wrong and exam answers under 60% appear here.</p>'}</div>`;
  } else {
    const starters = c ? (c.kind === 'question' ? (TUTOR.mode === 'examiner' ? [['mark','Mark my answer so far'],['missing','What am I missing for full marks?'],['model','Show me a stronger answer']] : [['hint','Give me a hint'],['plan','How should I structure this?'],['check','Check my working so far'],['explain','Explain the topic']]) : c.kind === 'review' ? [['why','Why was I wrong?'],['teach','Teach me this properly'],['quiz','Quiz me on it']] : [['explain','Explain this simply'],['example','Give me an exam example'],['quiz','Quiz me on it']]) : [['plan','Go through today\'s plan'],['mist','Go through my mistakes']];
    body = `<div class="tutor-log" id="tlog">${TUTOR.msgs.length ? TUTOR.msgs.map(x => x.watch ? `<div class="tmsg w">${x.moved ? 'Moved to ' + esc(x.moved) + '. ' : ''}Claude looked at your answer${x.img ? ' and drawing' : ''}</div>` : x.role === 'user' ? `<div class="tmsg u">${esc(x.content)}${x.img ? `${x.auto ? '<div class="tiny" style="opacity:.85;margin-top:6px">Your working was sent with this</div>' : ''}<img src="${x.img}" alt="Your drawing"${x.auto ? ' style="max-height:120px;width:auto"' : ''}>` : ''}</div>` : `<div class="tmsg a">${x.content ? mdLite(x.content) : '<span class="muted">Thinking…</span>'}</div>`).join('') : `<p class="small muted" style="margin:0">${c && c.kind === 'question' ? (tutorMode() === 'examiner' ? 'Write some of your answer, then ask Claude to mark it. It gives a mark, what is missing and how sure it is.' : 'Stuck? Ask for a hint and Claude nudges you one step at a time without giving the answer away. You can draw your working or a graph and send it too.') : 'Ask a question, or start with one of these.'}</p>`}
      ${!TUTOR.busy && !(TUTOR.watch && TUTOR.msgs.some(x => !x.local)) ? `<div class="row" style="gap:6px;flex-wrap:wrap">${starters.map(([k,l])=>`<button type="button" class="btn sm" data-ts="${k}">${l}</button>`).join('')}${c ? '<button type="button" class="btn sm ghost" data-ts="mist">My mistakes</button>' : ''}</div>` : ''}
      ${viaLink ? `<p class="tiny muted" style="margin:0">In this version, Send opens Claude in a new tab with everything filled in, which uses your Claude plan for free. ${TUTOR.draw ? 'Drawings cannot be sent that way: press Save image on the pad and attach it in Claude. ' : ''}The Claude version of AAA Lab answers right here and reads your drawings.</p>` : ''}</div>
      <div class="tutor-in">${TUTOR.draw ? padHTML(TUTOR_PAD) : ''}
        <textarea id="tq" placeholder="${c && c.kind==='question' ? 'e.g. I don\'t know how to start' : 'Ask Claude…'}" ${TUTOR.busy?'disabled':''}>${esc(TUTOR.draft)}</textarea>
        <div class="row between"><button type="button" class="btn sm ${TUTOR.draw?'':'ghost'}" id="tDraw" aria-pressed="${TUTOR.draw}">${TUTOR.draw ? 'Hide drawing' : 'Draw'}</button>
          <div class="row" style="gap:6px">${TUTOR.msgs.length ? '<button type="button" class="btn sm ghost" id="tNew">New chat</button>' : ''}${TUTOR.busy ? '<button type="button" class="btn sm" id="tStop">Stop</button>' : '<button type="button" class="btn sm primary" id="tSend">Send</button>'}</div></div></div>`;
  }
  d.innerHTML = `<div class="tutor-hd">${TUTOR.view==='mistakes' ? `<button type="button" class="btn ghost sm" id="tBack" aria-label="Back">←</button>` : ''}<h3><span class="t-av">${ic('spark')}</span>${TUTOR.view==='mistakes' ? 'Your mistakes' : 'Claude tutor'}</h3>${tPhone() ? '' : (tPos().mode === 'float' ? `<button type="button" class="btn ghost sm" id="tDock" title="Dock beside the page">Dock</button>` : `<button type="button" class="btn ghost sm" id="tSide" title="Move to the other side">${tPos().side === 'left' ? 'Right →' : '← Left'}</button><button type="button" class="btn ghost sm" id="tFloat" title="Float it, then drag it anywhere and resize from the corner">Float</button>`)}<button type="button" class="btn ghost sm" id="tClose" aria-label="Close">${ic('x')}</button></div>${!tPhone() && tPos().mode !== 'float' ? '<div class="tutor-grip" title="Drag to resize"></div>' : ''}
    ${TUTOR.view==='chat' ? `<div class="tutor-ctx row between" style="gap:8px;flex-wrap:nowrap"><span>${tutorCtxLine()}</span><label class="row tiny" style="gap:5px;flex-wrap:nowrap;white-space:nowrap" title="Claude automatically sees your progress, scores and mistakes with every message"><input type="checkbox" id="tKnow" ${tutorKnows()?'checked':''}> Knows my progress</label></div>${c && c.kind === 'question' ? `<div class="tmode" role="group" aria-label="How Claude helps">${[['hint','Hint','Nudges, one at a time'],['examiner','Examiner','Marks what you have'],...(tutorLive() ? [['live','Live','Watches as you write']] : [])].map(([k,l,d]) => `<button type="button" data-tmode="${k}" aria-pressed="${tutorMode() === k}"><span class="tm-l"><i></i>${l}</span><small>${d}</small></button>`).join('')}</div>${tutorCardHTML()}<div class="twatch row between${TUTOR.watch ? ' on' : ''}"><span>${tutorMode() === 'live' ? '<span class="dot"></span>Live: Claude looks at your answer and drawing each time you pause, and nudges you. Switch to Hint to stop.' : tutorMode() === 'examiner' ? 'Examiner: Claude marks what you have written so far, says what is missing and how sure it is.' : 'Hint: one hint at a time, each a bit more specific. It will not give the answer unless you ask outright.'}</span></div>` : ''}` : ''}${body}`;
  d.classList.toggle('watching', !!(TUTOR.watch && c && c.kind === 'question')); d.classList.toggle('qctx', !!(c && c.kind === 'question')); d.dataset.tm = c && c.kind === 'question' && TUTOR.view === 'chat' ? tutorMode() : '';
  tutorPlace(d); tutorDrag(d); watchCtaRefresh();
  on(d,'#tFloat','click',()=>{ const q = tPos(); q.mode = 'float'; tPosSet(q); tutorRender(); });
  on(d,'#tDock','click',()=>{ const q = tPos(); q.mode = 'dock'; tPosSet(q); tutorRender(); });
  on(d,'#tSide','click',()=>{ const q = tPos(); q.side = q.side === 'left' ? 'right' : 'left'; tPosSet(q); tutorRender(); });
  const log = d.querySelector('#tlog'); if (log) log.scrollTop = log.scrollHeight;
  on(d,'#tClose','click',tutorClose);
  on(d,'[data-tmode]','click',e=>{ const k = e.currentTarget.dataset.tmode; if (k === tutorMode()) return; TUTOR.mode = k; const v = k === 'live'; if (v && !TUTOR.msgs.some(x => x.local)) TUTOR.msgs.push({ role:'assistant', content:"I'm watching. Each time you pause, I'll look at what you've written and drawn and give you a quick nudge. I won't write it for you.", local:true }); if (v !== TUTOR.watch) tutorWatchSet(v); tutorRender(); });
  d.querySelectorAll('.tcard').forEach(x => x.addEventListener('toggle', () => { TUTOR.cardOpen = x.open; }));
  on(d,'#tKnow','change',e=>{ S.settings.tutorKnows = e.target.checked; save(); toast(e.target.checked ? 'Claude now sees your progress, scores and mistakes automatically' : 'Claude only sees the question you are on'); });
  on(d,'#tBack','click',()=>{ TUTOR.view = 'chat'; tutorRender(); });
  on(d,'#tNew','click',()=>{ TUTOR.msgs = []; TUTOR.ctx = TUTOR.here; padClear(TUTOR_PAD); TUTOR.draw = false; tutorRender(); });
  on(d,'#tStop','click',()=>{ if (TUTOR.ctrl) try { TUTOR.ctrl.abort(); } catch(e){} });
  on(d,'#tDraw','click',()=>{ TUTOR.draw = !TUTOR.draw; tutorRender(); });
  on(d,'#tq','input',e=>{ TUTOR.draft = e.target.value; });
  on(d,'#tq','keydown',e=>{ if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); d.querySelector('#tSend')?.click(); } });
  on(d,'#tSend','click',()=>{ const t = TUTOR.draft.trim(); if (!t && !(TUTOR.draw && padHasInk(TUTOR_PAD))) { toast('Type a question or draw something first'); return; } tutorSend(t || 'Here is my working. What do you think?', TUTOR.draw); });
  on(d,'[data-ts]','click',e=>{ const k = e.currentTarget.dataset.ts;
    if (k === 'mist') { TUTOR.view = 'mistakes'; tutorRender(); return; }
    const ask = { hint:"I'm stuck. Give me one hint to get me started, without giving me the answer.", plan:c ? 'How should I structure my answer to this to get full marks? Give me the plan, not the answer.' : 'Talk me through today\'s plan: why each thing is on it, and is there anything you would change?', check:'Here is my working so far. Is it on the right track? Point out the first mistake if there is one, without doing the rest for me.', explain:'Explain the topic behind this simply, with an example.', why:'Why was my answer wrong, and what should I remember next time?', teach:'Teach me this properly, step by step, then check I have understood.', quiz:'Quiz me on this with one question at a time. Wait for my answer before the next one.', example:'Give me an example of how this could come up in the exam, and what a strong answer would include.', mark:'Mark what I have written so far as an examiner would.', missing:'What am I missing for full marks? List the mark points or skills I have not shown yet, without writing them for me.', model:'Show me what a stronger version of my answer would look like, then tell me the one change that would gain the most marks.' }[k];
    tutorSend(ask, (k === 'check' || k === 'mark') && c && c.padKey && padHasInk(c.padKey) ? c.padKey : false); });
  on(d,'[data-mi]','click',e=>{ const x = mistakeItems()[+e.currentTarget.dataset.mi]; if (!x) return; tutorOpen({ ctx:x.ctx, fresh:true, ask:x.ask }); });
  if (TUTOR.draw && TUTOR.view === 'chat') bindPad(d, TUTOR_PAD);
}
// What the tutor is looking at, shown so the student can see the question, their answer and their known weak spot beside the chat.
function tutorCardHTML(){
  const c = TUTOR.ctx; if (!c || c.kind !== 'question') return '';
  const q = String(c.text || '').match(/Question: ([\s\S]*?)(\n(Mark scheme|This question needs|Textbook)|$)/), a = typeof c.ans === 'function' ? c.ans() : '';
  const words = a.trim() ? a.trim().split(/\s+/).length : 0, weak = c.s && typeof aoProfile === 'function' ? aoProfile(c.s).weak : null;
  return `<details class="tcard"${TUTOR.cardOpen ? ' open' : ''}><summary>${esc(c.title)}<span class="tiny muted">${words ? plural(words, 'word') + ' written' : 'Nothing written yet'}</span></summary><div class="tc-b">${q ? `<div class="tc-q">${esc(q[1].trim().slice(0, 900))}</div>` : ''}${weak ? `<div class="tc-f">Watching for: ${esc(weak.label)}. You got ${weak.pct}% of those marks recently.</div>` : ''}</div></details>`;
}
function tutorMode(){ return TUTOR.watch ? 'live' : TUTOR.mode === 'live' ? 'hint' : TUTOR.mode; }
function tutorKnows(){ return !(S.settings && S.settings.tutorKnows === false); }
const TUTOR_MODES = {
  hint: 'MODE: HINT. Help them work it out. Give one hint per message, each more specific than the last: first a guiding question or what to think about, then the idea or method to use, then the structure or first line. Count the hints you have already given in this chat and move up one step each time. Explain any term they do not know. If their approach will not earn marks, say why. Give the full answer only if they ask for it outright after trying.',
  examiner: 'MODE: EXAMINER. When they ask you to mark, give: an estimated mark out of the total and the level; which mark points and assessment objectives (or method and accuracy marks) they earned; what is missing and where marks were lost; the one or two changes that would gain the most; and, when it helps, a short example of a stronger sentence or step. Say how sure you are (fairly sure, borderline or unsure) and why. Credit valid points that are not in the mark scheme. Never claim to be an official examiner.',
  live: 'MODE: LIVE. They are answering now and you watch when they pause. Stay quiet unless something matters: a misconception, a missed mark, or running over time. Never repeat a point you have already made in this chat.',
};
function tutorSystem(){
  const name = (S.settings && S.settings.name) || 'the student';
  const subs = mySubj().map(s => `${SUBJ[s].name} (${SUBJ[s].board})`).join(', ');
  const c = TUTOR.ctx;
  return `You are a patient, expert A-level tutor for ${name}, who sits A-levels in summer ${examYear()} in: ${subs}. You are inside their revision app.
How to tutor:
- Help them think rather than doing the work for them. When they are stuck, give ONE hint or the next step only, then ask them to try. Give the full answer only if they ask for it outright or have tried twice.
- When going through a mistake, say plainly what was wrong, what the examiner wanted, and one way to remember it, then give a short check question.
- Use the exam board's terms and mark-scheme language (AO1/AO2/AO3, method and accuracy marks, chains of analysis, evaluation).
- Keep replies short: under 150 words unless they ask for more. Address them as "you".
- Plain text only. You may use **bold** and "- " bullet lines. No LaTeX: write maths with plain symbols (x², √, ≤, π, ×, ÷, fractions like 3/4), one step per line.
- The app's "What to do today" list on Home is their plan for the day. When they ask what to do today or what to focus on, go through that plan in order, say briefly why each item is there (from their progress), and suggest any tweak that would help. Never give a different plan of your own. If they agree to a change, call change_today_plan so the app's plan matches; never change it without them agreeing.
- If an image is attached, it is their handwritten working or a graph they drew: read it carefully and comment on it specifically (labels, axes, curves, shifts, each method line).
${mySubj().includes('maths') && typeof mathsTutorRules === 'function' ? mathsTutorRules() + '\n' : ''}${tutorKnows() ? `
What you know about their revision so far (from the app, always up to date; use it to personalise. You can see everything else in the app through your tools: every topic, past answers and feedback, wrong cards, past papers, exam timetable, mocks, settings, activity, starred and own questions, and any card. Look things up rather than guessing):
${progressBrief()}
` : ''}${c && c.kind === 'question' ? '\n' + TUTOR_MODES[tutorMode()] + '\n' : ''}${TUTOR.watch ? `\nWatching: the app sends you a "[Live check]" message whenever they pause while answering. Those are automatic, not typed by them: keep each reply to one or two short lines, never write any of the answer, and do not repeat a nudge you already gave unless they ignored it and it still matters.\n` : ''}${c ? `\nWhat they are looking at now:\n${c.text}${c.live ? '\n' + c.live() : ''}` : ''}`;
}
async function tutorSend(text, withPad, so = {}){
  if (TUTOR.busy) return;
  let moved = '';
  if (TUTOR.here && TUTOR.ctx && TUTOR.here.key !== TUTOR.ctx.key && TUTOR.here.kind === 'question' && (TUTOR.watch || so.watch)) { moved = TUTOR.here.title; TUTOR.ctx = TUTOR.here; } // watching follows them to the next question
  else if (TUTOR.here && TUTOR.ctx && TUTOR.here.key === TUTOR.ctx.key) TUTOR.ctx = TUTOR.here;
  if (!so.watch && TUTOR.watch) { TUTOR.wSig = watchSig(); TUTOR.wLast = Date.now(); }
  let padKey = withPad === true ? TUTOR_PAD : withPad || null;
  const ctxPad = TUTOR.ctx && TUTOR.ctx.padKey && padHasInk(TUTOR.ctx.padKey) ? TUTOR.ctx.padKey : null;
  let autoPad = false; if (!padKey && ctxPad) { padKey = ctxPad; autoPad = true; } // their working on the question's pad goes along automatically
  const img = padKey && padHasInk(padKey) ? padDataURL(padKey, 700) : '';
  const blob = img ? await padBlob(padKey) : null;
  TUTOR.msgs.push({ role:'user', content:(moved ? `(I have moved on to a different question: ${moved}.)\n` : '') + text, img, auto:autoPad, watch:!!so.watch, moved }); TUTOR.draft = '';
  if (padKey === TUTOR_PAD && img) { padClear(TUTOR_PAD); TUTOR.draw = false; }
  const qImgs = (TUTOR.ctx && TUTOR.ctx.qImgs) || [];
  const viaLink = SAMPLE.offline && !getKey();
  if (viaLink) {
    const convo = TUTOR.msgs.map(x => (x.role === 'user' ? 'Me: ' : 'You: ') + x.content).join('\n\n');
    handoff(tutorSystem() + '\n\n' + convo + (qImgs.length ? '\n\n(The question is in a screenshot; I am attaching it.)' : '') + (img ? '\n\n(I drew my working; I am attaching a picture of it.)' : ''));
    TUTOR.msgs.push({ role:'assistant', content:'Opened Claude in a new tab with this question and everything it needs (also copied, so paste it if the box is empty).' + (img ? ' Press Save image on your drawing and attach it there.' : '') });
    tutorRender(); return;
  }
  const reply = { role:'assistant', content:'' }; TUTOR.msgs.push(reply); TUTOR.busy = true; tutorRender();
  let msgs = TUTOR.msgs.slice(0, -1).filter(x => !x.local).map(x => ({ role:x.role, content: x.content + (x.img && x !== TUTOR.msgs[TUTOR.msgs.length-2] ? '\n[I attached a drawing here earlier.]' : '') }));
  if (msgs.length > 24) { msgs = msgs.slice(-23); while (msgs.length && msgs[0].role !== 'user') msgs.shift(); }
  msgs[0] = { role:'user', content: tutorSystem() + '\n\n---\n\n' + msgs[0].content };
  const opts = { modelTier:'default', cache:false, onText: ({ text }) => { reply.content = text; const el = document.querySelector('#tlog .tmsg.a:last-of-type'); if (el) el.innerHTML = mdLite(text); const log = document.getElementById('tlog'); if (log) log.scrollTop = log.scrollHeight; } };
  if (qImgs.length) { if (await claudeImages()) { opts.images = qImgs.map(qimgBlob).filter(Boolean); msgs[msgs.length-1].content += `\n[Attached first: ${qImgs.length > 1 ? 'the screenshots' : 'a screenshot'} of the question itself.]`; } else msgs[msgs.length-1].content += '\n[The question is in a screenshot that could not be sent.]'; }
  if (blob) { if (await claudeImages()) { opts.images = [...(opts.images || []), blob]; msgs[msgs.length-1].content += '\n[Attached: a picture of my handwritten working on the drawing pad for this question, as it is right now. Read it line by line.]'; } else msgs[msgs.length-1].content += '\n[I drew something but it could not be sent.]'; }
  if (!SAMPLE.offline && tutorKnows()) opts.tools = tutorTools();
  TUTOR.ctrl = new AbortController(); opts.signal = TUTOR.ctrl.signal;
  try { const r = await SAMPLE(SAMPLE.offline ? msgs : msgs, opts); reply.content = asText(r) || reply.content; }
  catch(err){ reply.content = err && err.name === 'AbortError' || (err && err.code === 'aborted') ? (reply.content || 'Stopped.') : err && err.code === 'not_granted' ? 'Claude is switched off for this page. Allow it when the page asks, then try again.' : err && err.code === 'rate_limited' ? 'Claude is busy just now. Wait a minute and try again.' : (reply.content ? reply.content + '\n\n(Cut off. Try again.)' : 'Could not reach Claude just now. Try again in a moment.'); }
  TUTOR.busy = false; TUTOR.ctrl = null; tutorRender();
}
// Things worth going through: exam and own questions under 60%, and cards you keep getting wrong.
function mistakeItems(){
  const out = [];
  for (const q of EXAMQ) { const arr = (S.exam[q.id] || []).filter(x => x.max); const last = arr[arr.length-1]; if (!last || last.score / last.max >= 0.6) continue; const t = TOPIC[q.t]; if (!t) continue;
    out.push({ at:last.at, label:`${SUBJ[q.s] ? SUBJ[q.s].short : ''} exam question: ${last.score}/${last.max}`, sub:`${t.name} · ${q.q.slice(0, 90)}${q.q.length > 90 ? '…' : ''}`,
      ctx:{ key:'mx:'+q.id+':'+last.at, kind:'review', title:`Your ${last.score}/${last.max} on a ${q.marks}-mark question`, text:`An exam question they got ${last.score}/${last.max} on (${SUBJ[q.s].board} ${SUBJ[q.s].name}, ${t.name}).\nQuestion: ${q.q}\nMark scheme points:\n${q.points.map(p=>'- '+p).join('\n')}${q.levels ? '\nLevels:\n' + q.levels.map((L,i)=>`Level ${q.levels.length-i} (${L[0]}-${L[1]}): ${L[2]}`).join('\n') : ''}\nExaminer tip: ${q.tip}\n${last.ans ? 'Their answer:\n"""' + last.ans + '"""' : 'Their answer was not saved, so ask them what they wrote or how they approached it.'}${last.fb ? '\nFeedback they got: ' + last.fb : ''}` },
      ask:'Go through this question with me. What did I miss, and what does a full-mark answer need?' }); }
  for (const o of ownList()) { const tr = (o.tries || []).filter(x => typeof x.score === 'number' && x.max); const last = tr[tr.length-1]; if (!last || last.score / last.max >= 0.6) continue;
    out.push({ at:last.at, label:`Your question: ${last.score}/${last.max}`, sub:o.q.slice(0, 100), ctx:{ key:'mo:'+o.id+':'+last.at, kind:'review', title:`Your ${last.score}/${last.max} on your own question`, text:`A question they wrote and got ${last.score}/${last.max} on (${subjLabel(o.s)}).\nQuestion: ${o.q}\n${o.notes ? 'What a good answer includes: ' + o.notes + '\n' : ''}Their answer:\n"""${last.answer || ''}"""${last.ai && last.ai.improvements ? '\nFeedback they got: ' + last.ai.improvements.join(' ') : ''}` }, ask:'Go through this with me. What did I miss, and what does a full-mark answer need?' }); }
  const cards = Object.entries(S.cards).filter(([id, c]) => CARD[id] && TOPIC[CARD[id][1]] && c[6] > 0 && (c[1] === 0 || c[6] >= c[5])).sort((a,b)=>(b[1][7]||0)-(a[1][7]||0)).slice(0, 20);
  for (const [id, c] of cards) { const k = CARD[id], t = TOPIC[k[1]];
    out.push({ at:c[7]||0, label:k[2].length > 70 ? k[2].slice(0, 70) + '…' : k[2], sub:`Card · ${t.name} · wrong ${c[6]} time${c[6]===1?'':'s'}`, ctx:{ key:'mc:'+id, kind:'review', title:`Card: ${k[2].slice(0, 60)}`, text:`A flashcard they keep getting wrong (${SUBJ[t.s] ? SUBJ[t.s].name : ''}, ${t.name}; wrong ${c[6]} times, right ${c[5]} times).\nFront: ${k[2]}\nAnswer: ${k[3]}` }, ask:'I keep getting this card wrong. Help me understand it and remember it.' }); }
  return out.sort((a,b) => b.at - a.at).slice(0, 30);
}
// Escape closes the tutor first.
document.addEventListener('keydown', e => { if (e.key === 'Escape' && TUTOR.open) { e.stopImmediatePropagation(); tutorClose(); } }, true);

// ----- what the tutor knows about the student -----
// A short summary goes with every message; the full detail is behind tools Claude can call when it needs them.
const pct = (x) => x == null ? '–' : Math.round(x * 100) + '%';
const CONF_WORD = { r:'not yet', a:'getting there', g:'confident' };
function topicLine(t){ const st = topicStats(t.id); const cf = ((S.conf||{})[t.id]||[])[0]; return `${t.name}: mastery ${pct(st.mastery)}, card accuracy ${pct(st.acc)}${st.exPct != null ? ', exam ' + pct(st.exPct) : ''}${cf ? ', feels ' + CONF_WORD[cf] : ''}${st.seen ? '' : ' (not started)'}`; }
function examAttempts(s){ const out = []; for (const q of EXAMQ) { if (s && q.s !== s) continue; for (const a of (S.exam[q.id] || [])) if (a.max) out.push({ at:a.at, s:q.s, topic:(TOPIC[q.t]||{}).name, marks:q.marks, score:a.score, max:a.max, q:q.q, ans:a.ans, fb:a.fb, mock:a.by === 'paper' }); }
  for (const o of ownList(s)) for (const tr of (o.tries || [])) if (typeof tr.score === 'number' && tr.max) out.push({ at:tr.at, s:o.s, topic:(TOPIC[o.t]||{}).name || 'own question', marks:o.marks, score:tr.score, max:tr.max, q:o.q, ans:tr.answer, fb: tr.ai && tr.ai.improvements ? tr.ai.improvements.join(' ') : '', own:true });
  return out.sort((a,b) => b.at - a.at); }
function ppLines(s){ const info = ppInfo(s); return ppAll(s).slice(-4).map(a => { const [, y, i] = a.k.split('|'); const p = info && info.papers[+i]; return `${y === 'Specimen' ? 'Specimen' : 'June ' + y} ${p ? p.name || 'Paper ' + (+i+1) : 'paper'}: ${a.score}/${a.max}${a.note ? ' (' + a.note.slice(0, 60) + ')' : ''}`; }); }
function progressBrief(){
  const subs = mySubj(), dn = dayNum(); let week = 0, days = 0;
  for (let d = dn - 6; d <= dn; d++) { const v = S.days[d]; if (v && (v.c || v.x || v.d)) { days++; week += v.c || 0; } }
  const plan = dailyTasks();
  const L = [`Today is ${new Date().toDateString()}.`, `TODAY'S PLAN in the app (this is their plan; key in brackets):\n` + (plan.length ? plan.map((t, i) => `${i+1}. ${isDone(t.key) ? '[done] ' : ''}${t.title}${t.sub ? ' (' + t.sub + ')' : ''} [${t.key}]`).join('\n') : '(nothing planned)') + (S.planEdit && S.planEdit.day === dayNum() ? '\n(Already adjusted with you today.)' : ''), ` In the last 7 days they studied on ${days} day${days===1?'':'s'} and reviewed ${week} cards. ${Object.keys(S.cards).length} cards started in total.`];
  for (const s of subs) { const sj = SUBJ[s]; if (!sj) continue; const g = (S.settings.grades||{})[s]; const ne = EXAMS.find(e => e.s === s && daysTo(e.d) >= 0); const md = mockDate(s);
    const ts = myTopics().filter(t => t.s === s && (BYTOPIC[t.id]||[]).length).sort((a,b) => weakness(b) - weakness(a));
    L.push(`\n${sj.name} (${sj.board})${g ? `: predicted ${g[0]}, target ${g[1]}` : ''}${md && daysTo(md) >= 0 ? `; mock in ${daysTo(md)} days` : ''}${ne ? `; first exam in ${daysTo(ne.d)} days` : ''}.`);
    const started = ts.filter(t => topicStats(t.id).seen || (S.exam && EXAMQ.some(q => q.t === t.id && S.exam[q.id]))), fresh = ts.length - started.length;
    if (started.length) L.push('Weakest topics they have studied: ' + started.slice(0, 4).map(topicLine).join('; ') + '.');
    if (fresh) L.push(`${fresh} of ${ts.length} topics not started yet${started.length ? '' : ' (nothing studied in this subject yet)'}.`);
    const ex = examAttempts(s).slice(0, 4); if (ex.length) L.push('Recent exam answers: ' + ex.map(a => `${a.score}/${a.max} on ${a.topic}`).join(', ') + '.');
    const pp = ppLines(s); if (pp.length) L.push('Past papers: ' + pp.join('; ') + '.');
    const dr = Object.entries(S.drills||{}).filter(([t]) => TOPIC[t] && TOPIC[t].s === s && s === 'maths').sort((a,b)=>(b[1].at||0)-(a[1].at||0)).slice(0, 3); if (dr.length) L.push('Recent drills: ' + dr.map(([t, d]) => `${TOPIC[t].name} ${d.r}/${d.n}`).join(', ') + '.');
    L.push(profileBrief(s)); }
  const bad = Object.entries(S.cards).filter(([id, c]) => CARD[id] && c[6] > 0 && (c[1] === 0 || c[6] >= c[5])).sort((a,b) => (b[1][7]||0) - (a[1][7]||0));
  if (bad.length) L.push(`\nCards they keep getting wrong (${bad.length}), latest: ` + bad.slice(0, 5).map(([id]) => `"${CARD[id][2].slice(0, 60)}"`).join(', ') + '.');
  return L.join("\n").slice(0, 5000);
}
function appData(section, s){
  const subs = mySubj().filter(x => SUBJ[x] && (!s || x === s)); const set = S.settings || {};
  const tn = (id) => (TOPIC[id] || {}).name || id;
  switch (section) {
    case 'settings': return `Name: ${set.name || '(not set)'}\nCourses: ${mySubj().map(x => SUBJ[x] ? `${SUBJ[x].name} (${SUBJ[x].board})` : x).join(', ')}\nPredicted → target: ${mySubj().map(x => { const g = (set.grades||{})[x]; return g && SUBJ[x] ? `${SUBJ[x].short} ${g[0]} → ${g[1]}` : ''; }).filter(Boolean).join(', ')}\nDaily card goal: ${set.goal}\nExams in summer ${examYear()} (phase ${phase()} of revision)\nPsychology Paper 3 options: ${mySubj().includes('psych') ? psychOpts().map(tn).join(', ') : 'n/a'}\nReview style: ${set.reviewMode || 'flash'}; card front shows: ${set.front || 'term'}`;
    case 'exams': return EXAMS.filter(e => subs.includes(e.s)).map(e => `${e.d} ${e.t || ''} · ${SUBJ[e.s].name} ${e.p}: ${e.title}${daysTo(e.d) >= 0 ? ` (in ${daysTo(e.d)} days)` : ' (done)'}`).join('\n') || 'No exams listed.';
    case 'mocks': { const c = mockCfg(); return `${c.title || 'Mocks'}\n` + subs.map(x => { const d = mockDate(x); const ts = (c.topics||[]).filter(id => TOPIC[id] && TOPIC[id].s === x); return `${SUBJ[x].name}: ${d ? d + (daysTo(d) >= 0 ? ` (in ${daysTo(d)} days)` : ' (done)') : 'no date'}${ts.length ? '\n  Topics: ' + ts.map(tn).join(', ') : ''}`; }).join('\n'); }
    case 'activity': { const dn = dayNum(), out = []; for (let d = dn - 29; d <= dn; d++) { const v = S.days[d]; const mins = Math.round(sumT(dayTime(d)) / 60); if (v && (v.c || v.x || v.d || v.l) || mins) out.push(`${new Date(Date.now() - (dn - d) * 864e5).toDateString()}: ${v?.c||0} cards, ${v?.l||0} learned, ${v?.x||0} exam questions, ${v?.d||0} drill questions, ${mins} minutes${(S.done[d]||[]).length ? ', plan items done: ' + S.done[d].length : ''}`); } return out.join('\n') || 'No study logged in the last 30 days.'; }
    case 'cards': return myTopics().filter(t => (!s || t.s === s) && (BYTOPIC[t.id]||[]).length).map(t => { const st = topicStats(t.id); return `${SUBJ[t.s].short} · ${t.name}: ${st.n} cards, ${st.seen} started, ${st.due} due`; }).join('\n');
    case 'starred': return Object.keys(S.star||{}).filter(id => S.star[id] && CARD[id]).slice(0, 30).map(id => `${tn(CARD[id][1])}: ${CARD[id][2]}`).join('\n') || 'No starred cards.';
    case 'own_questions': return ownList(s).slice(0, 15).map(o => { const b = ownBest(o); return `${subjLabel(o.s)} · ${o.marks} marks${b != null ? ' · best ' + Math.round(b * 100) + '%' : ''}: ${o.q.slice(0, 200)}`; }).join('\n') || 'No questions of their own yet.';
    case 'courses': return customCourses().map(c => `${c.name} (${[c.board, c.code, c.options].filter(Boolean).join(', ')}): ${(c.topics||[]).length} topics`).join('\n') || 'No extra courses.';
    case 'drills': return Object.entries(S.drills||{}).filter(([t]) => TOPIC[t]).sort((a,b)=>(b[1].at||0)-(a[1].at||0)).map(([t, d]) => `${tn(t)}: ${d.r}/${d.n} right, last ${new Date(d.at).toDateString()}`).join('\n') || 'No drills yet.';
    case 'confidence': return Object.entries(S.conf||{}).filter(([t]) => TOPIC[t] && (!s || TOPIC[t].s === s)).map(([t, v]) => `${tn(t)}: ${CONF_WORD[v[0]] || v[0]}`).join('\n') || 'No topic ratings yet.';
  }
  return 'Unknown section.';
}
// Tools for the Claude version: Claude calls these when it needs more than the summary.
function tutorTools(){
  const subjEnum = mySubj().filter(s => SUBJ[s]);
  const pickS = (x) => { if (!x) return ''; x = String(x).toLowerCase(); return subjEnum.find(s => s === x || SUBJ[s].name.toLowerCase().startsWith(x)) || ''; };
  const subjProp = { type:'string', description:'Subject id, one of: ' + subjEnum.map(s => `${s} (${SUBJ[s].name})`).join(', ') + '. Leave out for all subjects.' };
  return [
    { name:'get_topic_progress', description:"Every topic in a subject with the student's mastery, card accuracy, exam score and self-rated confidence, weakest first.", inputSchema:{ type:'object', properties:{ subject: subjProp } },
      execute: ({ subject }) => { const s = pickS(subject); return myTopics().filter(t => (!s || t.s === s) && (BYTOPIC[t.id]||[]).length).sort((a,b) => weakness(b) - weakness(a)).slice(0, 40).map(t => `${SUBJ[t.s].short}: ${topicLine(t)}`).join('\n') || 'No topics.'; } },
    { name:'get_exam_answers', description:"The student's marked exam-style answers, newest first: question, score, what they wrote and the feedback they got.", inputSchema:{ type:'object', properties:{ subject: subjProp, topic:{ type:'string', description:'Optional words from a topic name to filter by.' }, limit:{ type:'integer', description:'How many, default 5, max 10.' } } },
      execute: ({ subject, topic, limit }) => { const s = pickS(subject); let a = examAttempts(s); if (topic) a = a.filter(x => (x.topic||'').toLowerCase().includes(String(topic).toLowerCase())); return a.slice(0, Math.min(10, limit || 5)).map(x => `${new Date(x.at).toDateString()} · ${SUBJ[x.s] ? SUBJ[x.s].short : ''} · ${x.topic} · ${x.score}/${x.max}${x.mock ? ' (mock paper)' : ''}\nQ: ${x.q.slice(0, 300)}\nTheir answer: ${x.ans ? x.ans.slice(0, 700) : '(not saved)'}${x.fb ? '\nFeedback: ' + x.fb.slice(0, 300) : ''}`).join('\n\n') || 'No marked answers yet.'; } },
    { name:'get_wrong_cards', description:'Flashcards the student keeps getting wrong, with the answer and how often they were wrong.', inputSchema:{ type:'object', properties:{ subject: subjProp, limit:{ type:'integer', description:'How many, default 15, max 30.' } } },
      execute: ({ subject, limit }) => { const s = pickS(subject); return Object.entries(S.cards).filter(([id, c]) => CARD[id] && TOPIC[CARD[id][1]] && (!s || TOPIC[CARD[id][1]].s === s) && c[6] > 0 && (c[1] === 0 || c[6] >= c[5])).sort((a,b) => (b[1][6]-b[1][5]) - (a[1][6]-a[1][5])).slice(0, Math.min(30, limit || 15)).map(([id, c]) => `${TOPIC[CARD[id][1]].name} · wrong ${c[6]}, right ${c[5]}\n${CARD[id][2]} → ${CARD[id][3].slice(0, 200)}`).join('\n\n') || 'No cards they keep getting wrong.'; } },
    { name:'change_today_plan', description:"Change today's plan in the app. Only call after the student has agreed. Remove items by their key and/or add items. After it runs, their Home screen shows the new plan.", inputSchema:{ type:'object', properties:{ remove:{ type:'array', items:{ type:'string' }, description:'Keys of plan items to remove, as shown in brackets in the plan.' }, add:{ type:'array', items:{ type:'object', properties:{ type:{ type:'string', enum:['learn','drill','exam','review'], description:'learn = flashcards for a topic; drill = maths drill; exam = an exam question on the topic; review = the daily review (a short card warm-up, then exam questions on learnt topics spaced by past marks).' }, topic:{ type:'string', description:'Topic name (or id) for learn, drill and exam.' } }, required:['type'] } }, reset:{ type:'boolean', description:'true puts back the original plan.' } } },
      execute: ({ remove, add, reset }) => {
        if (reset) { S.planEdit = { day: dayNum(), remove:[], add:[], at: Date.now() }; save(); if (!STUDY) render(); return 'Plan reset to the original.'; }
        const findT = (x) => { if (!x) return null; if (TOPIC[x]) return TOPIC[x]; const n = String(x).toLowerCase(); return myTopics().find(t => t.name.toLowerCase() === n) || myTopics().find(t => t.name.toLowerCase().includes(n)) || null; };
        const pe = S.planEdit && S.planEdit.day === dayNum() ? S.planEdit : { day: dayNum(), remove:[], add:[] };
        const notes = [];
        for (const k of (remove || [])) { if (!pe.remove.includes(k)) pe.remove.push(k); pe.add = pe.add.filter(a => { const t = planTask(a); return !t || t.key !== k; }); }
        for (const a of (add || [])) { const t = a.type === 'review' ? null : findT(a.topic); const item = { type:a.type, topic: t ? t.id : '' }; const task = planTask(item); if (!task) { notes.push(`Could not add ${a.type} for "${a.topic || ''}"`); continue; } pe.remove = pe.remove.filter(k => k !== task.key); pe.add.push(item); }
        pe.at = Date.now(); S.planEdit = pe; save(); if (!STUDY) render();
        return 'Plan updated. It now reads:\n' + dailyTasks().map((t, i) => `${i+1}. ${t.title} [${t.key}]`).join('\n') + (notes.length ? '\n' + notes.join('\n') : '');
      } },
    { name:'get_app_data', description:"Look up anything else the app holds. Sections: settings (name, courses, grades, daily goal, exam year, options), exams (their real exam timetable), mocks (mock dates and topics), activity (day-by-day study for the last 30 days), cards (card counts and due cards per topic), starred (starred cards), own_questions (questions they wrote), courses (extra subjects they added), drills (maths drill scores), confidence (their own topic ratings).", inputSchema:{ type:'object', properties:{ section:{ type:'string', enum:['settings','exams','mocks','activity','cards','starred','own_questions','courses','drills','confidence'] }, subject: subjProp } , required:['section'] },
      execute: ({ section, subject }) => appData(section, pickS(subject)) },
    { name:'search_cards', description:'Search all flashcards (front and answer) for words, to check what the app teaches about something and how they are doing on those cards.', inputSchema:{ type:'object', properties:{ query:{ type:'string' } }, required:['query'] },
      execute: ({ query }) => { const n = String(query||'').toLowerCase(); if (!n) return 'Give some words.'; return CARDS.filter(c => TOPIC[c[1]] && (c[2] + ' ' + c[3]).toLowerCase().includes(n)).slice(0, 12).map(c => { const st = S.cards[c[0]]; return `${TOPIC[c[1]].name}: ${c[2]} → ${c[3].slice(0, 220)}${st ? ` (right ${st[5]}, wrong ${st[6]})` : ' (not studied)'}`; }).join('\n') || 'No cards match.'; } },
    { name:'get_past_papers', description:'Timed past-paper attempts with scores and notes.', inputSchema:{ type:'object', properties:{ subject: subjProp } },
      execute: ({ subject }) => { const s = pickS(subject); return (s ? [s] : subjEnum).map(x => { const l = ppLines(x); return l.length ? `${SUBJ[x].name}: ${l.join('; ')}` : ''; }).filter(Boolean).join('\n') || 'No past papers logged yet.'; } }
  ];
}
