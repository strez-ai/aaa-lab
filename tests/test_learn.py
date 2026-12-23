"""Learn: shortened options say so, and a new card can be read in full before being tested on it."""
from harness import student
START = "startMode('learn', setFromTopic('p-si'), 'learn-p-si')"
PROMPT = "document.querySelector('.qbox .prompt').textContent"
FULL = "CARD[Object.keys(CARD).find(i => CARD[i][1] === 'p-si' && CARD[i][2] === %s)][3]" % PROMPT

def test_show_me_first(lab):
    d = lab.device(state=student(), size=(390, 844)); d.js("S.cards = {}; S.learnProg = {}"); d.js(START)
    first = d.js(PROMPT); d.js("document.querySelector('#peek').click()")
    assert d.js("document.querySelector('#fullAnswer').innerText").endswith(d.js(FULL)); assert not d.js("document.querySelectorAll('.opt').length")
    assert d.js("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1")
    assert d.js("Object.keys(S.cards).length") == 0, 'reading a card must not count as an answer'
    d.js("document.querySelector('#peekOk').click()"); seen = []
    for _ in range(3):
        seen.append(d.js(PROMPT))
        if seen[-1] == first: break
        d.js("[...document.querySelectorAll('.opt')][0].click(); document.querySelector('#next').click()")
    assert seen[-1] == first and len(seen) == 3, seen
    assert d.js("document.querySelectorAll('.opt').length") == 4 and not d.js("!!document.querySelector('#peek')"), 'tested properly the second time'
    assert not d.errors, d.errors

def test_known_cards_have_no_show_first(lab):
    d = lab.device(state=student()); d.js("BYTOPIC['p-si'].forEach(id => recordResult(id, true)); S.learnProg = {}"); d.js(START)
    assert d.js("document.querySelectorAll('.opt').length") == 4 and not d.js("!!document.querySelector('#peek')")

def test_shortened_options_say_so(lab):
    d = lab.device(state=student()); d.js("S.cards = {}; S.learnProg = {}"); both = set()
    for _ in range(40):
        d.js(START); cut = d.js("[...document.querySelectorAll('.opt')].some(b => !Object.values(CARD).some(c => c[3] === b.textContent.slice(1)))")
        assert d.js("!!document.querySelector('#cutNote')") == cut; both.add(cut)
    assert True in both
    d.js("document.querySelector('.opt').click()"); assert not d.js("!!document.querySelector('#cutNote')"); assert d.js("document.querySelector('.feedback').innerText.includes(%s)" % FULL)

def test_right_pick_shows_the_full_answer_before_recall(lab):
    d = lab.device(state=student(), size=(390, 844)); d.js("S.cards = {}; S.learnProg = {}"); d.js(START); first = d.js(PROMPT); full = d.js(FULL)
    d.js("[...document.querySelectorAll('.opt')].find(b => b.textContent.slice(1) === brief(%s, 200)).click()" % FULL)
    said = d.js("document.querySelector('.feedback.ok')?.innerText"); assert said and 'Correct.' in said and full in said, said
    assert not d.js("!!document.querySelector('#typed')"); d.js("document.querySelector('#next').click()"); assert d.js(PROMPT) != first, 'recall comes later, not straight away'
    for _ in range(40):  # answer everything else until the first card returns
        if d.js(PROMPT) == first: break
        d.js("(document.querySelector('.opt') || document.querySelector('#dunno')).click()"); d.js("document.querySelector('#next, [data-self]').click()")
    assert d.js(PROMPT) == first and d.js("!!document.querySelector('#typed')"); assert full not in d.js("document.querySelector('.qbox').innerText")
    d.js("document.querySelector('#checkBtn').click()"); assert full in d.js("document.querySelector('.qbox').innerText"); assert not d.errors, d.errors
