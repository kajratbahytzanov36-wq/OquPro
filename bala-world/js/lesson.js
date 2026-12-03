/* BALA WORLD — интерактивті сабақ және тапсырмалар қозғалтқышы */
(function () {
  'use strict';
  var BW = window.BW, esc = BW.esc;
  var TYPE_LABEL = { choice: 'Дұрыс жауапты таңда', tf: 'Дұрыс па, бұрыс па?', fill: 'Бос орынды толтыр', match: 'Сурет пен сөзді сәйкестендір', order: 'Ретімен орналастыр', build: 'Сөз құрастыр', group: 'Топтастыр', find: 'Суретті тап', drag: 'Сүйреп апарып орналастыр', logic: 'Логикалық тапсырма' };

  /* ---------- Математика генераторы ---------- */
  function mathTasks(t, r) {
    var g = t.grade, title = t.title.toLowerCase();
    var max = [0, 10, 100, 1000, 10000][g];
    if (/20/.test(title) && g === 1) max = 20;
    function n(lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
    function opts(ans, spread) {
      var set = [ans];
      var tries = 0;
      while (set.length < 4) { tries++; var sp = spread + Math.floor(tries / 5); var d = ans + (n(1, sp) * (r() < .5 ? -1 : 1)); if (d >= 0 && set.indexOf(d) === -1) set.push(d); }
      return set.map(String);
    }
    var op = /азайт/.test(title) ? '-' : /көбейт|кесте/.test(title) ? '*' : /бөлу|бөлшек|үлес/.test(title) ? '/' : /қосу/.test(title) ? '+' : null;
    function example(o) {
      o = o || op || BW.pick(g >= 2 ? ['+', '-', '*'] : ['+', '-'], r);
      var a, b, ans, s;
      if (o === '+') { a = n(1, Math.floor(max * .6)); b = n(1, max - a); ans = a + b; s = a + ' + ' + b; }
      else if (o === '-') { a = n(2, max); b = n(1, a - 1); ans = a - b; s = a + ' − ' + b; }
      else if (o === '*') { var lim = g <= 2 ? 5 : g === 3 ? 9 : 12; a = n(2, lim); b = n(2, g === 4 ? 25 : 10); ans = a * b; s = a + ' × ' + b; }
      else { b = n(2, g <= 2 ? 5 : 9); ans = n(2, g === 4 ? 30 : 10); a = b * ans; s = a + ' : ' + b; }
      return { s: s, ans: ans };
    }
    var e1 = example(), e2 = example(), e3 = example(), e4 = example();
    var seqStart = n(1, Math.max(5, max / 10)), step = g === 1 ? n(1, 2) : n(2, g * 3);
    var seq = [0, 1, 2, 3].map(function (i) { return seqStart + i * step; });
    var nums = BW.shuffle([n(1, max), n(1, max), n(1, max), n(1, max)].filter(function (x, i, a) { return a.indexOf(x) === i; }), r);
    while (nums.length < 4) { var extra = n(1, max); if (nums.indexOf(extra) === -1) nums.push(extra); }
    var sorted = nums.slice().sort(function (a, b) { return a - b; });
    var ca = n(1, max), cb = n(1, max);
    var apples = n(2, 9), names = ['Айгерім', 'Нұрлан', 'Әли', 'Томирис', 'Ерасыл'];
    var who = BW.pick(names, r), more = n(2, 9);
    var tasks = [
      { t: 'choice', q: e1.s + ' = ?', opts: opts(e1.ans, Math.max(3, Math.round(e1.ans * .2))), a: 0, ex: 'Дұрыс жауап: ' + e1.s + ' = ' + e1.ans + '. Амалды қадам-қадаммен орында.' },
      { t: 'fill', q: e2.s + ' = ___', opts: opts(e2.ans, 4).slice(0, 3), a: 0, ex: e2.s + ' = ' + e2.ans },
      { t: 'order', q: 'Сандарды кішісінен үлкеніне қарай орналастыр', items: sorted.map(String) },
      { t: 'tf', q: e3.s + ' = ' + (r() < .5 ? e3.ans : e3.ans + n(1, 3)), a: null, ex: 'Тексеріп көр: ' + e3.s + ' = ' + e3.ans + '.' },
      { t: 'choice', q: ca + ' ⬜ ' + cb + ' — қай белгі қойылады?', opts: [ca > cb ? '>' : ca < cb ? '<' : '=', '>', '<', '='].filter(function (x, i, a) { return a.indexOf(x) === i; }), a: 0, ex: ca + (ca > cb ? ' > ' : ca < cb ? ' < ' : ' = ') + cb + '. Үлкен санға «тұмсық» ашылады.' },
      { t: 'logic', q: 'Заңдылықты тап: ' + seq.slice(0, 3).join(', ') + ', ?', opts: opts(seq[3], step), a: 0, ex: 'Әр сан ' + step + '-ге артады: ' + seq[2] + ' + ' + step + ' = ' + seq[3] + '.' },
      { t: 'choice', q: '📝 ' + who + 'де ' + apples + ' алма бар еді. Тағы ' + more + ' алма берді. Барлығы неше алма?', opts: opts(apples + more, 3), a: 0, ex: apples + ' + ' + more + ' = ' + (apples + more) + ' алма.' },
      { t: 'group', q: 'Сандарды топтастыр', groups: ['Жұп сандар', 'Тақ сандар'], items: [2, 7, 4, 9, 6, 3].map(function (x) { var v = x + (g > 1 ? n(1, 4) * 10 : 0); return [String(v), v % 2 ? 1 : 0]; }) }
    ];
    tasks[3].a = tasks[3].q.split(' = ')[1] === String(e3.ans);
    if (g <= 2) tasks.push({ t: 'match', q: 'Санды суретпен сәйкестендір', pairs: [['🍎', '1'], ['🍎🍎', '2'], ['🍎🍎🍎', '3'], ['🍎🍎🍎🍎', '4']] });
    if (/фигура|геометр|периметр|аудан|шеңбер|бұрыш|куб/.test(title)) {
      tasks.unshift({ t: 'find', q: 'Үшбұрышты тап', opts: ['🔺', '🟦', '⚪', '⬛'], labels: ['үшбұрыш', 'шаршы', 'шеңбер', 'квадрат'], a: 0, ex: 'Үшбұрыштың 3 қабырғасы мен 3 бұрышы бар.' });
      var aa = n(2, 9), bb = n(2, 9);
      tasks.unshift({ t: 'choice', q: 'Тіктөртбұрыштың ұзындығы ' + aa + ' см, ені ' + bb + ' см. Периметрі қанша?', opts: opts(2 * (aa + bb), 4).map(function (x) { return x + ' см'; }), a: 0, ex: 'P = (a + b) × 2 = (' + aa + ' + ' + bb + ') × 2 = ' + 2 * (aa + bb) + ' см.' });
    }
    tasks.push({ t: 'choice', q: e4.s + ' = ?', opts: opts(e4.ans, 5), a: 0, ex: e4.s + ' = ' + e4.ans });
    return tasks;
  }

  /* ---------- Сабақты құрастыру ---------- */
  BW.buildLesson = function (t) {
    var r = BW.rng(t.id), s = BW.subjectById[t.subject];
    var tasks;
    if (t.subject === 'math') tasks = mathTasks(t, r);
    else {
      var bank = (BW.bank[t.subject] || []).filter(function (x) { return x.g <= t.grade; });
      var near = bank.filter(function (x) { return x.g >= t.grade - 1; });
      tasks = BW.shuffle(near, r).concat(BW.shuffle(bank.filter(function (x) { return near.indexOf(x) === -1; }), r));
    }
    // типтері әр түрлі болсын
    var seen = {}, main = [], rest = [];
    tasks.forEach(function (x) { if (!seen[x.t] && main.length < 7) { seen[x.t] = 1; main.push(x); } else rest.push(x); });
    while (main.length < 7 && rest.length) main.push(rest.shift());
    var facts = BW.theory[t.subject];
    var fi = (t.n + t.grade) % facts.length;
    var factTasks = facts.map(function (f, i) {
      return i % 2 ? { t: 'tf', q: f, a: true, ex: 'Дұрыс! Бұл — сабақтың теориясынан.' } : { t: 'tf', q: f.replace(/\d+/, function (d) { return String(+d + 1); }), a: !/\d/.test(f), ex: 'Теорияны еске түсір: ' + f };
    });
    if (main.length < 6) main.push({ t: 'match', q: 'Суретті сөзбен сәйкестендір', pairs: BW.shuffle(BW.vocab, r).slice(0, 4) });
    var fk = 0;
    while (main.length < 6 && fk < factTasks.length) main.push(factTasks[fk++]);
    main = BW.shuffle(main, r).slice(0, 7);
    var testPool = rest.filter(function (x) { return x.t === 'choice' || x.t === 'tf' || x.t === 'logic' || x.t === 'fill'; });
    while (testPool.length < 3 && fk < factTasks.length) testPool.push(factTasks[fk++]);
    if (testPool.length < 3) testPool = testPool.concat(main.filter(function (x) { return x.t === 'choice' || x.t === 'tf'; }));
    var test = testPool.slice(0, 3);
    var vocab = BW.shuffle(BW.vocab, r).slice(0, 4);
    return {
      subject: s,
      intro: 'Сәлем, зерттеуші! Бүгін біз «' + t.title + '» тақырыбымен танысамыз. Бұл — «' + t.section + '» бөлімінің маңызды сабағы. Дайынсың ба? Онда бастадық! 🚀',
      theory: [
        { e: t.emoji, c: '#EAF6FF', text: 'Тақырып: «' + t.title + '». ' + t.desc },
        { e: '💡', c: '#FFF6D6', text: facts[fi] },
        { e: '🔎', c: '#E9FBF0', text: facts[(fi + 1) % facts.length] },
        { e: '🎯', c: '#F1ECFF', text: 'Сабақ мақсаты: ' + t.goal }
      ],
      anim: [
        { e: t.emoji, text: 'Бүгінгі тақырып: «' + t.title + '»' },
        { e: '🧐', text: facts[fi] },
        { e: '🔁', text: facts[(fi + 1) % facts.length] },
        { e: '✍️', text: facts[(fi + 2) % facts.length] },
        { e: '🏆', text: 'Енді білімді тексерейік! Әр дұрыс жауап — жұлдыз ⭐' }
      ],
      tasks: main, test: test, pairs: vocab
    };
  };

  /* ---------- Тапсырма көрсету ---------- */
  // onAnswer(correct) — бірінші жауаптан кейін бір рет шақырылады; onNext() — келесіге өту
  BW.renderTask = function (box, task, onAnswer, onNext) {
    var answered = false, firstResult = null;
    var r = BW.rng(JSON.stringify(task).length + ':' + (task.q || ''));
    var head = '<div class="kicker">' + (TYPE_LABEL[task.t] || 'Тапсырма') + '</div><div class="task-q">' + esc(task.q || TYPE_LABEL[task.t]) + '</div>';
    function finish(ok, explain) {
      if (firstResult === null) { firstResult = ok; onAnswer && onAnswer(ok); }
      answered = true;
      var fb = document.createElement('div');
      fb.className = 'feedback ' + (ok ? 'ok' : 'no'); fb.setAttribute('role', 'status');
      var praise = BW.pick(['Керемет! 🌟', 'Жарайсың! 👏', 'Тамаша! 🎉', 'Дұп-дұрыс! 💪', 'Сен нағыз зерттеушісің! 🔭'], Math.random);
      fb.innerHTML = '<span class="fe">' + (ok ? '✅' : '🤔') + '</span><div><div>' + (ok ? praise : 'Қате кетті, бірақ бұл — үйренудің бір бөлігі!') + '</div>' +
        (explain ? '<div style="font-weight:700;margin-top:4px">' + esc(explain) + '</div>' : '') +
        '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' + (!ok ? '<button class="btn sm white" data-retry>🔁 Қайта орындау</button>' : '') +
        '<button class="btn sm ' + (ok ? 'green' : 'orange') + '" data-next>Келесі →</button></div></div>';
      box.appendChild(fb);
      fb.querySelector('[data-next]').onclick = function () { onNext && onNext(); };
      var rb = fb.querySelector('[data-retry]'); if (rb) rb.onclick = function () { draw(); };
      fb.querySelector('[data-next]').focus();
    }

    function draw() {
      answered = false;
      var t = task.t;
      if (t === 'choice' || t === 'fill' || t === 'logic') {
        var order = BW.shuffle(task.opts.map(function (o, i) { return i; }), r);
        box.innerHTML = head + '<div class="opts">' + order.map(function (i, k) { return '<button class="opt" data-i="' + i + '"><span class="k">' + 'ABCD'[k] + '</span>' + esc(task.opts[i]) + '</button>'; }).join('') + '</div>';
        box.querySelector('.opts').onclick = function (e) {
          var b = e.target.closest('.opt'); if (!b || answered) return;
          var ok = +b.dataset.i === task.a; b.classList.add(ok ? 'right' : 'wrong');
          if (!ok) box.querySelector('.opt[data-i="' + task.a + '"]').classList.add('right');
          finish(ok, task.ex);
        };
      } else if (t === 'tf') {
        box.innerHTML = head + '<div class="tf-row"><button class="opt" data-v="1">✅ Дұрыс</button><button class="opt" data-v="0">❌ Бұрыс</button></div>';
        box.querySelector('.tf-row').onclick = function (e) {
          var b = e.target.closest('.opt'); if (!b || answered) return;
          var ok = (b.dataset.v === '1') === !!task.a; b.classList.add(ok ? 'right' : 'wrong'); finish(ok, task.ex);
        };
      } else if (t === 'find') {
        var ord = BW.shuffle(task.opts.map(function (o, i) { return i; }), r);
        box.innerHTML = head + '<div class="opts four">' + ord.map(function (i) { return '<button class="opt big" data-i="' + i + '" aria-label="' + esc(task.labels ? task.labels[i] : task.opts[i]) + '">' + task.opts[i] + (task.labels ? '<small>' + esc(task.labels[i]) + '</small>' : '') + '</button>'; }).join('') + '</div>';
        box.querySelector('.opts').onclick = function (e) {
          var b = e.target.closest('.opt'); if (!b || answered) return;
          var ok = +b.dataset.i === task.a; b.classList.add(ok ? 'right' : 'wrong');
          if (!ok) box.querySelector('.opt[data-i="' + task.a + '"]').classList.add('right');
          finish(ok, task.ex);
        };
      } else if (t === 'match') {
        var left = BW.shuffle(task.pairs.map(function (p, i) { return i; }), r), right = BW.shuffle(task.pairs.map(function (p, i) { return i; }), r);
        box.innerHTML = head + '<div class="match-wrap"><div class="match-col" data-side="l">' + left.map(function (i) { return '<button class="match-item emo" data-i="' + i + '">' + task.pairs[i][0] + '</button>'; }).join('') +
          '</div><div class="match-col" data-side="r">' + right.map(function (i) { return '<button class="match-item" data-i="' + i + '">' + esc(task.pairs[i][1]) + '</button>'; }).join('') + '</div></div>';
        var selL = null, selR = null, errors = 0, matched = 0;
        box.querySelector('.match-wrap').onclick = function (e) {
          var b = e.target.closest('.match-item'); if (!b || b.classList.contains('done') || answered) return;
          var side = b.parentNode.dataset.side;
          BW.$$('.match-col[data-side="' + side + '"] .match-item', box).forEach(function (x) { x.classList.remove('sel'); });
          b.classList.add('sel'); if (side === 'l') selL = b; else selR = b;
          if (selL && selR) {
            if (selL.dataset.i === selR.dataset.i) { selL.classList.add('done'); selR.classList.add('done'); selL.classList.remove('sel'); selR.classList.remove('sel'); matched++; }
            else { errors++; var a1 = selL, a2 = selR; a1.classList.add('bad'); a2.classList.add('bad'); setTimeout(function () { a1.classList.remove('bad', 'sel'); a2.classList.remove('bad', 'sel'); }, 450); }
            selL = selR = null;
            if (matched === task.pairs.length) finish(errors === 0, errors ? 'Барлық жұпты таптың, бірақ ' + errors + ' қате болды. Дұрыс жұптар: ' + task.pairs.map(function (p) { return p[0] + ' — ' + p[1]; }).join(', ') : '');
          }
        };
      } else if (t === 'order' || t === 'drag' || t === 'build') {
        var items = t === 'build' ? task.word.split('') : task.items;
        var shuffled = BW.shuffle(items.map(function (x, i) { return i; }), r);
        if (shuffled.every(function (x, i) { return x === i; }) && items.length > 1) shuffled.reverse();
        var placed = [];
        var hint = t === 'build' && task.hint ? '<div class="hint-emo" aria-hidden="true">' + task.hint + '</div>' : '';
        box.innerHTML = head + hint + '<div class="slots" aria-label="Жауап аймағы" tabindex="0"></div><div class="pool">' + shuffled.map(function (i) { return '<button class="tile' + (t === 'build' ? ' letter' : '') + '" draggable="true" data-i="' + i + '">' + esc(items[i]) + '</button>'; }).join('') + '</div>' +
          '<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn sm white" data-clear>↺ Тазалау</button><button class="btn sm" data-check disabled>✔ Тексеру</button></div>' +
          '<p style="color:var(--muted);font-size:13px;margin-top:8px">💡 Басып таңда немесе жауап аймағына сүйреп апар.</p>';
        var slots = box.querySelector('.slots'), pool = box.querySelector('.pool'), check = box.querySelector('[data-check]');
        function renderSlots() {
          slots.innerHTML = placed.map(function (i, k) { return '<button class="tile' + (t === 'build' ? ' letter' : '') + '" data-k="' + k + '" aria-label="Алып тастау: ' + esc(items[i]) + '">' + esc(items[i]) + '</button>'; }).join('') || '<span style="color:var(--muted);font-weight:800">Осында орналастыр…</span>';
          BW.$$('.tile', pool).forEach(function (x) { x.classList.toggle('used', placed.indexOf(+x.dataset.i) !== -1); });
          check.disabled = placed.length !== items.length || answered;
        }
        function place(i) { if (answered || placed.indexOf(i) !== -1) return; placed.push(i); renderSlots(); }
        pool.onclick = function (e) { var b = e.target.closest('.tile'); if (b) place(+b.dataset.i); };
        slots.onclick = function (e) { var b = e.target.closest('.tile'); if (!b || answered) return; placed.splice(+b.dataset.k, 1); renderSlots(); };
        pool.addEventListener('dragstart', function (e) { var b = e.target.closest('.tile'); if (!b) return; e.dataTransfer.setData('text/plain', b.dataset.i); b.classList.add('dragging'); });
        pool.addEventListener('dragend', function (e) { var b = e.target.closest('.tile'); if (b) b.classList.remove('dragging'); });
        slots.addEventListener('dragover', function (e) { e.preventDefault(); slots.classList.add('over'); });
        slots.addEventListener('dragleave', function () { slots.classList.remove('over'); });
        slots.addEventListener('drop', function (e) { e.preventDefault(); slots.classList.remove('over'); var i = parseInt(e.dataTransfer.getData('text/plain'), 10); if (!isNaN(i)) place(i); });
        box.querySelector('[data-clear]').onclick = function () { if (!answered) { placed = []; renderSlots(); } };
        check.onclick = function () {
          var got = placed.map(function (i) { return items[i]; }).join('|');
          var ok = got === items.join('|');
          finish(ok, ok ? '' : 'Дұрыс реті: ' + items.join(t === 'build' ? '' : ' → '));
          check.disabled = true;
        };
        renderSlots();
      } else if (t === 'group') {
        var its = BW.shuffle(task.items.map(function (x, i) { return i; }), r), where = {}, sel = null;
        box.innerHTML = head + '<div class="pool">' + its.map(function (i) { return '<button class="tile" draggable="true" data-i="' + i + '">' + esc(task.items[i][0]) + '</button>'; }).join('') + '</div>' +
          '<div class="groups">' + task.groups.map(function (gname, gi) { return '<div class="bucket" data-g="' + gi + '" tabindex="0" role="button" aria-label="Топ: ' + esc(gname) + '"><h5>' + esc(gname) + '</h5><div class="bin"></div></div>'; }).join('') + '</div>' +
          '<div style="display:flex;gap:10px;margin-top:16px"><button class="btn sm white" data-clear>↺ Тазалау</button><button class="btn sm" data-check disabled>✔ Тексеру</button></div>' +
          '<p style="color:var(--muted);font-size:13px;margin-top:8px">💡 Затты басып, кейін топты бас — немесе сүйреп апар.</p>';
        var poolG = box.querySelector('.pool'), checkG = box.querySelector('[data-check]');
        function redraw() {
          BW.$$('.bucket', box).forEach(function (bk) {
            var gi = +bk.dataset.g;
            bk.querySelector('.bin').innerHTML = Object.keys(where).filter(function (k) { return where[k] === gi; }).map(function (k) { return '<button class="tile" data-back="' + k + '">' + esc(task.items[k][0]) + '</button>'; }).join('');
          });
          BW.$$('.tile[data-i]', poolG).forEach(function (x) { x.classList.toggle('used', where[x.dataset.i] !== undefined); x.classList.toggle('sel', sel === x.dataset.i); x.style.outline = sel === x.dataset.i ? '4px solid #FFC53D' : ''; });
          checkG.disabled = Object.keys(where).length !== task.items.length || answered;
          BW.$$('.bucket', box).forEach(function (bk) { bk.classList.toggle('target', sel !== null); });
        }
        poolG.onclick = function (e) { var b = e.target.closest('.tile'); if (!b || answered) return; sel = sel === b.dataset.i ? null : b.dataset.i; redraw(); };
        poolG.addEventListener('dragstart', function (e) { var b = e.target.closest('.tile'); if (b) e.dataTransfer.setData('text/plain', b.dataset.i); });
        BW.$$('.bucket', box).forEach(function (bk) {
          function put(i) { if (answered || i === null || i === undefined || i === '') return; where[i] = +bk.dataset.g; sel = null; redraw(); }
          bk.addEventListener('click', function (e) {
            var back = e.target.closest('[data-back]');
            if (back && !answered) { delete where[back.dataset.back]; redraw(); return; }
            put(sel);
          });
          bk.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(sel); } });
          bk.addEventListener('dragover', function (e) { e.preventDefault(); bk.classList.add('over'); });
          bk.addEventListener('dragleave', function () { bk.classList.remove('over'); });
          bk.addEventListener('drop', function (e) { e.preventDefault(); bk.classList.remove('over'); put(e.dataTransfer.getData('text/plain')); });
        });
        box.querySelector('[data-clear]').onclick = function () { if (!answered) { where = {}; sel = null; redraw(); } };
        checkG.onclick = function () {
          var wrong = 0;
          Object.keys(where).forEach(function (k) { if (where[k] !== task.items[k][1]) wrong++; });
          BW.$$('[data-back]', box).forEach(function (x) { x.classList.add(where[x.dataset.back] === task.items[x.dataset.back][1] ? 'right' : 'wrong'); });
          finish(wrong === 0, wrong ? 'Қате орналасқандар қызылмен белгіленді. ' + task.groups.map(function (gname, gi) { return gname + ': ' + task.items.filter(function (x) { return x[1] === gi; }).map(function (x) { return x[0]; }).join(', '); }).join(' | ') : '');
          checkG.disabled = true;
        };
        redraw();
      }
    }
    draw();
  };

  /* ---------- Сабақ беті ---------- */
  BW.route('lesson', function (v, p) {
    var t = BW.topicById[p[0]];
    if (!t) return BW.routes.notfound(v);
    var s = BW.subjectById[t.subject], L = BW.buildLesson(t);
    var STAGES = ['Мақсат және кіріспе', 'Суретті теория', 'Анимация және дыбыс', 'Тапсырмалар', 'Ойын', 'Қорытынды тест', 'Нәтиже'];
    var stage = 0, ti = 0, results = [], testRes = [], mistakes = [], gameOk = false, timer = null;
    BW.onLeave(function () { clearInterval(timer); });

    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:' + s.color + ';--c2:' + s.c2 + '"><div><div class="crumbs"><a href="#/">Басты бет</a> › <a href="#/subject/' + s.id + '/' + t.grade + '">' + esc(s.name) + ', ' + t.grade + '-сынып</a> › Сабақ №' + t.n + '</div>' +
      '<h1>' + t.emoji + ' ' + esc(t.title) + '</h1><p>' + t.quarter + '-тоқсан • ' + esc(t.section) + ' • Деңгейі: ' + esc(t.level) + '</p></div>' +
      '<img class="ph-img" src="' + esc(BW.imgFor('subject:' + s.id, s.img)) + '" alt="' + esc(s.name) + '" loading="lazy"></div>' +
      '<div class="lesson-shell"><aside class="steps" aria-label="Сабақ кезеңдері"><ol id="stp"></ol></aside><section class="stage" id="stg" aria-live="polite"></section></div></div>';
    var stg = BW.$('#stg'), stp = BW.$('#stp');

    function steps() {
      stp.innerHTML = STAGES.map(function (n, i) { return '<li class="' + (i === stage ? 'on' : i < stage ? 'ok' : '') + '"' + (i === stage ? ' aria-current="step"' : '') + '><span class="n">' + (i < stage ? '✓' : i + 1) + '</span><span>' + n + '</span></li>'; }).join('');
    }
    function foot(prevLabel, nextLabel, nextCls) {
      return '<div class="stage-foot">' + (stage > 0 && prevLabel ? '<button class="btn sm white" data-prev>← ' + prevLabel + '</button>' : '<span></span>') + '<button class="btn ' + (nextCls || '') + '" data-go>' + nextLabel + ' →</button></div>';
    }
    function bindFoot() {
      var n = stg.querySelector('[data-go]'); if (n) n.onclick = function () { stage++; show(); };
      var pv = stg.querySelector('[data-prev]'); if (pv) pv.onclick = function () { stage--; show(); };
    }
    function show() {
      clearInterval(timer); steps(); stg.style.animation = 'none'; void stg.offsetWidth; stg.style.animation = '';
      try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* */ }
      if (stage === 0) {
        stg.innerHTML = '<div class="kicker">1-кезең</div><h2>Сабақтың мақсаты</h2>' +
          '<div class="theory-item" style="background:#F1ECFF;margin-top:12px"><span class="ti">🎯</span><div>' + esc(t.goal) + '</div></div>' +
          '<div class="bot-say"><img src="images/bala-bot.png" alt="BALA BOT"><div class="bubble">' + esc(L.intro) + '<br><button class="btn sm white" style="margin-top:10px" data-say>🔊 Тыңдау</button></div></div>' +
          '<div class="grid g-3" style="margin-top:8px"><div class="card" style="background:#F4F9FF;text-align:center"><div style="font-size:34px">📖</div><b>4 теория карточкасы</b></div><div class="card" style="background:#FFF8E1;text-align:center"><div style="font-size:34px">✍️</div><b>' + L.tasks.length + ' тапсырма</b></div><div class="card" style="background:#EFFBF3;text-align:center"><div style="font-size:34px">🏆</div><b>Ойын + тест + марапат</b></div></div>' +
          foot(null, 'Бастау', 'yellow');
        stg.querySelector('[data-say]').onclick = function () { BW.speak(L.intro); };
      } else if (stage === 1) {
        stg.innerHTML = '<div class="kicker">2-кезең</div><h2>Суретті теория</h2><div class="theory-grid">' + L.theory.map(function (x) { return '<div class="theory-item" style="background:' + x.c + '"><span class="ti">' + x.e + '</span><div>' + esc(x.text) + '</div></div>'; }).join('') + '</div>' +
          '<div style="margin-top:16px"><button class="btn sm purple" data-say>🔊 Теорияны дауыстап оқу</button></div>' + foot('Артқа', 'Анимацияға');
        stg.querySelector('[data-say]').onclick = function () { BW.speak(L.theory.map(function (x) { return x.text; }).join('. ')); };
      } else if (stage === 2) {
        var k = 0;
        stg.innerHTML = '<div class="kicker">3-кезең</div><h2>Анимациялық түсіндіру</h2><div class="anim-stage" id="anim">' + L.anim.map(function (a, i) { return '<div class="slide' + (i === 0 ? ' on' : '') + '"><div><div class="e">' + a.e + '</div><p>' + esc(a.text) + '</p></div></div>'; }).join('') + '</div>' +
          '<div class="dots" id="dts">' + L.anim.map(function (a, i) { return '<i class="' + (i === 0 ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
          '<div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap"><button class="btn sm white" data-p>⏮</button><button class="btn sm white" data-pause>⏸ Тоқтату</button><button class="btn sm white" data-n>⏭</button><button class="btn sm purple" data-say>🔊 Дыбыстық түсіндіру</button></div>' + foot('Артқа', 'Тапсырмаларға', 'yellow');
        var playing = true;
        function go(d) { k = (k + d + L.anim.length) % L.anim.length; BW.$$('#anim .slide').forEach(function (sl, i) { sl.classList.toggle('on', i === k); }); BW.$$('#dts i').forEach(function (x, i) { x.classList.toggle('on', i === k); }); }
        timer = setInterval(function () { if (playing) go(1); }, 3200);
        stg.querySelector('[data-p]').onclick = function () { go(-1); };
        stg.querySelector('[data-n]').onclick = function () { go(1); };
        stg.querySelector('[data-pause]').onclick = function (e) { playing = !playing; e.target.textContent = playing ? '⏸ Тоқтату' : '▶ Ойнату'; };
        stg.querySelector('[data-say]').onclick = function () { BW.speak(L.anim[k].text); };
      } else if (stage === 3) {
        if (ti >= L.tasks.length) { stage++; return show(); }
        stg.innerHTML = '<div class="task-meta"><span>4-кезең • Тапсырма ' + (ti + 1) + ' / ' + L.tasks.length + '</span><span>✅ ' + results.filter(Boolean).length + '</span></div>' +
          '<div class="task-progress">' + L.tasks.map(function (x, i) { return '<i class="' + (i < results.length ? (results[i] ? 'ok' : 'no') : i === ti ? 'cur' : '') + '"></i>'; }).join('') + '</div><div id="tb" style="margin-top:14px"></div>';
        BW.renderTask(BW.$('#tb'), L.tasks[ti], function (ok) {
          results[ti] = ok; if (!ok) mistakes.push(L.tasks[ti].q || TYPE_LABEL[L.tasks[ti].t]);
          var bars = BW.$$('.task-progress i', stg); if (bars[ti]) bars[ti].className = ok ? 'ok' : 'no';
        }, function () { ti++; show(); });
      } else if (stage === 4) {
        miniGame();
      } else if (stage === 5) {
        var qi = testRes.length;
        if (qi >= L.test.length) { stage++; return show(); }
        stg.innerHTML = '<div class="task-meta"><span>6-кезең • Қорытынды тест: ' + (qi + 1) + ' / ' + L.test.length + '</span><span>🧪</span></div><div id="tb" style="margin-top:14px"></div>';
        BW.renderTask(BW.$('#tb'), L.test[qi], function (ok) { testRes[qi] = ok; if (!ok) mistakes.push(L.test[qi].q); }, function () { if (testRes.length === qi) testRes[qi] = false; show(); });
      } else {
        var score = results.filter(Boolean).length + testRes.filter(Boolean).length + (gameOk ? 1 : 0);
        var total = L.tasks.length + L.test.length + 1;
        var res = BW.completeLesson(t.id, score, total, mistakes);
        var pct = Math.round(score * 100 / total);
        var next = BW.topicsFor(t.subject, t.grade).filter(function (x) { return x.n === t.n + 1; })[0];
        stg.innerHTML = '<div class="result"><div class="kicker">7-кезең</div><h2>' + (pct >= 90 ? 'Керемет нәтиже! 🏆' : pct >= 60 ? 'Жақсы жұмыс! 👏' : 'Жақсы бастама! 💪') + '</h2>' +
          '<div class="stars-big" aria-label="' + res.stars + ' жұлдыз">' + [0, 1, 2].map(function (i) { return '<span class="' + (i < res.stars ? '' : 'off') + '" style="animation-delay:' + (i * .2) + 's">⭐</span>'; }).join('') + '</div>' +
          '<p style="font-size:20px">Дұрыс жауап: <b>' + score + ' / ' + total + '</b> (' + pct + '%)</p>' +
          '<div class="rewards"><div class="reward">+' + res.gainedStars + ' ⭐<small>жұлдыз</small></div><div class="reward">+' + res.crystals + ' 💎<small>кристалл</small></div>' + (res.medals.length ? '<div class="reward">🏅 ' + res.medals.length + '<small>жаңа медаль</small></div>' : '') + '</div>' +
          (mistakes.length ? '<div class="notice" style="text-align:left;margin:10px 0"><span>📌</span><div>Қайталауға кеңес: ' + mistakes.slice(0, 4).map(esc).join('; ') + '</div></div>' : '') +
          '<div class="bot-say" style="justify-content:center"><img src="images/bala-bot.png" alt="BALA BOT"><div class="bubble" style="text-align:left">' + (pct >= 90 ? 'Сен — нағыз чемпион! Мен сені мақтан тұтамын! 🌟' : pct >= 60 ? 'Өте жақсы! Қатесі бар тапсырмаларды тағы бір рет қайталасаң — мінсіз болады!' : 'Ештеңе етпейді! Әр қате — жаңа білім. Қайта байқап көрейік!') + '</div></div>' +
          '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:16px"><a class="btn white" href="#/lesson/' + t.id + '" data-again>🔁 Қайта өту</a>' +
          (next ? '<a class="btn yellow" href="#/lesson/' + next.id + '">Келесі сабақ: ' + esc(next.title) + ' →</a>' : '') + '<a class="btn" href="#/subject/' + s.id + '/' + t.grade + '">📚 Тақырыптарға</a></div></div>';
        stg.querySelector('[data-again]').onclick = function (e) { e.preventDefault(); BW.render(); };
        if (pct >= 60) BW.confetti();
        BW.renderHeader('lesson');
        if (res.medals.length) setTimeout(function () { BW.showMedals(res.medals); }, 900);
        steps();
      }
      bindFoot();
    }

    function miniGame() {
      var pairs = L.pairs, cards = BW.shuffle(pairs.map(function (p, i) { return { k: i, v: p[0] }; }).concat(pairs.map(function (p, i) { return { k: i, v: p[1] }; })));
      var open = [], found = 0, moves = 0, lock = false;
      stg.innerHTML = '<div class="kicker">5-кезең • Ойын</div><h2>🃏 Жұбын тап!</h2><p style="color:var(--ink-2);margin-bottom:14px">Суретті оның атауымен жұптастыр. 12 жүрістен аз жасасаң — бонус жұлдыз!</p>' +
        '<div class="mem-grid" id="mg">' + cards.map(function (c, i) { return '<button class="mem-card" data-i="' + i + '" aria-label="Жабық карта"><span class="b">?</span><span class="f" style="font-size:' + (c.v.length > 3 ? '18px;font-weight:900' : '') + '">' + esc(c.v) + '</span></button>'; }).join('') + '</div>' +
        '<p id="mgs" style="text-align:center;font-weight:900;margin-top:12px">Жүрістер: 0</p>' + foot('Артқа', 'Өткізіп жіберу');
      BW.$('#mg').onclick = function (e) {
        var b = e.target.closest('.mem-card'); if (!b || lock || b.classList.contains('open')) return;
        b.classList.add('open'); b.setAttribute('aria-label', cards[b.dataset.i].v); open.push(b);
        if (open.length === 2) {
          moves++; BW.$('#mgs').textContent = 'Жүрістер: ' + moves;
          var a = cards[open[0].dataset.i], c = cards[open[1].dataset.i];
          if (a.k === c.k && open[0] !== open[1]) { open.forEach(function (x) { x.classList.add('gone'); }); open = []; found++;
            if (found === pairs.length) { gameOk = moves <= 12; BW.$('#mgs').innerHTML = '🎉 Барлық жұп табылды! ' + moves + ' жүріс' + (gameOk ? ' — бонус ⭐!' : ''); var go = stg.querySelector('[data-go]'); go.textContent = 'Тестке өту →'; go.classList.add('yellow'); go.focus(); }
          } else { lock = true; setTimeout(function () { open.forEach(function (x) { x.classList.remove('open'); x.setAttribute('aria-label', 'Жабық карта'); }); open = []; lock = false; }, 800); }
        }
      };
    }
    show();
  });
})();
