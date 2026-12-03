/* BALA WORLD — оқушы, мұғалім, ата-ана және әкімші кабинеттері */
(function () {
  'use strict';
  var BW = window.BW, esc = BW.esc;

  function last7() {
    var out = [], d = new Date(), names = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'];
    d.setDate(d.getDate() - 6);
    for (var i = 0; i < 7; i++) { var k = BW.today(d); out.push({ k: k, label: names[d.getDay()], v: BW.state.activity[k] || 0 }); d.setDate(d.getDate() + 1); }
    return out;
  }
  function chart(data) {
    var max = Math.max.apply(null, data.map(function (x) { return x.v; }).concat([1]));
    return '<div class="chart" role="img" aria-label="Апталық белсенділік диаграммасы">' + data.map(function (x) { return '<div class="col"><b>' + x.v + '</b><i style="height:' + Math.round(x.v / max * 100) + '%"></i><small>' + x.label + '</small></div>'; }).join('') + '</div>';
  }
  function subjBars(grade) {
    return '<div class="subj-prog">' + BW.subjects.map(function (s) {
      var pr = BW.subjectProgress(s.id, grade);
      return '<a class="row" href="#/subject/' + s.id + '/' + grade + '"><span class="ic" style="background:' + s.c2 + '">' + s.icon + '</span><span><span style="display:block;margin-bottom:4px">' + esc(s.name) + '</span><span class="bar light"><i style="width:' + Math.max(2, pr) + '%"></i></span></span><span>' + pr + '%</span></a>';
    }).join('') + '</div>';
  }
  function weakStrong() {
    var agg = {};
    Object.keys(BW.state.done).forEach(function (id) {
      var t = BW.topicById[id], d = BW.state.done[id]; if (!t) return;
      var a = agg[t.subject] = agg[t.subject] || { s: 0, n: 0, weak: [] };
      a.s += d.total ? d.score / d.total : 0; a.n++;
      if (d.total && d.score / d.total < .7) a.weak.push(t);
    });
    var list = Object.keys(agg).map(function (k) { return { id: k, avg: agg[k].s / agg[k].n, weak: agg[k].weak }; }).sort(function (a, b) { return b.avg - a.avg; });
    return list;
  }
  function download(name, content, type) {
    try {
      var blob = new Blob([content], { type: type });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      BW.toast('📥 ' + esc(name) + ' жүктелді');
    } catch (e) { BW.toast('⚠️ Файлды жүктеу мүмкін болмады'); }
  }
  function csvCell(x) { x = String(x == null ? '' : x); return /[";\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }
  function printReport(title, html) {
    var w = window.open('', '_blank');
    if (!w) { BW.toast('⚠️ Қалқымалы терезеге рұқсат беріңіз'); return; }
    w.document.write('<!doctype html><html lang="kk"><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>body{font-family:Nunito,Arial,sans-serif;padding:28px;color:#1C2A4D}h1{color:#1F74C2}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cfe0f3;padding:8px;text-align:left}th{background:#EAF6FF}</style></head><body><h1>BALA WORLD — ' + esc(title) + '</h1><p>Күні: ' + BW.today() + '</p>' + html + '<script>window.onload=function(){window.print()}<\/script></body></html>');
    w.document.close();
  }

  /* ================= ОҚУШЫ ================= */
  BW.route('dashboard', function (v) {
    var u = BW.state.user;
    if (u.role !== 'student') { BW.go({ teacher: '#/teacher', parent: '#/parent', admin: '#/admin' }[u.role]); return; }
    var s = BW.stats(), g = u.grade;
    var recent = BW.state.recent.map(function (id) { return BW.topicById[id]; }).filter(Boolean).slice(0, 6);
    var nextTopics = BW.subjects.map(function (sb) { return BW.topicsFor(sb.id, g).filter(function (t) { return !BW.state.done[t.id]; })[0]; }).filter(Boolean);
    var mapTopics = BW.topicsFor('math', g).slice(0, 8).concat([]);
    var curIdx = mapTopics.findIndex(function (t) { return !BW.state.done[t.id]; });
    v.innerHTML = '<div class="wrap"><div class="dash"><aside class="card profile-card">' +
      '<div class="ava">' + esc(u.avatar) + '</div><h2>' + esc(u.name) + '</h2><p style="color:var(--ink-2);margin:4px 0 14px">' + g + '-сынып оқушысы</p>' +
      '<div class="ava-pick" style="justify-content:center;margin-bottom:14px" aria-label="Аватарды ауыстыру">' + BW.avatars.slice(0, 8).map(function (a) { return '<button data-a="' + a + '" class="' + (a === u.avatar ? 'on' : '') + '" aria-label="Аватар ' + a + '">' + a + '</button>'; }).join('') + '</div>' +
      '<label style="font-weight:900;display:grid;gap:6px;text-align:left">Сыныбым<select class="input" id="sg">' + BW.grades.map(function (x) { return '<option value="' + x.id + '"' + (x.id === g ? ' selected' : '') + '>' + x.title + '</option>'; }).join('') + '</select></label>' +
      '<div style="display:grid;gap:10px;margin-top:16px"><a class="btn block yellow" href="#/grade/' + g + '">▶ Оқуды жалғастыру</a><a class="btn block white" href="#/achievements">🏅 Медальдарым (' + BW.state.medals.length + ')</a></div></aside>' +
      '<div style="display:grid;gap:22px"><div class="kpis"><div class="kpi k1"><span class="ke">⭐</span><b>' + s.stars + '</b><span>жұлдыз</span></div><div class="kpi k2"><span class="ke">💎</span><b>' + s.crystals + '</b><span>білім кристалы</span></div>' +
      '<div class="kpi k3"><span class="ke">✅</span><b>' + s.lessons + '</b><span>орындалған сабақ</span></div><div class="kpi k4"><span class="ke">🏅</span><b>' + BW.state.medals.length + '</b><span>медаль</span></div></div>' +
      '<div class="card"><h3 style="margin-bottom:14px">📊 Пәндер бойынша прогресс (' + g + '-сынып)</h3>' + subjBars(g) + '</div>' +
      '<div class="card"><h3>🗺️ Жеке даму картасы — Математика</h3><p style="color:var(--muted);font-size:14px">Жасыл — өтілді, сары — келесі қадам</p><div class="map">' + mapTopics.map(function (t, i) {
        return '<a class="node ' + (BW.state.done[t.id] ? 'ok' : i === curIdx ? 'cur' : '') + '" href="#/lesson/' + t.id + '"><div class="o">' + (BW.state.done[t.id] ? '✓' : t.emoji) + '</div><small>' + esc(t.title) + '</small></a>';
      }).join('') + '</div></div>' +
      '<div class="card"><h3 style="margin-bottom:12px">🎯 Келесі ұсынылатын сабақтар</h3><div class="grid g-3">' + nextTopics.slice(0, 3).map(BW.topicCard).join('') + '</div></div>' +
      '<div class="card"><h3 style="margin-bottom:12px">🕘 Соңғы сабақтар</h3>' + (recent.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Тақырып</th><th>Пән</th><th>Нәтиже</th><th>Күні</th></tr></thead><tbody>' + recent.map(function (t) { var d = BW.state.done[t.id]; return '<tr><td><a href="#/lesson/' + t.id + '">' + t.emoji + ' ' + esc(t.title) + '</a></td><td>' + esc(BW.subjectById[t.subject].name) + '</td><td>' + BW.starsStr(d.stars) + ' ' + d.score + '/' + d.total + '</td><td>' + d.date + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty"><div class="e">📖</div>Әзірге сабақ жоқ. Алғашқы сабағыңды баста!</div>') + '</div>' +
      '<div class="card"><h3>📅 Апталық белсенділік</h3>' + chart(last7()) + '</div></div></div></div>';
    BW.$('.ava-pick', v).onclick = function (e) { var b = e.target.closest('button'); if (!b) return; u.avatar = b.dataset.a; BW.save(); BW.render(); };
    BW.$('#sg').onchange = function (e) { u.grade = +e.target.value; BW.save(); BW.render(); };
  });

  /* ================= МҰҒАЛІМ ================= */
  BW.route('teacher', function (v) {
    var T = BW.state.teacher, tab = BW.query.tab || 'overview';
    var me = BW.state.user;
    var tabs = [['overview', '📊', 'Шолу'], ['classes', '🏫', 'Сыныптар'], ['students', '🧒', 'Оқушылар'], ['assign', '📝', 'Тапсырма'], ['tests', '🧪', 'Тест құрастыру'], ['results', '📈', 'Нәтижелер'], ['errors', '🔍', 'Қателер талдауы'], ['plan', '🗓️', 'Жеке жоспар'], ['messages', '✉️', 'Хабарлама'], ['export', '📥', 'Есептер']];
    function avgOf(st) { var k = Object.keys(st.progress); return Math.round(k.reduce(function (a, x) { return a + st.progress[x]; }, 0) / k.length); }
    function clsName(id) { var c = T.classes.find(function (x) { return x.id === id; }); return c ? c.name : '—'; }
    var body = '';
    if (tab === 'overview') {
      var avg = Math.round(T.students.reduce(function (a, s) { return a + avgOf(s); }, 0) / Math.max(1, T.students.length));
      body = '<div class="kpis"><div class="kpi k2"><span class="ke">🏫</span><b>' + T.classes.length + '</b><span>сынып</span></div><div class="kpi k3"><span class="ke">🧒</span><b>' + T.students.length + '</b><span>оқушы</span></div><div class="kpi k1"><span class="ke">📝</span><b>' + T.assignments.length + '</b><span>тапсырма</span></div><div class="kpi k4"><span class="ke">📈</span><b>' + avg + '%</b><span>орташа меңгеру</span></div></div>' +
        '<div class="card" style="margin-top:20px"><h3 style="margin-bottom:12px">🏆 Үздік оқушылар</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Оқушы</th><th>Сынып</th><th>⭐</th><th>Меңгеру</th></tr></thead><tbody>' +
        T.students.slice().sort(function (a, b) { return avgOf(b) - avgOf(a); }).slice(0, 5).map(function (s) { return '<tr><td>' + s.avatar + ' ' + esc(s.name) + '</td><td>' + esc(clsName(s.cls)) + '</td><td>' + s.stars + '</td><td><div class="prog-row"><div class="bar light"><i style="width:' + avgOf(s) + '%"></i></div>' + avgOf(s) + '%</div></td></tr>'; }).join('') + '</tbody></table></div></div>';
    } else if (tab === 'classes') {
      body = '<div class="card"><h3 style="margin-bottom:12px">➕ Жаңа сынып құру</h3><form class="form" id="fc"><div class="form-row"><label>Сынып атауы<input class="input" name="name" maxlength="40" required placeholder="Мысалы: 1 «Б» сыныбы"></label><label>Сынып деңгейі<select class="input" name="grade">' + BW.grades.map(function (g) { return '<option value="' + g.id + '">' + g.title + '</option>'; }).join('') + '</select></label></div><div class="err" id="fe"></div><button class="btn green">Сынып құру</button></form></div>' +
        '<div class="grid g-3" style="margin-top:20px">' + T.classes.map(function (c) { var n = T.students.filter(function (s) { return s.cls === c.id; }).length; return '<div class="card"><div style="font-size:40px">🏫</div><h3>' + esc(c.name) + '</h3><p style="color:var(--ink-2)">' + c.grade + '-сынып • ' + n + ' оқушы</p><button class="btn sm white" style="margin-top:10px" data-del="' + c.id + '">🗑️ Өшіру</button></div>'; }).join('') + '</div>';
    } else if (tab === 'students') {
      body = '<div class="card"><h3 style="margin-bottom:12px">➕ Оқушы қосу</h3><form class="form" id="fs"><div class="form-row"><label>Аты-жөні<input class="input" name="name" maxlength="60" required></label><label>Сынып<select class="input" name="cls">' + T.classes.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select></label></div><div class="err" id="fe"></div><button class="btn green">Қосу</button></form></div>' +
        '<div class="card" style="margin-top:20px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Оқушы</th><th>Сынып</th><th>Сабақ</th><th>⭐</th><th>Меңгеру</th><th></th></tr></thead><tbody>' + T.students.map(function (s) { return '<tr><td>' + s.avatar + ' ' + esc(s.name) + '</td><td>' + esc(clsName(s.cls)) + '</td><td>' + s.lessons + '</td><td>' + s.stars + '</td><td>' + avgOf(s) + '%</td><td><button class="btn sm white" data-rm="' + s.id + '" aria-label="Өшіру">🗑️</button></td></tr>'; }).join('') + '</tbody></table></div></div>';
    } else if (tab === 'assign') {
      body = '<div class="card"><h3 style="margin-bottom:12px">📝 Тапсырма тағайындау</h3><form class="form" id="fa"><div class="form-row"><label>Сынып<select class="input" name="cls">' + T.classes.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select></label><label>Пән<select class="input" name="subj" id="asubj">' + BW.subjects.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="form-row"><label>Тақырып<select class="input" name="topic" id="atopic"></select></label><label>Мерзімі<input class="input" type="date" name="due" required value="' + BW.today(new Date(Date.now() + 5 * 864e5)) + '"></label></div><label>Түсініктеме<input class="input" name="note" maxlength="140" placeholder="Мысалы: үйде қайталау"></label><div class="err" id="fe"></div><button class="btn green">Тағайындау</button></form></div>' +
        '<div class="card" style="margin-top:20px"><h3 style="margin-bottom:10px">Тағайындалған тапсырмалар</h3>' + (T.assignments.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Сынып</th><th>Тақырып</th><th>Мерзімі</th><th>Ескерту</th><th></th></tr></thead><tbody>' + T.assignments.map(function (a) { var t = BW.topicById[a.topic]; return '<tr><td>' + esc(clsName(a.cls)) + '</td><td>' + (t ? t.emoji + ' ' + esc(t.title) : '—') + '</td><td>' + esc(a.due) + '</td><td>' + esc(a.note) + '</td><td><button class="btn sm white" data-ra="' + a.id + '">🗑️</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">Тапсырма жоқ</div>') + '</div>';
    } else if (tab === 'tests') {
      body = '<div class="card"><h3 style="margin-bottom:12px">🧪 Тест құрастыру</h3><form class="form" id="ft"><label>Тест атауы<input class="input" name="title" maxlength="60" required placeholder="Мысалы: Көбейту кестесі"></label>' +
        '<label>Сұрақ<input class="input" name="q" maxlength="160" required></label><div class="form-row"><label>Дұрыс жауап<input class="input" name="a0" maxlength="60" required></label><label>Қате жауап 1<input class="input" name="a1" maxlength="60" required></label></div><div class="form-row"><label>Қате жауап 2<input class="input" name="a2" maxlength="60"></label><label>Қате жауап 3<input class="input" name="a3" maxlength="60"></label></div>' +
        '<div class="err" id="fe"></div><button class="btn green">Сұрақты қосу</button></form></div>' +
        '<div class="card" style="margin-top:20px"><h3 style="margin-bottom:10px">Менің тесттерім</h3>' + (T.tests.length ? T.tests.map(function (ts) { return '<div class="msg" style="margin-bottom:10px"><b>🧪 ' + esc(ts.title) + '</b><small>' + ts.questions.length + ' сұрақ</small><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="btn sm" data-try="' + ts.id + '">▶ Сынап көру</button><button class="btn sm white" data-rt="' + ts.id + '">🗑️</button></div></div>'; }).join('') : '<div class="empty">Әзірге тест жоқ</div>') + '<div id="trybox"></div></div>';
    } else if (tab === 'results') {
      body = '<div class="card"><h3 style="margin-bottom:12px">📈 Нәтижелер (пәндер бойынша, %)</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Оқушы</th>' + BW.subjects.map(function (s) { return '<th title="' + esc(s.name) + '">' + s.icon + '</th>'; }).join('') + '<th>Орт.</th></tr></thead><tbody>' +
        T.students.map(function (st) { return '<tr><td>' + st.avatar + ' ' + esc(st.name) + '</td>' + BW.subjects.map(function (s) { var p = st.progress[s.id]; return '<td style="color:' + (p < 50 ? '#C0392B' : p < 75 ? '#B57A00' : '#1D8A4E') + '">' + p + '</td>'; }).join('') + '<td><b>' + avgOf(st) + '</b></td></tr>'; }).join('') + '</tbody></table></div><p style="color:var(--muted);font-size:13px;margin-top:10px">🟢 75%+ жақсы • 🟡 50–74% орташа • 🔴 50%-дан төмен — назар аудару керек</p></div>';
    } else if (tab === 'errors') {
      var cnt = {};
      T.students.forEach(function (s) { s.weak.forEach(function (w) { cnt[w] = (cnt[w] || 0) + 1; }); });
      var own = weakStrong();
      body = '<div class="card"><h3 style="margin-bottom:12px">🔍 Сыныптағы қиын пәндер</h3><div class="subj-prog">' + Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (k) { var s = BW.subjectById[k]; var pct = Math.round(cnt[k] * 100 / T.students.length); return '<div class="row"><span class="ic" style="background:' + s.c2 + '">' + s.icon + '</span><span><span style="display:block;margin-bottom:4px">' + esc(s.name) + ' — ' + cnt[k] + ' оқушы қиналады</span><span class="bar light"><i style="width:' + pct + '%;background:linear-gradient(90deg,#FFB020,#FF6B6B)"></i></span></span><span>' + pct + '%</span></div>'; }).join('') + '</div></div>' +
        '<div class="card" style="margin-top:20px"><h3 style="margin-bottom:12px">🧾 Платформадағы нақты қателер</h3>' + (own.some(function (x) { return x.weak.length; }) ? own.filter(function (x) { return x.weak.length; }).map(function (x) { return '<div class="msg" style="margin-bottom:8px"><b>' + BW.subjectById[x.id].icon + ' ' + esc(BW.subjectById[x.id].name) + '</b>' + x.weak.map(function (t) { return '<span>• ' + esc(t.title) + ' — ' + (BW.state.done[t.id].mistakes || []).slice(0, 2).map(esc).join('; ') + '</span>'; }).join('') + '</div>'; }).join('') : '<div class="empty">Қате тіркелмеген — тамаша!</div>') + '</div>';
    } else if (tab === 'plan') {
      body = '<div class="card"><h3 style="margin-bottom:12px">🗓️ Жеке жұмыс жоспары</h3><form class="form" id="fp"><div class="form-row"><label>Оқушы<select class="input" name="st">' + T.students.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + '</option>'; }).join('') + '</select></label><label>Апта саны<select class="input" name="weeks"><option>2</option><option selected>4</option><option>6</option></select></label></div><button class="btn green">✨ Жоспар құру</button></form></div><div id="planout">' +
        T.plans.map(function (pl) { return '<div class="card" style="margin-top:16px"><h3>' + esc(pl.title) + '</h3><ol style="margin:10px 0 0;padding-left:20px;display:grid;gap:6px">' + pl.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>'; }).join('') + '</div>';
    } else if (tab === 'messages') {
      body = '<div class="card"><h3 style="margin-bottom:12px">✉️ Ата-анаға хабарлама жіберу</h3><form class="form" id="fm"><label>Мәтін<textarea class="input" name="text" maxlength="400" required placeholder="Құрметті ата-ана…"></textarea></label><div class="err" id="fe"></div><button class="btn green">Жіберу</button></form></div>' +
        '<div class="card" style="margin-top:20px;display:grid;gap:10px">' + T.messages.slice().reverse().map(function (m) { return '<div class="msg"><small>' + esc(m.from) + ' • ' + esc(m.date) + '</small>' + esc(m.text) + '</div>'; }).join('') + '</div>';
    } else if (tab === 'export') {
      body = '<div class="grid g-2"><div class="card"><div style="font-size:50px">📗</div><h3>Excel есебі</h3><p style="color:var(--ink-2);margin:8px 0 16px">Барлық оқушылардың пәндер бойынша нәтижесі (CSV, Excel-де ашылады).</p><button class="btn green" id="xl">📥 Excel жүктеу</button></div>' +
        '<div class="card"><div style="font-size:50px">📕</div><h3>PDF есебі</h3><p style="color:var(--ink-2);margin:8px 0 16px">Басып шығаруға немесе PDF ретінде сақтауға дайын есеп.</p><button class="btn pink" id="pdf">🖨️ PDF есебін ашу</button></div></div>';
    }
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:#2B8A36;--c2:#8BE0A6"><div><div class="crumbs"><a href="#/">Басты бет</a> › Мұғалім кабинеті</div><h1>👩‍🏫 Мұғалім кабинеті</h1><p>Сәлеметсіз бе, ' + esc(me.name) + '! Сыныптарды басқарып, тапсырма беріп, прогресті бақылаңыз.</p></div><div style="font-size:100px" aria-hidden="true">📚</div></div>' +
      '<div class="dash"><nav class="card side-menu" aria-label="Мұғалім мәзірі">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '"><span>' + t[1] + '</span>' + t[2] + '</button>'; }).join('') + '</nav><div>' + body + '</div></div></div>';

    BW.$('.side-menu', v).onclick = function (e) { var b = e.target.closest('button'); if (b) BW.go('#/teacher?tab=' + b.dataset.tab); };
    function form(id, fn) {
      var f = BW.$(id, v); if (!f) return;
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var fd = new FormData(f), o = {}; fd.forEach(function (val, k) { o[k] = String(val).trim(); });
        try { fn(o); BW.save(); BW.toast('✅ Сақталды'); BW.render(); } catch (err) { var fe = BW.$('#fe', v); if (fe) fe.textContent = err.message; }
      });
    }
    var uid = function (p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
    form('#fc', function (o) { if (o.name.length < 2) throw new Error('Сынып атауын жазыңыз'); T.classes.push({ id: uid('c'), name: o.name, grade: +o.grade }); });
    form('#fs', function (o) {
      if (o.name.length < 2) throw new Error('Оқушының атын жазыңыз'); if (!o.cls) throw new Error('Алдымен сынып құрыңыз');
      var prog = {}; BW.subjects.forEach(function (s) { prog[s.id] = 0; });
      var c = T.classes.find(function (x) { return x.id === o.cls; });
      T.students.push({ id: uid('st'), name: o.name, cls: o.cls, grade: c ? c.grade : 1, avatar: BW.pick(BW.avatars), stars: 0, lessons: 0, progress: prog, weak: [] });
    });
    form('#fa', function (o) { if (!o.topic) throw new Error('Тақырып таңдаңыз'); if (!o.cls) throw new Error('Сынып таңдаңыз'); T.assignments.push({ id: uid('a'), cls: o.cls, topic: o.topic, due: o.due, note: o.note }); });
    form('#ft', function (o) {
      if (!o.title || !o.q || !o.a0 || !o.a1) throw new Error('Атауы, сұрақ және кемінде 2 жауап міндетті');
      var ts = T.tests.find(function (x) { return x.title === o.title; });
      if (!ts) { ts = { id: uid('t'), title: o.title, questions: [] }; T.tests.push(ts); }
      ts.questions.push({ t: 'choice', q: o.q, opts: [o.a0, o.a1, o.a2, o.a3].filter(Boolean), a: 0, ex: 'Дұрыс жауап: ' + o.a0 });
    });
    form('#fm', function (o) { if (o.text.length < 3) throw new Error('Хабарлама мәтінін жазыңыз'); T.messages.push({ id: uid('m'), from: 'Мұғалім: ' + me.name, text: o.text, date: BW.today() }); });
    form('#fp', function (o) {
      var st = T.students.find(function (x) { return x.id === o.st; }); if (!st) throw new Error('Оқушы табылмады');
      var weak = Object.keys(st.progress).sort(function (a, b) { return st.progress[a] - st.progress[b]; }).slice(0, 3);
      var items = [];
      for (var w = 0; w < +o.weeks; w++) { var sid = weak[w % weak.length]; var tp = BW.topicsFor(sid, st.grade)[w]; items.push((w + 1) + '-апта: ' + BW.subjectById[sid].name + ' — «' + (tp ? tp.title : 'қайталау') + '» тақырыбын қайталау, 3 ойын + BALA BOT-пен 10 минут.'); }
      T.plans.unshift({ title: st.name + ' — ' + o.weeks + ' апталық жоспар', items: items });
    });
    var subjSel = BW.$('#asubj', v);
    if (subjSel) {
      var fill = function () { var cls = T.classes.find(function (c) { return c.id === BW.$('[name=cls]', v).value; }); var gr = cls ? cls.grade : 1; BW.$('#atopic', v).innerHTML = BW.topicsFor(subjSel.value, gr).map(function (t) { return '<option value="' + t.id + '">' + t.n + '. ' + esc(t.title) + '</option>'; }).join(''); };
      subjSel.onchange = fill; BW.$('[name=cls]', v).onchange = fill; fill();
    }
    v.addEventListener('click', function (e) {
      var b = e.target.closest('[data-del],[data-rm],[data-ra],[data-rt],[data-try]'); if (!b) return;
      if (b.dataset.del) { T.classes = T.classes.filter(function (c) { return c.id !== b.dataset.del; }); }
      else if (b.dataset.rm) { T.students = T.students.filter(function (s) { return s.id !== b.dataset.rm; }); }
      else if (b.dataset.ra) { T.assignments = T.assignments.filter(function (s) { return s.id !== b.dataset.ra; }); }
      else if (b.dataset.rt) { T.tests = T.tests.filter(function (s) { return s.id !== b.dataset.rt; }); }
      else if (b.dataset.try) {
        var ts = T.tests.find(function (x) { return x.id === b.dataset.try; }), qi = 0, sc = 0, box = BW.$('#trybox', v);
        var nx = function () { if (qi >= ts.questions.length) { box.innerHTML = '<div class="feedback ok"><span class="fe">🏁</span>Нәтиже: ' + sc + ' / ' + ts.questions.length + '</div>'; return; } box.innerHTML = '<div style="margin-top:16px" id="tq"></div>'; BW.renderTask(BW.$('#tq', box), ts.questions[qi], function (ok) { if (ok) sc++; }, function () { qi++; nx(); }); };
        nx(); return;
      }
      BW.save(); BW.render();
    });
    var xl = BW.$('#xl', v);
    if (xl) xl.onclick = function () {
      var rows = [['Оқушы', 'Сынып'].concat(BW.subjects.map(function (s) { return s.name; })).concat(['Орташа', 'Жұлдыз', 'Сабақ'])];
      T.students.forEach(function (s) { rows.push([s.name, clsName(s.cls)].concat(BW.subjects.map(function (x) { return s.progress[x.id]; })).concat([avgOf(s), s.stars, s.lessons])); });
      download('bala-world-natizheler-' + BW.today() + '.csv', '﻿' + rows.map(function (r) { return r.map(csvCell).join(';'); }).join('\r\n'), 'text/csv;charset=utf-8');
    };
    var pdf = BW.$('#pdf', v);
    if (pdf) pdf.onclick = function () {
      printReport('Сынып нәтижелері', '<table><thead><tr><th>Оқушы</th><th>Сынып</th>' + BW.subjects.map(function (s) { return '<th>' + esc(s.short) + '</th>'; }).join('') + '<th>Орт.</th></tr></thead><tbody>' +
        T.students.map(function (s) { return '<tr><td>' + esc(s.name) + '</td><td>' + esc(clsName(s.cls)) + '</td>' + BW.subjects.map(function (x) { return '<td>' + s.progress[x.id] + '%</td>'; }).join('') + '<td><b>' + avgOf(s) + '%</b></td></tr>'; }).join('') + '</tbody></table>');
    };
  });

  /* ================= АТА-АНА ================= */
  BW.route('parent', function (v) {
    var s = BW.stats(), ws = weakStrong(), wk = last7();
    var weekTotal = wk.reduce(function (a, x) { return a + x.v; }, 0);
    var activeDays = wk.filter(function (x) { return x.v > 0; }).length;
    var best = ws.slice(0, 3), weakTopics = [];
    ws.forEach(function (x) { x.weak.forEach(function (t) { weakTopics.push(t); }); });
    var g = 2;
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:#E8648A;--c2:#FFC2D3"><div><div class="crumbs"><a href="#/">Басты бет</a> › Ата-ана кабинеті</div><h1>👨‍👩‍👧 Ата-ана кабинеті</h1><p>Балаңыздың оқу жолы, жетістіктері және мұғалім хабарламалары — бір жерде.</p></div><div style="font-size:100px" aria-hidden="true">💖</div></div>' +
      '<div class="notice" style="margin-top:20px"><span>ℹ️</span><div>Деректер осы құрылғыдағы оқушы профилінің нақты нәтижесінен есептеледі. Supabase қосылғанда ата-ана тек өз баласының деректерін көреді (RLS).</div></div>' +
      '<section class="section" style="padding-top:22px"><div class="kpis"><div class="kpi k3"><span class="ke">📚</span><b>' + s.lessons + '</b><span>орындалған сабақ</span></div><div class="kpi k1"><span class="ke">⭐</span><b>' + s.stars + '</b><span>жұлдыз</span></div><div class="kpi k2"><span class="ke">🔥</span><b>' + s.streak + '</b><span>күн қатарынан</span></div><div class="kpi k4"><span class="ke">🏅</span><b>' + BW.state.medals.length + '</b><span>медаль</span></div></div></section>' +
      '<div class="grid g-2"><div class="card"><h3 style="margin-bottom:12px">💪 Жақсы меңгерген пәндер</h3>' + (best.length ? best.map(function (x) { var sb = BW.subjectById[x.id]; return '<div class="subj-prog" style="margin-bottom:10px"><div class="row"><span class="ic" style="background:' + sb.c2 + '">' + sb.icon + '</span><span>' + esc(sb.name) + '<span class="bar light" style="display:block;margin-top:4px"><i style="width:' + Math.round(x.avg * 100) + '%"></i></span></span><span>' + Math.round(x.avg * 100) + '%</span></div></div>'; }).join('') : '<div class="empty"><div class="e">🌱</div>Бала алғашқы сабақтарды өткен соң осында көрінеді.</div>') + '</div>' +
      '<div class="card"><h3 style="margin-bottom:12px">🧗 Қиналатын тақырыптар</h3>' + (weakTopics.length ? weakTopics.slice(0, 6).map(function (t) { var d = BW.state.done[t.id]; return '<div class="msg" style="margin-bottom:8px"><b>' + t.emoji + ' ' + esc(t.title) + '</b><small>' + esc(BW.subjectById[t.subject].name) + ' • нәтиже ' + d.score + '/' + d.total + '</small><a class="btn sm white" style="justify-self:start;margin-top:6px" href="#/lesson/' + t.id + '">Бірге қайталау</a></div>'; }).join('') : '<div class="empty"><div class="e">🎉</div>Қиын тақырып анықталмады!</div>') + '</div></div>' +
      '<div class="grid g-2" style="margin-top:22px"><div class="card"><h3>📅 Күнделікті белсенділік</h3>' + chart(wk) + '</div>' +
      '<div class="card"><h3 style="margin-bottom:10px">🗒️ Апталық есеп</h3><ul style="margin:0;padding-left:20px;display:grid;gap:8px;font-weight:700"><li>Осы аптада орындалған тапсырма: <b>' + weekTotal + '</b></li><li>Белсенді күндер: <b>' + activeDays + ' / 7</b></li><li>Ойнаған ойындар: <b>' + s.games + '</b></li><li>BALA BOT-қа қойған сұрақ: <b>' + s.botQuestions + '</b></li><li>Ұсыныс: ' + (activeDays >= 4 ? 'Керемет тұрақтылық! Осы қарқынды сақтаңыз.' : 'Күніне 15–20 минут тұрақты оқу ең жақсы нәтиже береді.') + '</li></ul><button class="btn sm pink" style="margin-top:14px" id="wr">🖨️ Есепті басып шығару</button></div></div>' +
      '<div class="card" style="margin-top:22px"><h3 style="margin-bottom:12px">✉️ Мұғалім хабарламалары</h3><div style="display:grid;gap:10px">' + BW.state.teacher.messages.slice().reverse().map(function (m) { return '<div class="msg"><small>' + esc(m.from) + ' • ' + esc(m.date) + '</small>' + esc(m.text) + '</div>'; }).join('') + '</div></div>' +
      '<div class="card" style="margin-top:22px"><h3 style="margin-bottom:12px">📊 Пәндер бойынша прогресс</h3>' + subjBars(BW.state.user && BW.state.user.role === 'student' ? BW.state.user.grade : g) + '</div></div>';
    BW.$('#wr', v).onclick = function () {
      printReport('Апталық есеп', '<p>Орындалған сабақ: <b>' + s.lessons + '</b>. Жұлдыз: <b>' + s.stars + '</b>. Белсенді күндер: <b>' + activeDays + '/7</b>.</p><table><thead><tr><th>Күн</th><th>Тапсырма саны</th></tr></thead><tbody>' + wk.map(function (x) { return '<tr><td>' + x.k + ' (' + x.label + ')</td><td>' + x.v + '</td></tr>'; }).join('') + '</tbody></table>');
    };
  });

  /* ================= ӘКІМШІ ================= */
  BW.route('admin', function (v) {
    var A = BW.state.admin, tab = BW.query.tab || 'stats';
    var tabs = [['stats', '📊', 'Статистика'], ['users', '👥', 'Пайдаланушылар'], ['roles', '🔐', 'Рөлдер'], ['subjects', '📚', 'Пәндер'], ['topics', '🗂️', 'Тақырыптар мен сабақтар'], ['images', '🖼️', 'Суреттер'], ['games', '🎮', 'Ойындар'], ['system', '⚙️', 'Жүйе']];
    var body = '';
    if (tab === 'stats') {
      var byRole = {}; A.users.forEach(function (u) { byRole[u.role] = (byRole[u.role] || 0) + 1; });
      body = '<div class="kpis"><div class="kpi k2"><span class="ke">👥</span><b>' + A.users.length + '</b><span>пайдаланушы</span></div><div class="kpi k3"><span class="ke">🗂️</span><b>' + (BW.topics.length + A.customTopics.length) + '</b><span>тақырып</span></div><div class="kpi k1"><span class="ke">🎮</span><b>' + (BW.games.length - A.disabledGames.length) + '</b><span>белсенді ойын</span></div><div class="kpi k4"><span class="ke">✅</span><b>' + Object.keys(BW.state.done).length + '</b><span>өтілген сабақ</span></div></div>' +
        '<div class="grid g-2" style="margin-top:20px"><div class="card"><h3 style="margin-bottom:12px">Рөлдер бойынша</h3>' + Object.keys(BW.ROLES).map(function (r) { var n = byRole[r] || 0; return '<div class="prog-row" style="margin-bottom:10px"><span style="width:90px">' + BW.ROLES[r] + '</span><div class="bar light"><i style="width:' + Math.round(n * 100 / Math.max(1, A.users.length)) + '%"></i></div><span>' + n + '</span></div>'; }).join('') + '</div>' +
        '<div class="card"><h3>Платформа белсенділігі</h3>' + chart(last7()) + '</div></div>' +
        '<div class="card" style="margin-top:20px"><h3 style="margin-bottom:12px">Пәндер бойынша тақырыптар саны</h3><div class="subj-prog">' + BW.subjects.map(function (s) { var n = BW.topicsFor(s.id).length; return '<div class="row"><span class="ic" style="background:' + s.c2 + '">' + s.icon + '</span><span>' + esc(s.name) + '<span class="bar light" style="display:block;margin-top:4px"><i style="width:' + Math.min(100, n / 0.7) + '%"></i></span></span><span>' + n + '</span></div>'; }).join('') + '</div></div>';
    } else if (tab === 'users' || tab === 'roles') {
      body = (tab === 'users' ? '<div class="card"><h3 style="margin-bottom:12px">➕ Пайдаланушы қосу</h3><form class="form" id="fu"><div class="form-row"><label>Аты-жөні<input class="input" name="name" maxlength="60" required></label><label>Email<input class="input" name="email" type="email" maxlength="80" required></label></div><label>Рөлі<select class="input" name="role">' + Object.keys(BW.ROLES).map(function (r) { return '<option value="' + r + '">' + BW.ROLES[r] + '</option>'; }).join('') + '</select></label><div class="err" id="fe"></div><button class="btn green">Қосу</button></form></div>' : '<div class="card"><h3 style="margin-bottom:10px">🔐 Рұқсаттар матрицасы</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Мүмкіндік</th><th>Оқушы</th><th>Мұғалім</th><th>Ата-ана</th><th>Әкімші</th></tr></thead><tbody>' +
        [['Сабақтар мен ойындар', 1, 1, 1, 1], ['Өз прогресін көру', 1, 0, 0, 1], ['Сынып және оқушыларды басқару', 0, 1, 0, 1], ['Тест құрастыру, есеп шығару', 0, 1, 0, 1], ['Баласының нәтижесін көру', 0, 0, 1, 1], ['Пайдаланушылар мен рөлдер', 0, 0, 0, 1], ['Пән, тақырып, сурет басқару', 0, 0, 0, 1]].map(function (r) { return '<tr><td>' + r[0] + '</td>' + r.slice(1).map(function (x) { return '<td>' + (x ? '✅' : '—') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>') +
        '<div class="card" style="margin-top:20px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Аты</th><th>Email</th><th>Рөлі</th><th>Күйі</th><th></th></tr></thead><tbody>' + A.users.map(function (u) {
          return '<tr><td>' + esc(u.name) + '</td><td>' + esc(u.email) + '</td><td><select class="input" style="min-height:38px;padding:6px 10px" data-role="' + u.id + '" aria-label="Рөлі">' + Object.keys(BW.ROLES).map(function (r) { return '<option value="' + r + '"' + (r === u.role ? ' selected' : '') + '>' + BW.ROLES[r] + '</option>'; }).join('') + '</select></td>' +
            '<td><button class="chip ' + (u.active ? 'done' : '') + '" data-act="' + u.id + '">' + (u.active ? '● Белсенді' : '○ Бұғатталған') + '</button></td><td><button class="btn sm white" data-du="' + u.id + '">🗑️</button></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    } else if (tab === 'subjects') {
      body = '<div class="grid g-3">' + BW.subjects.map(function (s) { return '<div class="card" style="display:flex;gap:12px;align-items:center"><img src="' + esc(BW.imgFor('subject:' + s.id, s.img)) + '" alt="" style="width:64px;height:64px;border-radius:16px;object-fit:cover"><div><b>' + esc(s.name) + '</b><div style="color:var(--muted);font-size:13px">' + BW.topicsFor(s.id).length + ' тақырып</div></div></div>'; }).join('') + '</div>' +
        '<div class="notice" style="margin-top:20px"><span>💡</span><div>Жаңа пәнді қосу Supabase <code>subjects</code> кестесі арқылы жүзеге асады (supabase/schema.sql). Демо режимде 10 негізгі пән бекітілген, ал тақырыптар мен суреттерді осы панельден өзгертуге болады.</div></div>';
    } else if (tab === 'topics') {
      body = '<div class="card"><h3 style="margin-bottom:12px">➕ Жаңа тақырып / сабақ қосу</h3><form class="form" id="ftp"><div class="form-row"><label>Пән<select class="input" name="subject">' + BW.subjects.map(function (s) { return '<option value="' + s.id + '">' + esc(s.name) + '</option>'; }).join('') + '</select></label><label>Сынып<select class="input" name="grade">' + BW.grades.map(function (g) { return '<option value="' + g.id + '">' + g.title + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="form-row"><label>Тақырып атауы<input class="input" name="title" maxlength="80" required></label><label>Тоқсан<select class="input" name="quarter"><option>1</option><option>2</option><option>3</option><option>4</option></select></label></div><div class="form-row"><label>Бөлім<input class="input" name="section" maxlength="60" value="Қосымша тақырыптар"></label><label>Эмодзи-сурет<input class="input" name="emoji" maxlength="4" value="✨"></label></div>' +
        '<label>Оқу мақсаты<input class="input" name="goal" maxlength="160" required></label><div class="err" id="fe"></div><button class="btn green">Тақырыпты қосу</button></form></div>' +
        '<div class="card" style="margin-top:20px"><h3 style="margin-bottom:10px">Қосылған тақырыптар</h3>' + (A.customTopics.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Тақырып</th><th>Пән</th><th>Сынып</th><th></th></tr></thead><tbody>' + A.customTopics.map(function (t) { return '<tr><td>' + esc(t.emoji) + ' ' + esc(t.title) + '</td><td>' + esc(BW.subjectById[t.subject].name) + '</td><td>' + t.grade + '</td><td><a class="btn sm" href="#/lesson/' + t.id + '">Ашу</a> <button class="btn sm white" data-dt="' + t.id + '">🗑️</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">Әзірге қосымша тақырып жоқ</div>') + '</div>';
    } else if (tab === 'images') {
      var keys = BW.subjects.map(function (s) { return ['subject:' + s.id, s.name, s.img]; }).concat(BW.grades.map(function (g) { return ['grade:' + g.id, g.title, g.img]; }));
      body = '<div class="notice" style="margin-bottom:16px"><span>🖼️</span><div>PNG/JPG/WebP суретін таңдаңыз (≤ 1.5 МБ). Демо режимде сурет браузерде сақталады; өндірісте Supabase Storage <code>images</code> бакетіне жүктеледі.</div></div><div class="grid g-4">' +
        keys.map(function (k) { return '<div class="card" style="padding:12px"><img src="' + esc(BW.imgFor(k[0], k[2])) + '" alt="' + esc(k[1]) + '" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:16px" loading="lazy"><b style="display:block;margin:8px 0">' + esc(k[1]) + '</b><label class="btn sm white block" style="cursor:pointer">📤 Жүктеу<input type="file" accept="image/png,image/jpeg,image/webp" data-up="' + k[0] + '" class="sr-only"></label>' + (A.images[k[0]] ? '<button class="btn sm white block" style="margin-top:8px" data-ri="' + k[0] + '">↺ Бастапқы</button>' : '') + '</div>'; }).join('') + '</div>';
    } else if (tab === 'games') {
      body = '<div class="grid g-3">' + BW.games.map(function (g) { var off = A.disabledGames.indexOf(g.id) !== -1; return '<div class="card" style="display:flex;gap:12px;align-items:center;justify-content:space-between"><div style="display:flex;gap:10px;align-items:center"><span style="font-size:36px">' + g.emoji + '</span><b>' + esc(g.name) + '</b></div><button class="chip ' + (off ? '' : 'done') + '" data-tg="' + g.id + '" aria-pressed="' + !off + '">' + (off ? '○ Өшірулі' : '● Қосулы') + '</button></div>'; }).join('') + '</div>';
    } else if (tab === 'system') {
      body = '<div class="card"><h3>⚙️ Жүйе</h3><p style="color:var(--ink-2);margin:8px 0 16px">Демо деректерді бастапқы күйге қайтару (прогресс, сыныптар, суреттер өшеді).</p><button class="btn orange" id="rs">♻️ Барлық деректерді тазалау</button></div>';
    }
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:#1C2A4D;--c2:#4B6CB7"><div><div class="crumbs"><a href="#/">Басты бет</a> › Әкімші панелі</div><h1>🛠️ Әкімші панелі</h1><p>Пайдаланушылар, рөлдер, мазмұн, суреттер және ойындарды басқару.</p></div><div style="font-size:100px" aria-hidden="true">⚙️</div></div>' +
      '<div class="dash"><nav class="card side-menu" aria-label="Әкімші мәзірі">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '"><span>' + t[1] + '</span>' + t[2] + '</button>'; }).join('') + '</nav><div>' + body + '</div></div></div>';
    BW.$('.side-menu', v).onclick = function (e) { var b = e.target.closest('button'); if (b) BW.go('#/admin?tab=' + b.dataset.tab); };
    var uid = function (p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
    function form(id, fn) {
      var f = BW.$(id, v); if (!f) return;
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var o = {}; new FormData(f).forEach(function (val, k) { o[k] = String(val).trim(); });
        try { fn(o); BW.save(); BW.toast('✅ Сақталды'); BW.render(); } catch (err) { BW.$('#fe', v).textContent = err.message; }
      });
    }
    form('#fu', function (o) {
      if (o.name.length < 2) throw new Error('Атын жазыңыз');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) throw new Error('Email дұрыс емес');
      if (A.users.some(function (u) { return u.email.toLowerCase() === o.email.toLowerCase(); })) throw new Error('Бұл email тіркелген');
      if (!BW.ROLES[o.role]) throw new Error('Рөл дұрыс емес');
      A.users.push({ id: uid('u'), name: o.name, email: o.email, role: o.role, active: true });
    });
    form('#ftp', function (o) {
      if (o.title.length < 2 || o.goal.length < 3) throw new Error('Атауы мен мақсатын толтырыңыз');
      var g = +o.grade, existing = BW.topicsFor(o.subject, g).length;
      var t = { id: 'custom-' + uid(''), subject: o.subject, grade: g, quarter: +o.quarter, section: o.section || 'Қосымша', title: o.title, n: existing + 1, emoji: o.emoji || '✨', level: 'Орташа', desc: '«' + o.title + '» — қосымша сабақ.', goal: o.goal, custom: true };
      A.customTopics.push(t); BW.topicById[t.id] = t;
    });
    v.addEventListener('change', function (e) {
      var sel = e.target.closest('[data-role]');
      if (sel) { var u = A.users.find(function (x) { return x.id === sel.dataset.role; }); if (u && BW.ROLES[sel.value]) { u.role = sel.value; BW.save(); BW.toast('🔐 Рөл жаңартылды'); } return; }
      var up = e.target.closest('[data-up]');
      if (up && up.files[0]) {
        var f = up.files[0];
        if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { BW.toast('⚠️ Тек PNG, JPG немесе WebP'); return; }
        if (f.size > 1.5 * 1024 * 1024) { BW.toast('⚠️ Файл 1.5 МБ-тан аспауы керек'); return; }
        var rd = new FileReader();
        rd.onload = function () { A.images[up.dataset.up] = rd.result; BW.save(); BW.toast('🖼️ Сурет жаңартылды'); BW.render(); };
        rd.onerror = function () { BW.toast('⚠️ Файлды оқу мүмкін болмады'); };
        rd.readAsDataURL(f);
      }
    });
    v.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act],[data-du],[data-dt],[data-ri],[data-tg],#rs'); if (!b) return;
      if (b.id === 'rs') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '⚠️ Растау үшін тағы басыңыз'; return; } BW.reset(); BW.toast('♻️ Деректер тазартылды'); BW.go('#/'); return; }
      if (b.dataset.act) { var u = A.users.find(function (x) { return x.id === b.dataset.act; }); if (u) u.active = !u.active; }
      if (b.dataset.du) A.users = A.users.filter(function (x) { return x.id !== b.dataset.du; });
      if (b.dataset.dt) { A.customTopics = A.customTopics.filter(function (x) { return x.id !== b.dataset.dt; }); delete BW.topicById[b.dataset.dt]; }
      if (b.dataset.ri) delete A.images[b.dataset.ri];
      if (b.dataset.tg) { var i = A.disabledGames.indexOf(b.dataset.tg); if (i === -1) A.disabledGames.push(b.dataset.tg); else A.disabledGames.splice(i, 1); }
      BW.save(); BW.render();
    });
  });
})();
