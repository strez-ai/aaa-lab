"""Exam questions and grade boundaries: right chapters, nothing the 2027 specification has dropped, and maths answers solved again from scratch."""
import json, math, os, re
from math import comb, sin, cos, tan, sqrt, pi, isclose, radians
from harness import student
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
load = lambda f: json.load(open(os.path.join(here, f), encoding='utf-8'))
Q = load('exam.json'); BY = {q['id']: q for q in Q}
near = lambda a, b, t=1e-6: isclose(a, b, abs_tol=t)
def says(i, *parts):
    text = ' '.join(BY[i]['points'])
    for p in parts: assert p in text, f'{i} should give {p}'

def test_every_maths_chapter_has_a_question(lab):
    have = {(q['book'], q['chapter']) for q in Q if q.get('chapter')}
    empty = [c['name'] for b in load('chapters.json')['books'] for c in b['chapters'] if (b['id'], c['id']) not in have]
    assert not empty, empty

def test_every_psychology_topic_has_essays_and_short_questions(lab):
    for t in {q['t'] for q in Q if q['s'] == 'psych'} - {'p-rm'}:
        qs = [q for q in Q if q['t'] == t]; assert sum(q["marks"] >= 16 for q in qs) >= 2 and sum(q['marks'] < 16 for q in qs) >= 3, t

def test_nothing_the_2027_specification_dropped(lab):
    gone = r'Zimbardo|Stanford prison|social change|Wundt|introspection|ultradian|infradian|circadian|evolutionary explanation|sexual selection|atavistic|role of the father|procedural memory'
    bad = [q['id'] for q in Q if q['s'] == 'psych' and re.search(gone, q['q'], re.I)]; assert not bad, bad
    assert not [q['id'] for q in Q if q['t'] == 'p-sz' and re.search('token econom', q['q'], re.I)]

def test_marks_add_up(lab):
    for q in Q:
        ao = [int(x) for x in re.findall(r'AO\d (\d+)', q.get('ao') or '')]
        if q['s'] == 'psych' and ao: assert sum(ao) == q['marks'], q['id']
        if q['id'].startswith('xg'): assert sum(int(re.match(r'[MAB](\d)', p).group(1)) for p in q['points']) == q['marks'], q['id']
        if q.get('levels'): assert max(l[1] for l in q['levels']) == q['marks'], q['id']

def test_maths_answers_pure(lab):
    r3 = sqrt(3); assert near((2 + r3) * (7 - 2*r3), 8 + 3*r3) and near((7 - 2*r3)**2 + (2 + r3)**2, 68 - 24*r3); says('xg1', '7 − 2√3', '68 − 24√3')
    for x in (1, 2.3): assert near(8**(2*x - 1), 4**(3*x - 7/4) * sqrt(2), 1e-3)
    assert near(27 * 2.25**-1.5, 8); says('xg2', '3x − 7/4', '9/4')
    assert near(9*sqrt(2.25) - 4*2.25*sqrt(2.25), 0); says('xg3', 'y = 9/4')
    for k, x in ((6, -1/3), (-4, 3)): assert 36 - 4*(k + 3)*(k - 5) == 0 and near((k + 3)*x*x + 6*x + k - 5, 0)
    f = lambda x: 2*x*x - 12*x + 23; assert min(f(i/1000) for i in range(-9000, 9000)) == f(3) == 5
    h = lambda d: 1.8 + .4*d - .02*d*d; assert near(h(10), 3.8) and near(h(10 + sqrt(190)), 0) and near(h(18), 2.52); says('xg6', '23.8 m', '2.52 m')
    co = lambda n, a, b, r: comb(n, r) * a**(n - r) * b**r
    assert [co(7, 2, 1, r) for r in range(4)] == [128, 448, 672, 560] and co(7, 2, 4, 2) == 6*co(7, 2, 4, 1) and co(7, 2, 4, 3) == 35840
    assert [co(6, 2, -.5, r) for r in range(4)] == [64, -96, 60, -20]; assert f'{64 - 96*.05 + 60*.05**2 - 20*.05**3:.4f}' == '59.3475' and abs(1.975**6 - 59.3475) < 1e-3
    assert co(9, 1, 2, 2) == 8*co(9, 1, 2, 1) and co(9, 1, 2, 3) == 672
    r, th = 6, 4/3; assert near(2*r + r*th, 20) and near(.5*r*r*th, 24) and near(.5*16*3, 24) and near(8 + 4*3, 20); assert f'{24 - 18*sin(4/3):.2f}' == '6.51'; says('xg17', '6.51 cm²')
    t = 1e-3; assert near((cos(4*t) - 1)/(2*t*sin(3*t)), -4/3, 1e-4)
    t = (-10 + sqrt(160))/30; assert f'{t:.4f}' == '0.0883' and abs(3*cos(t) - tan(t) - 2.9) < 1e-3 and f'{(-10 - sqrt(160))/30:.3f}' == '-0.755'
    for d in (20, 200, 310): a = radians(d); assert near((1/cos(a) - tan(a))**2, (1 - sin(a))/(1 + sin(a)))
    g = lambda x: 2/tan(x)**2 + 5/sin(x) - 10; roots = []; n = 200000
    for i in range(1, n):
        a, b = 2*pi*i/n, 2*pi*(i + 1)/n
        if abs(sin(a)) > 1e-3 and abs(sin(b)) > 1e-3 and g(a)*g(b) < 0: roots.append((a + b)/2)
    assert [f'{x:.3g}' for x in roots] == ['0.73', '2.41', '3.39', '6.03'], roots
    assert near(3*math.acos(2*.25 - 1), 2*pi) and near(tan(math.asin(2/3)), 2/sqrt(5))
    for t in (-1.5, -.4, .9): x, y = 4*sin(t) - 1, 3 - 4*cos(t)**2; assert near(y, (x + 1)**2/4 - 1)
    t = (9 + sqrt(81 + 39.2))/9.8; assert near(2 + 9*t - 4.9*t*t, 0) and f'{12*t:.1f}' == '24.4'; y = lambda x: 2 + .75*x - 49*x*x/1440; assert near(y(12), 2 + 9 - 4.9) and f'{y(20):.2f}' == '3.39'

def test_maths_answers_applied(lab):
    assert near(.45*.4, .18) and near(.27 + .18 + .1 + .12 + .2 + .13, 1) and near(.27 + .18, .45) and near(.18 + .1 + .12, .4) and near(.1 + .2, .3)
    assert near(4/10*3/9, 2/15) and 36 + 42 - 78 == 0 and near(2*4/10*6/9, 8/15); assert f'{.52/3:.3f}' == '0.173' and near(.2 + .4 - .08, .52)
    assert near(4.5/3.6, 1.25) and near(40*9.8, 392) and f'{170/26:.2f}' == '6.54' and round(math.degrees(math.atan2(120, 50))) == 67
    v = lambda t: 3*t*t - 18*t + 24; n = 40000; assert near(sum(abs(v((i + .5)*4/n))*4/n for i in range(n)), 24, 1e-3) and v(3) == -3
    v = lambda t: 7 + 6*t - t*t; assert v(7) == 0 and v(3) == 16 and near(sum(v((i + .5)*7/n)*7/n for i in range(n)), 245/3, 1e-3)
    ca, sa = .6, .8; S = (20*2.5*ca + 60*4*ca)/(5*sa); assert near(S, 43.5) and f'{S/80:.2f}' == '0.54'
    G = 9.8; P = 10*G; R = 5*G*.8 + P*.6; assert near(P*.8, 5*G*.6 + .5*R) and P == 98 and 5*.6 > .5*5*.8
    R = 30*G - 150*sin(radians(25)); a = (150*cos(radians(25)) - .3*R)/30; assert f'{R:.1f}' == '230.6' and f'{a:.1f}' == '2.2' and f'{36/(2*.3*G):.1f}' == '6.1'
    x, y = -4 + 25 - 12.5, 1 - 10 + 25; assert (x, y) == (8.5, 16) and f'{math.hypot(x, y):.1f}' == '18.1'
    assert 16 - 24 + 8 == 0 and near(1 + 64/3 - 48 + 32, 19/3) and -2 + 16 - 32 == -18 and near(.5*math.hypot(2*4 - 6, 2), sqrt(2))

def test_grades_use_each_subjects_boundaries(lab):
    d = lab.device(state=student())
    assert d.js("['psych','econ','maths'].map(s => gradeAt(.72, s)).join()") == 'A,B,A'
    assert d.js("[gradeAt(265/335, 'econ'), gradeAt(264/335, 'econ'), gradeAt(210/300, 'maths'), gradeAt(.1, 'psych'), gradeAt(.7, 'other')].join()") == 'A,B,A,U,A'
