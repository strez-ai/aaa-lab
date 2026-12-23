"""Learn: read a new card once, then write it from memory, and see it again until it is known. No multiple choice."""
from harness import student
START = "startMode('learn', setFromTopic('p-si'), 'learn-p-si')"
NEW = "S.cards = {}; S.learnProg = {}; " + START
SEEN = "S.cards = {}; S.learnProg = {}; BYTOPIC['p-si'].forEach(id => recordResult(id, true)); " + START
PROMPT = "document.querySelector('.qbox .prompt').textContent"
ID = "BYTOPIC['p-si'].find(i => CARD[i][2] === %s)" % PROMPT
BOX = "document.querySelector('.qbox').innerText"
click = lambda d, sel: d.js(f"document.querySelector('{sel}').click()")
fits = "document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"

def test_new_card_is_read_then_recalled_later(lab):
    d = lab.device(state=student(), size=(390, 844)); d.js(NEW); first, full = d.js(PROMPT), d.js(f"CARD[{ID}][3]")
    assert d.js("document.querySelector('#fullAnswer').innerText").endswith(full) and not d.js("!!document.querySelector('.opt, #typed')") and d.js(fits)
    click(d, '#readOk'); assert d.js("Object.keys(S.cards).length") == 0, 'reading must not count as an answer'
    for _ in range(2): assert d.js(PROMPT) != first; click(d, '#readOk')
    assert d.js(PROMPT) == first and d.js("!!document.querySelector('#typed')"); assert full not in d.js(BOX), 'the answer stays hidden while recalling'
    d.js("document.querySelector('#typed').value = 'my notes'; document.querySelector('#typed').dispatchEvent(new Event('input'))"); click(d, '#checkBtn')
    assert full in d.js(BOX) and 'my notes' in d.js(BOX) and d.js(fits); click(d, '[data-self="1"]'); assert d.js("Object.keys(S.cards).length") == 1; assert not d.errors, d.errors

def test_seen_cards_go_straight_to_recall(lab):
    d = lab.device(state=student()); d.js(SEEN); assert d.js("!!document.querySelector('#typed')") and not d.js("!!document.querySelector('#fullAnswer, .opt')")

def test_missed_card_comes_back_until_known(lab):
    d = lab.device(state=student()); d.js(SEEN); first = d.js(PROMPT)
    for how in ('#dunno', '#checkBtn'):
        click(d, how); click(d, '[data-self="0"]')
        for _ in range(2): assert d.js(PROMPT) != first; click(d, '#checkBtn'); click(d, '[data-self="1"]')
        assert d.js(PROMPT) == first and d.js("!!document.querySelector('#typed')"), how
    assert not d.js("(S.learnProg['p-si'].ids || []).includes(%s)" % ID); id_ = d.js(ID)
    click(d, '#checkBtn'); click(d, '[data-self="1"]'); assert d.js(f"S.learnProg['p-si'].ids.includes('{id_}')")

def test_whole_topic_can_be_finished(lab):
    d = lab.device(state=student()); d.js("S.days = {}"); d.js(NEW); n = d.js("BYTOPIC['p-si'].length")
    left = d.js("""(() => { let i = 0, miss = 0; const m = document, hit = q => { const b = m.querySelector(q); if (b) b.click(); return !!b; };
      for (; i < 2000; i++) { if (m.querySelector('.opt')) return 'multiple choice'; const bar = m.querySelector('.pbar i, .bar i'); if (bar && parseFloat(bar.style.width) > 100) return 'bar over 100';
        if (hit('#readOk') || hit('#checkBtn')) continue; if (m.querySelector('[data-self]')) { hit(++miss % 5 ? '[data-self="1"]' : '[data-self="0"]'); continue; }
        if (/Topic learnt/.test(m.querySelector('#main').textContent)) return 'done'; if (!hit('#again')) return 'stuck: ' + m.querySelector('#main').innerText.slice(0, 200); } return 'never ended'; })()""")
    assert left == 'done', left; assert d.js("Object.keys(S.cards).length") == n; assert not d.errors, d.errors
