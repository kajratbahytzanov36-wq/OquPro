/* BALA WORLD — UI көмекшілері, header/footer, маршрутизатор */
(function () {
  'use strict';
  var BW = (window.BW = window.BW || {});

  BW.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  var esc = BW.esc;
  BW.$ = function (sel, root) { return (root || document).querySelector(sel); };
  BW.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  BW.rng = function (seed) {
    var h = 1779033703 ^ String(seed).length;
    for (var i = 0; i < String(seed).length; i++) { h = Math.imul(h ^ String(seed).charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  };
  BW.shuffle = function (arr, r) { var a = arr.slice(); r = r || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  BW.pick = function (arr, r) { return arr[Math.floor((r || Math.random)() * arr.length)]; };

  BW.toast = function (html, ms) {
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = html;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, ms || 2600);
  };
  BW.confetti = function () {
    var c = document.createElement('div'); c.className = 'confetti'; c.setAttribute('aria-hidden', 'true');
    var cols = ['#3199E8', '#FFD65A', '#63C98B', '#A98AEF', '#FF9BB5', '#FF9F43'];
    for (var i = 0; i < 70; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length];
      p.style.animationDuration = (1.8 + Math.random() * 1.8) + 's'; p.style.animationDelay = Math.random() * .5 + 's';
      p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)'; c.appendChild(p);
    }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4200);
  };
  BW.modal = function (html) {
    var bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('[data-close]')) bg.remove(); });
    document.body.appendChild(bg);
    var f = bg.querySelector('button, a'); if (f) f.focus();
    return bg;
  };
  BW.showMedals = function (list) {
    if (!list || !list.length) return;
    var a = list[0];
    BW.confetti();
    BW.modal('<div>' + BW.medalSvg(a, true) + '</div><h2 style="font-size:28px;margin:8px 0">Жаңа медаль!</h2><p style="font-size:18px;font-weight:800">' + esc(a.name) + '</p><p style="color:#7D8BA8;margin:6px 0 18px">' + esc(a.desc) + '</p><button class="btn yellow" data-close>Керемет! 🎉</button>');
  };

  /* ---------- Speech ---------- */
  BW.speak = function (text) {
    try {
      if (!('speechSynthesis' in window)) { BW.toast('🔇 Бұл құрылғыда дауыстап оқу қолжетімсіз'); return; }
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ''));
      var voices = window.speechSynthesis.getVoices();
      var v = voices.find(function (x) { return /^kk/i.test(x.lang); }) || voices.find(function (x) { return /^(tr|ru)/i.test(x.lang); });
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'kk-KZ';
      u.rate = 0.92; u.pitch = 1.15;
      window.speechSynthesis.speak(u);
    } catch (e) { BW.toast('🔇 Дауыстап оқу мүмкін болмады'); }
  };

  /* ---------- Visual helpers ---------- */
  BW.img = function (src, alt, cls, eager) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (cls ? ' class="' + cls + '"' : '') + (eager ? '' : ' loading="lazy"') + ' decoding="async" onerror="this.onerror=null;this.replaceWith(BW.fallbackArt(this.alt))">';
  };
  BW.fallbackArt = function (alt) {
    var d = document.createElement('div');
    d.style.cssText = 'width:100%;height:100%;min-height:120px;display:grid;place-items:center;font-size:64px;background:linear-gradient(135deg,#9FD4FF,#3199E8);';
    d.setAttribute('role', 'img'); d.setAttribute('aria-label', alt || 'Сурет');
    d.textContent = '🌍'; return d;
  };
  BW.medalSvg = function (a, big) {
    var c = a.color, id = 'g' + a.id + (big ? 'b' : '');
    return '<svg viewBox="0 0 100 120" role="img" aria-label="' + esc(a.name) + '" style="' + (big ? 'width:120px;height:144px;margin:0 auto;display:block' : '') + '">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="' + c + '"/><stop offset="1" stop-color="' + c + '" stop-opacity=".85"/></linearGradient></defs>' +
      '<path d="M28 0h16l10 34H38z" fill="#3199E8"/><path d="M56 0h16L62 34H46z" fill="#FF9BB5"/>' +
      '<circle cx="50" cy="72" r="38" fill="#E9A90F"/><circle cx="50" cy="70" r="38" fill="#FFD65A"/>' +
      '<circle cx="50" cy="70" r="30" fill="url(#' + id + ')" stroke="#fff" stroke-width="3"/>' +
      '<text x="50" y="81" text-anchor="middle" font-size="30">' + a.emoji + '</text>' +
      '<path d="M22 56a32 32 0 0 1 20-20" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/></svg>';
  };
  BW.starsStr = function (n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '⭐' : '☆'; return s; };
  BW.gameArt = function (g) {
    return '<div class="game-art" style="--c:' + g.color + ';--c2:' + g.c2 + '" role="img" aria-label="' + esc(g.name) + ' ойынының суреті">' +
      '<span class="spark" style="left:12%;top:14%">✨</span><span class="spark" style="left:78%;top:58%;animation-delay:-1s">⭐</span><span class="spark" style="left:20%;top:70%;animation-delay:-.5s">💫</span>' +
      '<span class="main">' + g.emoji + '</span><span class="sub">' + g.sub + '</span></div>';
  };
  BW.topicThumb = function (t) {
    var s = BW.subjectById[t.subject]; var d = BW.state.done[t.id];
    return '<div class="topic-thumb" style="--c:' + s.color + ';--c2:' + s.c2 + '" role="img" aria-label="' + esc(t.title) + ' тақырыбының суреті">' +
      '<img class="bg-img" src="' + esc(BW.imgFor('subject:' + s.id, s.img)) + '" alt="" loading="lazy" onerror="this.remove()">' +
      '<span class="num">№' + t.n + '</span>' + (d ? '<span class="stars">' + BW.starsStr(d.stars) + '</span>' : '') +
      '<span class="emo">' + t.emoji + '</span></div>';
  };

  /* ---------- Cards ---------- */
  BW.gradeCard = function (g) {
    var p = BW.gradeProgress(g.id);
    return '<article class="grade-card ' + g.color + ' reveal">' +
      '<h3>' + g.title + '</h3><div class="tag">' + esc(g.tagline) + '</div>' +
      '<div class="pic">' + BW.img(BW.imgFor('grade:' + g.id, g.img), g.title + ' — ' + g.tagline) + '</div>' +
      '<div class="meta"><span>📚 10 пән</span><span>🗂️ 150 тақырып</span></div>' +
      '<div class="prog-row" style="margin:4px 2px 14px"><span>⭐</span><div class="bar"><i style="width:' + Math.max(p, 2) + '%"></i></div><span>' + p + '%</span></div>' +
      '<a class="btn yellow" href="#/grade/' + g.id + '"><span class="play">▶</span>Сабақты бастау</a></article>';
  };
  BW.subjectCard = function (s, grade) {
    var p = BW.subjectProgress(s.id, grade);
    var href = '#/subject/' + s.id + (grade ? '/' + grade : '');
    return '<a class="subj-card reveal" href="' + href + '" style="--c:' + s.color + ';--c2:' + s.c2 + '" aria-label="' + esc(s.name) + (grade ? ', ' + grade + '-сынып' : '') + '">' +
      '<div class="pic">' + BW.img(BW.imgFor('subject:' + s.id, s.img), s.name + ' пәні — суретті кейіпкер') + '</div>' +
      '<div class="label"><span class="s">★</span>' + esc(s.name) + '<span class="s">★</span></div>' +
      '<div class="sp"><span>' + p + '%</span><div class="bar"><i style="width:' + Math.max(p, 2) + '%"></i></div></div></a>';
  };
  BW.topicCard = function (t) {
    var d = BW.state.done[t.id];
    return '<article class="topic-card">' + BW.topicThumb(t) +
      '<div class="topic-body"><h4>' + esc(t.title) + '</h4><p>' + esc(t.desc) + '</p><div class="goal">🎯 ' + esc(t.goal) + '</div>' +
      '<div class="row">' + (d ? '<span class="chip done">✓ Орындалды ' + d.score + '/' + d.total + '</span>' : '<span class="chip new">● Жаңа</span>') +
      '<span class="chip lvl">' + esc(t.level) + '</span><span class="chip">' + t.quarter + '-тоқсан</span></div>' +
      '<a class="btn sm ' + (d ? 'green' : '') + '" href="#/lesson/' + encodeURIComponent(t.id) + '">' + (d ? '🔁 Қайталау' : '📖 Сабақты ашу') + '</a></div></article>';
  };
  BW.gameCard = function (g) {
    var best = BW.state.gameBest[g.id];
    return '<article class="game-card reveal">' + BW.gameArt(g) +
      '<div class="game-body"><h4>' + esc(g.name) + '</h4><p>' + esc(g.desc) + '</p>' +
      '<div class="row" style="display:flex;gap:6px;flex-wrap:wrap"><span class="chip">🧠 ' + esc(g.skill) + '</span>' + (best ? '<span class="chip done">🏅 ' + best + '</span>' : '') + '</div>' +
      '<a class="btn sm purple" href="#/game/' + g.id + '">▶ Ойнау</a></div></article>';
  };

  /* ---------- Header / Footer ---------- */
  var NAV = [['#/', 'Басты бет', 'home'], ['#/world', 'Білім аралдары', 'world'], ['#/games', 'Ойындар', 'games'], ['#/achievements', 'Жетістіктер', 'achievements'], ['#/ai-tutor', 'BALA BOT', 'ai-tutor'], ['#/about', 'Біз туралы', 'about']];
  BW.renderHeader = function (route) {
    var u = BW.state.user;
    var links = NAV.map(function (n) { return '<a href="' + n[0] + '" class="' + (route === n[2] ? 'active' : '') + '"' + (route === n[2] ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('');
    var cab = u ? { student: ['#/dashboard', 'Кабинет'], teacher: ['#/teacher', 'Мұғалім'], parent: ['#/parent', 'Ата-ана'], admin: ['#/admin', 'Әкімші'] }[u.role] : null;
    var right = u
      ? '<div class="hud"><span class="pill hide-m" title="Жұлдыздар">⭐ ' + BW.state.stars + '</span><span class="pill hide-m" title="Білім кристалдары">💎 ' + BW.state.crystals + '</span><a class="avatar-btn" href="' + cab[0] + '" title="' + esc(u.name) + ' — ' + cab[1] + '" aria-label="Жеке кабинет">' + esc(u.avatar) + '</a><a class="pill hide-m" href="#/logout" title="Шығу" aria-label="Шығу">🚪</a></div>'
      : '<a class="btn sm yellow" href="#/login">Кіру</a>';
    BW.$('#header').innerHTML = '<div class="wrap"><a class="logo" href="#/" aria-label="BALA WORLD басты бет">' +
      '<img src="images/bala-bot.png" alt="BALA BOT логотипі" width="48" height="48"><span class="logo-text"><b>BALA</b><i>WORLD</i></span></a>' +
      '<nav class="nav" id="nav" aria-label="Негізгі мәзір">' + links + (u ? '<a class="m-only" href="' + cab[0] + '">👤 ' + cab[1] + '</a><a class="m-only" href="#/logout">🚪 Шығу</a>' : '') + '</nav>' +
      right + '<button class="burger" id="burger" aria-label="Мәзірді ашу" aria-expanded="false" aria-controls="nav">☰</button></div>';
    var b = BW.$('#burger'), n = BW.$('#nav');
    b.onclick = function () { var o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? '✕' : '☰'; };
  };
  BW.renderFooter = function () {
    BW.$('#footer').innerHTML = '<div class="wrap"><div class="cols">' +
      '<div><a class="logo" href="#/"><img src="images/bala-bot.png" alt="" width="48" height="48"><span class="logo-text"><b>BALA</b><i>WORLD</i></span></a>' +
      '<p style="margin-top:14px;max-width:320px">«Әр бала – өз әлемінің зерттеушісі!» 1–4 сынып оқушыларына арналған қазақ тіліндегі цифрлық білім әлемі.</p></div>' +
      '<div><h5>Білім</h5><a href="#/world">Білім аралдары</a><a href="#/grade/1">1-сынып</a><a href="#/grade/2">2-сынып</a><a href="#/grade/3">3-сынып</a><a href="#/grade/4">4-сынып</a></div>' +
      '<div><h5>Ойын және AI</h5><a href="#/games">Ойындар орталығы</a><a href="#/ai-tutor">BALA BOT</a><a href="#/achievements">Жетістіктер</a></div>' +
      '<div><h5>Кабинеттер</h5><a href="#/dashboard">Оқушы</a><a href="#/teacher">Мұғалім</a><a href="#/parent">Ата-ана</a><a href="#/admin">Әкімші</a></div>' +
      '</div><div class="copy"><span>© ' + new Date().getFullYear() + ' BALA WORLD. Барлық құқық қорғалған.</span><span>Ойын арқылы үйрен, білім арқылы өс! 🚀</span></div></div>';
  };

  /* ---------- Router ---------- */
  BW.routes = {};
  BW.route = function (name, fn) { BW.routes[name] = fn; };
  BW.go = function (h) { location.hash = h; };
  var cleanup = null;
  BW.onLeave = function (fn) { cleanup = fn; };
  BW.render = function () {
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    BW.$$('.modal-bg').forEach(function (m) { m.parentNode.removeChild(m); });
    var nav = BW.$('#nav'); if (nav) nav.classList.remove('open');
    var full = location.hash.replace(/^#\/?/, '').split('?');
    var hash = full[0];
    BW.query = {};
    (full[1] || '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) BW.query[p[0]] = decodeURIComponent(p[1] || ''); });
    var parts = hash.split('/').filter(Boolean).map(function (p) { try { return decodeURIComponent(p); } catch (e) { return p; } });
    var name = parts[0] || 'home';
    var guard = { dashboard: 'dashboard', teacher: 'teacher', parent: 'parent', admin: 'admin' }[name];
    var view = BW.$('#app');
    if (guard && !BW.can(guard)) {
      BW.renderHeader(name);
      view.innerHTML = '<div class="page">' + BW.denied(guard) + '</div>';
    } else {
      var fn = BW.routes[name] || BW.routes.notfound;
      BW.renderHeader(name);
      try { view.innerHTML = ''; var page = document.createElement('div'); page.className = 'page'; view.appendChild(page); fn(page, parts.slice(1)); }
      catch (e) { console.error(e); view.innerHTML = '<div class="wrap section"><div class="card empty"><div class="e">🛠️</div><h2>Қате орын алды</h2><p>' + esc(e.message) + '</p><a class="btn" href="#/">Басты бетке</a></div></div>'; }
    }
    window.scrollTo(0, 0);
    var h1 = view.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    document.title = (h1 ? h1.textContent.trim() + ' — ' : '') + 'BALA WORLD';
  };
  BW.denied = function (r) {
    var u = BW.state.user;
    return '<div class="wrap section"><div class="card pad-lg empty"><div class="e">🔐</div><h1 style="font-size:30px;margin:8px 0">Бұл бөлімге рұқсат жоқ</h1>' +
      '<p style="margin-bottom:18px">' + (u ? 'Сіз «' + BW.ROLES[u.role] + '» рөліндесіз. Бұл бет ' + ({ teacher: 'мұғалімдерге', parent: 'ата-аналарға', admin: 'әкімшіге', dashboard: 'тіркелген қолданушыларға' }[r]) + ' арналған.' : 'Алдымен жүйеге кіріңіз.') + '</p>' +
      '<a class="btn" href="#/login?next=' + r + '">Кіру / рөлді ауыстыру</a></div></div>';
  };
})();
