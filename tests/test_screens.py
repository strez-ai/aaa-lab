"""Every screen opens at desktop and phone width with no page errors and no sideways scrolling."""
from harness import student

SCREENS = ['home', 'sets', 'review', 'exam', 'papers', 'drills', 'progress', 'start', 'about']
CARD = [2, 1, 1, 0, 0, 0, 0, 1000]

def walk(lab, **k):
    d = lab.device(state=student(cards={'x': CARD}), **k); bad = []
    for v in SCREENS:
        d.js(f"go('{v}')"); d.wait(f"VIEW === '{v}'"); r = d.js("[document.documentElement.scrollWidth - innerWidth, document.getElementById('main').innerText.length]")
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
