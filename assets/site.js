// qwazisigm â€” shared navigation, lecture catalog and reading progress.
// Everything stays in the browser. No servers, no analytics, no external requests.
(function () {
  const READ_KEY = 'qwazisigm.read.v2';

  const CATALOG = {
    ai: {
      title: 'AI & Machine Learning',
      short: 'AI',
      blurb: 'From the first neuron to transformers, retrieval, agents and production AI. A 20-lecture course with the math kept honest.',
      lectures: [
        'introduction-to-ai-and-ml',
        'math-for-machine-learning',
        'neurons-and-multilayer-networks',
        'loss-functions-and-optimization',
        'backpropagation-and-autograd',
        'generalization-and-regularization',
        'evaluation-and-metrics',
        'convolutional-neural-networks',
        'sequence-models',
        'attention-and-transformers',
        'tokenization-and-embeddings',
        'language-modeling-and-pretraining',
        'fine-tuning-and-adaptation',
        'inference-and-serving',
        'retrieval-augmented-generation',
        'ai-agents-and-orchestration',
        'multimodal-models',
        'generative-models',
        'ai-safety-and-alignment',
        'mlops-and-production-ai'
      ],
      titles: [
        'Introduction: AI, Machine Learning, and Deep Learning',
        'The Math You Actually Need',
        'Neurons and Multilayer Networks',
        'Loss Functions and Optimization',
        'Backpropagation and Autograd',
        'Generalization and Regularization',
        'Evaluation and Metrics',
        'Convolutional Neural Networks',
        'Sequence Models: RNN, LSTM, GRU',
        'Attention and Transformers',
        'Tokenization and Embeddings',
        'Language Modeling and Pretraining',
        'Fine-Tuning and Adaptation',
        'Inference, Quantization, and Serving',
        'Retrieval-Augmented Generation',
        'AI Agents and Orchestration',
        'Multimodal Models',
        'Generative Models: Autoencoders, GANs, Diffusion',
        'AI Safety, Alignment, and Security',
        'MLOps and Production AI'
      ]
    },
    programming: {
      title: 'Programming & Systems',
      short: 'Programming',
      blurb: 'How code becomes a running system: memory, types, concurrency, networks, databases, tooling, testing and production operations.',
      lectures: [
        'how-programs-run',
        'types-and-number-representation',
        'memory-layout-and-lifetime',
        'pointers-references-and-arrays',
        'structs-alignment-and-unions',
        'functions-calls-and-recursion',
        'control-flow-and-state-machines',
        'data-structures-and-complexity',
        'core-algorithms',
        'concurrency-and-synchronization',
        'async-io-and-event-loops',
        'networking-fundamentals',
        'databases-and-transactions',
        'git-internals',
        'testing-strategies',
        'build-toolchains-and-linking',
        'debugging-and-profiling',
        'security-fundamentals',
        'software-architecture',
        'production-operations'
      ],
      titles: [
        'How Programs Run',
        'Types and Number Representation',
        'Memory Layout and Lifetime',
        'Pointers, References, and Arrays',
        'Structs, Alignment, and Unions',
        'Functions, Calls, and Recursion',
        'Control Flow and State Machines',
        'Data Structures and Complexity',
        'Core Algorithms',
        'Concurrency and Synchronization',
        'Async I/O and Event Loops',
        'Networking Fundamentals',
        'Databases and Transactions',
        'Git Internals',
        'Testing Strategies',
        'Build Toolchains and Linking',
        'Debugging and Profiling',
        'Security Fundamentals',
        'Software Architecture',
        'Production Operations'
      ]
    }
  };

  const COURSES = ['ai', 'programming'];

  function readSet() {
    try {
      const raw = JSON.parse(localStorage.getItem(READ_KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw : []);
    } catch (e) {
      return new Set();
    }
  }

  function saveRead(set) {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(Array.from(set)));
    } catch (e) {}
  }

  function isRead(course, n) {
    return readSet().has(course + '/' + n);
  }

  function countRead(course) {
    const set = readSet();
    let count = 0;
    for (let i = 1; i <= CATALOG[course].lectures.length; i++) {
      if (set.has(course + '/' + i)) count++;
    }
    return count;
  }

  function totalRead() {
    return COURSES.reduce((sum, course) => sum + countRead(course), 0);
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function prefix() {
    return document.body.dataset.course ? '../' : '';
  }

  function buildHeader() {
    const host = document.getElementById('site-header');
    if (!host) return;
    const course = document.body.dataset.course;
    const page = document.body.dataset.page;
    const p = prefix();

    const nav = [
      ['index.html', 'home', !course && page !== 'glossary'],
      ['index.html#ai', 'ai', course === 'ai'],
      ['index.html#programming', 'programming', course === 'programming'],
      ['glossary.html', 'glossary', page === 'glossary']
    ].map(([href, label, active]) =>
      '<a href="' + p + href + '"' + (active ? ' class="active"' : '') + '>' + label + '</a>'
    ).join('');

    host.innerHTML =
      '<header class="top">' +
        '<img class="cat" src="' + p + 'assets/cat.svg" alt="pixel cat">' +
        '<div class="brand">' +
          '<h1><a href="' + p + 'index.html">qwazisigm</a></h1>' +
          '<p>AI, programming, and the craft of building software</p>' +
        '</div>' +
        '<nav class="nav">' + nav + '</nav>' +
      '</header>';

    if (course) {
      const n = Number(document.body.dataset.n || 0);
      const data = CATALOG[course];
      const crumbs = document.getElementById('site-crumbs');
      if (crumbs) {
        crumbs.innerHTML =
          '<div class="crumbs"><a href="' + p + 'index.html">home</a> / ' +
          '<a href="' + p + 'index.html#' + course + '">' + data.short.toLowerCase() + '</a> / lecture ' +
          pad(n) + ' of 20</div>';
      }
    }
  }

  function buildLectureFooter() {
    const host = document.getElementById('lecture-footer');
    if (!host) return;
    const course = document.body.dataset.course;
    if (!course) return;
    const n = Number(document.body.dataset.n || 0);
    const data = CATALOG[course];
    if (!data || !n) return;

    const prev = n > 1
      ? '<a class="prev" href="' + pad(n - 1) + '-' + data.lectures[n - 2] + '.html">â† ' + pad(n - 1) + '. ' + data.titles[n - 2] + '</a>'
      : '<span class="prev">You are at the beginning.</span>';
    const next = n < data.lectures.length
      ? '<a class="next" href="' + pad(n + 1) + '-' + data.lectures[n] + '.html">' + pad(n + 1) + '. ' + data.titles[n] + ' â†’</a>'
      : '<span class="next">That is the last lecture. Onward to practice.</span>';

    host.innerHTML =
      '<div class="read-row">' +
        '<button class="read-btn" id="read-btn" type="button">Mark as read</button>' +
        '<span class="read-state" id="read-state"></span>' +
      '</div>' +
      '<div class="pager">' + prev + next + '</div>';

    const button = document.getElementById('read-btn');
    const state = document.getElementById('read-state');

    function refresh() {
      const done = isRead(course, n);
      button.textContent = done ? 'Read âœ“' : 'Mark as read';
      button.classList.toggle('done', done);
      state.textContent = done ? 'Saved in this browser.' : 'Optional. Your progress stays on this device.';
    }

    button.addEventListener('click', () => {
      const set = readSet();
      const key = course + '/' + n;
      if (set.has(key)) set.delete(key);
      else set.add(key);
      saveRead(set);
      refresh();
      updateShika();
      refreshIndexCounts();
    });

    refresh();
  }

  function renderIndex() {
    COURSES.forEach((course) => {
      const host = document.getElementById('course-' + course);
      if (!host) return;
      const data = CATALOG[course];
      const read = countRead(course);

      const items = data.lectures.map((file, i) => {
        const done = isRead(course, i + 1);
        return '<li><a class="' + (done ? 'done' : '') + '" href="' + course + '/' + pad(i + 1) + '-' + file + '.html">' +
          '<span class="num">' + pad(i + 1) + '</span>' +
          '<span>' + data.titles[i] + '</span>' +
        '</a></li>';
      }).join('');

      host.innerHTML =
        '<h2>' + data.title + '</h2>' +
        '<div class="meta"><span>20 lectures</span>' +
          '<span class="read" data-read-for="' + course + '">' + read + ' / 20 read</span></div>' +
        '<p class="blurb">' + data.blurb + '</p>' +
        '<ol class="lecture-list">' + items + '</ol>';
    });

    const total = document.getElementById('read-total');
    if (total) {
      total.textContent = totalRead() + ' of 40 lectures marked as read.';
    }
  }

  function refreshIndexCounts() {
    COURSES.forEach((course) => {
      const el = document.querySelector('[data-read-for="' + course + '"]');
      if (el) el.textContent = countRead(course) + ' / 20 read';
    });
    const total = document.getElementById('read-total');
    if (total) total.textContent = totalRead() + ' of 40 lectures marked as read.';
  }

  // --- Shikamaru ---
  const lazyLines = [
    'What a drag... but keep reading.',
    'Clouds can wait. Lectures first.',
    'I am not watching. I am just lying here conveniently.',
    'Understanding beats highlighting.',
    'If it feels hard, good. That is what learning feels like.',
    'Take a break. Then come back. That is the whole trick.',
    'Ten minutes of focus beats an hour of tab-hopping.'
  ];

  function shikaLine() {
    const n = totalRead();
    if (n === 0) {
      return 'Lying down. Watching. <b>0 of 40</b> lectures read. Open one and I will keep score.';
    }
    if (n === 40) {
      return 'All <b>40</b> lectures. You earned a nap. I will take one too.';
    }
    if (n < 10) {
      return '<b>' + n + ' of 40</b> lectures read. A slow start. I approve of the pace.';
    }
    if (n < 25) {
      return '<b>' + n + ' of 40</b>. Not bad. Keep going, no rush.';
    }
    return '<b>' + n + ' of 40</b>. You are serious. Even I am almost impressed.';
  }

  function updateShika() {
    const bubble = document.querySelector('.shikamaru .bubble');
    const text = document.querySelector('.shikamaru .bubble-text');
    if (bubble && text) {
      text.innerHTML = shikaLine();
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubble.classList.add('pop');
    }
  }

  function initShikamaru() {
    if (document.querySelector('.shikamaru')) return;
    const p = prefix();

    const box = document.createElement('div');
    box.className = 'shikamaru';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.setAttribute('role', 'status');

    const text = document.createElement('span');
    text.className = 'bubble-text';
    bubble.appendChild(text);

    const close = document.createElement('button');
    close.className = 'bubble-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Hide this comment');
    close.textContent = 'Ã—';
    bubble.appendChild(close);
    close.addEventListener('click', (event) => {
      event.stopPropagation();
      bubble.classList.add('hidden');
    });

    const img = document.createElement('img');
    img.src = p + 'assets/shikamaru.svg';
    img.alt = 'Shikamaru lying down and watching the lecture list';
    img.title = 'Shikamaru is keeping score. Click him for a lazy comment.';

    box.appendChild(bubble);
    box.appendChild(img);
    document.body.appendChild(box);

    let clicks = 0;
    img.addEventListener('click', () => {
      if (bubble.classList.contains('hidden')) {
        bubble.classList.remove('hidden');
        return;
      }
      if (clicks % 2 === 0) {
        text.textContent = lazyLines[Math.floor(Math.random() * lazyLines.length)];
      } else {
        text.innerHTML = shikaLine();
      }
      clicks += 1;
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubble.classList.add('pop');
    });

    text.innerHTML = shikaLine();
  }

  // --- glossary search ---
  function initGlossary() {
    const input = document.getElementById('glossary-search');
    if (!input) return;
    const terms = Array.from(document.querySelectorAll('.term'));
    const info = document.getElementById('glossary-count');
    const empty = document.getElementById('glossary-empty');

    function apply() {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      terms.forEach((term) => {
        const haystack = (term.dataset.term + ' ' + term.textContent).toLowerCase();
        const hit = !q || haystack.indexOf(q) !== -1;
        term.classList.toggle('hidden', !hit);
        if (hit) shown += 1;
      });
      if (info) info.textContent = q ? shown + ' of ' + terms.length + ' terms' : terms.length + ' terms';
      if (empty) empty.style.display = shown ? 'none' : 'block';
    }

    input.addEventListener('input', apply);
    apply();
  }

  function loadTranslate() {
    if (document.querySelector('script[src*="translate.js"]')) return;
    const script = document.createElement('script');
    script.src = prefix() + 'assets/translate.js?v=2';
    document.body.appendChild(script);
  }

  document.addEventListener('DOMContentLoaded', () => {
    buildHeader();
    renderIndex();
    buildLectureFooter();
    initGlossary();
    initShikamaru();
    loadTranslate();

    const total = document.getElementById('read-total');
    if (total) total.textContent = totalRead() + ' of 40 lectures marked as read.';
  });
})();

