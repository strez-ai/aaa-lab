"""Mocks: the student's own dates, topics and maths chapters, starting and ending on the right day."""
from harness import student

ALL = "TOPICS.map(t => t.id)"
def mock(**k): return {'mock': dict({'title': 'February Mocks', 'date': '', 'topics': ['p-mem', 'm-seq', 'm-diff', 'e-1.2']}, **k)}

def test_finished_december_mocks_are_cleared(lab):
    old = {'title': 'December mocks', 'date': '2026-12-08', 'topics': ['p-id', 'm-alg', 'm-seq', 'e-1.1'], 'school': True, 'v': 5}
    d = lab.device(state=student(settings={'mock': old, 'mf': {'preset': True, 'year': 0, 'book': '', 'chap': '', 'sub': ''}}))
    assert d.js('!mockOn() && mockCfg().title === "Mocks" && !mf().preset')
    for v in ('drills', 'exam', 'home', 'progress'): d.js(f"go('{v}')"); d.wait(f"VIEW === '{v}'"); assert 'December' not in d.js("document.getElementById('main').innerText"), v
    d.js("go('drills')"); d.wait("VIEW === 'drills'"); assert 'My Mock' not in d.js("document.getElementById('main').innerText")

def test_new_mocks_saved_over_december_ones_cover_everything_ticked(lab):
    d = lab.device(state=student(settings=mock(dates={s: '2027-02-23' for s in ('psych', 'econ', 'maths')}, school=True, v=5)))
    d.js("mockCfg()"); chapters = d.js("[...new Set(mockExamQs('maths').map(q => q.t))].sort()"); assert chapters == ['m-diff', 'm-seq'], chapters
    assert d.js("mockExamQs('econ').length === EXAMQ.filter(q => q.t === 'e-1.2').length")
    assert d.js("mockCfg().title === 'February Mocks' && mockDate('maths') === '2027-02-23'")

def test_exact_maths_chapters(lab):
    d = lab.device(state=student(settings=mock(date='2027-02-23')))
    d.js("go('progress')"); d.wait("document.querySelector('[data-mchap]')")
    d.js("const c = document.querySelector('[data-mchap=\"Y1_Pure|Ch6_Circles\"]'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles:true }))")
    assert d.js("mockExamQs('maths').length > 0 && mockExamQs('maths').every(q => q.book === 'Y1_Pure' && q.chapter === 'Ch6_Circles') && drillPool('mymock').every(g => g.chapter === 'Ch6_Circles')")

def test_mock_focus_runs_until_the_day_and_then_stops(lab):
    for now, on in (('2027-02-22T09:00:00', True), ('2027-02-23T20:00:00', True), ('2027-02-24T00:10:00', False)):
        d = lab.device(state=student(settings=mock(date='2027-02-23')), now=now); assert d.js('mockOn()') is on, now; d.close()

def test_setting_a_date_ticks_the_topics(lab):
    d = lab.device(state=student()); assert d.js('!mockOn()'); d.js("go('progress')"); d.wait("document.querySelector('[data-mdate=\"psych\"]')")
    d.js("const i = document.querySelector('[data-mdate=\"psych\"]'); i.value = '2027-03-01'; i.dispatchEvent(new Event('change', { bubbles:true }))")
    assert d.js("mockOn() && mockTopics().every(id => TOPIC[id].s === 'psych') && mockTopics().length === liveTopics('psych').length"); assert not d.errors, d.errors
