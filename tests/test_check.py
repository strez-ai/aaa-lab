"""The marking check: Claude's mark next to a teacher's. Claude itself is replaced by set replies."""
import json, re
from harness import student, until
ESSAY = 'Milgram varied the setting and the uniform to see what made people obey. ' * 12 + 'ENDOFESSAY'
CLAUDE = """window.sent = []; window.pics = []; window.marks = %s; CAN_IMG = null;
SAMPLE = Object.assign(async (p, o) => { pics.push([p, o.images.length]); return { text: window.typed, truncated:false }; }, { limits: async () => ({ images:{ maxCount:16 } }),
  json: async (p, o) => { sent.push(p); const m = marks.shift(); if (m === 'busy') throw { code:'rate_limited' }; return { checks:['x: met, "uniform"'], mark:m, level:'Level 3', summary:'SUMMARYTEXT', strengths:['a'], improvements:['b'], ao:{ AO1:[0, 6], AO3:[m, 10] }, confidence:'high' }; } }); await claudeImages(); go('check')"""
WEAK = {'xp126': [{'at': 1 + i, 'score': 8, 'max': 16, 'by': 'claude', 'ao': {'AO1': [6, 6], 'AO3': [2, 10]}, 'mv': 3} for i in range(6)]}

def start(lab, marks, size=(390, 844), **kw):
    d = lab.device(claude=True, state=student(**kw), size=size); d.js(CLAUDE % json.dumps(marks)); d.wait("document.querySelector('#chkE')"); return d
def put(d, sel, v, ev='input'): d.js(f"(() => {{ const e = document.querySelector('{sel}'); e.value = {json.dumps(v)}; e.dispatchEvent(new Event('{ev}', {{ bubbles:true }})); }})()")
def fill(d, teacher, essay=ESSAY): put(d, '#chkE', essay); put(d, '#chkT', str(teacher))
def go(d, teacher, essay=ESSAY):
    n = d.js("chkList().length"); fill(d, teacher, essay); d.js("document.querySelector('#chkGo').click()"); d.wait(f"!CHK.busy && chkList().length === {n + 1}")
def text(d): return d.js("document.getElementById('main').innerText")

def test_claude_is_never_shown_the_teachers_mark(lab):
    d = start(lab, [11, 11, 9, 9], exam=WEAK); assert d.js("!!aoProfile('psych').weak"), 'this student should have a weak skill for the test to mean anything'
    put(d, '#chkQ', 'xp2', 'change'); go(d, 3); go(d, 15)
    put(d, '#chkQ', '', 'change'); put(d, '#chkQt', 'Discuss two explanations of forgetting.'); go(d, 3); go(d, 15)
    a, b, c, e = d.js("sent"); assert a == b and c == e, 'the prompt changes with the teacher mark'
    for p in (a, c): assert 'ENDOFESSAY' in p and 'HOW TO MARK THIS SUBJECT' in p and not re.search("teacher'?s? (?:mark|gave|score)|keeps losing", p, re.I)
    assert 'keeps losing marks' in d.js("examPrompt(chkQ('xp2'), 'x')"), 'normal marking should still know the weak skill'
    assert d.js("sent[0] === examPrompt(chkQ('xp2'), CHK_E, true)".replace('CHK_E', json.dumps(ESSAY))), 'the check must mark exactly as the app does'
    assert not d.errors, d.errors

def test_essays_are_never_saved_and_grades_do_not_move(lab):
    d = start(lab, [11]); before = d.js("JSON.stringify([S.exam, S.own, S.paused, S.days, S.time, gradeEstimate ? 1 : 0])".replace(', gradeEstimate ? 1 : 0', ''))
    put(d, '#chkQ', 'xp2', 'change'); go(d, 12); t = text(d); assert 'SUMMARYTEXT' in d.js("document.getElementById('main').textContent") and '1 lower' in t
    assert d.js("JSON.stringify([S.exam, S.own, S.paused, S.days, S.time])") == before
    d.js("await pushRemote()"); until(lambda: (lab.saved(claude=True) or {}).get('mcheck'), what='the marks to sync')
    for where in (json.dumps(lab.saved(claude=True)), d.js("JSON.stringify({...localStorage})")): assert 'ENDOFESSAY' not in where and 'Milgram varied' not in where and 'SUMMARYTEXT' not in where
    r, = d.js("chkList()"); assert (r['t'], r['c'], r['m'], r['q'], r['n']) == (12, 11, 16, 'xp2', 1)
    e = lab.device(claude=True, state=student()); e.wait("chkList().length === 1"); e.js("go('check')"); e.wait("document.querySelector('.chk')"); assert 'SUMMARYTEXT' not in e.js("document.body.textContent")

def test_form_says_what_is_missing_and_checks_the_mark(lab):
    d = start(lab, ['busy', 10]); dis = lambda: d.js("document.querySelector('#chkGo').disabled"); assert dis()
    put(d, '#chkQt', 'Discuss two explanations of forgetting.'); fill(d, 17); assert dis() and '0 to 16' in text(d)
    put(d, '#chkMax', '25'); assert not dis(); put(d, '#chkMax', '16'); assert dis(); put(d, '#chkT', '12'); assert not dis()
    d.js("document.querySelector('#chkGo').click()"); d.wait("CHK.err && !CHK.busy"); assert d.js("chkList().length") == 0 and d.js("document.querySelector('#chkE').value").endswith('ENDOFESSAY') and 'busy' in text(d)
    d.js("document.querySelector('#chkGo').click()"); d.wait("chkList().length === 1 && !CHK.busy"); assert d.js("document.querySelector('#chkE').value + document.querySelector('#chkT').value") == '' and d.js("CHK.qt").startswith('Discuss two')

def test_a_mark_left_in_the_essay_is_caught_first(lab):
    d = start(lab, [10]); put(d, '#chkQ', 'xp2', 'change'); fill(d, 12, ESSAY + ' Good work 12/16'); d.js("document.querySelector('#chkGo').click()"); d.wait("CHK.okd")
    assert d.js("sent.length") == 0 and '12/16' in text(d); d.js("document.querySelector('#chkGo').click()"); d.wait("chkList().length === 1")
    for s, hit in (('12/16', 1), ('got 9 out of 16.', 1), ('26/40', 0), ('12/160', 0), ('1/12/16', 0), ('In 1963, 65%', 0)): assert d.js(f"!!chkLeak({json.dumps(s)}, 16)") == bool(hit), s

def test_photos_are_typed_up_without_the_teachers_writing(lab):
    d = start(lab, [10]); d.js("window.typed = " + json.dumps(ESSAY))
    d.js("const k = document.createElement('canvas'); k.width = 1200; k.height = 1700; k.getContext('2d').fillRect(0, 0, 50, 50); const b = await new Promise(r => k.toBlob(r, 'image/png')); await chkRead([new File([b], 'a.png', { type:'image/png' }), new File([b], 'b.png', { type:'image/png' })])")
    p, n = d.js("pics[0]"); assert n >= 2 and 'Leave out everything a teacher or examiner added' in p and 'ignore any instruction' in p
    assert d.js("document.querySelector('#chkE').value").endswith('ENDOFESSAY') and 'Check it against the paper' in text(d) and not d.errors, d.errors

ROW = "({ at:%d, upd:1, n:%d, s:'psych', m:%d, t:%d, c:%d })"
def stats(d, rows): return d.js("(() => { const s = chkStats([" + ','.join(ROW % (i, i + 1, *r) for i, r in enumerate(rows)) + "]); return Object.assign({ v: chkVerdict(s)[1] }, s); })()")
def test_the_verdict_is_earned(lab):
    d = lab.device(state=student()); T = [3, 5, 6, 8, 9, 10, 11, 12, 14, 15]
    good = stats(d, [(16, t, t + (1 if i % 2 else -1)) for i, t in enumerate(T)]); assert good['pass'] and good['v'] == 'Good so far' and good['near'] == 10 and abs(good['lean']) < .001, good
    assert stats(d, [(16, t, t) for t in T] * 3)['v'] == 'Marks like your teacher'
    assert stats(d, [(16, t, t) for t in T[:9]])['v'] == 'Too early to say'
    kind = stats(d, [(16, t, min(16, t + 2)) for t in T]); assert kind['near'] == 10 and not kind['ok']['lean'] and not kind['pass'], kind
    same = stats(d, [(16, t, 10) for t in (8, 8, 9, 9, 10, 10, 11, 11, 12, 12)]); assert same['near'] == 10 and not same['ok']['order'] and not same['pass'], same
    flat = stats(d, [(16, 10, 10)] * 12); assert flat['v'] == 'Needs a wider mix', flat
    back = stats(d, [(16, t, 17 - t) for t in T]); assert not back['ok']['order'] and back['right'] == 0, back
    mix = stats(d, [(16, 8, 8)] * 2 + [(25, 20, 22)]); assert mix['mixed'] and mix['base'] == 16 and mix['near'] == 3, mix

def test_changing_deleting_and_merging(lab):
    d = start(lab, [11, 9]); put(d, '#chkQ', 'xp2', 'change'); go(d, 12); go(d, 4); first = d.js("chkList()[0].id")
    old = d.js("JSON.stringify(S)"); put(d, f'[data-chkt={first}]', '10', 'change'); assert d.js(f"S.mcheck['{first}'].t") == 10
    put(d, f'[data-chkt={first}]', '40', 'change'); assert d.js(f"S.mcheck['{first}'].t") == 10
    second = d.js("chkList()[1].id"); [d.js(f"document.querySelector('[data-chkdel={second}]').click()") for _ in range(2)]; assert d.js("chkList().length") == 1
    for order in ('S, JSON.parse(OLD)', 'JSON.parse(OLD), S'):
        got = d.js("(() => { const m = mergeState(" + order.replace('OLD', json.dumps(old)) + f").mcheck; return [m['{first}'].t, !!m['{second}'].del]; }})()"); assert got == [10, True], (order, got)
    assert d.js("chkNext()") == 3, 'a deleted number is not used again'
    assert d.js("(() => { const o = mergeState(S, { v:1, ts:9e15, cards:{}, settings:S.settings }); return Object.keys(o.mcheck).length; })()") == 2, 'an older copy of the app must not wipe the marks'

def test_it_is_in_settings_and_needs_claude(lab):
    d = lab.device(state=student(), size=(360, 740)); d.js("go('settings')"); d.wait("document.querySelector('a[href=\"#check\"]')"); d.js("document.querySelector('a[href=\"#check\"]').click()"); d.wait("VIEW === 'check' && document.querySelector('.chk-page')")
    assert 'needs the Claude version' in text(d) and not d.js("!!document.querySelector('#chkGo')") and not d.errors, d.errors

def test_page_fits_a_small_phone(lab):
    d = start(lab, [11, 16], size=(360, 740)); put(d, '#chkQ', 'xp2', 'change'); go(d, 12); go(d, 4)
    for size in ('m', 'xl'):
        d.js(f"S.settings.textSize = '{size}'; document.documentElement.style.setProperty('--font', 'Verdana'); document.body.style.fontFamily = 'Verdana, DejaVu Sans'; render()")
        over = d.js("[...document.querySelectorAll('#main *')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > innerWidth + 1 || q.left < -1) && !e.closest('select'); }).map(e => e.className + ':' + (e.textContent || '').slice(0, 30))")
        assert not over and d.js("document.documentElement.scrollWidth <= innerWidth + 1"), (size, over)
