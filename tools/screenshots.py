"""Takes the product pictures used on the landing page: python tools/screenshots.py

Every picture is the real app with a made-up student ("Sam") and sample progress, so no real person's data appears.
It uses the browser driver from tests/harness.py, so it needs only Python and Chrome or Edge, plus the internet for the fonts."""
import base64, os, pathlib, sys, time
root = pathlib.Path(__file__).resolve().parent.parent; sys.path.insert(0, str(root / 'tests'))
from harness import Browser, Lab, Server

# Runs inside the page: a student part-way through Year 13 with a few weeks of history.
SEED = r'''
function seed() {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const now = Date.now(), day = 864e5, dn = dayNum();
  S = blank();
  Object.assign(S.settings, { name: 'Sam', subjects: ['psych', 'maths', 'econ'], onboarded: true, goal: 30, examYear: y13Year(), mock: { title: 'Mocks', date: '', topics: [] }, tipsHidden: true, diag: { at: now - 20 * day, done: true } });
  S.settings.grades = { psych: ['B', 'A'], maths: ['B', 'A'], econ: ['C', 'B'] };
  const skill = {}; TOPICS.forEach(t => { skill[t.id] = rnd(); });
  CARDS.forEach(c => { const sk = skill[c[1]]; if (sk == null || rnd() > .55 + sk * .3) return;
    const iv = sk > .66 ? 12 + Math.round(rnd() * 20) : sk > .33 ? 3 + Math.round(rnd() * 6) : 1;
    const right = 1 + Math.round(sk * 5), wrong = Math.round((1 - sk) * 3);
    S.cards[c[0]] = [2.5, iv, dn + Math.round(rnd() * iv) - 2, right + wrong, wrong, right, wrong, now - Math.round(rnd() * 20) * day]; });
  EXAMQ.forEach(q => { const sk = skill[q.t]; if (sk == null || rnd() > .35) return;
    const n = 1 + Math.round(rnd() * 2);
    for (let i = 0; i < n; i++) { const f = Math.min(1, Math.max(.15, sk * .7 + .2 + i * .06 + (rnd() - .5) * .15)), at = now - Math.round((n - i) * 6 + rnd() * 5) * day;
      (S.exam[q.id] ||= []).push({ at, score: Math.round(f * q.marks), max: q.marks, by: 'claude' }); } });
  for (let d = dn - 27; d <= dn; d++) if (rnd() > .25) S.days[d] = { c: 10 + Math.round(rnd() * 35), l: 0, x: Math.round(rnd() * 3), d: 0, m: 0 };
  S.days[dn] = { c: 14, l: 0, x: 1, d: 0, m: 0 };
  save(); VIEW = 'home'; STUDY = null; render();
}
seed();'''

# The marking card is the app's own aiHTML() component, shown with an example result for a 16-mark Psychology question.
MARKING = r'''
function marking() {
  const q = EXAMQ.find(x => x.id === 'xp2');
  const a = { mark: 11, level: 'Level 3 (9-12)', summary: 'Accurate description of proximity, location and uniform from Milgram\'s variations, with some evaluation. To reach Level 4, your evaluation needs to be developed and linked back to situational explanations.',
    strengths: ['Clear, accurate AO1 on proximity and location, with the obedience percentages', 'Uses Bickman (1974) to support the uniform variable', 'Raises the lack of mundane realism as a weakness'],
    improvements: ['Develop each AO3 point: say why it matters for situational explanations', 'Add a counterpoint, e.g. dispositional explanations such as the authoritarian personality', 'Finish with a judgement on how far situation explains obedience'],
    mark_scheme: ['AO1: knowledge of situational variables from Milgram\'s variations', 'AO3: evaluation using research support, methodology and alternative explanations'],
    ao: { AO1: [5, 6], AO3: [6, 10] }, confidence: 'medium', confidence_reason: 'Close to the Level 3/4 boundary.' };
  document.getElementById('main').innerHTML = `<div class="stack" style="max-width:720px">
    <section class="card pad-lg stack s-psych"><div class="row between"><span class="pill subj">Psych ${esc(q.paper)} · ${esc(TOPIC[q.t].name)}</span><span class="mono small"><b>${q.marks}</b> marks · <span class="muted">${esc(q.ao)}</span></span></div><p style="margin:0;font-weight:600">${esc(q.q)}</p></section>
    <section class="card stack"><div class="row between"><h3>${ic('spark','style="width:18px;height:18px;vertical-align:-3px"')} Claude as examiner</h3></div>${aiHTML(a, 'psych', q.marks)}</section></div>`;
}
marking();'''

SHOTS = [('shot-home', 1280, 860, None, None), ('shot-phone', 390, 844, None, None), ('shot-marking', 1280, 1100, MARKING, '#main > div'), ('shot-progress', 1280, 900, "go('progress')", None)]

def main():
    br = Browser(); server = Server()
    for name, w, h, step, clip in SHOTS:
        lab = Lab(br, server); d = lab.device(size=(w, h), open=False)
        d.call('Emulation.setDeviceMetricsOverride', width=w, height=h, deviceScaleFactor=2, mobile=w < 700)
        d.call('Emulation.setScrollbarsHidden', hidden=True); d.call('Fetch.enable', patterns=[{'urlPattern': 'https://www.gstatic.com/*'}]); d.open(); d.js(SEED); d.js('await document.fonts.ready'); time.sleep(.8)
        if step: d.js(step); time.sleep(.6)
        box = {'x': 0, 'y': 0, 'width': w, 'height': h}
        if clip: box = d.js(f"(r => ({{ x: r.x - 24, y: r.y - 24, width: r.width + 48, height: r.height + 48 }}))(document.querySelector('{clip}').getBoundingClientRect())")
        out = root / 'img' / (name + '.webp'); out.write_bytes(base64.b64decode(d.call('Page.captureScreenshot', format='webp', quality=82, captureBeyondViewport=bool(clip), clip=dict(box, scale=1))['data'])); print(out.name, out.stat().st_size, box['width'], box['height'], flush=True)
        lab.close()
    br.close()

if __name__ == '__main__': main(); os._exit(0)
