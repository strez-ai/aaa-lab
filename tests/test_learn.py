"""Learn: read a new card once, then write it with less help each time until it is known with none. No multiple choice."""
import json
from harness import student
START = "startMode('learn', setFromTopic('p-si'), 'learn-p-si')"
NEW = "S.cards = {}; S.learnProg = {}; " + START
SEEN = "S.cards = {}; S.learnProg = {}; BYTOPIC['p-si'].forEach(id => recordResult(id, true)); " + START
PROMPT = "document.querySelector('.qbox .prompt').textContent"
ID = "BYTOPIC['p-si'].find(i => CARD[i][2] === %s)" % PROMPT
BOX = "document.querySelector('.qbox').innerText"
click = lambda d, sel: d.js(f"document.querySelector('{sel}').click()")
CLUE = "(document.querySelector('[data-clue]') || { dataset: {} }).dataset.clue || ''"
def write(d, text):
    d.js("(t => { const b = document.querySelector('#typed'); b.value = t; b.dispatchEvent(new Event('input')); })(%s)" % json.dumps(text)); click(d, '#checkBtn')
def until(d, prompt):
    """Answer the other cards until this one is back; returns how many came between."""
    for n in range(40):
        if d.js(PROMPT) == prompt: return n
        if d.js("!!document.querySelector('#readOk')"): click(d, '#readOk')
        else: click(d, '#checkBtn'); click(d, '[data-self="1"]')
    raise AssertionError('card never came back')
fits = "document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"

def test_new_card_gets_less_help_each_time(lab):
    d = lab.device(state=student(), size=(390, 844)); d.js(NEW); first, full = d.js(PROMPT), d.js(f"CARD[{ID}][3]"); id_ = d.js(ID)
    assert d.js("document.querySelector('#fullAnswer').innerText").endswith(full) and not d.js("!!document.querySelector('.opt, #typed')") and d.js(fits)
    click(d, '#readOk'); assert d.js(PROMPT) != first and until(d, first) == 2
    start = d.js(f"clueStart(CARD['{id_}']).shown"); assert full.startswith(start) and len(start) < len(full) * .6
    assert d.js(CLUE) == '1' and start in d.js(BOX) and full not in d.js(BOX) and d.js(fits)
    write(d, 'my notes'); assert full in d.js(BOX) and 'my notes' in d.js(BOX) and d.js(fits); click(d, '[data-self="1"]'); until(d, first)
    assert d.js(CLUE) == '2' and start not in d.js(BOX) and d.js(fits); write(d, 'notes'); click(d, '[data-self="1"]'); until(d, first)
    assert d.js(CLUE) == '' and start not in d.js(BOX); assert not d.js(f"!!S.cards['{id_}']"), 'answers written with a clue must not be recorded'
    write(d, 'notes'); click(d, '[data-self="1"]'); assert d.js(f"!!S.cards['{id_}'] && S.learnProg['p-si'].ids.includes('{id_}')"); assert not d.errors, d.errors

def test_near_full_answer_skips_first_letters(lab):
    d = lab.device(state=student()); d.js(NEW); first, full = d.js(PROMPT), d.js(f"CARD[{ID}][3]"); click(d, '#readOk'); until(d, first)
    write(d, full); click(d, '[data-self="1"]'); until(d, first); assert d.js(CLUE) == ''

def test_clue_button_means_one_more_try(lab):
    d = lab.device(state=student(), size=(390, 844)); d.js(SEEN); first, id_ = d.js(PROMPT), d.js(ID); d.js("(b => { b.value = 'half'; b.dispatchEvent(new Event('input')); })(document.querySelector('#typed'))")
    click(d, '#clueBtn'); assert d.js(CLUE) == '2' and d.js("document.querySelector('#typed').value") == 'half' and d.js(fits)
    click(d, '#clueBtn'); assert d.js(CLUE) == '1' and not d.js("!!document.querySelector('#clueBtn')")
    click(d, '#checkBtn'); click(d, '[data-self="1"]'); learnt = f"((S.learnProg['p-si'] || {{}}).ids || []).includes('{id_}')"; assert not d.js(learnt)
    until(d, first); assert d.js(CLUE) == ''; click(d, '#checkBtn'); click(d, '[data-self="1"]'); assert d.js(learnt)

def test_every_card_has_a_sound_clue(lab):
    d = lab.device(state=student())
    bad = d.js("""CARDS.filter(c => { const a = clueStart(c), b = clueLetters(c); return a && (a.shown + a.rest !== c[3] || a.shown.length > c[3].length * .75) || b && b.some(x => x.length !== 2); }).map(c => c[0])""")
    assert bad == [], bad; assert d.js("CARDS.filter(c => clueStart(c) || clueLetters(c)).length / CARDS.length") > .8

def test_seen_cards_go_straight_to_recall(lab):
    d = lab.device(state=student()); d.js(SEEN); assert d.js("!!document.querySelector('#typed')") and not d.js("!!document.querySelector('#fullAnswer, .opt')")

def test_missed_card_steps_back_until_known(lab):
    d = lab.device(state=student()); d.js(SEEN); first, id_ = d.js(PROMPT), d.js(ID); learnt = f"((S.learnProg['p-si'] || {{}}).ids || []).includes('{id_}')"; lapses = d.js(f"JSON.stringify(S.cards['{id_}'])")
    click(d, '#dunno'); click(d, '[data-self="0"]'); assert d.js(f"JSON.stringify(S.cards['{id_}'])") != lapses, 'a miss with no help is recorded'
    assert until(d, first) == 2 and d.js(CLUE) == '2'; saved = d.js(f"JSON.stringify(S.cards['{id_}'])")
    click(d, '#checkBtn'); click(d, '[data-self="0"]'); assert until(d, first) == 2 and d.js(CLUE) == '1'
    click(d, '#dunno'); click(d, '[data-self="0"]'); until(d, first); assert d.js(CLUE) == '1' and d.js(f"JSON.stringify(S.cards['{id_}'])") == saved
    for clue in ('1', '2', ''): until(d, first); assert d.js(CLUE) == clue and not d.js(learnt); click(d, '#checkBtn'); click(d, '[data-self="1"]')
    assert d.js(learnt)

def test_whole_topic_can_be_finished(lab):
    d = lab.device(state=student()); d.js("S.days = {}"); d.js(NEW); n = d.js("BYTOPIC['p-si'].length")
    left = d.js("""(() => { let i = 0, miss = 0; const m = document, hit = q => { const b = m.querySelector(q); if (b) b.click(); return !!b; };
      for (; i < 2000; i++) { if (m.querySelector('.opt')) return 'multiple choice'; const bar = m.querySelector('.pbar i, .bar i'); if (bar && parseFloat(bar.style.width) > 100) return 'bar over 100';
        if (hit('#readOk') || hit('#checkBtn')) continue; if (m.querySelector('[data-self]')) { hit(++miss % 5 ? '[data-self="1"]' : '[data-self="0"]'); continue; }
        if (/Topic learnt/.test(m.querySelector('#main').textContent)) return 'done'; if (!hit('#again')) return 'stuck: ' + m.querySelector('#main').innerText.slice(0, 200); } return 'never ended'; })()""")
    assert left == 'done', left; assert d.js("Object.keys(S.cards).length") == n; assert not d.errors, d.errors
