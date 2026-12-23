"""The revision timer, time from several devices, and calendar reminders."""
import urllib.parse
from harness import student, until
def go(d, secs): d.js(f"for (let i = 0; i < {secs // 10}; i++) {{ CLOCK.last = Date.now() - 10000; timeTick(); }}")
TODAY = "sumT(dayTime(dayNum()))"
START = "startMode('learn', setFromTopic('p-si'))"
FITS = "document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"

def test_counts_only_while_studying(lab):
    d = lab.device(state=student()); go(d, 60); assert d.js(TODAY) == 0, 'the home page is not revision'
    d.js(START); go(d, 120); assert 118 <= d.js(TODAY) <= 122 and d.js("dayTime(dayNum()).psych") == d.js(TODAY)
    d.js("CLOCK.act = Date.now() - 6 * 60000"); n = d.js(TODAY); go(d, 60); assert d.js(TODAY) == n, 'left alone, so it stops'
    d.js("openExam('xg3'); CLOCK.act = Date.now() - 6 * 60000"); go(d, 60); assert 58 <= d.js("dayTime(dayNum()).econ || dayTime(dayNum()).maths") <= 62, 'working on paper still counts'
    d.js("CLOCK.last = Date.now() - 3 * 3600e3; timeTick()"); assert d.js(TODAY) < n + 100, 'a sleeping laptop does not add hours'; assert not d.errors, d.errors

def test_survives_a_reload_and_leaving(lab):
    d = lab.device(state=student()); d.js(START); d.js("CLOCK.last = Date.now() - 10000; timeTick(true)"); d.open(); assert 9 <= d.js(TODAY) <= 11

def test_two_devices_add_up_once(lab):
    a = lab.device(user='sam', state=student()); b = lab.device(user='sam', state=student())
    a.js(START); go(a, 600); a.js("save(); pushRemote()"); b.js(START); go(b, 300); b.js("save(); pushRemote()")
    for d in (a, b): d.js("STUDY = null; go('home')"); until(lambda: 890 <= (d.js("pushRemote(), " + TODAY) or 0) <= 910, what='both devices added up')
    a.js("save(); pushRemote()"); b.js("save(); pushRemote()"); import time; time.sleep(2); assert 890 <= a.js(TODAY) <= 910 and 890 <= b.js(TODAY) <= 910
    until(lambda: len((lab.saved('sam') or {}).get('time', {}).popitem()[1]) == 2, what='time in the account')

def test_time_added_by_hand(lab):
    d = lab.device(state=student(), size=(390, 844)); d.js("go('progress')"); d.wait("document.querySelector('#timePanel')"); d.js("document.querySelector('#tAdd').click()")
    d.js("document.querySelector('#tMin').value = 45; document.querySelector('#tSub').value = 'econ'; document.querySelector('#tSave').click()")
    assert d.js("dayTime(dayNum()).econ") == 2700 and '45 min' in d.js("document.querySelector('#timePanel').innerText") and d.js(FITS); assert d.js("sumT(dayTime(dayNum(), true))") == 0
    old = d.js("JSON.stringify(S)"); d.js("document.querySelector('[data-tdel]').click()"); assert d.js(TODAY) == 0
    assert d.js(f"S = mergeState(S, JSON.parse({old!r})), {TODAY}") == 0, 'removed time stays removed'; assert not d.errors, d.errors

def test_past_paper_counts_from_its_own_timer(lab):
    d = lab.device(state=student())
    d.js("STUDY = modePastTimer({ papers:[{ n:'Paper 1', mins:120 }], s:'maths' }, { s:'maths', y:2023, i:0 }); render()"); go(d, 60); assert d.js(TODAY) == 0
    d.js("var real = Date.now; Date.now = () => real() + 30 * 60000; document.querySelector('#ppDone').click(); Date.now = real"); assert d.js("dayTime(dayNum()).maths") == 1800

def test_calendar_links_in_claude(lab):
    d = lab.device(claude=True, state=student(settings={'remind': {'days': ['TU', 'SU'], 'time': '18:05'}})); d.js("go('progress')"); d.wait("document.querySelector('[data-rlink]')")
    assert not d.js("!!document.querySelector('#rIcs')"); g, web = d.js("[...document.querySelectorAll('[data-rlink]')].map(a => a.href)")
    q = urllib.parse.parse_qs(urllib.parse.urlsplit(g).query); assert g.startswith('https://calendar.google.com/') and q['recur'] == ['RRULE:FREQ=WEEKLY;BYDAY=TU,SU'] and q['dates'] == ['20270112T180500/20270112T183000'], q
    assert web.endswith('/aaa-lab/#cal=TU.SU-1805'); w = lab.device(state=student(), hash=web[web.index('#'):]); w.wait("document.querySelector('#calDlg[open]')")
    assert 'Tue, Sun at 18:05' in w.js("document.querySelector('#calDlg').innerText"); w.js("var got; URL.createObjectURL = b => (got = b, 'blob:x'); document.querySelector('#calGet').click()"); ics = w.js("await got.text()"); assert 'BYDAY=TU,SU' in ics and 'DTSTART:20270112T180500' in ics
    x = lab.device(hash='#cal=XX-9999'); assert not x.js("!!document.querySelector('#calDlg')") and not x.errors

def test_panel_fits_a_phone_and_keeps_its_own_colours(lab):
    d = lab.device(state=student(), size=(390, 844)); d.js("logTime(125, 'maths', dayNum()); logTime(55, 'psych', dayNum() - 1); go('progress')"); d.wait("document.querySelector('.tmr-bars')")
    assert d.js("new Set([...document.querySelectorAll('.tmr-k > div')].map(x => x.offsetTop)).size") == 1, 'three totals on one row'
    assert d.js("[...document.querySelectorAll('.tmr-d, .tmr-s')].every(x => getComputedStyle(x).backgroundColor === 'rgba(0, 0, 0, 0)')") and d.js(FITS)
