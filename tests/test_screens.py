"""Every screen opens at desktop and phone width with no page errors and no sideways scrolling."""
from harness import student

SCREENS = ['home', 'sets', 'review', 'exam', 'papers', 'drills', 'progress', 'time', 'plan', 'settings', 'start', 'about']
CARD = [2, 1, 1, 0, 0, 0, 0, 1000]

def walk(lab, **k):
    d = lab.device(state=student(cards={'x': CARD}), **k); bad = []
    for v in SCREENS:
        d.js(f"go('{v}')"); d.wait(f"VIEW === '{v}'"); r = d.js("[document.documentElement.scrollWidth - document.documentElement.clientWidth, document.getElementById('main').innerText.length]")
        if r[0] > 1: bad.append(f'{v} scrolls sideways by {r[0]}px')
        if r[1] < 40: bad.append(f'{v} is empty')
    assert not bad and not d.errors, f'{bad} {d.errors}'

def test_desktop(lab): walk(lab)
def test_phone(lab): walk(lab, size=(390, 844))
def test_claude_version(lab): walk(lab, claude=True)

def test_home_opens_after_setup(lab):
    d = lab.device(); d.js("S.settings.onboarded = true; save(); go('home')"); d.wait("document.querySelector('.dash')"); assert not d.errors, d.errors

def test_every_exam_question_opens(lab):
    d = lab.device(state=student())
    bad = d.js("EXAMQ.filter(q => { try { openExam(q.id); const t = document.getElementById('main').innerText; STUDY = null; return t.length < 60 || /undefined|NaN|\\[object/.test(t); } catch(e) { STUDY = null; return true; } }).map(q => q.id)")
    assert not bad and not d.errors, f'{bad} {d.errors}'

def test_every_topic_opens(lab):
    d = lab.device(state=student())
    bad = d.js("myTopics().filter(t => { try { openTopic(t.id); return document.getElementById('main').innerText.length < 60; } catch(e) { return true; } }).map(t => t.id)")
    assert not bad and not d.errors, f'{bad} {d.errors}'

def test_phone_buttons_never_sit_on_top_of_each_other(lab):
    for w, h in ((390, 844), (360, 640)):
        d = lab.device(claude=True, state=student(cards={'x': CARD}), size=(w, h)); d.wait("document.getElementById('tutorFab') && !document.getElementById('tutorFab').hidden")
        assert d.js("document.querySelector('.top-in').contains(document.getElementById('tutorFab'))"), 'Ask Claude should be in the top bar'
        assert d.js("[...document.querySelectorAll('.top-in > *, .tabbar .nav-a')].every(e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= document.documentElement.clientWidth + 1; })"), f'something runs off the edge at {w}px'
        assert d.js("[...document.querySelectorAll('.tabbar .nav-a span')].every(e => e.getBoundingClientRect().width <= e.parentNode.getBoundingClientRect().width)"), 'a tab label is too wide'
        d.js("go('drills')"); d.wait("VIEW === 'drills'"); assert d.js("[...document.querySelectorAll('.tabbar [aria-current], .subnav [aria-current]')].map(a => a.hash).sort().join()") == '#drills,#exam'
        d.js("document.getElementById('tutorFab').click()"); d.wait("document.getElementById('tutor')"); d.close()

def test_no_drills_tab_without_maths(lab):
    d = lab.device(state=student(settings={'subjects': ['psych', 'econ']}), size=(390, 844))
    d.js("go('exam')"); d.wait("VIEW === 'exam'"); assert d.js("[...document.querySelectorAll('.subnav a')].map(a => a.hash).join()") == '#exam,#papers'

def test_no_question_or_page_scrolls_sideways_on_a_phone(lab):
    d = lab.device(state=student(), size=(390, 844))
    wide = d.js("""(() => { const out = [], over = () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      const pick = {}; EXAMQ.forEach(q => { const k = q.s + (q.chapter ? q.book + q.chapter : q.t); if (!pick[k] || (q.subtopic || '').length > (pick[k].subtopic || '').length) pick[k] = q; });
      Object.values(pick).forEach(q => { openExam(q.id); if (over()) out.push(q.id); }); STUDY = null;
      ['home','sets','review','exam','papers','drills','progress','time','plan','settings'].forEach(v => { VIEW = v; render(); if (over()) out.push(v); }); return out; })()""")
    assert not wide, wide

def test_tab_labels_fit_with_wide_fonts_and_large_text(lab):
    for size in ('m', 'xl'):
        d = lab.device(state=student(settings={'textSize': size}), size=(360, 640))
        d.js("{ const s = document.createElement('style'); s.textContent = '.tabbar *{font-family:Verdana,\"DejaVu Sans\",sans-serif!important;letter-spacing:.4px}'; document.head.append(s); render(); }")
        r = d.js("[...document.querySelectorAll('.tabbar .nav-a')].map(a => [a.textContent, a.querySelector('span').getBoundingClientRect().width - a.clientWidth, parseFloat(getComputedStyle(a).fontSize)])")
        assert len(r) == 5 and all(x[1] <= 0 and x[2] >= 6.5 for x in r), (size, r); d.close()

def test_top_bar_fits_small_phones_in_every_save_state(lab):
    bad = []
    for w in (390, 360):
        d = lab.device(claude=True, state=student(), size=(w, 740)); d.wait("document.getElementById('tutorFab') && !document.getElementById('tutorFab').hidden")
        for wide in (False, True):
            if wide: d.js("{ const s = document.createElement('style'); s.textContent = '.top *{font-family:Verdana,\"DejaVu Sans\",sans-serif!important}'; document.head.append(s); }")
            for size in ('m', 'l', 'xl'):
                d.js("S.settings.textSize = %r; applyTextSize()" % size)
                for state, txt, short in (('ok', 'Synced', 'Synced'), ('warn', 'Saving…', 'Syncing'), ('warn', 'Not synced, saved here', 'Not synced'), ('warn', 'Offline, saved here', 'Offline'), ('local', 'Offline, saved here', 'Offline')):
                    r = d.js("(() => { setSync(%r, %r); const e = [...document.querySelectorAll('.top-in > *')].map(x => x.getBoundingClientRect()).filter(x => x.width); const b = document.querySelector('.top .brand'); return [document.getElementById('syncShort').textContent, Math.max(...e.map(x => x.right)) - innerWidth, Math.max(...e.slice(1).map((x, i) => e[i].right - x.left)), b.scrollWidth - b.clientWidth]; })()" % (state, txt))
                    if r[0] != short or r[1] > 0 or r[2] > 1 or (r[3] > 1 and not wide): bad.append((w, size, wide, txt, r))
        d.close()
    assert not bad, bad
