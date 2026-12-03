/* BALA WORLD — негізгі беттер */
(function () {
  'use strict';
  var BW = window.BW, esc = BW.esc;

  function clouds() {
    return '<span class="cloud" style="width:180px;height:56px;top:60px;animation-duration:55s;animation-delay:-10s"></span>' +
      '<span class="cloud" style="width:120px;height:40px;top:180px;animation-duration:42s;animation-delay:-30s"></span>' +
      '<span class="cloud" style="width:220px;height:66px;top:330px;animation-duration:70s;animation-delay:-50s"></span>';
  }

  /* ---------- Басты бет ---------- */
  BW.route('home', function (v) {
    var u = BW.state.user, s = BW.stats();
    var weekly = BW.topics[(Math.floor(Date.now() / (7 * 864e5)) * 37) % BW.topics.length];
    var ws = BW.subjectById[weekly.subject];
    var popular = ['mathrace', 'memory', 'maze', 'word', 'puzzle', 'quest'].map(function (id) { return BW.gameById[id]; });
    var medalsHtml = BW.achievements.slice(0, 6).map(function (a) {
      var got = BW.state.medals.indexOf(a.id) !== -1;
      return '<div class="medal reveal ' + (got ? '' : 'locked') + '">' + BW.medalSvg(a) + '<h4>' + esc(a.name) + '</h4><p>' + esc(a.desc) + '</p></div>';
    }).join('');

    v.innerHTML =
      '<section class="hero"><div class="rainbow" aria-hidden="true"></div>' + clouds() +
      '<div class="wrap hero-grid"><div class="reveal">' +
      '<span class="eyebrow">🌍 1–4 сыныптарға арналған білім әлемі</span>' +
      '<h1>Білім әлеміне<br><span class="y">қош келдің!</span></h1>' +
      '<p class="lead">' + (u ? '👋 Сәлем, ' + esc(u.name.split(' ')[0]) + '! ' : '') + 'Ойын арқылы үйрен, білім арқылы өс! 🚀</p>' +
      '<div class="hero-ctas"><a class="btn yellow" href="' + (u ? '#/grade/' + u.grade : '#/world') + '"><span class="play">▶</span>Саяхатты бастау</a>' +
      '<a class="btn white" href="#/world">🗺️ Білім әлемін көру</a></div>' +
      '<div class="hero-stats"><div class="st"><b>4</b><span>сынып</span></div><div class="st"><b>10</b><span>пән аралы</span></div><div class="st"><b>600+</b><span>интерактивті сабақ</span></div><div class="st"><b>12</b><span>ойын</span></div></div>' +
      '</div><div class="hero-visual reveal" style="animation-delay:.15s">' +
      '<div class="hero-frame">' + BW.img('images/backgrounds/hero-world.jpg', 'BALA WORLD білім әлемі: қамал, BALA BOT робот және оқушылар', '', true) + '</div>' +
      '<img class="hero-bot" src="images/bala-bot.png" alt="BALA BOT — көк робот көмекші" width="320" height="320">' +
      '<div class="float-badge" style="right:-6px;top:-18px"><span class="e">⭐</span>' + s.stars + ' жұлдыз</div>' +
      '<div class="float-badge" style="right:8%;bottom:-24px;animation-delay:-2s"><span class="e">💎</span>' + s.crystals + ' кристалл</div>' +
      '</div></div></section>' +

      '<section class="section" id="grades"><div class="wrap"><div class="section-head"><div><span class="eyebrow">🎒 Сынып таңдау</span>' +
      '<h2 class="section-title">Өз <span class="hl">сыныбыңды</span> таңда</h2><p class="section-sub">Әр сыныптың өз әлемі, өз пәндері мен тапсырмалары бар.</p></div></div>' +
      '<div class="grid g-4">' + BW.grades.map(BW.gradeCard).join('') + '</div></div></section>' +

      '<section class="section" style="padding-top:10px"><div class="wrap"><div class="section-head"><div><span class="eyebrow">🏝️ 10 пән аралы</span>' +
      '<h2 class="section-title">Білім <span class="hl">аралдары</span></h2><p class="section-sub">Қай аралға бірінші барасың? Әр пәнде жүздеген қызықты сабақ күтіп тұр.</p></div>' +
      '<a class="btn sm ghost" href="#/world">Барлығын көру →</a></div>' +
      '<div class="grid g-5">' + BW.subjects.map(function (x) { return BW.subjectCard(x, u ? u.grade : 0); }).join('') + '</div></div></section>' +

      '<section class="section"><div class="wrap"><div class="section-head"><div><span class="eyebrow">🎮 Танымал ойындар</span>' +
      '<h2 class="section-title">Ойна да, <span class="hl">үйрен!</span></h2></div><a class="btn sm ghost" href="#/games">12 ойын →</a></div>' +
      '<div class="grid g-3">' + popular.map(BW.gameCard).join('') + '</div></div></section>' +

      '<section class="section" style="padding-top:0"><div class="wrap"><div class="weekly reveal"><div class="big" aria-hidden="true">' + weekly.emoji + '</div>' +
      '<div><span class="eyebrow" style="color:#A26A00">🏆 Аптаның тапсырмасы</span><h3>' + esc(weekly.title) + '</h3>' +
      '<p style="font-size:17px;margin-top:6px">' + esc(ws.name) + ' • ' + weekly.grade + '-сынып • Орындасаң — <b>+50 ⭐ бонус</b> және ерекше кристалл!</p></div>' +
      '<a class="btn" href="#/lesson/' + weekly.id + '">Қабылдау 💪</a></div></div></section>' +

      '<section class="section"><div class="wrap"><div class="section-head"><div><span class="eyebrow">🏅 Оқушы жетістіктері</span>' +
      '<h2 class="section-title">Медальдар <span class="hl">жинағы</span></h2><p class="section-sub">Сабақ оқып, ойын ойнап, жаңа медальдарды аш!</p></div><a class="btn sm ghost" href="#/achievements">Барлық медаль →</a></div>' +
      '<div class="grid g-3" style="grid-template-columns:repeat(auto-fill,minmax(160px,1fr))">' + medalsHtml + '</div></div></section>' +

      '<section class="section"><div class="wrap"><div class="bot-intro reveal">' +
      '<img src="images/bala-bot.png" alt="BALA BOT — сүйкімді көк робот" width="320" height="320" loading="lazy">' +
      '<div style="position:relative"><span class="eyebrow">🤖 Жасанды интеллект көмекшісі</span><h2>Танысып қой: BALA BOT!</h2>' +
      '<p style="font-size:18px;margin-top:10px;opacity:.95">Мен сенің ең ақылды досыңмын! Кез келген сұрағыңа қазақ тілінде жауап беремін, есепті түсіндіремін және сені мадақтаймын.</p>' +
      '<div class="bot-feats"><div>💬 Қазақ тілінде сөйлеседі</div><div>🧮 Есеп шығаруды түсіндіреді</div><div>📚 Тақырыпты оңай етіп айтады</div><div>🎯 Жаңа тапсырма ұсынады</div><div>🔊 Дауыстап оқиды</div><div>🌟 Мадақтап, шабыттандырады</div></div>' +
      '<a class="btn yellow" href="#/ai-tutor">💬 BALA BOT-пен сөйлесу</a></div></div></div></section>' +

      '<section class="section"><div class="wrap grid g-2">' +
      '<div class="role-card t reveal"><span class="ico" aria-hidden="true">👩‍🏫</span><span class="eyebrow">Мұғалімдерге</span><h3>Сыныпты басқар оңай</h3>' +
      '<ul><li>Сынып құру және оқушыларды қосу</li><li>Тапсырма тағайындау, тест құрастыру</li><li>Қателерді талдау, прогресті бақылау</li><li>PDF және Excel есептері</li></ul><a class="btn green" href="#/teacher">Мұғалім кабинеті</a></div>' +
      '<div class="role-card p reveal"><span class="ico" aria-hidden="true">👨‍👩‍👧</span><span class="eyebrow">Ата-аналарға</span><h3>Баланың табысын бақыла</h3>' +
      '<ul><li>Оқу жетістіктері мен медальдар</li><li>Жақсы меңгерген және қиын тақырыптар</li><li>Күнделікті белсенділік және апталық есеп</li><li>Мұғалім хабарламалары</li></ul><a class="btn pink" href="#/parent">Ата-ана кабинеті</a></div>' +
      '</div></section>';
  });

  /* ---------- Білім әлемі ---------- */
  BW.route('world', function (v) {
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:#1F74C2;--c2:#6CC4FF"><div><div class="crumbs"><a href="#/">Басты бет</a> › Білім аралдары</div>' +
      '<h1>🗺️ Білім аралдары</h1><p>Сыныбыңды таңда да, 10 пән аралына саяхат жаса! Әр аралда тоқсандарға бөлінген жүздеген сабақ бар.</p></div>' +
      '<img class="ph-img" src="images/logo.jpg" alt="BALA WORLD логотипі — ағаш тақтайша" loading="lazy"></div>' +
      '<section class="section"><div class="section-head"><h2 class="section-title">1. Сыныпты таңда</h2></div><div class="grid g-4">' + BW.grades.map(BW.gradeCard).join('') + '</div></section>' +
      '<section class="section" style="padding-top:0"><div class="section-head"><div><h2 class="section-title">2. Пән аралдары</h2><p class="section-sub">Аралды бассаң — барлық сыныптардағы тақырыптарын көресің.</p></div></div>' +
      '<div class="islands">' + BW.subjects.map(function (s) {
        return '<a class="island" href="#/subject/' + s.id + '"><div class="rock">' + BW.img(BW.imgFor('subject:' + s.id, s.img), s.name + ' аралы') + '</div><b>' + s.icon + ' ' + esc(s.name) + '</b></a>';
      }).join('') + '</div></section>' +
      '<div class="about-hero">' + BW.img('images/backgrounds/hero-grades.jpg', 'BALA WORLD сыныптар әлемі: 1–4 сынып карточкалары') + '</div></div>';
  });

  /* ---------- Сынып беті ---------- */
  BW.route('grade', function (v, p) {
    var g = BW.grades[(parseInt(p[0], 10) || 1) - 1] || BW.grades[0];
    var colors = { blue: ['#1F74C2', '#6CC4FF'], green: ['#2B8A36', '#7FDB8B'], purple: ['#6440C8', '#C2AEFF'], yellow: ['#D98A00', '#FFD65A'] }[g.color];
    var done = BW.topics.filter(function (t) { return t.grade === g.id && BW.state.done[t.id]; }).length;
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:' + colors[0] + ';--c2:' + colors[1] + '"><div><div class="crumbs"><a href="#/">Басты бет</a> › <a href="#/world">Білім аралдары</a> › ' + g.title + '</div>' +
      '<h1>' + g.title + ' — ' + esc(g.tagline) + '</h1><p>' + esc(g.desc) + '</p>' +
      '<div class="hero-ctas" style="margin-top:16px"><span class="chip">📚 10 пән</span><span class="chip">🗂️ 150 тақырып</span><span class="chip done">✓ ' + done + ' орындалды</span><span class="chip">⭐ ' + BW.gradeProgress(g.id) + '%</span></div></div>' +
      '<img class="ph-img" src="' + esc(BW.imgFor('grade:' + g.id, g.img)) + '" alt="' + g.title + ' кейіпкері" loading="lazy"></div>' +
      '<div class="tabs" role="tablist" aria-label="Сыныптар">' + BW.grades.map(function (x) { return '<a class="tab ' + (x.id === g.id ? 'on' : '') + '" href="#/grade/' + x.id + '" role="tab" aria-selected="' + (x.id === g.id) + '">' + x.title + '</a>'; }).join('') + '</div>' +
      '<div class="section-head"><div><h2 class="section-title">' + g.title + ' <span class="hl">пәндері</span></h2><p class="section-sub">Пәнді таңда — тоқсандар бойынша реттелген тақырыптар ашылады.</p></div></div>' +
      '<div class="grid g-5">' + BW.subjects.map(function (s) { return BW.subjectCard(s, g.id); }).join('') + '</div></div>';
  });

  /* ---------- Пән беті ---------- */
  BW.route('subject', function (v, p) {
    var s = BW.subjectById[p[0]];
    if (!s) return BW.routes.notfound(v);
    var grade = parseInt(p[1], 10) || (BW.state.user ? BW.state.user.grade : 1);
    var filter = BW.query.f || 'all';
    var list = BW.topicsFor(s.id, grade);
    var doneN = list.filter(function (t) { return BW.state.done[t.id]; }).length;
    var html = '<div class="wrap"><div class="page-hero" style="--c:' + s.color + ';--c2:' + s.c2 + '"><div><div class="crumbs"><a href="#/">Басты бет</a> › <a href="#/grade/' + grade + '">' + grade + '-сынып</a> › ' + esc(s.name) + '</div>' +
      '<h1>' + s.icon + ' ' + esc(s.name) + '</h1><p>' + esc(s.about) + ' ' + grade + '-сыныпқа арналған ' + list.length + ' тақырып.</p>' +
      '<div class="prog-row" style="margin-top:16px;max-width:420px"><span>Прогресс</span><div class="bar"><i style="width:' + Math.max(2, BW.subjectProgress(s.id, grade)) + '%"></i></div><span>' + doneN + '/' + list.length + '</span></div></div>' +
      '<img class="ph-img" src="' + esc(BW.imgFor('subject:' + s.id, s.img)) + '" alt="' + esc(s.name) + ' пәнінің кейіпкері" loading="lazy"></div>' +
      '<div class="tabs" role="tablist" aria-label="Сынып таңдау">' + BW.grades.map(function (g) { return '<a class="tab ' + (g.id === grade ? 'on' : '') + '" href="#/subject/' + s.id + '/' + g.id + '">' + g.title + '</a>'; }).join('') + '</div>' +
      '<div class="filter-bar"><input class="input" id="tq" type="search" placeholder="🔎 Тақырып іздеу…" aria-label="Тақырып іздеу">' +
      ['all:Барлығы', 'new:Жаңа', 'done:Орындалған'].map(function (x) { var k = x.split(':'); return '<a class="tab ' + (filter === k[0] ? 'on' : '') + '" href="#/subject/' + s.id + '/' + grade + '?f=' + k[0] + '">' + k[1] + '</a>'; }).join('') + '</div><div id="tlist">';
    var quarters = {};
    list.forEach(function (t) {
      if (filter === 'new' && BW.state.done[t.id]) return;
      if (filter === 'done' && !BW.state.done[t.id]) return;
      var k = t.quarter + '|' + t.section; (quarters[k] = quarters[k] || []).push(t);
    });
    var keys = Object.keys(quarters);
    if (!keys.length) html += '<div class="card empty"><div class="e">🔍</div>Бұл сүзгі бойынша тақырып жоқ.</div>';
    keys.forEach(function (k) {
      var qs = k.split('|');
      html += '<div class="quarter-block"><div class="quarter-head"><span class="q">' + qs[0] + '-тоқсан</span><h3>' + esc(qs[1]) + '</h3></div><div class="grid g-4">' + quarters[k].map(BW.topicCard).join('') + '</div></div>';
    });
    v.innerHTML = html + '</div></div>';
    BW.$('#tq').addEventListener('input', function (e) {
      var q = e.target.value.trim().toLowerCase();
      BW.$$('.topic-card', v).forEach(function (c) { c.style.display = !q || c.textContent.toLowerCase().indexOf(q) !== -1 ? '' : 'none'; });
      BW.$$('.quarter-block', v).forEach(function (b) { b.style.display = BW.$$('.topic-card', b).some(function (c) { return c.style.display !== 'none'; }) ? '' : 'none'; });
    });
  });

  /* ---------- Біз туралы ---------- */
  BW.route('about', function (v) {
    var feats = [
      ['🎨', '#FFE9A8', '3D мультфильм әлемі', 'Әр пәннің өз кейіпкері, түсі мен әлемі бар — бала оқуды ойын деп қабылдайды.'],
      ['🧠', '#D9EEFF', 'Бағдарламаға сай', '600+ тақырып Қазақстанның бастауыш білім беру бағдарламасына сай тоқсандар мен бөлімдерге бөлінген.'],
      ['🤖', '#E6DCFF', 'BALA BOT AI', 'Жасанды интеллект көмекшісі сұраққа жауап беріп, қатені түсіндіреді, дауыстап оқиды.'],
      ['🎮', '#D7F5E3', '12 білім ойыны', 'Есте сақтау, логика, жылдамдық, сөздік қор — әр ойын нақты дағдыны дамытады.'],
      ['📊', '#FFE0E8', 'Нақты прогресс', 'Жұлдыз, кристалл және медальдар тек нақты орындалған тапсырмаларға беріледі.'],
      ['🔐', '#E3F8EB', 'Қауіпсіздік', 'Рөлдік рұқсат, жеке деректерді қорғау, AI кілттері тек серверде сақталады.']
    ];
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:#7B5BD6;--c2:#C2AEFF"><div><div class="crumbs"><a href="#/">Басты бет</a> › Біз туралы</div><h1>Біз туралы</h1>' +
      '<p>BALA WORLD — 1–4 сынып оқушыларына арналған, қазақ тіліндегі ойын, сурет, анимация және жасанды интеллект арқылы оқытатын цифрлық білім платформасы.</p></div>' +
      '<img class="ph-img" src="images/bala-bot.png" alt="BALA BOT" loading="lazy"></div>' +
      '<div class="about-hero">' + BW.img('images/logo.jpg', 'BALA WORLD — Әр бала өз әлемінің зерттеушісі') + '</div>' +
      '<section class="section"><div class="section-head"><h2 class="section-title">Неліктен <span class="hl">BALA WORLD?</span></h2></div><div class="grid g-3">' +
      feats.map(function (f) { return '<div class="card feat reveal"><div class="fi" style="background:' + f[1] + '">' + f[0] + '</div><div><h4>' + f[2] + '</h4><p>' + f[3] + '</p></div></div>'; }).join('') +
      '</div></section><div class="weekly"><div class="big">🚀</div><div><h3>Ұранымыз</h3><p style="font-size:20px;margin-top:6px">«Әр бала – өз әлемінің зерттеушісі!»</p></div><a class="btn" href="#/world">Саяхатты бастау</a></div></div>';
  });

  /* ---------- Кіру ---------- */
  BW.route('login', function (v) {
    var role = 'student', ava = '🧒', next = BW.query.next;
    if (next && { teacher: 1, parent: 1, admin: 1 }[next]) role = next;
    var demo = { student: 'Айсұлу Серікова', teacher: 'Гүлнар Ахметқызы', parent: 'Самал Серікқызы', admin: 'Админ' };
    v.innerHTML = '<div class="wrap"><div class="auth"><div class="auth-art"><div><img src="images/bala-bot.png" alt="BALA BOT қарсы алады"><h2 style="font-size:30px">Қош келдің!</h2><p style="font-size:17px;margin-top:8px">Білім әлеміне кіріп, саяхатыңды жалғастыр.</p></div></div>' +
      '<div class="auth-form"><h1 style="font-size:30px;margin-bottom:6px">Кіру</h1><p style="color:var(--ink-2);margin-bottom:18px">Рөліңді таңдап, атыңды жаз.</p>' +
      '<form class="form" id="lf" novalidate><div><div style="font-weight:900;margin-bottom:8px">Мен —</div><div class="role-pick" id="rp">' +
      [['student', '🧒', 'Оқушы'], ['teacher', '👩‍🏫', 'Мұғалім'], ['parent', '👨‍👩‍👧', 'Ата-ана'], ['admin', '🛠️', 'Әкімші']].map(function (r) { return '<button type="button" data-r="' + r[0] + '" class="' + (r[0] === role ? 'on' : '') + '" aria-pressed="' + (r[0] === role) + '"><span class="e">' + r[1] + '</span>' + r[2] + '</button>'; }).join('') + '</div></div>' +
      '<label>Аты-жөні<input class="input" id="ln" maxlength="60" autocomplete="name" required value="' + esc(demo[role]) + '"></label>' +
      '<label>Электрондық пошта (міндетті емес)<input class="input" id="le" type="email" maxlength="80" autocomplete="email" placeholder="name@mail.kz"></label>' +
      '<label id="gl">Сыныбы<select class="input" id="lg">' + BW.grades.map(function (g) { return '<option value="' + g.id + '">' + g.title + '</option>'; }).join('') + '</select></label>' +
      '<div id="al"><div style="font-weight:900;margin-bottom:8px">Аватар</div><div class="ava-pick">' + BW.avatars.map(function (a) { return '<button type="button" data-a="' + a + '" class="' + (a === ava ? 'on' : '') + '" aria-label="Аватар ' + a + '">' + a + '</button>'; }).join('') + '</div></div>' +
      '<div class="err" id="lerr" role="alert"></div><button class="btn block yellow" type="submit">🚀 Кіру</button>' +
      '<p style="font-size:13px;color:var(--muted)">Демо режим: деректер тек осы құрылғыда сақталады. Supabase қосылғанда нақты тіркелу жұмыс істейді (README-ні қараңыз).</p></form></div></div></div>';
    function sync() { var st = role === 'student'; BW.$('#gl').style.display = st ? '' : 'none'; BW.$('#al').style.display = st ? '' : 'none'; }
    sync();
    BW.$('#rp').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; role = b.dataset.r;
      BW.$$('#rp button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      BW.$('#ln').value = demo[role]; sync();
    });
    BW.$('.ava-pick', v).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; ava = b.dataset.a;
      BW.$$('.ava-pick button').forEach(function (x) { x.classList.toggle('on', x === b); });
    });
    BW.$('#lf').addEventListener('submit', function (e) {
      e.preventDefault();
      var email = BW.$('#le').value.trim();
      try {
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Электрондық пошта дұрыс емес');
        if (BW.$('#ln').value.trim().length < 2) throw new Error('Атыңды толық жаз (кемінде 2 әріп)');
        BW.login({ name: BW.$('#ln').value, role: role, grade: BW.$('#lg').value, avatar: role === 'student' ? ava : { teacher: '👩‍🏫', parent: '👨‍👩‍👧', admin: '🛠️' }[role] });
        BW.toast('🎉 Қош келдің, ' + esc(BW.state.user.name) + '!');
        BW.go({ student: '#/dashboard', teacher: '#/teacher', parent: '#/parent', admin: '#/admin' }[role]);
      } catch (err) { BW.$('#lerr').textContent = err.message; }
    });
  });
  BW.route('register', function (v) { BW.go('#/login'); });
  BW.route('logout', function () { BW.logout(); BW.toast('👋 Сау бол! Тағы кел!'); BW.go('#/'); });

  BW.route('notfound', function (v) {
    v.innerHTML = '<div class="wrap section"><div class="card pad-lg empty"><div class="e">🧭</div><h1 style="font-size:32px;margin:8px 0">Бет табылмады</h1><p style="margin-bottom:18px">Бұл арал әлі картада жоқ сияқты!</p><a class="btn" href="#/">Басты бетке оралу</a></div></div>';
  });

  /* ---------- Жетістіктер ---------- */
  BW.route('achievements', function (v) {
    var s = BW.stats(), got = BW.state.medals.length;
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:#E09A00;--c2:#FFE07A"><div><div class="crumbs"><a href="#/">Басты бет</a> › Жетістіктер</div><h1>🏅 Жетістіктер</h1>' +
      '<p>Сабақ оқы, ойын ойна, BALA BOT-пен сөйлес — медальдарды жина! Ашылғаны: ' + got + ' / ' + BW.achievements.length + '</p></div><div style="font-size:110px" aria-hidden="true">🏆</div></div>' +
      '<section class="section" style="padding-bottom:20px"><div class="kpis"><div class="kpi k1"><span class="ke">⭐</span><b>' + s.stars + '</b><span>жұлдыз</span></div><div class="kpi k2"><span class="ke">💎</span><b>' + s.crystals + '</b><span>білім кристалы</span></div>' +
      '<div class="kpi k3"><span class="ke">📚</span><b>' + s.lessons + '</b><span>сабақ</span></div><div class="kpi k4"><span class="ke">🔥</span><b>' + s.streak + '</b><span>күн қатарынан</span></div></div></section>' +
      '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))">' + BW.achievements.map(function (a) {
        var ok = BW.state.medals.indexOf(a.id) !== -1;
        return '<div class="medal reveal ' + (ok ? '' : 'locked') + '">' + BW.medalSvg(a) + '<h4>' + esc(a.name) + '</h4><p>' + esc(a.desc) + '</p>' + (ok ? '<span class="chip done" style="margin-top:8px">✓ Алынды</span>' : '') + '</div>';
      }).join('') + '</div></div>';
  });
})();
