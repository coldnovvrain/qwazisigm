// Click any English word or phrase in a lecture or glossary entry to see a Russian translation.
// The dictionary is bundled locally and loaded only on the first click.
(function () {
  const script = document.currentScript || document.querySelector('script[src*="translate.js"]');
  const base = script ? script.src.replace(/translate\.js(?:\?.*)?$/, '') : 'assets/';

  let dictLoading = false;
  let pending = null;

  const pop = document.createElement('div');
  pop.className = 'word-pop';
  pop.setAttribute('role', 'dialog');
  pop.innerHTML =
    '<div class="en"></div>' +
    '<div class="ru"></div>' +
    '<div class="hint">нажми в другом месте, чтобы закрыть</div>';

  function appendPop() {
    document.body.appendChild(pop);
  }
  if (document.body) appendPop();
  else document.addEventListener('DOMContentLoaded', appendPop);

  const enEl = pop.querySelector('.en');
  const ruEl = pop.querySelector('.ru');

  function hide() {
    pop.classList.remove('open');
  }

  function loadDictionary(done) {
    if (window.QWZ_WORDS) return done();
    if (dictLoading) {
      pending = done;
      return;
    }
    dictLoading = true;
    const s = document.createElement('script');
    s.src = base + 'dictionary.js?v=3';
    s.onload = () => {
      dictLoading = false;
      done();
      if (pending) {
        const fn = pending;
        pending = null;
        fn();
      }
    };
    s.onerror = () => {
      dictLoading = false;
      ruEl.textContent = 'Не удалось загрузить словарь.';
    };
    document.head.appendChild(s);
  }

  const irregular = {
    is: 'be', are: 'be', am: 'be', was: 'be', were: 'be', been: 'be', being: 'be',
    has: 'have', had: 'have', does: 'do', did: 'do', done: 'do', goes: 'go', went: 'go',
    gone: 'go', better: 'good', best: 'good', worse: 'bad', worst: 'bad',
    children: 'child', people: 'person', men: 'man', women: 'woman'
  };

  function lemmas(w) {
    const out = new Set([w]);
    if (irregular[w]) out.add(irregular[w]);
    if (w.endsWith("'s")) out.add(w.slice(0, -2));
    if (w.endsWith('ies') && w.length > 4) out.add(w.slice(0, -3) + 'y');
    if (w.endsWith('es') && w.length > 3) out.add(w.slice(0, -2));
    if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) out.add(w.slice(0, -1));
    if (w.endsWith('ing') && w.length > 5) {
      const b = w.slice(0, -3);
      out.add(b);
      out.add(b + 'e');
      if (b.length > 2 && b.at(-1) === b.at(-2)) out.add(b.slice(0, -1));
    }
    if (w.endsWith('ed') && w.length > 4) {
      const b = w.slice(0, -2);
      out.add(b);
      out.add(b + 'e');
      if (b.length > 2 && b.at(-1) === b.at(-2)) out.add(b.slice(0, -1));
      if (b.endsWith('i')) out.add(b.slice(0, -1) + 'y');
    }
    if (w.endsWith('ly') && w.length > 4) out.add(w.slice(0, -2));
    if (w.endsWith('er') && w.length > 4) out.add(w.slice(0, -2));
    if (w.endsWith('est') && w.length > 5) out.add(w.slice(0, -3));
    return Array.from(out);
  }

  function lookup(w) {
    const words = window.QWZ_WORDS || {};
    if (words[w]) return words[w];
    for (const lemma of lemmas(w)) {
      if (words[lemma]) return words[lemma];
    }
    return null;
  }

  function translateWord(word) {
    const w = word.toLowerCase().replace(/[’]/g, "'");
    if (/^\d+$/.test(w)) return 'число';

    const exact = lookup(w);
    if (exact) return exact;

    if (w.includes('-')) {
      const parts = w.split('-');
      const translated = parts.map((p) => {
        const t = lookup(p);
        return t ? t.split(';')[0].trim() : null;
      });
      if (translated.every(Boolean)) return translated.join('-');
    }

    return null;
  }

  function isBoundary(text, index, length) {
    const before = index > 0 ? text[index - 1] : '';
    const after = index + length < text.length ? text[index + length] : '';
    const wordChar = /[A-Za-z0-9]/;
    return (!before || !wordChar.test(before)) && (!after || !wordChar.test(after));
  }

  function phraseAt(node, offset) {
    const phrases = window.QWZ_PHRASES || {};
    const text = node.textContent;
    const lower = text.toLowerCase();
    let best = null;

    for (const [phrase, ru] of Object.entries(phrases)) {
      let index = lower.indexOf(phrase);
      while (index !== -1) {
        const end = index + phrase.length;
        if (offset >= index && offset <= end && isBoundary(text, index, phrase.length)) {
          if (!best || phrase.length > best.phrase.length) {
            best = { phrase, text: text.slice(index, end), ru };
          }
        }
        index = lower.indexOf(phrase, index + 1);
      }
    }

    return best;
  }

  function makeRange(node, start, length) {
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, start + length);
    return range;
  }

  function wordAt(x, y) {
    let node = null;
    let offset = 0;

    if (document.caretRangeFromPoint) {
      const r = document.caretRangeFromPoint(x, y);
      if (r) {
        node = r.startContainer;
        offset = r.startOffset;
      }
    } else if (document.caretPositionFromPoint) {
      const p = document.caretPositionFromPoint(x, y);
      if (p) {
        node = p.offsetNode;
        offset = p.offset;
      }
    }

    if (!node || node.nodeType !== 3) return null;
    const text = node.textContent;
    const re = /[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g;
    let match;

    while ((match = re.exec(text))) {
      const start = match.index;
      const end = start + match[0].length;
      if (offset >= start && offset <= end) {
        return {
          word: match[0],
          node,
          offset,
          range: makeRange(node, start, match[0].length)
        };
      }
    }
    return null;
  }

  function position(range) {
    const rect = range.getBoundingClientRect();
    pop.classList.add('open');
    pop.style.visibility = 'hidden';
    pop.style.left = '0px';
    pop.style.top = '0px';

    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    let left = rect.left + rect.width / 2 - pw / 2;
    let top = rect.bottom + 8;

    if (top + ph > window.innerHeight - 8) top = rect.top - ph - 8;
    left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
    top = Math.max(8, top);

    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    pop.style.visibility = 'visible';
  }

  function show(hit) {
    enEl.textContent = hit.word;
    ruEl.textContent = 'загрузка…';
    position(hit.range);

    loadDictionary(() => {
      const phrase = phraseAt(hit.node, hit.offset);
      if (phrase) {
        enEl.textContent = phrase.text;
        ruEl.textContent = phrase.ru;
      } else {
        enEl.textContent = hit.word;
        ruEl.textContent = translateWord(hit.word) || 'перевод не найден';
      }
      position(hit.range);
    });
  }

  let lastTouch = null;
  document.addEventListener('touchend', (event) => {
    const touch = event.changedTouches && event.changedTouches[0];
    if (touch) lastTouch = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });

  document.addEventListener('click', (event) => {
    if (event.button && event.button !== 0) return;

    const target = event.target;
    if (target.closest('.word-pop')) return;
    if (target.closest('a, button, input, select, textarea, label, pre, code, script, style, header, footer, nav')) return;
    if (!target.closest('.lecture, .glossary, .hero, .panel')) {
      hide();
      return;
    }

    let x = event.clientX;
    let y = event.clientY;
    if ((!x && !y) && lastTouch) {
      x = lastTouch.x;
      y = lastTouch.y;
    }

    const hit = wordAt(x, y);
    if (hit) show(hit);
    else hide();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hide();
  });

  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', hide);
})();
