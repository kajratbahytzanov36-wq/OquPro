/* BALA WORLD — 12 ойын */
(function () {
  'use strict';
  var BW = window.BW, esc = BW.esc;

  BW.route('games', function (v) {
    var off = BW.state.admin.disabledGames || [];
    var list = BW.games.filter(function (g) { return off.indexOf(g.id) === -1; });
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:#7B5BD6;--c2:#D6C6FF"><div><div class="crumbs"><a href="#/">Басты бет</a> › Ойындар</div><h1>🎮 Ойындар орталығы</h1>' +
      '<p>' + list.length + ' білім ойыны: есте сақтау, логика, жылдамдық және сөздік қор. Әр ойын — жұлдыз бен кристалл!</p></div><div style="font-size:110px" aria-hidden="true">🕹️</div></div>' +
      '<section class="section" style="padding-top:30px"><div class="grid g-4">' + list.map(BW.gameCard).join('') + '</div></section></div>';
  });

  BW.route('game', function (v, p) {
    var g = BW.gameById[p[0]];
    if (!g) return BW.routes.notfound(v);
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:' + g.color + ';--c2:' + g.c2 + '"><div><div class="crumbs"><a href="#/">Басты бет</a> › <a href="#/games">Ойындар</a> › ' + esc(g.name) + '</div>' +
      '<h1>' + g.emoji + ' ' + esc(g.name) + '</h1><p>' + esc(g.desc) + '</p></div><div style="font-size:100px" aria-hidden="true">' + g.sub + '</div></div>' +
      '<div class="game-stage" id="gs" aria-live="polite"></div></div>';
    var box = BW.$('#gs');
    var timers = [];
    BW.onLeave(function () { timers.forEach(clearInterval); document.removeEventListener('keydown', BW._mazeKey || function () {}); });
    function end(score, msg) {
      timers.forEach(clearInterval);
      var medals = BW.addGamePlay(g.id, score);
      BW.renderHeader('games');
      BW.confetti();
      box.innerHTML = '<div class="result"><div style="font-size:90px">🏆</div><h2>' + esc(msg || 'Ойын аяқталды!') + '</h2><p style="font-size:22px;margin:10px 0">Ұпай: <b>' + score + '</b> • Үздік нәтиже: <b>' + BW.state.gameBest[g.id] + '</b></p>' +
        '<div class="rewards"><div class="reward">+⭐<small>жұлдыз</small></div><div class="reward">+2 💎<small>кристалл</small></div></div>' +
        '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn yellow" id="again">🔁 Қайта ойнау</button><a class="btn" href="#/games">🎮 Басқа ойын</a></div></div>';
      BW.$('#again').onclick = function () { BW.render(); };
      if (medals.length) setTimeout(function () { BW.showMedals(medals); }, 700);
    }
    function hud(left, right) { return '<div class="game-hud"><span class="pill">' + left + '</span><span class="pill">' + right + '</span></div>'; }
    var G = {};

    /* 1. Пазл */
    G.puzzle = function () {
      var img = BW.pick(BW.subjects).img, order = BW.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]), sel = null, moves = 0;
      if (order.every(function (x, i) { return x === i; })) order.reverse();
      function draw() {
        box.innerHTML = hud('🧩 Жүріс: ' + moves, '👆 Екі бөлікті басып, орнын ауыстыр') + '<div class="puzzle">' + order.map(function (pc, i) {
          return '<button class="pz' + (sel === i ? ' sel' : '') + '" data-i="' + i + '" aria-label="Бөлік ' + (pc + 1) + '" style="background-image:url(' + img + ');background-position:' + (pc % 3) * 50 + '% ' + Math.floor(pc / 3) * 50 + '%"></button>';
        }).join('') + '</div><div style="display:flex;justify-content:center;gap:16px;margin-top:16px;align-items:center;flex-wrap:wrap"><span style="font-weight:800">Үлгі:</span><img src="' + img + '" alt="Толық сурет үлгісі" style="width:90px;border-radius:12px"></div>';
        box.querySelector('.puzzle').onclick = function (e) {
          var b = e.target.closest('.pz'); if (!b) return; var i = +b.dataset.i;
          if (sel === null) { sel = i; } else { var t = order[sel]; order[sel] = order[i]; order[i] = t; sel = null; moves++; }
          if (order.every(function (x, k) { return x === k; })) return end(Math.max(10, 60 - moves * 2), 'Пазл жиналды! 🧩');
          draw();
        };
      }
      draw();
    };

    /* 2. Жоғалған сурет */
    G.missing = function () {
      var round = 0, score = 0, sets = [['🍎', '🍌'], ['🔴', '🔵', '🟢'], ['🐱', '🐶'], ['⭐', '🌙', '☀️'], ['🚗', '🚌'], ['🌸', '🌼', '🌻']];
      function next() {
        if (round >= 6) return end(score * 10, 'Барлық заңдылықты таптың!');
        var s = sets[round], seq = [];
        for (var i = 0; i < 7; i++) seq.push(s[i % s.length]);
        var hole = 3 + Math.floor(Math.random() * 4), ans = seq[hole];
        var pool = BW.shuffle(['🍎', '🍌', '🔴', '🔵', '🟢', '🐱', '🐶', '⭐', '🌙', '☀️', '🚗', '🚌', '🌸', '🌼', '🌻'].filter(function (x) { return x !== ans; })).slice(0, 3).concat([ans]);
        box.innerHTML = hud('Раунд ' + (round + 1) + ' / 6', '⭐ ' + score) + '<p style="text-align:center;font-weight:900;font-size:20px">Қатардағы жоқ суретті тап!</p><div class="seq">' + seq.map(function (x, i) { return '<span' + (i === hole ? ' class="q">❓' : '>' + x) + '</span>'; }).join('') + '</div>' +
          '<div class="opts four" style="max-width:560px;margin:0 auto">' + BW.shuffle(pool).map(function (x) { return '<button class="opt big" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div>';
        box.querySelector('.opts').onclick = function (e) {
          var b = e.target.closest('.opt'); if (!b || box.dataset.lock) return; box.dataset.lock = 1;
          var ok = b.dataset.v === ans; b.classList.add(ok ? 'right' : 'wrong'); if (ok) score++;
          setTimeout(function () { delete box.dataset.lock; round++; next(); }, 700);
        };
      }
      next();
    };

    /* 3. Жұбын тап */
    G.pairs = function () {
      var set = BW.shuffle(BW.vocab).slice(0, 6), task = { t: 'match', q: 'Суретті сөзімен жұпта', pairs: set }, ok = false;
      box.innerHTML = '<div id="pt"></div>';
      BW.renderTask(BW.$('#pt'), task, function (r) { ok = r; }, function () { end(ok ? 60 : 30, ok ? 'Барлық жұп қатесіз!' : 'Барлық жұп табылды!'); });
    };

    /* 4. Сөз құрастыр */
    G.word = function () {
      var words = BW.shuffle(BW.words).slice(0, 5), i = 0, score = 0;
      function next() {
        if (i >= words.length) return end(score * 12, 'Сөз шебері! 🔤');
        box.innerHTML = hud('Сөз ' + (i + 1) + ' / 5', '⭐ ' + score) + '<div id="wt"></div>';
        BW.renderTask(BW.$('#wt'), { t: 'build', q: 'Әріптерден сөз құрастыр', word: words[i], hint: BW.wordHints[words[i]] }, function (ok) { if (ok) score++; }, function () { i++; next(); });
      }
      next();
    };

    /* 5. Математикалық жарыс */
    G.mathrace = function () {
      var time = 60, score = 0, streak = 0, cur;
      function gen() {
        var o = BW.pick(['+', '−', '×']), a, b, ans;
        if (o === '+') { a = 1 + Math.floor(Math.random() * 20); b = 1 + Math.floor(Math.random() * 20); ans = a + b; }
        else if (o === '−') { a = 5 + Math.floor(Math.random() * 25); b = 1 + Math.floor(Math.random() * a); ans = a - b; }
        else { a = 2 + Math.floor(Math.random() * 8); b = 2 + Math.floor(Math.random() * 8); ans = a * b; }
        var opts = [ans]; while (opts.length < 4) { var d = ans + Math.floor(Math.random() * 9) - 4; if (d >= 0 && opts.indexOf(d) === -1) opts.push(d); }
        cur = { q: a + ' ' + o + ' ' + b, ans: ans, opts: BW.shuffle(opts) };
      }
      function draw() {
        box.innerHTML = '<div class="timer-bar"><i style="width:' + (time / 60 * 100) + '%"></i></div>' + hud('⏱️ ' + time + ' с', '⭐ ' + score + (streak >= 3 ? ' 🔥x' + streak : '')) +
          '<div class="big-q">' + cur.q + ' = ?</div><div class="opts four" style="max-width:560px;margin:0 auto">' + cur.opts.map(function (x) { return '<button class="opt" style="justify-content:center;font-size:28px" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div>';
        box.querySelector('.opts').onclick = function (e) {
          var b = e.target.closest('.opt'); if (!b) return;
          if (+b.dataset.v === cur.ans) { streak++; score += streak >= 3 ? 2 : 1; } else { streak = 0; b.classList.add('wrong'); }
          gen(); draw();
        };
      }
      gen(); draw();
      timers.push(setInterval(function () { time--; if (time <= 0) return end(score, 'Уақыт бітті! 🏁'); var tb = box.querySelector('.timer-bar i'); if (tb) tb.style.width = (time / 60 * 100) + '%'; var pl = box.querySelector('.game-hud .pill'); if (pl) pl.textContent = '⏱️ ' + time + ' с'; }, 1000));
    };

    /* 6. Лабиринт */
    G.maze = function () {
      var N = 11, grid = [], i, j;
      for (i = 0; i < N; i++) { grid.push([]); for (j = 0; j < N; j++) grid[i].push(1); }
      (function carve(x, y) {
        grid[y][x] = 0;
        BW.shuffle([[0, -2], [2, 0], [0, 2], [-2, 0]]).forEach(function (d) {
          var nx = x + d[0], ny = y + d[1];
          if (nx > 0 && ny > 0 && nx < N - 1 && ny < N - 1 && grid[ny][nx]) { grid[y + d[1] / 2][x + d[0] / 2] = 0; carve(nx, ny); }
        });
      })(1, 1);
      var pos = [1, 1], goal = [N - 2, N - 2], steps = 0;
      var stars = []; for (i = 0; i < 4; i++) { var sx, sy; do { sx = 1 + Math.floor(Math.random() * (N - 2)); sy = 1 + Math.floor(Math.random() * (N - 2)); } while (grid[sy][sx] || (sx === 1 && sy === 1)); stars.push(sx + ',' + sy); }
      var got = 0;
      function draw() {
        box.innerHTML = hud('👣 Қадам: ' + steps, '⭐ ' + got + ' / 4') + '<div class="maze" style="grid-template-columns:repeat(' + N + ',1fr)" role="img" aria-label="Лабиринт">' + grid.map(function (row, y) { return row.map(function (c, x) {
          var e = ''; if (x === pos[0] && y === pos[1]) e = '🤖'; else if (x === goal[0] && y === goal[1]) e = '🏁'; else if (stars.indexOf(x + ',' + y) !== -1) e = '⭐';
          return '<div class="' + (c ? 'w' : 'p') + '">' + e + '</div>'; }).join(''); }).join('') + '</div>' +
          '<div class="pad"><span></span><button data-d="0,-1" aria-label="Жоғары">⬆️</button><span></span><button data-d="-1,0" aria-label="Солға">⬅️</button><button data-d="0,1" aria-label="Төмен">⬇️</button><button data-d="1,0" aria-label="Оңға">➡️</button></div>' +
          '<p style="text-align:center;color:var(--muted);font-weight:800;margin-top:8px">Пернетақта бағыттамаларын да қолдануға болады</p>';
        box.querySelector('.pad').onclick = function (e) { var b = e.target.closest('button'); if (b) move(b.dataset.d.split(',').map(Number)); };
      }
      function move(d) {
        var nx = pos[0] + d[0], ny = pos[1] + d[1]; if (grid[ny] && grid[ny][nx] === 0) { pos = [nx, ny]; steps++; }
        var k = stars.indexOf(nx + ',' + ny); if (k !== -1 && pos[0] === nx && pos[1] === ny) { stars.splice(k, 1); got++; }
        if (pos[0] === goal[0] && pos[1] === goal[1]) { document.removeEventListener('keydown', BW._mazeKey); return end(30 + got * 10, 'BALA BOT мәреге жетті! 🏁'); }
        draw();
      }
      BW._mazeKey = function (e) { var m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (m) { e.preventDefault(); move(m); } };
      document.addEventListener('keydown', BW._mazeKey);
      draw();
    };

    /* 7. Есте сақтау */
    G.memory = function () {
      var em = BW.shuffle(['🦊', '🐼', '🦁', '🐸', '🐙', '🦋', '🐢', '🦄']).slice(0, 8);
      var cards = BW.shuffle(em.concat(em)), open = [], found = 0, moves = 0, lock = false;
      box.innerHTML = hud('🎴 Жүріс: <span id="mv">0</span>', '✅ <span id="fd">0</span> / 8') + '<div class="mem-grid">' + cards.map(function (c, i) { return '<button class="mem-card" data-i="' + i + '" aria-label="Жабық карта"><span class="b">✦</span><span class="f">' + c + '</span></button>'; }).join('') + '</div>';
      box.querySelector('.mem-grid').onclick = function (e) {
        var b = e.target.closest('.mem-card'); if (!b || lock || b.classList.contains('open')) return;
        b.classList.add('open'); open.push(b);
        if (open.length === 2) {
          moves++; BW.$('#mv').textContent = moves;
          if (cards[open[0].dataset.i] === cards[open[1].dataset.i]) { open.forEach(function (x) { x.classList.add('gone'); }); open = []; found++; BW.$('#fd').textContent = found; if (found === 8) setTimeout(function () { end(Math.max(10, 80 - (moves - 8) * 3), 'Тамаша есте сақтау! 🧠'); }, 500); }
          else { lock = true; setTimeout(function () { open.forEach(function (x) { x.classList.remove('open'); }); open = []; lock = false; }, 850); }
        }
      };
    };

    /* 8. Артық зат */
    G.odd = function () {
      var sets = BW.shuffle(BW.oddSets).slice(0, 6), i = 0, score = 0;
      function next() {
        if (i >= sets.length) return end(score * 10, 'Сен нағыз бақылаушысың! 🔍');
        var s = sets[i], items = s[0].map(function (x, k) { return { x: x, odd: k === s[1] }; });
        box.innerHTML = hud('Раунд ' + (i + 1) + ' / ' + sets.length, '⭐ ' + score) + '<p style="text-align:center;font-weight:900;font-size:20px;margin-bottom:14px">Қай зат артық?</p><div class="opts four" style="max-width:560px;margin:0 auto">' +
          BW.shuffle(items).map(function (o) { return '<button class="opt big" data-o="' + (o.odd ? 1 : 0) + '">' + o.x + '</button>'; }).join('') + '</div><div id="ofb"></div>';
        box.querySelector('.opts').onclick = function (e) {
          var b = e.target.closest('.opt'); if (!b || box.dataset.lock) return; box.dataset.lock = 1;
          var ok = b.dataset.o === '1'; if (ok) score++; b.classList.add(ok ? 'right' : 'wrong'); box.querySelector('[data-o="1"]').classList.add('right');
          BW.$('#ofb').innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '"><span class="fe">' + (ok ? '✅' : '💡') + '</span><div>' + esc(s[2]) + '</div></div>';
          setTimeout(function () { delete box.dataset.lock; i++; next(); }, 1300);
        };
      }
      next();
    };

    /* 9. Жұмбақтар */
    G.riddles = function () {
      var list = BW.shuffle(BW.riddles).slice(0, 6), i = 0, score = 0;
      function next() {
        if (i >= list.length) return end(score * 10, 'Жұмбақ шешуші! 🦉');
        box.innerHTML = hud('Жұмбақ ' + (i + 1) + ' / ' + list.length, '⭐ ' + score) + '<div style="display:flex;justify-content:flex-end"><button class="btn sm white" id="say">🔊 Тыңдау</button></div><div id="rt"></div>';
        BW.$('#say').onclick = function () { BW.speak(list[i].q); };
        BW.renderTask(BW.$('#rt'), { t: 'choice', q: '🦉 ' + list[i].q, opts: list[i].opts, a: list[i].a, ex: 'Жауабы: ' + list[i].opts[list[i].a] }, function (ok) { if (ok) score++; }, function () { i++; next(); });
      }
      next();
    };

    /* 10. Білім квесті */
    G.quest = function () {
      var subs = ['kazak', 'logic', 'dunie', 'zharat', 'english', 'music', 'art', 'digital'];
      var stagesQ = subs.map(function (sid) {
        var pool = BW.bank[sid].filter(function (x) { return x.t === 'choice' || x.t === 'tf' || x.t === 'logic'; });
        return { sid: sid, task: BW.pick(pool) };
      });
      stagesQ.splice(3, 0, { sid: 'math', task: { t: 'choice', q: '7 × 8 = ?', opts: ['56', '54', '64', '48'], a: 0, ex: '7 × 8 = 56' } });
      var i = 0, score = 0;
      function next() {
        if (i >= stagesQ.length) return end(score * 8 + 20, 'Қамалдың кілті сенде! 🗝️🏰');
        var s = BW.subjectById[stagesQ[i].sid];
        box.innerHTML = '<div class="quest-path">' + stagesQ.map(function (x, k) { return '<span class="' + (k < i ? 'ok' : k === i ? 'cur' : '') + '" title="' + esc(BW.subjectById[x.sid].name) + '">' + (k < i ? '✓' : BW.subjectById[x.sid].icon) + '</span>'; }).join('') + '<span>🏰</span></div>' +
          hud(s.icon + ' ' + esc(s.name) + ' аралы', '🗝️ ' + score) + '<div id="qt"></div>';
        BW.renderTask(BW.$('#qt'), stagesQ[i].task, function (ok) { if (ok) score++; }, function () { i++; next(); });
      }
      next();
    };

    /* 11. Топтастыр */
    G.sort = function () {
      var sets = BW.shuffle(BW.sortSets), i = 0, score = 0;
      function next() {
        if (i >= sets.length) return end(score * 20, 'Бәрі өз орнында! 🗂️');
        box.innerHTML = hud('Кезең ' + (i + 1) + ' / ' + sets.length, '⭐ ' + score) + '<div id="st"></div>';
        BW.renderTask(BW.$('#st'), { t: 'group', q: 'Суреттерді топтарға бөл', groups: sets[i].groups, items: sets[i].items }, function (ok) { if (ok) score++; }, function () { i++; next(); });
      }
      next();
    };

    /* 12. Жылдам жауап */
    G.quick = function () {
      var facts = BW.shuffle(BW.quickFacts), i = 0, score = 0, time = 45;
      function draw() {
        if (i >= facts.length) return end(score * 5, 'Барлық сұрақ бітті! ⚡');
        box.innerHTML = '<div class="timer-bar"><i style="width:' + (time / 45 * 100) + '%"></i></div>' + hud('⏱️ ' + time + ' с', '⭐ ' + score) + '<div class="big-q" style="font-size:clamp(26px,5vw,44px)">' + esc(facts[i][0]) + '</div>' +
          '<div class="tf-row" style="max-width:520px;margin:0 auto"><button class="opt" data-v="1">✅ Дұрыс</button><button class="opt" data-v="0">❌ Бұрыс</button></div>';
        box.querySelector('.tf-row').onclick = function (e) {
          var b = e.target.closest('.opt'); if (!b || box.dataset.lock) return;
          var ok = (b.dataset.v === '1') === facts[i][1]; if (ok) score++;
          b.classList.add(ok ? 'right' : 'wrong'); box.dataset.lock = 1;
          setTimeout(function () { delete box.dataset.lock; i++; draw(); }, 350);
        };
      }
      draw();
      timers.push(setInterval(function () { time--; if (time <= 0) return end(score * 5, 'Уақыт бітті! ⚡'); var tb = box.querySelector('.timer-bar i'); if (tb) tb.style.width = (time / 45 * 100) + '%'; var pl = box.querySelector('.game-hud .pill'); if (pl) pl.textContent = '⏱️ ' + time + ' с'; }, 1000));
    };

    box.innerHTML = '<div class="result">' + '<div style="max-width:520px;margin:0 auto;border-radius:24px;overflow:hidden">' + BW.gameArt(g) + '</div>' +
      '<h2 style="margin-top:18px">' + esc(g.name) + '</h2><p style="color:var(--ink-2);margin:8px 0 18px;font-size:17px">' + esc(g.desc) + '</p><button class="btn yellow" id="start"><span class="play">▶</span>Ойынды бастау</button></div>';
    BW.$('#start').onclick = function () { G[g.id](); };
  });
})();
