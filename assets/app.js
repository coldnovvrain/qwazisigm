// Прогресс хранится только в браузере (localStorage). Никаких серверов и отправок.
(function () {
  const KEY = 'qwazisigm.progress.v1';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  // На странице модуля: связать чекбоксы с хранилищем.
  function initModulePage() {
    const page = document.body.dataset.module;
    if (!page) return;

    const boxes = Array.from(document.querySelectorAll('input.check-box'));
    if (!boxes.length) return;

    const data = load();
    const moduleData = data[page] || {};

    boxes.forEach((box) => {
      const id = box.dataset.id;
      if (!id) return;
      if (moduleData[id]) box.checked = true;
      box.addEventListener('change', () => {
        const current = load();
        current[page] = current[page] || {};
        current[page][id] = box.checked;
        save(current);
        updateCounter();
      });
    });

    const counter = document.getElementById('progress-text');
    const bar = document.getElementById('progress-bar');

    function updateCounter() {
      const total = boxes.length;
      const done = boxes.filter((b) => b.checked).length;
      if (counter) counter.textContent = done + ' из ' + total + ' отмечено';
      if (bar) bar.style.width = total ? Math.round((done / total) * 100) + '%' : '0%';
    }

    updateCounter();
  }

  // На главной: показать проценты по каждому модулю.
  function initIndexPage() {
    const cards = document.querySelectorAll('[data-progress-for]');
    if (!cards.length) return;
    const data = load();

    cards.forEach((card) => {
      const page = card.dataset.progressFor;
      const total = Number(card.dataset.progressTotal || 0);
      const moduleData = data[page] || {};
      const done = Object.keys(moduleData).filter((k) => moduleData[k]).length;
      const pct = total ? Math.min(100, Math.round((done / total) * 100)) : 0;

      const bar = card.querySelector('.bar > i');
      const label = card.querySelector('.pct');
      if (bar) bar.style.width = pct + '%';
      if (label) label.textContent = pct + '% пройдено';
    });
  }

  // --- Шикамару: лежит в углу и наблюдает за прогрессом ---
  function assetUrl(name) {
    const script = document.querySelector('script[src$="app.js"]');
    if (script) return script.src.replace(/app\.js(?:\?.*)?$/, '') + name;
    return 'assets/' + name;
  }

  function progressInfo() {
    const page = document.body.dataset.module;
    if (page) {
      const boxes = Array.from(document.querySelectorAll('input.check-box'));
      if (boxes.length) {
        const done = boxes.filter((b) => b.checked).length;
        return { done, total: boxes.length, pct: Math.round((done / boxes.length) * 100), scope: 'module' };
      }
    }

    const cards = document.querySelectorAll('[data-progress-for]');
    if (!cards.length) return null;

    const data = load();
    let total = 0;
    let done = 0;
    cards.forEach((card) => {
      const name = card.dataset.progressFor;
      const cardTotal = Number(card.dataset.progressTotal || 0);
      const moduleData = data[name] || {};
      total += cardTotal;
      done += Object.keys(moduleData).filter((k) => moduleData[k]).length;
    });
    if (!total) return null;
    done = Math.min(done, total);
    return { done, total, pct: Math.round((done / total) * 100), scope: 'all' };
  }

  function shikaLine(info) {
    if (!info) return 'Лежу. Слежу. Открой главную — там видно, сколько осталось.';
    if (info.pct >= 100) {
      return 'Всё отмечено. <b>100%</b>. Ладно, ты заслужил отдых. Даже я так не умею.';
    }
    if (info.pct >= 75) {
      return '<b>' + info.done + ' из ' + info.total + '</b> — уже ' + info.pct + '%. Осталось немного. Не сбавляй.';
    }
    if (info.pct >= 40) {
      return '<b>' + info.done + ' из ' + info.total + '</b> (' + info.pct + '%). Нормальный темп. Главное — не остановись.';
    }
    if (info.pct > 0) {
      return '<b>' + info.done + ' из ' + info.total + '</b>. Начало есть. Лекции читай, тесты — потом.';
    }
    return 'Пока <b>0 из ' + info.total + '</b>. Я лежу. Ты тоже?..';
  }

  const shikaLazyLines = [
    'Какой геморрой... но ты продолжай.',
    'Я не слежу. Я просто лежу в удобном месте.',
    'Облака подождут. Сначала прогресс.',
    'Если устала — отдохни. Потом вернись. Только вернись.',
    'Сильные не те, кто не падает. А те, кто встаёт и дочитывает.',
    'Я бы помог, но мне лень. Ты справишься.',
    'Отметки — это не знания. Но пусть будут.'
  ];

  function initShikamaru() {
    if (document.querySelector('.shikamaru')) return;

    const box = document.createElement('div');
    box.className = 'shikamaru';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.setAttribute('role', 'status');

    const img = document.createElement('img');
    img.src = assetUrl('shikamaru.svg');
    img.alt = 'Шикамару лежит и наблюдает за прогрессом';
    img.title = 'Шикамару наблюдает. Нажми — скажет что-нибудь ленивое.';

    box.appendChild(bubble);
    box.appendChild(img);
    document.body.appendChild(box);

    let clickCount = 0;

    function refresh() {
      bubble.innerHTML = shikaLine(progressInfo());
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubble.classList.add('pop');
    }

    img.addEventListener('click', () => {
      if (clickCount % 2 === 0) {
        bubble.textContent = shikaLazyLines[Math.floor(Math.random() * shikaLazyLines.length)];
      } else {
        bubble.innerHTML = shikaLine(progressInfo());
      }
      clickCount += 1;
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubble.classList.add('pop');
    });

    document.addEventListener('change', (event) => {
      if (event.target.classList.contains('check-box')) refresh();
    });

    refresh();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initModulePage();
    initIndexPage();
    initShikamaru();
  });
})();
