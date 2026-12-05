# ABAI AI — «Абаймен сөйлес, ойлан, ізден, үйрен!»

5–11 сынып оқушыларына арналған **қазақ тілі мен әдебиеті** бойынша толыққанды цифрлық білім беру платформасы.
Басты кейіпкер — тіркелген тарихи суретке негізделген **сөйлейтін 3D Абай**.

## Жылдам іске қосу

```bash
cd abai-ai
cp .env.example .env      # қажет болса кілттерді толтырыңыз (міндетті емес)
npm install
npm run dev               # frontend: http://localhost:5173  ·  API: http://localhost:8787
```

Кілтсіз де толық жұмыс істейді: AI сұхбат **офлайн білім қоры** режимінде жауап береді,
деректер браузердің `localStorage`-ында сақталады, дауыс — браузердің Speech API-і арқылы.

Production: `npm run build && npm start` (Express `dist/` папкасын және `/api`-ді бір портта береді).

**Демо:** «Кіру» бетінде «Демо мұғалім кабинетін ашу» батырмасы 6 оқушысы, нәтижелері мен тапсырмалары бар сынып құрады
(мұғалім: `mugalim@demo.kz`, оқушылар: `oqushy1@demo.kz` … `oqushy6@demo.kz`, құпиясөз: `demo123`).

## Технологиялар

| Қабат | Технология |
|---|---|
| Frontend | React 18 + TypeScript + Vite, React Router |
| Дизайн | Tailwind CSS (Dark Navy / Deep Blue / Gold / Ivory), қазақы ою-өрнек SVG, Framer Motion, Lucide React |
| 3D | Three.js + React Three Fiber + drei (GLSL шейдер: ерін синхроны, көз жыпылықтауы, бас қимылы) |
| Backend | Node.js + Express (`server/`) |
| Дерекқор / Auth | Supabase (PostgreSQL + Supabase Auth) немесе localStorage (демо) |
| AI | Anthropic Claude API (`@anthropic-ai/sdk`), кілт **тек серверде** |
| Дауыс | STT: Web Speech API (kk-KZ) / `/api/stt` адаптері · TTS: `/api/tts` адаптері / speechSynthesis |

## Жоба құрылымы

```
abai-ai/
├── index.html, vite.config.ts, tailwind.config.js, tsconfig.json
├── .env.example                 # барлық баптаулар
├── public/
│   ├── abai-portrait.jpg        # 3D бастың текстурасы (тіркелген суреттен)
│   └── models/                  # abai.glb осында қойылса — автоматты қосылады
├── shared/abai-corpus.json      # ТЕКСЕРІЛГЕН дәйексөздер мен деректер (сервер + клиент)
├── server/
│   ├── index.js                 # Express: /api/health, /api/chat, /api/feedback, /api/tts, /api/stt
│   ├── ai.js                    # Claude интеграциясы (JSON schema, refusal fallback)
│   ├── prompt.js                # Абай рөлі, сыныпқа бейімдеу, дәйексөз ережесі
│   ├── fallback.js              # Офлайн білім қоры және эссе талдауы
│   ├── voice.js                 # TTS/STT провайдер адаптері
│   └── corpus.js
├── supabase/schema.sql          # Кестелер, триггер, RPC, Row Level Security
└── src/
    ├── main.tsx, App.tsx, index.css
    ├── context/                 # AuthContext (ұпай, жетістік), ToastContext
    ├── lib/                     # backend.ts (Local/Supabase), api.ts, speech.ts, grading.ts, kazakh.ts, achievements.ts …
    ├── components/
    │   ├── abai/                # AbaiAvatar, PortraitHead (шейдер), GLBHead, avatarStore
    │   ├── test/                # QuestionView (6 түр), TestRunner (уақыт, бағалау, сақтау)
    │   ├── layout/              # Header (мобильді мәзір), Footer, nav
    │   └── ui/, BarChart, TestBuilder, FeedbackView, QuoteBlock
    ├── data/                    # 45 қара сөз, өлеңдер, өмірбаян, әдебиет, тіл, терминдер,
    │                            # 5–11 сынып бағдарламасы (28 сабақ), тесттер, викторина, мұражай, мәтіндер
    └── pages/                   # 25 бет (төменде)
```

## Бөлімдер (маршруттар)

| Бөлім | URL |
|---|---|
| Басты бет | `/` |
| Абаймен сұхбат (3D, микрофон, мәтін) | `/suhbat` |
| 45 қара сөз | `/qara-sozder`, `/qara-sozder/:n` |
| Абай өлеңдері | `/olender`, `/olender/:id` |
| Өмірбаяны | `/omirbayan` |
| Қазақ әдебиеті | `/adebiet` |
| Қазақ тілі (ереже + жаттығу) | `/til` |
| Әдеби терминдер сөздігі | `/sozdik` |
| Интерактивті тест | `/test`, `/test/:id` |
| Викторина | `/viktorina` |
| Шығармашылық шеберхана | `/shygarmashylyq` |
| Эссе жазу | `/esse` |
| Өлең талдау (буын, ұйқас) | `/olen-taldau` |
| Мәтінмен жұмыс | `/matin` |
| Әдеби мұражай | `/muzey` |
| 5–11 сынып бағдарламасы, сабақ | `/synyp/:grade`, `/sabaq/:id` |
| Оқушы кабинеті | `/kabinet` |
| Мұғалім кабинеті | `/mugalim` |
| Жетістіктер | `/jetistikter` |
| Кіру / тіркелу | `/kiru` |

Әр сабақта: мақсат → теория → түсіндірме → мысалдар → интерактивті тапсырма → тест → шығармашылық жұмыс (AI бағалау) → бағалау дескрипторлары.

Тест түрлері: бір дұрыс жауап, бірнеше дұрыс жауап, сәйкестендіру, бос орын толтыру, дұрыс/бұрыс, мәтінді талдау (кілт ұғымдар + сөз саны), уақытпен тест. Бағалау автоматты, нәтиже дерекқорға сақталады.

## AI сұхбат және дәйексөз қауіпсіздігі

* `ANTHROPIC_API_KEY` тек `.env`-те (серверде). Frontend кілтті ешқашан көрмейді, тек `/api/chat`-қа жүгінеді.
* Модель Абайдың сөзін **өзі жазбайды**: ол `shared/abai-corpus.json` ішіндегі тексерілген дәйексөздердің тек ID-ін қайтарады,
  сервер түпнұсқа мәтінді қордан алып қосады. Интерфейсте «Түпнұсқа дәйексөз» (алтын жиек) және «AI түсіндірмесі» бөлек көрсетіледі.
* Жауап деңгейі сыныпқа бейімделеді: 5–6 — қарапайым, 7–8 — орташа, 9–11 — терең талдау.
* Кілт болмаса немесе API қолжетімсіз болса — `server/fallback.js` офлайн білім қоры жауап береді.
* Жаңа дәйексөз қосу: `shared/abai-corpus.json`-ға академиялық толық жинақпен салыстырып қосыңыз.

## Supabase қосу

1. supabase.com-да жоба ашыңыз.
2. SQL Editor-да `supabase/schema.sql` файлын толық орындаңыз (кестелер, RLS, `join_class` және `add_student_by_email` функциялары).
3. `.env`: `VITE_SUPABASE_URL` және `VITE_SUPABASE_ANON_KEY` (anon кілт — жария кілт, RLS қорғайды).
4. `npm run dev` — платформа автоматты түрде Supabase режиміне ауысады.

## Дауыс (STT / TTS)

* Әдепкі: браузердің Web Speech API (Chrome/Edge — `kk-KZ` тану; TTS қазақ дауысы болмаса орыс дауысы қолданылады).
* Сыртқы сервис: `.env`-те `TTS_API_URL`/`TTS_API_KEY` (POST `{text, lang, voice}` → аудио) және `STT_API_URL`/`STT_API_KEY`
  (multipart аудио → `{text}`) беріңіз. Басқа форматтағы провайдер үшін `server/voice.js`-ті бейімдеңіз.
* Қазір дыбыс (TTS) өшірулі: Абай жауапты мәтінмен береді, 3D бейне ерін анимациясымен «сөйлейді». Қайта қосу үшін `src/lib/speech.ts` ішіндегі `speak()` функциясын қалпына келтіріңіз.

## 3D модель (GLB/GLTF)

* Әдепкі placeholder: тіркелген суреттен жасалған көлемді 3D бас (шейдер жақты төмен түсіреді, көзді жыпылықтатады, басты қозғайды).
* Нақты модель: `public/models/abai.glb` ретінде қойыңыз немесе сұхбат бетіндегі 📦 батырмасымен жүктеңіз.
  Морф-таргеттер: `jawOpen` / `mouthOpen` / `viseme_aa` (ерін), `eyeBlinkLeft` / `eyeBlinkRight` (көз), `Head` сүйегі (бас) — ARKit / Ready Player Me стандарты.

## Тексеру

```bash
npm run typecheck   # TypeScript
npm run build       # production жинағы
```
