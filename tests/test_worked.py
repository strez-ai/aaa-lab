"""Worked examples: one for every chapter and topic, well formed, and every number worked out again."""
import json, os, re
from math import comb, cos, exp, isclose, log, pi, radians, sin, tan
from harness import student
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
near = lambda a, b, t=1e-6: isclose(a, b, abs_tol=t)
binom = lambda n, p, r: comb(n, r) * p**r * (1 - p)**(n - r)

def test_every_calculation_is_right(lab):
    n = 0
    for i, l in enumerate(open(os.path.join(here, 'worked.txt'), encoding='utf-8'), 1):
        if l.startswith('= '): n += 1; assert eval(l[2:], dict(globals())), f'line {i}: {l}'
    assert n >= 55, n

def test_every_topic_and_chapter_has_one(lab):
    d = lab.device(state=student())
    assert d.js("WORKED.length") >= 85
    gaps = d.js("[...MCH.books.flatMap(b => b.chapters.filter(c => !workedFor({ s:'maths', book:b.id, chapter:c.id }).length).map(c => c.name)), ...TOPICS.filter(t => ['psych','econ'].includes(t.s) && !t.custom && !t.stub && EXAMQ.some(q => q.t === t.id) && !workedFor({ s:t.s, t:t.id }).length).map(t => t.id)]")
    assert not gaps, gaps

def test_steps_appear_one_at_a_time(lab):
    d = lab.device(state=student(), size=(390, 844)); d.js("openExam('xg3')"); d.js("document.querySelector('.wex summary').click()")
    shown = "[...document.querySelectorAll('.wex')][0].querySelectorAll('.wex-step:not([hidden])').length"
    assert d.js(shown) == 0; d.js("document.querySelector('[data-wnext]').click()"); assert d.js(shown) == 1
    d.js("document.querySelector('[data-wall]').click()"); assert d.js(shown) == d.js("workedFor(EXAMQ.find(q => q.id === 'xg3'))[0].steps.length")
    assert d.js("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"); d.js("STUDY = null; openTopic('p-mem')"); assert d.js("document.querySelectorAll('.wex').length") == 2; assert not d.errors, d.errors
