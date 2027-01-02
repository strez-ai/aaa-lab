"""Finding your way round: five tabs, short pages, Settings in one place, and deleting an account."""
from harness import student, until
CARD = [2.5, 3, 20465, 2, 0, 2, 0, 1]

def test_every_page_is_two_taps_from_anywhere(lab):
    d = lab.device(state=student(), size=(390, 844))
    for tab, pages in (('home', []), ('sets', []), ('review', []), ('exam', ['papers', 'drills']), ('progress', ['time', 'plan'])):
        d.js(f"document.querySelector('.tabbar [href=\"#{tab}\"]').click()"); d.wait(f"VIEW === '{tab}'")
        for p in pages: d.js(f"document.querySelector('.subnav [href=\"#{p}\"]').click()"); d.wait(f"VIEW === '{p}' && document.querySelector('.subnav [aria-current]').hash === '#{p}'")
    d.js("document.querySelector('#setBtn').click()"); d.wait("VIEW === 'settings'"); assert not d.errors, d.errors

def test_old_links_still_open_their_page(lab):
    for h in ('papers', 'drills', 'progress', 'settings', 'plan'):
        d = lab.device(state=student(), hash='#' + h); assert d.js('VIEW') == h; d.close()

def test_exam_questions_are_all_there_in_groups(lab):
    d = lab.device(state=student(), size=(390, 844))
    for s in ('psych', 'maths', 'econ'):
        d.js(f"EXAM_FILTER = '{s}'; go('exam'); render()"); d.wait("VIEW === 'exam' && document.querySelector('.qg')")
        assert d.js(f"document.querySelectorAll('[data-q]').length === EXAMQ.filter(q => q.s === '{s}' && topicOn(TOPIC[q.t])).length"), s
        assert d.js("document.documentElement.scrollHeight") < 4000, f"{s} page is too long"
    assert d.js("[...document.querySelectorAll('.qg')].every(g => new Set([...g.querySelectorAll('[data-q]')].map(b => EXAMQ.find(q => q.id === b.dataset.q).t)).size === 1)")
    d.js("EXAM_FILTER = 'maths'; render()"); assert d.js("[...document.querySelectorAll('.qg:not(.qb)')].every(g => new Set([...g.querySelectorAll('[data-q]')].map(b => { const q = EXAMQ.find(q => q.id === b.dataset.q); return q.book + q.chapter; })).size === 1)"), 'maths chapters must not mix'

def test_quick_question_picks_one_not_tried(lab):
    d = lab.device(state=student()); d.js("go('exam')"); d.wait("document.querySelector('#pickQ')"); d.js("document.querySelector('#pickQ').click()"); d.wait("STUDY && document.querySelector('#ans, textarea')"); assert not d.errors, d.errors

def test_open_sections_stay_open_when_a_setting_changes(lab):
    d = lab.device(state=student()); d.js("go('settings')"); d.wait("document.querySelector('[data-k=\"set-look\"]')")
    d.js("document.querySelector('[data-k=\"set-look\"] summary').click()"); d.wait("OPEN['set-look']"); d.js("document.querySelector('[data-tsz=l]').click()")
    assert d.js("document.querySelector('[data-k=\"set-look\"]').open && S.settings.textSize === 'l'")

def delete(d): d.js("go('settings')"); d.wait("document.querySelector('#delGo')"); d.js("document.querySelector('#delGo').click()")

def test_delete_account_removes_everything_of_mine_only(lab):
    a = lab.device(user='ann', state=student(cards={'x': CARD})); b = lab.device(user='bob', state=student(cards={'y': CARD}))
    for d, n in ((a, 'Ann'), (b, 'Bob')): d.wait("ACCOUNT.user && SYNC.state === 'ok'"); d.js(f"await frJoin('{n}'); await frLoad()")
    b.js(f"await frAdd('{a.js('frCfg().code')}')"); a.js("await pushRemote()"); until(lambda: 'users/ann' in lab.cloud.docs and 'users/bob' in lab.cloud.docs, what='both saved')
    delete(a); a.wait("localStorage.getItem('__deleted') && !S.settings.onboarded"); a.js("await sleep(1200)")
    left = sorted(lab.cloud.docs); assert not [k for k in left if 'ann' in k or k.startswith('links/')], left
    assert 'users/bob' in left and 'board/bob' in left and sum(k.startswith('codes/') for k in left) == 1, left
    assert not a.js("Object.keys(localStorage).some(k => k.startsWith('aaalab.v1') && (localStorage[k] || '').includes('\"x\"'))") and not a.errors, a.errors

def test_delete_account_needs_a_fresh_sign_in(lab):
    d = lab.device(user='sam', state=student(cards={'x': CARD})); d.wait("ACCOUNT.user && SYNC.state === 'ok'"); d.js("window.__refuse = 'auth/popup-closed-by-user'"); before = dict(lab.cloud.docs)
    delete(d); d.wait("document.body.innerText.includes('Nothing was deleted')"); assert lab.cloud.docs.keys() == before.keys() and d.js("!!S.cards.x && !!ACCOUNT.user")

def test_delete_account_that_fails_part_way_keeps_progress(lab):
    d = lab.device(user='sam', state=student(cards={'x': CARD})); d.wait("ACCOUNT.user && SYNC.state === 'ok'"); lab.cloud.fail, lab.cloud.fail_ops = 'unavailable', ('delete',)
    delete(d); d.wait("document.body.innerText.includes('could not be fully deleted')"); lab.cloud.fail = None
    assert d.js("!!S.cards.x && !!ACCOUNT.user"); until(lambda: 'users/sam' in lab.cloud.docs, what='still saved online')
