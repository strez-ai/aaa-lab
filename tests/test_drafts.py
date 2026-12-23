"""Half-written answers survive the page closing without warning."""
import json
from harness import student

TEXT = 'Harsh parenting leads to displaced hostility'
def write(d, sel, text=TEXT): d.js(f"{{ const a = document.querySelector({json.dumps(sel)}); a.value = {json.dumps(text)}; a.dispatchEvent(new Event('input', {{ bubbles:true }})) }}")
def crash(d):  # the page goes with no chance to run anything more
    d.wait(f"localStorage.getItem('aaalab.v1').includes({json.dumps(TEXT)})", 8); d.open(); assert not d.errors, d.errors

def test_exam_answer_survives_a_reload(lab):
    d = lab.device(state=student()); d.js("openExam('xp126')"); write(d, '#ans'); crash(d)
    assert d.js("pausedList().length") == 1; d.js("resumePaused('x:xp126')"); assert d.js("document.getElementById('ans').value") == TEXT
    d.js("document.getElementById('markBtn').click(); document.getElementById('saveScore').click()"); d.js("keepDraft()")
    assert d.js("pausedList().length") == 0 and d.js("S.exam.xp126[0].ans") == TEXT

def test_timed_paper_survives_a_reload(lab):
    d = lab.device(state=student()); d.js("STUDY = modePaper('psych', 'Paper 1', 30); render()"); write(d, '[data-pa]'); crash(d)
    d.js("resumePaused(pausedList()[0].key)"); assert d.js("[...document.querySelectorAll('[data-pa]')].some(a => a.value === " + json.dumps(TEXT) + ")")

def test_own_question_survives_a_reload(lab):
    own = {'q1': {'id': 'q1', 'at': 1, 'upd': 1, 'tries': [], 's': 'psych', 't': '', 'marks': 8, 'q': 'Discuss one study of obedience.', 'notes': '', 'ext': ''}}
    d = lab.device(state=student(own=own)); d.js("STUDY = modeOwn('q1'); render()"); write(d, '#ans'); crash(d)
    d.js("STUDY = modeOwn('q1'); render()"); assert d.js("document.getElementById('ans').value") == TEXT

def test_clearing_an_answer_removes_the_draft(lab):
    d = lab.device(state=student()); d.js("openExam('xp126')"); write(d, '#ans'); d.js("keepDraft()"); write(d, '#ans', ''); d.js("keepDraft()"); assert d.js("pausedList().length") == 0

def test_draft_reaches_other_devices_when_the_app_is_left(lab):
    d = lab.device(user='pedro', state=student()); d.wait("SYNC.state === 'ok'"); d.js("openExam('xp126')"); write(d, '#ans')
    d.js("Object.defineProperty(document, 'hidden', { value:true, configurable:true }); document.dispatchEvent(new Event('visibilitychange'))")
    from harness import until; until(lambda: TEXT in json.dumps(lab.saved()), what='the draft in the account')
