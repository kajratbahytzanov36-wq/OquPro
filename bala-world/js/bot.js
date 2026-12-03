/* BALA WORLD — BALA BOT AI көмекшісі.
   Сервер (api/chat.js) қосылса — нақты AI жауап береді, API кілті тек серверде сақталады.
   Сервер жоқ болса — демонстрациялық режимдегі дайын жауаптар жұмыс істейді. */
(function () {
  'use strict';
  var BW = window.BW, esc = BW.esc;
  var history = [];
  var cfg = window.BALA_CONFIG || {};

  function endpoint() {
    // Тек index.html ішінде aiEndpoint көрсетілсе ғана нақты AI қолданылады (мысалы 'api/chat')
    return cfg.aiEndpoint ? cfg.aiEndpoint : null;
  }

  function calc(text) {
    var m = text.replace(/×|x|х/gi, '*').replace(/÷|:/g, '/').replace(/−/g, '-').match(/(\d+)\s*([+\-*/])\s*(\d+)/);
    if (!m) return null;
    var a = +m[1], b = +m[3], op = m[2], r, how;
    if (op === '+') { r = a + b; how = 'Қосу: ' + a + '-ге ' + b + '-ді қосамыз. ' + (a + b > 10 && a < 10 && b < 10 ? 'Ондықтан аттап өтеміз: алдымен 10-ға дейін толтырамыз, қалғанын қосамыз.' : 'Бірліктерді бірліктерге, ондықтарды ондықтарға қосамыз.'); }
    else if (op === '-') { r = a - b; how = 'Азайту: ' + a + '-ден ' + b + '-ді аламыз. Тексеру: ' + r + ' + ' + b + ' = ' + a + ' ✔'; }
    else if (op === '*') { r = a * b; how = 'Көбейту — бірдей сандарды қосу: ' + (b <= 6 ? Array(b + 1).join(a + ' + ').slice(0, -3) + ' = ' + r : a + ' × ' + b + ' = ' + r) + '.'; }
    else { if (b === 0) return '0-ге бөлуге болмайды! 🙅 Бұл — математиканың маңызды ережесі.'; r = Math.floor(a / b); var rem = a % b; how = 'Бөлу: ' + a + '-ді ' + b + ' тең бөлікке бөлеміз. ' + (rem ? 'Қалдық: ' + rem + '.' : 'Тексеру: ' + r + ' × ' + b + ' = ' + a + ' ✔'); }
    return '🧮 ' + a + ' ' + { '+': '+', '-': '−', '*': '×', '/': ':' }[op] + ' ' + b + ' = ' + r + (op === '/' && a % b ? ' (қалдық ' + a % b + ')' : '') + '\n\n' + how + '\n\nЖарайсың, сұрақ қойғаның өте жақсы! 🌟';
  }

  function demoReply(text) {
    var t = text.toLowerCase().trim();
    var c = calc(t); if (c) return c;
    if (/^(сәлем|салем|сәлеметсіз|hello|hi|привет|қалайсың)/.test(t)) return 'Сәлем, досым! 👋 Мен — BALA BOT. Саған есеп шығаруға, тақырыпты түсіндіруге, жаңа тапсырма табуға көмектесемін. Не үйренгің келеді?';
    if (/рахмет|спасибо|thank/.test(t)) return 'Оқасы жоқ! 🤖💙 Сен өте ізденімпаз оқушысың. Тағы сұрағың болса — мен осындамын!';
    if (/жұмбақ/.test(t)) { var r = BW.pick(BW.riddles); return '🦉 Жұмбақ: ' + r.q + '\n\nОйлан да, жауабын жаз! (Жауабы: ||' + r.opts[r.a] + '|| — алдымен өзің ойлан 😉)'; }
    if (/тапсырма|жаттығу|ойын|не істей|скучно|жалық/.test(t)) {
      var u = BW.state.user, g = u && u.role === 'student' ? u.grade : 1;
      var cand = BW.topics.filter(function (x) { return x.grade === g && !BW.state.done[x.id]; });
      var tp = BW.pick(cand.length ? cand : BW.topics), gm = BW.pick(BW.games);
      return '🎯 Саған жаңа тапсырма ұсынамын:\n📖 «' + tp.title + '» (' + BW.subjectById[tp.subject].name + ', ' + tp.grade + '-сынып)\n🎮 Ойын: «' + gm.name + '»\n\nТөмендегі батырманы бас! [[#/lesson/' + tp.id + '|Сабақты ашу]] [[#/game/' + gm.id + '|Ойнау]]';
    }
    if (/қате|неге|түсінбедім|қиын/.test(t)) return 'Қате — үйренудің ең жақсы досы! 💪\n\n1️⃣ Тапсырманы қайта баяу оқы.\n2️⃣ Не белгілі, не белгісіз — соны анықта.\n3️⃣ Жауабыңды тексер: ол шартқа сай ма?\n\nСабақтағы «🔁 Қайта орындау» батырмасы арқылы қайталап көр. Мен саған сенемін! 🌟';
    if (/мақта|мадақ|жарайсың|мен жақсы/.test(t)) return BW.pick(['Сен — нағыз зерттеушісің! 🔭✨', 'Сенің еңбегің міндетті түрде жемісін береді! 🌱🌳', 'Әр сабақ сайын сен ақылдырақ болып келесің! 🧠💡']);
    if (/дауыс|оқып бер|тыңда/.test(t)) return 'Әр жауабымның астындағы 🔊 батырмасын бас — мен дауыстап оқып беремін!';
    var defs = [
      [/зат есім/, 'Зат есім — заттың атын білдіреді. Сұрақтары: кім? не? Мысалы: бала, кітап, мектеп. 📦'],
      [/сын есім/, 'Сын есім — заттың сынын, түсін, көлемін білдіреді. Сұрақтары: қандай? қай? Мысалы: әдемі, үлкен, қызыл. 🎨'],
      [/етістік/, 'Етістік — қимылды білдіреді. Сұрақтары: не істеді? не істейді? Мысалы: оқыды, жүгіреді. 🏃'],
      [/дауысты/, 'Дауысты дыбыстар ашық айтылады, кедергісіз шығады: а, ә, е, о, ө, ұ, ү, ы, і. 🗣️ Сөзде неше дауысты болса, сонша буын болады!'],
      [/буын/, 'Буын — сөздің бір дем шығарып айтылатын бөлігі. Мысалы: ба-ла (2 буын), мек-теп (2 буын), қа-лам (2 буын). 🧱'],
      [/көбейту/, 'Көбейту — бірдей қосылғыштарды қосудың қысқа жолы: 4 × 3 = 4 + 4 + 4 = 12. Көбейту кестесін әнмен жаттау оңай! ✖️'],
      [/бөлшек/, 'Бөлшек — бүтіннің бөлігі. Пиццаны 4 тең бөлікке бөлсек, бір бөлігі — 1/4. 🍕'],
      [/периметр/, 'Периметр — фигураның барлық қабырғаларының қосындысы. Тіктөртбұрыш: P = (a + b) × 2. 📐'],
      [/планета|күн жүйесі|ғарыш/, 'Күн жүйесінде 8 планета бар: Меркурий, Шолпан, Жер, Марс, Юпитер, Сатурн, Уран, Нептун. Жер — үшінші планета! 🪐 Ал Байқоңыр — Қазақстандағы ғарыш айлағы. 🚀'],
      [/фотосинтез|өсімдік/, 'Өсімдіктерге жарық, су, ауа және жылу қажет. Жапырақтар күн сәулесінен қорек жасайды — бұл фотосинтез деп аталады. 🌱☀️'],
      [/астана|елорда/, 'Қазақстанның елордасы — Астана қаласы. Ол — еліміздің жүрегі! 🏙️🇰🇿'],
      [/рәміз|ту|елтаңба|әнұран/, 'Қазақстанның мемлекеттік рәміздері: Ту, Елтаңба және Әнұран. Туымыз — көк түсті, ортасында алтын күн мен қалықтаған қыран. 🇰🇿'],
      [/абай/, 'Абай Құнанбайұлы — ұлы ақын, ойшыл. Ол «Қара сөздер» мен көптеген өлеңдер жазған. «Ғылым таппай мақтанба» — оның атақты өлеңі. 🖋️'],
      [/домбыра|күй|құрманғазы/, 'Домбыра — екі ішекті ұлттық аспап. Күй — сөзсіз аспаптық шығарма. Күй атасы — Құрманғазы, оның әйгілі күйі — «Адай». 🪕'],
      [/алгоритм|код|робот/, 'Алгоритм — мақсатқа жету үшін нақты қадамдар тізбегі. Мысалы, тіс жуу: 1) паста жақ 2) тазала 3) шай. Роботтар да алгоритм бойынша жұмыс істейді! 🤖'],
      [/english|ағылшын/, 'English is fun! 🇬🇧 Hello — сәлем, Thank you — рахмет, cat — мысық, apple — алма. Қай сөзді үйренгің келеді?'],
      [/түс|бояу/, 'Негізгі түстер: қызыл, сары, көк. Араластырсақ: қызыл + сары = қызғылт сары, көк + сары = жасыл, қызыл + көк = күлгін. 🎨'],
      [/мақал/, '«Еңбек етсең ерінбей, тояды қарның тіленбей» — еңбекқорлық туралы мақал. «Оқу — инемен құдық қазғандай» — оқу ұзақ еңбекті қажет етеді. 💬']
    ];
    for (var i = 0; i < defs.length; i++) if (defs[i][0].test(t)) return defs[i][1] + '\n\nТағы сұрағың бар ма? 😊';
    var words = t.split(/\s+/).filter(function (w) { return w.length > 3; });
    var hit = BW.topics.find(function (x) { var tt = x.title.toLowerCase(); return words.some(function (w) { return tt.indexOf(w.slice(0, Math.max(4, w.length - 2))) !== -1; }); });
    if (hit) {
      var facts = BW.theory[hit.subject];
      return hit.emoji + ' «' + hit.title + '» — ' + BW.subjectById[hit.subject].name + ', ' + hit.grade + '-сынып.\n\n💡 ' + facts[hit.n % facts.length] + '\n🎯 ' + hit.goal + '\n\nБұл тақырыпты сабақта сурет, анимация және ойын арқылы үйренейік! [[#/lesson/' + hit.id + '|Сабақты ашу]]';
    }
    return 'Қызық сұрақ! 🤔 Мен демо режимде жұмыс істеп тұрмын, сондықтан мына тақырыптарда жақсы көмектесемін:\n• Есеп: «7 × 8» немесе «45 + 27»\n• Қазақ тілі: зат есім, буын, дауысты дыбыс\n• Дүниетану, ғарыш, музыка, кодтау\n• «Жаңа тапсырма бер» немесе «Жұмбақ айт»\n\nҚайталап сұрап көр! 💙';
  }

  async function ask(text) {
    var ep = endpoint();
    if (ep) {
      try {
        var ctrl = new AbortController(); var to = setTimeout(function () { ctrl.abort(); }, 20000);
        var u = BW.state.user;
        var res = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
          body: JSON.stringify({ messages: history.slice(-10), grade: u && u.grade ? u.grade : null }) });
        clearTimeout(to);
        if (res.ok) { var data = await res.json(); if (data && typeof data.reply === 'string' && data.reply.trim()) return { text: data.reply, live: true }; }
      } catch (e) { /* демо режимге өтеміз */ }
    }
    await new Promise(function (r) { setTimeout(r, 500 + Math.random() * 500); });
    return { text: demoReply(text), live: false };
  }

  function fmt(text) {
    var h = esc(text);
    h = h.replace(/\|\|([^|]+)\|\|/g, '<span style="background:#1C2A4D;color:#1C2A4D;border-radius:6px;padding:0 4px;cursor:pointer" onclick="this.style.color=\'#fff\'" title="Жауапты көру үшін бас">$1</span>');
    h = h.replace(/\[\[(#\/[^|\]]+)\|([^\]]+)\]\]/g, '<a class="btn sm" style="margin:6px 6px 0 0" href="$1">$2</a>');
    return h;
  }

  function mount(root, full) {
    root.innerHTML = '<div class="chat-head"><img src="images/bala-bot.png" alt=""><div><b>BALA BOT</b><small id="bmode">' + (endpoint() ? '🟢 AI режимі' : '🟡 Демо режимі') + '</small></div>' + (full ? '' : '<button class="x" aria-label="Чатты жабу" data-x>✕</button>') + '</div>' +
      '<div class="chat-body" aria-live="polite"></div>' +
      '<div class="quick">' + ['🧮 7 × 8 қанша?', '📚 Зат есім деген не?', '🎯 Жаңа тапсырма бер', '🦉 Жұмбақ айт', '🪐 Планеталар туралы', '🌟 Мені мадақта'].map(function (q) { return '<button type="button">' + q + '</button>'; }).join('') + '</div>' +
      '<form class="chat-form"><label class="sr-only" for="bq' + (full ? 'f' : '') + '">Сұрағың</label><input class="input" id="bq' + (full ? 'f' : '') + '" maxlength="500" autocomplete="off" placeholder="Сұрағыңды жаз…"><button class="btn sm" aria-label="Жіберу">➤</button></form>';
    var body = root.querySelector('.chat-body'), form = root.querySelector('form'), input = form.querySelector('input');
    function add(text, who) {
      var m = document.createElement('div'); m.className = 'm ' + who; m.innerHTML = fmt(text);
      if (who === 'bot') { var sp = document.createElement('button'); sp.className = 'speak'; sp.type = 'button'; sp.textContent = '🔊 Тыңдау'; sp.onclick = function () { BW.speak(text.replace(/\[\[[^|]+\|([^\]]+)\]\]/g, '').replace(/\|\|[^|]+\|\|/g, '')); }; m.appendChild(document.createElement('br')); m.appendChild(sp); }
      body.appendChild(m); body.scrollTop = body.scrollHeight;
    }
    var u = BW.state.user;
    add('Сәлем' + (u ? ', ' + u.name.split(' ')[0] : '') + '! 👋 Мен — BALA BOT, сенің білім әлеміндегі досыңмын. Есеп шығаруға, тақырыпты түсіндіруге, жаңа тапсырма табуға көмектесемін. Сұрағыңды жаз!', 'bot');
    async function send(text) {
      text = String(text || '').trim().slice(0, 500); if (!text) return;
      add(text, 'me'); history.push({ role: 'user', content: text });
      BW.state.botQuestions++; var medals = BW.checkMedals(); BW.save();
      var ty = document.createElement('div'); ty.className = 'm bot typing'; ty.innerHTML = '<span></span><span></span><span></span>'; ty.setAttribute('aria-label', 'BALA BOT жазып жатыр'); body.appendChild(ty); body.scrollTop = body.scrollHeight;
      var r = await ask(text);
      ty.remove(); add(r.text, 'bot'); history.push({ role: 'assistant', content: r.text });
      var md = root.querySelector('#bmode'); if (md) md.textContent = r.live ? '🟢 AI режимі' : '🟡 Демо режимі';
      if (medals.length) BW.showMedals(medals);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; send(v); });
    root.querySelector('.quick').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) send(b.textContent.replace(/^\S+\s/, '')); });
    body.addEventListener('click', function (e) { if (e.target.closest('a') && !full) root.classList.remove('open'); });
    var x = root.querySelector('[data-x]'); if (x) x.onclick = function () { root.classList.remove('open'); BW.$('#botfab').focus(); };
    return input;
  }

  BW.initBot = function () {
    var fab = document.createElement('button');
    fab.className = 'bot-fab'; fab.id = 'botfab'; fab.setAttribute('aria-label', 'BALA BOT көмекшісін ашу');
    fab.innerHTML = '<img src="images/bala-bot.png" alt=""><span class="dot"></span>';
    var chat = document.createElement('section'); chat.className = 'chat'; chat.setAttribute('aria-label', 'BALA BOT чаты');
    document.body.appendChild(chat); document.body.appendChild(fab);
    var input = null;
    fab.onclick = function () {
      if (!input) input = mount(chat, false);
      chat.classList.toggle('open'); if (chat.classList.contains('open')) input.focus();
    };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && chat.classList.contains('open')) { chat.classList.remove('open'); fab.focus(); } });
  };

  BW.route('ai-tutor', function (v) {
    v.innerHTML = '<div class="wrap"><div class="page-hero" style="--c:#1F74C2;--c2:#6CC4FF"><div><div class="crumbs"><a href="#/">Басты бет</a> › BALA BOT</div><h1>🤖 BALA BOT — AI мұғалім</h1>' +
      '<p>Қазақ тілінде сөйлесетін ақылды робот. Есепті түсіндіреді, тақырыпты оңай айтады, жаңа тапсырма ұсынады және дауыстап оқиды.</p></div><img class="ph-img" src="images/bala-bot.png" alt="BALA BOT" style="border-radius:50%"></div>' +
      '<section class="chat full" id="fullchat" aria-label="BALA BOT толық чат"></section>' +
      '<p style="color:var(--muted);font-size:13px;margin-top:12px">🔐 AI кілті клиентке ешқашан берілмейді: сұрақ серверлік <code>api/chat</code> функциясы арқылы жіберіледі. Сервер қолжетімсіз болса, демо режимі автоматты түрде қосылады.</p></div>';
    var inp = mount(BW.$('#fullchat', v), true);
    var q = BW.query.q; if (q) { inp.value = q; }
  });
})();
