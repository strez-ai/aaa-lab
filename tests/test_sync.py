"""Progress must never be lost: failed saves, two devices, slow networks, full storage, signing out."""
import json, time
from harness import student, until

CARD = lambda at: [2, 1, 1, 0, 0, 0, 0, at]
STUDY = "S.cards['%s'] = [2,1,1,0,0,0,0,Date.now()]; save();"
def cloud_cards(lab, **k): return set((lab.saved(**k) or {}).get('cards', {}))
def has(lab, *ids, **k): until(lambda: set(ids) <= cloud_cards(lab, **k), 15, f'{ids} in the cloud (it has {cloud_cards(lab, **k)})')
def seed(lab, state, claude=False): lab.cloud.docs['data/users/pedro/progress' if claude else 'users/pedro'] = ({'v': 1, 'ts': state['ts'], 'p': json.dumps(state)}, 1)
def big(n=330): return {f'q{i}': [{'at': 1000 + i, 'score': 3, 'max': 8, 'by': 'claude', 'ans': f'Answer {i}: ' + ' '.join(f'word{(i * 31 + j * 7) % 997}' for j in range(260)), 'fb': 'Good use of evidence. ' * 20}] for i in range(n)}


def test_sign_out_keeps_progress_when_the_save_fails(lab):
    d = lab.device(user='pedro', state=student()); d.wait("SYNC.state === 'ok'")
    lab.cloud.fail, lab.cloud.fail_ops = 'unavailable', ('set',)
    d.js(STUDY % 'mine'); d.js("await signOutAccount()")
    kept = d.js("!!(JSON.parse(localStorage.getItem('aaalab.v1') || '{}').cards || {}).mine")
    assert kept or 'mine' in cloud_cards(lab), 'progress was erased from the device without being saved'
    assert d.js('!!S.cards.mine && !!ACCOUNT.user'), 'should stay signed in'
    lab.cloud.fail = None; d.js("await signOutAccount()"); has(lab, 'mine')
    assert d.js('!S.cards.mine && !ACCOUNT.user'), 'should sign out once the save works'

def test_failed_save_retries_by_itself(lab):
    d = lab.device(user='pedro', state=student()); d.wait("SYNC.state === 'ok'")
    lab.cloud.fail, lab.cloud.fail_ops = 'unavailable', ('set',)
    d.js(STUDY % 'late'); time.sleep(4.5); lab.cloud.fail = None
    has(lab, 'late'); d.wait("SYNC.state === 'ok'")

def test_live_updates_resume_after_the_connection_drops(lab):
    a = lab.device(user='pedro', state=student()); b = lab.device(user='pedro', state=student()); a.wait("SYNC.state === 'ok'"); b.wait("SYNC.state === 'ok'")
    lab.cloud.fail = 'unavailable'; time.sleep(0.5); lab.cloud.fail = None
    a.js(STUDY % 'after'); a.js('pushRemote()'); b.wait('S.cards.after')

def test_new_device_cannot_overwrite_the_account_before_it_loads(lab):
    seed(lab, student(ts=5000, cards={'old1': CARD(5000), 'old2': CARD(5000)})); lab.cloud.slow_get = 5
    d = lab.device(user='pedro', state=student()); d.wait('SYNC.fbRef'); d.js(STUDY % 'new'); d.js('pushRemote()')
    lab.cloud.slow_get = 0; time.sleep(2); has(lab, 'old1', 'old2', 'new'); d.wait('S.cards.old1')

def test_two_devices_merge(lab):
    a = lab.device(user='pedro', state=student()); b = lab.device(user='pedro', state=student()); a.wait("SYNC.state === 'ok'"); b.wait("SYNC.state === 'ok'")
    a.js(STUDY % 'fromA'); b.js(STUDY % 'fromB'); a.js('pushRemote()'); b.js('pushRemote()')
    has(lab, 'fromA', 'fromB'); a.wait('S.cards.fromB'); b.wait('S.cards.fromA')

def test_two_open_devices_settle_down(lab):
    a = lab.device(user='pedro', state=student(cards={'x': CARD(10), 'y': CARD(20)}, done={'1': ['a', 'b']}))
    b = lab.device(user='pedro', state=student(cards={'y': CARD(20), 'x': CARD(10), 'z': CARD(5)}, done={'1': ['b', 'a', 'c']})); a.wait('S.cards.z'); b.wait('S.cards.x')
    time.sleep(2); n = lab.cloud.writes; time.sleep(2)
    assert lab.cloud.writes == n, f'the two devices keep rewriting the same progress: {lab.cloud.writes - n} saves in 2 seconds with nobody studying'

def test_account_settings_beat_an_unfinished_setup(lab):
    seed(lab, student(ts=5000, settings={'name': 'Pedro', 'goal': 90}, star={'s1': True}))
    d = lab.device(open=False); d.open('#home'); d.js('save()'); d.wait('ACCOUNT.ready'); d.js("__signIn('pedro')"); d.wait('S.settings.onboarded')
    assert d.js('S.settings.name + S.settings.goal') == 'Pedro90' and d.js('!!S.star.s1'); time.sleep(1); assert lab.saved()['settings']['goal'] == 90

def test_stars_from_both_devices_are_kept(lab):
    a = lab.device(user='pedro', state=student()); b = lab.device(user='pedro', state=student()); a.wait("SYNC.state === 'ok'"); b.wait("SYNC.state === 'ok'")
    a.js("toggleStar('one')"); b.js("toggleStar('two')"); a.js('pushRemote()'); b.js('pushRemote()'); a.wait('S.star.one && S.star.two'); b.wait('S.star.one && S.star.two')
    a.js("toggleStar('two')"); a.js('pushRemote()'); b.wait('S.star.one && !S.star.two')

def test_reset_reaches_other_devices_and_does_not_come_back(lab):
    a = lab.device(user='pedro', state=student(cards={'x': CARD(10)})); b = lab.device(user='pedro', state=student(cards={'x': CARD(10)})); a.wait("SYNC.state === 'ok'"); b.wait("SYNC.state === 'ok'")
    a.js("go('progress')"); a.js("document.querySelector('#doReset').click()"); a.js('pushRemote()')
    b.wait('!S.cards.x'); time.sleep(1); assert not cloud_cards(lab), 'the old progress came back after a reset'; assert a.js('!S.cards.x')

def test_a_backup_can_be_restored_after_a_reset(lab):
    d = lab.device(state=student(cards={'x': CARD(10)})); d.js("go('progress')"); d.js('window.__code = await progressCode()'); d.js("document.querySelector('#doReset').click()"); assert d.js('!S.cards.x')
    d.js("document.querySelector('#impTxt').value = window.__code; document.querySelector('#doImp').click()"); d.wait('S.cards.x')

def test_two_tabs_do_not_overwrite_each_other(lab):
    a = lab.device(state=student()); b = lab.second_tab(a)
    a.js(STUDY % 'tabA'); time.sleep(0.4); b.js(STUDY % 'tabB'); time.sleep(0.4)
    assert set(json.loads(a.js("localStorage.getItem('aaalab.v1')"))['cards']) == {'tabA', 'tabB'}

def test_heavy_student_fits_in_the_account(lab):
    d = lab.device(user='pedro', state=student(ts=5000, exam=big(480))); assert d.js('new Blob([JSON.stringify(S)]).size') > 1048576
    until(lambda: len((lab.saved() or {}).get('exam', {})) == 480, 15, 'over 1 MB of progress to save'); d.wait("SYNC.state === 'ok'")
    e = lab.device(user='pedro', state=student()); e.wait('Object.keys(S.exam).length === 480')

def test_heavy_student_fits_in_the_claude_version(lab):
    d = lab.device(claude=True, state=student(ts=5000, exam=big(200))); assert d.js('new Blob([JSON.stringify(S)]).size') > 262144
    until(lambda: len((lab.saved(claude=True) or {}).get('exam', {})) == 200, 15, 'over 256 KB of progress to save'); d.wait("SYNC.state === 'ok'")
    e = lab.device(claude=True, state=student()); e.wait('Object.keys(S.exam).length === 200')

def test_claude_version_says_so_when_progress_cannot_be_saved(lab):
    d = lab.device(claude=True, state=student()); d.wait("SYNC.state === 'ok'"); lab.cloud.fail, lab.cloud.fail_ops = 'quota_exceeded', ('set',)
    d.js(STUDY % 'x'); d.js('pushRemote()'); d.wait("SYNC.state === 'warn' && /not synced/i.test(document.getElementById('syncTxt').textContent)")

def test_claude_version_never_overwrites_progress_it_failed_to_read(lab):
    seed(lab, student(ts=5000, cards={'old': CARD(5000)}), claude=True); lab.cloud.fail, lab.cloud.fail_ops = 'unavailable', ('get',)
    d = lab.device(claude=True, state=student()); time.sleep(1); d.js(STUDY % 'new'); d.js('pushRemote()'); time.sleep(1)
    assert 'old' in cloud_cards(lab, claude=True), 'saved progress was replaced by an empty copy'
    lab.cloud.fail = None; has(lab, 'old', 'new', claude=True); d.wait('S.cards.old')

def test_claude_version_merges_two_open_devices(lab):
    a = lab.device(claude=True, state=student()); b = lab.device(claude=True, state=student()); a.wait("SYNC.state === 'ok'"); b.wait("SYNC.state === 'ok'")
    a.js(STUDY % 'fromA'); a.js('pushRemote()'); has(lab, 'fromA', claude=True); b.js(STUDY % 'fromB'); b.js('pushRemote()'); has(lab, 'fromA', 'fromB', claude=True); b.wait('S.cards.fromA')

def test_unreadable_cloud_copy_is_left_alone(lab):
    lab.cloud.docs['users/pedro'] = ({'v': 1, 'ts': 5, 'p': '{"cards": broken'}, 1)
    d = lab.device(user='pedro', state=student()); time.sleep(1); d.js(STUDY % 'x'); d.js('pushRemote()'); time.sleep(1)
    assert lab.cloud.docs['users/pedro'][0]['p'] == '{"cards": broken'; assert d.js("SYNC.state === 'warn' && !!S.cards.x")

def test_damaged_local_copy_is_kept_aside(lab):
    d = lab.device(state=student(), open=False); d.open(); d.js("localStorage.setItem('aaalab.v1', '{\"cards\": broken')"); d.open(); d.js('save()')
    assert 'broken' in (d.js("localStorage.getItem('aaalab.v1.damaged')") or '')

def test_progress_from_older_versions_survives(lab):
    old = {'v': 1, 'ts': 900, 'cards': {'x': CARD(10)}, 'exam': {'q': [{'at': 5, 'score': 2, 'max': 4}]}, 'days': {'20600': {'c': 4}}, 'drills': {}, 'match': {}, 'done': {}, 'star': {'x': True}, 'settings': {'goal': 45}}
    d = lab.device(user='pedro', state=old); d.wait("SYNC.state === 'ok'"); s = lab.saved()
    assert s['cards'] == old['cards'] and s['exam'] == old['exam'] and s['star'] == {'x': True} and s['settings']['goal'] == 45 and s['settings']['onboarded'] is True

def test_someone_elses_account_does_not_get_my_progress(lab):
    d = lab.device(user='pedro', state=student(cards={'mine': CARD(10)})); d.wait("SYNC.state === 'ok'"); d.js("__signIn('salem')"); time.sleep(1)
    assert 'mine' not in cloud_cards(lab, uid='salem'); d.js("__signIn('pedro')"); d.wait('S.cards.mine')

def test_app_opens_when_the_first_download_fails(lab):
    d = lab.device(state=student(), open=False); d.call('Page.addScriptToEvaluateOnNewDocument', source="{ const f = window.fetch; let n = 0; window.fetch = (u, o) => String(u) === 'content.json' && n++ < 2 ? Promise.reject(new TypeError('Failed to fetch')) : f(u, o); }")
    d.open(); assert d.js("document.querySelector('.dash') !== null")

def test_saving_keeps_what_another_tab_wrote_a_moment_ago(lab):
    # Written from the page itself, so no "storage" event arrives: the same as saving before hearing from the other tab.
    d = lab.device(state=student()); d.js(STUDY % 'mine')
    d.js("{ const o = JSON.parse(localStorage.getItem('aaalab.v1')); o.cards.theirs = [2,1,1,0,0,0,0,Date.now()]; localStorage.setItem('aaalab.v1', JSON.stringify(o)); }")
    d.js(STUDY % 'later'); assert set(json.loads(d.js("localStorage.getItem('aaalab.v1')"))['cards']) == {'mine', 'theirs', 'later'}
