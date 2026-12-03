/* BALA WORLD — күй, сақтау, прогресс, рөлдер */
(function () {
  'use strict';
  var BW = (window.BW = window.BW || {});
  var KEY = 'balaworld.v1';
  var mem = {};

  function safeGet() {
    try { var v = window.localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch (e) { return mem[KEY] || null; }
  }
  function safeSet(v) {
    try { window.localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { mem[KEY] = v; }
  }

  function today(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  BW.today = today;

  function seedDemoStudents() {
    var names = ['Айсұлу Серікова', 'Нұрислам Қайратұлы', 'Аружан Болатқызы', 'Ерасыл Маратұлы', 'Томирис Асанова', 'Алихан Ержанұлы', 'Медина Сапарова', 'Димаш Нұрланұлы'];
    var subs = ['math', 'kazak', 'adebiet', 'english', 'dunie', 'zharat', 'logic', 'digital', 'art', 'music'];
    return names.map(function (n, i) {
      var prog = {};
      subs.forEach(function (s, j) { prog[s] = Math.max(8, Math.min(98, 35 + ((i * 17 + j * 23) % 60))); });
      return { id: 'st' + (i + 1), name: n, grade: 1 + (i % 4), cls: i < 4 ? 'c1' : 'c2', avatar: BW.avatars[i % BW.avatars.length], stars: 40 + i * 23 % 170, lessons: 4 + (i * 7) % 26, progress: prog, weak: [subs[(i + 2) % subs.length], subs[(i + 5) % subs.length]] };
    });
  }

  function fresh() {
    return {
      user: null, // {name, role, grade, avatar}
      done: {}, // topicId -> {score, total, stars, date, mistakes:[]}
      stars: 0, crystals: 0, medals: [], recent: [], activity: {}, games: 0, gameBest: {}, botQuestions: 0, perfect: 0,
      teacher: {
        classes: [{ id: 'c1', name: '2 «А» сыныбы', grade: 2 }, { id: 'c2', name: '3 «Ә» сыныбы', grade: 3 }],
        students: seedDemoStudents(),
        assignments: [{ id: 'a1', cls: 'c1', topic: 'math-2-9', due: today(new Date(Date.now() + 3 * 864e5)), note: 'Көбейту кестесін қайталау' }],
        tests: [], messages: [{ id: 'm1', from: 'Мұғалім: Гүлнар Ахметқызы', text: 'Балаңыз осы аптада математикадан жақсы нәтиже көрсетті! Көбейту кестесін үйде қайталауды ұсынамын.', date: today() }],
        plans: []
      },
      admin: {
        users: [
          { id: 'u1', name: 'Гүлнар Ахметқызы', role: 'teacher', email: 'teacher@balaworld.kz', active: true },
          { id: 'u2', name: 'Самал Серікқызы', role: 'parent', email: 'parent@balaworld.kz', active: true },
          { id: 'u3', name: 'Айсұлу Серікова', role: 'student', email: 'student@balaworld.kz', active: true },
          { id: 'u4', name: 'Админ', role: 'admin', email: 'admin@balaworld.kz', active: true }
        ],
        customTopics: [], disabledGames: [], images: {}, customSubjects: []
      }
    };
  }

  var state = safeGet();
  var base = fresh();
  if (!state || typeof state !== 'object') state = base;
  Object.keys(base).forEach(function (k) { if (state[k] === undefined) state[k] = base[k]; });
  BW.state = state;
  BW.save = function () { safeSet(state); };
  BW.reset = function () { state = fresh(); BW.state = state; safeSet(state); };

  /* ---------- Рөлдер мен рұқсаттар ---------- */
  BW.ROLES = { student: 'Оқушы', teacher: 'Мұғалім', parent: 'Ата-ана', admin: 'Әкімші' };
  BW.can = function (route) {
    var r = state.user ? state.user.role : null;
    var rules = { teacher: ['teacher', 'admin'], parent: ['parent', 'admin'], admin: ['admin'], dashboard: ['student', 'teacher', 'parent', 'admin'] };
    if (!rules[route]) return true;
    return !!r && rules[route].indexOf(r) !== -1;
  };
  BW.login = function (u) {
    var name = String(u.name || '').trim().slice(0, 60);
    if (!name) throw new Error('Атыңды жаз');
    if (!BW.ROLES[u.role]) throw new Error('Рөл дұрыс емес');
    state.user = { name: name, role: u.role, grade: Math.min(4, Math.max(1, parseInt(u.grade, 10) || 1)), avatar: u.avatar || '🧒' };
    BW.save();
  };
  BW.logout = function () { state.user = null; BW.save(); };

  /* ---------- Прогресс ---------- */
  BW.markActivity = function (n) {
    var d = today(); state.activity[d] = (state.activity[d] || 0) + (n || 1);
  };
  BW.completeLesson = function (topicId, score, total, mistakes) {
    var pct = total ? score / total : 0;
    var stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
    var prev = state.done[topicId];
    var gainedStars = Math.max(0, stars - (prev ? prev.stars : 0));
    state.done[topicId] = { score: Math.max(score, prev ? prev.score : 0), total: total, stars: Math.max(stars, prev ? prev.stars : 0), date: today(), mistakes: mistakes || [] };
    var crystals = score * 2 + (pct === 1 ? 5 : 0);
    state.stars += gainedStars * 10 + score;
    state.crystals += crystals;
    if (pct === 1) state.perfect++;
    state.recent = [topicId].concat(state.recent.filter(function (x) { return x !== topicId; })).slice(0, 12);
    BW.markActivity(total);
    var newMedals = BW.checkMedals();
    BW.save();
    return { stars: stars, gainedStars: gainedStars * 10 + score, crystals: crystals, medals: newMedals };
  };
  BW.addGamePlay = function (gameId, score) {
    state.games++;
    state.gameBest[gameId] = Math.max(state.gameBest[gameId] || 0, score || 0);
    state.stars += Math.min(30, Math.max(1, Math.round((score || 0) / 2)));
    state.crystals += 2;
    BW.markActivity(1);
    var m = BW.checkMedals(); BW.save(); return m;
  };
  BW.stats = function () {
    var by = {}, lessons = 0;
    Object.keys(state.done).forEach(function (id) {
      var t = BW.topicById[id]; if (!t) return; lessons++; by[t.subject] = (by[t.subject] || 0) + 1;
    });
    var streak = 0, d = new Date();
    for (var i = 0; i < 60; i++) { if (state.activity[today(d)]) { streak++; d.setDate(d.getDate() - 1); } else if (i === 0) { d.setDate(d.getDate() - 1); } else break; }
    return { lessons: lessons, bySubject: by, stars: state.stars, crystals: state.crystals, games: state.games, perfect: state.perfect, streak: streak, botQuestions: state.botQuestions };
  };
  BW.checkMedals = function () {
    var s = BW.stats(), got = [];
    BW.achievements.forEach(function (a) {
      if (state.medals.indexOf(a.id) === -1 && a.test(s)) { state.medals.push(a.id); got.push(a); }
    });
    return got;
  };
  BW.topicsFor = function (subject, grade) {
    var list = BW.topics.filter(function (t) { return t.subject === subject && (!grade || t.grade === grade); });
    (state.admin.customTopics || []).forEach(function (c) { if (c.subject === subject && (!grade || c.grade === grade)) list.push(c); });
    return list;
  };
  BW.subjectProgress = function (subject, grade) {
    var list = BW.topicsFor(subject, grade);
    if (!list.length) return 0;
    var d = list.filter(function (t) { return state.done[t.id]; }).length;
    return Math.round(d * 100 / list.length);
  };
  BW.gradeProgress = function (grade) {
    var list = BW.topics.filter(function (t) { return t.grade === grade; });
    var d = list.filter(function (t) { return state.done[t.id]; }).length;
    return Math.round(d * 100 / list.length);
  };
  BW.imgFor = function (key, fallback) { return (state.admin.images && state.admin.images[key]) || fallback; };
})();
