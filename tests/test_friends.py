"""Friends: hidden until switched on, nothing shared without opting in, and either person can end it."""
from harness import student, until
ON = "FRIENDS_ON = true; "
def join(lab, who, mins, hash=''):
    d = lab.device(user=who, state=student(settings={'name': who.title()}), size=(390, 844), hash=hash); d.js(ON); d.wait("ACCOUNT.user")
    d.js(f"((S.time ||= {{}})[dayNum()] ||= {{}}).test = {{ psych: {mins * 60} }}; save(); go('progress'); render()"); d.wait("document.querySelector('#frOn')"); d.js("document.querySelector('#frOn').click()"); d.wait("document.querySelector('#frCode')"); return d
rows = lambda d: d.js("[...document.querySelectorAll('.fr-t tbody tr')].map(r => r.innerText.replace(/\\s+/g, ' ').trim())")

def test_off_by_default(lab):
    d = lab.device(user='sam', state=student()); d.js("FRIENDS_ON = false; go('progress')"); d.wait("document.querySelector('#timePanel')"); assert not d.js("!!document.querySelector('#friendsPanel')")

def test_nothing_shared_before_opting_in(lab):
    d = lab.device(user='sam', state=student()); d.js(ON + "go('progress')"); d.wait("document.querySelector('#frOn')"); d.js("await frPublish()"); assert not [k for k in lab.cloud.docs if not k.startswith('users/')]

def test_add_compare_and_remove(lab):
    a = join(lab, 'ann', 90); a.js("logTime(300, 'maths', dayNum()); go('progress')"); code = a.js("document.querySelector('#frCode').textContent"); b = join(lab, 'bob', 30, hash='#friend=' + code)
    assert b.js("document.querySelector('#frIn').value") == code; b.js("document.querySelector('#frAdd').click()"); until(lambda: len(rows(b)) == 2, what='two people in the table')
    r = rows(b); assert r[0].startswith('1. Ann 1h 30m') and r[1].startswith('2. Bob (you) 30 min'), r; assert b.js("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1")
    a.js("FRND.at = 0; render()"); until(lambda: len(rows(a)) == 2 and 'Bob' in rows(a)[1], what='Ann sees Bob too')
    shared = lab.cloud.docs['board/ann'][0]; assert set(shared) == {'v', 'name', 'd', 'at'} and '390' not in shared['d'], shared
    a.js("document.querySelector('[data-frdel]').click()"); until(lambda: not [k for k in lab.cloud.docs if k.startswith('links/')], what='link removed')
    b.js("FRND.at = 0; render()"); until(lambda: len(rows(b)) == 0, what='Bob no longer sees Ann'); assert not a.errors and not b.errors, (a.errors, b.errors)

def test_wrong_codes_and_names_are_safe(lab):
    a = join(lab, 'ann', 10); own = a.js("frCfg().code"); assert 'your own' in a.js(f"await frAdd('{own}')") and 'No one' in a.js("await frAdd('ZZZZZZZZ')") and '8 letters' in a.js("await frAdd('AB')")
    b = join(lab, 'bob', 20); b.js(f"await frAdd('{own}')"); d, v = lab.cloud.docs['board/bob']; lab.cloud.docs['board/bob'] = (dict(d, name='<img src=x onerror=boom()>', d='{"1":["x",null,{}],"zz":5}'), v)
    a.js("FRND.at = 0; render()"); until(lambda: len(rows(a)) == 2, what='row'); assert not a.js("!!document.querySelector('.fr-t img')") and not a.errors

def test_stop_sharing_deletes_everything(lab):
    a = join(lab, 'ann', 10); b = join(lab, 'bob', 20); b.js(f"await frAdd('{a.js('frCfg().code')}')"); b.js("await frLoad()"); b.wait("FRND.links.length === 1"); b.js("document.querySelector('#frOff').click()")
    until(lambda: not [k for k in lab.cloud.docs if 'bob' in k and not k.startswith('users/')], what='board and links gone'); assert not [1 for k, v in lab.cloud.docs.items() if k.startswith('codes/') and v[0]['uid'] == 'bob']

def test_test_link_or_invite_shows_it_and_it_stays(lab):
    a = lab.device(user='sam', state=student(), hash='#friends'); a.wait("document.querySelector('#friendsPanel')"); assert a.js("localStorage.getItem('aaalab.friendstry')") == '1' and not a.js("frPending()")
    b = lab.device(user='bob', state=student(), hash='#friend=ABCDEFGH'); b.wait("document.querySelector('#friendsPanel')"); assert b.js("frPending()") == 'ABCDEFGH' and not a.errors and not b.errors
    c = lab.device(user='cat', state=student()); c.js("go('progress')"); c.wait("document.querySelector('#timePanel')"); assert not c.js("!!document.querySelector('#friendsPanel')"), 'everyone else still sees nothing'
