# BIOGENIUS AI

**Білім · Зертте · Тәжірибе жаса · Дәлелде.**
A digital biology learning platform in Kazakh for grades 7–11 and their teachers.

It runs **without any external service**: in demo mode all data lives in the browser's `localStorage`, and the AI teacher answers from the platform's own content. Each connected service is labelled honestly in the UI ("ДЕМО РЕЖИМ" badge in the header, notices on the AI page and in Settings → «Қызметтер күйі»).

---

## Quick start

```bash
cd biogenius-ai
npm install
npm run dev          # http://localhost:3000
```

Demo accounts (password `demo123`), or use the one-click buttons on `/login`:

| Role | Email |
|---|---|
| Student | `alihan@demo.kz` (also `aidana@`, `nursultan@`, `dana@`, `erasyl@`, `tomiris@`) |
| Teacher | `teacher@demo.kz` |
| Admin | `admin@demo.kz` |

Demo class: **8 «А» сыныбы**, join code **BIO8A1**. *Settings → Демоны қалпына келтіру* resets everything.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | TypeScript check (`tsc --noEmit`) |
| `npm test` | Unit tests (Node test runner): genetics, quiz grading, points/levels, simulations, content integrity, demo AI |
| `bash scripts/test-db.sh` | Applies the migration to a throwaway local PostgreSQL and runs the RLS tests (`supabase/tests/rls_test.sql`) |

## Environment variables (`.env.example`)

| Variable | Where it is read | Without it |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser (public anon key, protected by RLS) | demo mode, `localStorage` |
| `ANTHROPIC_API_KEY` | **server only** (`app/api/ai/route.ts`) | demo assistant from built-in content |
| `ANTHROPIC_MODEL` | server | `claude-opus-5-5` |

No secret is ever bundled into client code: the AI key is only used inside the `/api/ai` route handler.

## Connecting Supabase

1. Create a project at supabase.com.
2. Run `supabase/migrations/0001_init.sql` (SQL editor, or `supabase link --project-ref <ref> && supabase db push`). It creates 17 tables, helper functions, triggers, the `join_class` / `add_student_by_email` RPCs and **RLS policies on every table**.
3. Auth → Providers → Email: enable sign-up; for classroom use you may disable email confirmation.
4. Put the URL and anon key into `.env.local` and restart. The header badge disappears and data is stored in Supabase.
5. Make the first admin in SQL: `update profiles set role = 'admin' where email = '…';` (sign-up can only create `student` or `teacher`; a trigger blocks users from changing their own role).

Security model (enforced in the database, not just the UI):
- students read and write only their own progress; teachers read progress only of students in their classes; admins see everything;
- `student_points` has `unique(user_id, source_key)` (one reward per lesson/quiz/lab/challenge/research) and a check constraint fixing the point value per source (10/20/30/40/100);
- submissions can only be graded by the class teacher; students cannot set their own score.

## Connecting the AI teacher

Set `ANTHROPIC_API_KEY` on the server (e.g. in Vercel project settings) and redeploy. `GET /api/health` and Settings show `ai: live`. The route validates input with Zod, keeps the last 20 messages, adapts explanations to the selected grade, and has a simple per-IP rate limit.

## Features

| Module | What works |
|---|---|
| **Dashboard** | progress ring, level bar, daily challenge (+40, once per day), recommended lessons, assignments (with homework submission), join class by code, activity, achievements |
| **BIO AI мұғалім** | chat with history, grade level, quick prompts, practice questions with hidden answers, «ask AI» links from lessons/quiz review/atlas |
| **BIO CLASS** | grades 7–11, 58 topics: objectives, theory, key terms, facts, flashcards, topic test; completing a lesson gives +10; teachers can edit topics |
| **HUMAN 360** | interactive 3D body (React Three Fiber) with 10 systems, X-ray mode, 2D fallback without WebGL, mini-tests |
| **BIO LAB** | 7 simulations (microscope, cell structure, photosynthesis, osmosis, enzymes, heart rate, yeast respiration): parameters → data table → chart → conclusion → report (+30), CSV export |
| **GENETIC CODE** | 3D DNA, complement/transcription/translation with codon table, point mutations, Punnett square up to 3 genes, probability calculator, Hardy–Weinberg, pedigree problems, Mendel's data and simulation, karyotype |
| **ECO WORLD** | drag-and-drop food chain (click also works) with validation, food web, predator–prey simulator, natural zones, Red Book, Kazakhstan ecological problems (+40 each), nature reserves |
| **MICRO WORLD** | clickable diagrams: animal/plant cell, bacterium, virus, protists, fungi, tissues, neuron |
| **BIO QUEST** | 5 games × 3 levels, sequential unlocking, ≥ 2/3 correct to pass, +40 per level, badges |
| **BIO QUIZ** | question bank filtered by grade/topic/type, 6 question types (multiple choice, true/false, matching, image, fill-in, short answer), timer, review with explanations, teacher quizzes, history |
| **BIO ATLAS** | 28 entries, search, categories, figures, links to lessons |
| **BIO RESEARCH** | project editor (question → hypothesis → methods → data → results → conclusion) with Zod validation, data chart, slideshow mode, completion +100 |
| **BIO PROGRESS** | points over time, points by source, results by topic, weak topics, achievements, levels, points history |
| **Мұғалім кабинеті** | classes with join codes, students (add/remove, detail view), assignments (lesson/quiz/homework) with completion counts, quiz builder (own questions + bank), grading submissions, class statistics, topic editor and custom topics, CSV export |
| **Параметрлер** | profile (Zod), interface language kk/ru/en, service status, join class, demo reset, admin role management |

BIO POINTS: lesson 10 · quiz 20 · lab 30 · challenge/quest 40 · research 100. Levels: BIO STARTER (0) → EXPLORER (150) → EXPERT (400) → GENIUS (800) → MASTER (1500). Each reward has a unique key, so repeating an activity never pays twice.

Localization: `lib/i18n.ts` holds the kk/ru/en dictionary for navigation and UI chrome. Learning content is currently Kazakh only.

## Project structure

```
app/                 routes (App Router); (auth) = login/register, (app) = protected modules; api/ai, api/health
components/          UI kit, app shell, quiz runner, SVG figures, labs/, teacher/, three/ (3D)
data/                curriculum (58 topics), question bank, anatomy, atlas, eco, quests, labs, micro
lib/                 store (local-first state + Supabase sync), points, quiz grading, genetics, sims, i18n, validation, supabase/
supabase/            config.toml, migrations/0001_init.sql, tests/rls_test.sql
scripts/test-db.sh   local migration + RLS test
tests/               unit tests
```

## Functional testing checklist

**Auth & roles**
- [ ] Opening `/dashboard` while logged out redirects to `/login?next=/dashboard`
- [ ] Demo buttons log in as student / teacher / admin; register creates a new account; wrong password shows an error
- [ ] A student opening `/teacher` sees «Қол жеткізу шектелген»; the teacher menu item is hidden for students

**Student flow**
- [ ] Dashboard: change grade, open the daily challenge and answer it (+40 once, second attempt says already received)
- [ ] Join class with code `BIO8A1` (new student) → class assignments appear
- [ ] BIO CLASS → open a lesson → «Сабақты аяқтадым» (+10, toast) → button becomes «Сабақ аяқталды»; refresh keeps it
- [ ] Lesson test → results with explanations → «BIO AI-дан сұрау» opens chat with the question prefilled
- [ ] BIO QUIZ: choose types/count/timer → start → timer counts down and auto-submits at 0; history updates
- [ ] BIO LAB: each of 7 labs → record ≥ 3 rows → chart appears → conclusion < 20 chars shows an error → valid submit gives +30 once; CSV downloads
- [ ] GENETIC CODE: AaBb × AaBb gives 9 : 3 : 3 : 1; invalid genotype «Ab» shows an error; mutation button highlights the changed base
- [ ] ECO WORLD: drag (or click) Бетеге → Сарышұнақ → Сұр жылан → Дала қыраны → «Тексеру» shows «Тамаша!»; wrong order highlights the broken link
- [ ] HUMAN 360: click organs on the 3D model and the chips; X-ray toggle; mini-test records a result
- [ ] BIO QUEST: level 2 is locked until level 1 is passed with ≥ 2/3
- [ ] BIO RESEARCH: save draft with empty title shows validation; complete with ≥ 2 data rows (+100); presentation navigates with ← →, Esc closes
- [ ] BIO ATLAS: search «митохондрия», filter category, open entry, URL `?entry=` opens it directly
- [ ] BIO PROGRESS: charts and points history reflect the actions above
- [ ] AI chat: in demo mode the «Демо-ассистент» badge and notice are shown; «Тазалау» clears history

**Teacher flow** (`teacher@demo.kz`)
- [ ] Create class → join code shown and copyable; delete class asks for confirmation
- [ ] Students tab: add existing student by email; add new one with name (demo); remove; open detail modal; CSV export
- [ ] Assignments: create lesson / quiz / homework (validation for missing topic/quiz) → appear for students; done counter updates
- [ ] Quiz builder: add multiple-choice/true-false/short questions, add from bank, reorder, save; preview via BIO QUIZ
- [ ] Submissions: grade a homework (0–100 + feedback) → student sees the score on the dashboard
- [ ] Statistics: switch metric, weak topics list; Topics: edit a built-in topic from the lesson page, add/delete a custom topic

**Admin**
- [ ] Settings shows the role table; changing a role takes effect; own role cannot be changed

**Responsiveness & resilience**
- [ ] At 390 px wide: sidebar becomes a drawer, no horizontal scrolling
- [ ] With WebGL disabled the 3D views fall back to 2D diagrams
- [ ] Settings → language switch translates navigation (kk/ru/en)

## Still to configure externally

- Supabase project + running the migration (otherwise demo mode). The sync layer has not yet been run against a live Supabase project; the schema and RLS were verified on local PostgreSQL with `scripts/test-db.sh`.
- `ANTHROPIC_API_KEY` on the server (otherwise the demo assistant).
- Russian/English translation of the learning content (UI dictionary is in place).
