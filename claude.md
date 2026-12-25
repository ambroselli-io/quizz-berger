# Context

Political quiz for the 2022 French presidential election. Users answer questions across topics (agriculture, health, etc.). Real candidates took the same quiz. An algorithm compares answers: exact match = 5 points, close = fewer, nothing in common = 0. This reveals unexpected political affinities.

Goal: show people that politics isn't black and white — make them relax, make them think.

# Architecture

- **App**: `app-tanstack/` — React 19 + TanStack Start (TanStack Router, SSR) + Vite + Tailwind CSS v4 + Zustand + shadcn/Radix UI. File-based routes in `src/routes/` (thin: `loader`/`head()`/`notFound()`); page components in `src/pages/`. Per-page SEO meta via each route's `head()` + the `seoHead()` helper in `src/utils/seo-head.ts`. Router API is accessed through the compat shim `src/lib/router.tsx` (`Link`/`useNavigate`/`useParams`). Prod is served by `server.mjs` (Express adapter over the `dist/server/server.js` web-fetch handler). Every 301 lives in `src/utils/redirects.mjs` (plain JS, loaded by `server.mjs`), which also folds trailing and duplicate slashes: a URL that was once in the sitemap must redirect, never 404. `src/routeTree.gen.ts` is generated (gitignored) by the Vite plugin / `tsr generate`.
- **Main bundle**: every route's `head()`, the root layout and the Home page ship in the main JS bundle of every page; loaders and page components are split per route (`codeSplittingOptions` in `vite.config.ts`). Keep `head()` light: it may import `utils/seo-light.ts`, `utils/quizz.ts` and `utils/seo-head.ts` only, anything heavier (`utils/seo.ts`, which carries every candidate's answers, `utils/parties`, `utils/candidacies`, content JSON, articles) is computed in the loader and read from `loaderData`. `utils/seo-light.ts` holds everything of `utils/seo.ts` except the answers, from `src/content/candidates-light.json` (generated, see Adding a candidate); `utils/seo.ts` re-exports it and adds the answers back. The quiz JSON is in the main bundle too, but without the "en savoir plus" texts: `vite-plugin-quizz-help.ts` strips `help`/`helpUrl` from every import of `quizz-2027.json`, and serves them through `quizz-2027.json?help`, imported only by `utils/quizz-help.ts` (`getQuestionHelp()`) from page components. Never read `question.help` in the app: it is always undefined there. JS/CSS assets get a `.gz` twin at build time (`scripts/precompress-assets.ts`) that nginx serves with `gzip_static on`.
- **API**: `api-express/` — Express, JWT cookies, CORS, Postgres via Prisma (user answers stored in `Answer` table, keyed by `themeId` + `questionId`; `Answer.importance` is how much the question matters to the user, 0 not important, 1 normal, 2 important, 3 essential, set via `POST /answer` or `PUT /answer/important`; it is the weight of the question in the "Selon mes priorités" ranking of the results page. `Answer.isImportant` is the older star, still sent by the mobile app: the API keeps it equal to `importance >= 2`, and it feeds its own podium on the results page)
- **Mobile**: `expo/` — Expo / React Native version. Questions are **fetched from the API at launch** (`GET /quizz/version`, then `GET /quizz` when the hash changed) and cached in AsyncStorage, so a new question reaches installed apps without an App Store release. `expo/src/shared/quizz-2027.json` is still bundled as the first-launch and offline fallback, and `expo/src/shared/__tests__/shared-data.test.ts` fails if it drifts from the API copy.
- **Shared code**: duplicated in `app-tanstack/src/shared/`, `api-express/src/shared/` AND `expo/src/shared/` (no sync script — manual copy-paste between the three)
- **Candidates data**: `api-express/src/shared/candidates-answers.json` is the source of truth for candidate answers (static JSON, not DB). Text files in `api-express/src/shared/candidates-answers/*.txt` are human-readable versions. When updating candidates, edit the JSON and copy to `app-tanstack/src/shared/` and `expo/src/shared/`. Then run `cd app-tanstack && npm run generate-candidates-light`: it moves the "positions mises à jour le" date (home page + `dateModified`) in `src/content/candidates-answers-meta.json`, and `utils/seo-light.test.ts` fails until you do.
- **Candidate pictures**: PNGs in `app-tanstack/public/candidates/{slug}.png`, plus a 100px copy in `expo/assets/candidates/` registered in `expo/src/utils/candidateImages.ts`. When no free portrait exists (Commons has none), leave `picture: ""` in the JSON — the UI falls back to the candidate's colour dot rather than showing someone else's face. To generate: fetch portrait from Wikipedia API (`action=query&prop=pageimages&pithumbsize=800`), remove background with `rembg` (`pip install "rembg[cpu]"`), resize to max 800px, save as PNG.

# Conventions

- French UI strings, English code/comments
- Tailwind mobile-first, `max-lg:` for mobile overrides
- Path alias: `@app` → `app-tanstack/src` (tsconfig + vite)
- Image CDN: `https://quizz-du-berger-og.cellar-c2.services.clever-cloud.com/`
- API host: dev = `localhost:5179`, prod = `api.quizz-du-berger.com`

# Dev

- App: `cd app-tanstack && npm run dev` (port 5178)
- API: `cd api-express && npm run dev` (port 5179)
- Type check: `cd app-tanstack && npm run typecheck` (runs `tsr generate` then `tsc -b` — needed because `routeTree.gen.ts` is gitignored)
- Build: `cd app-tanstack && npm run build` (generates sitemap, then `vite build` → `dist/`)
- API tests: `cd api-express && npm test` (vitest + supertest against a real local Postgres `quizz_du_berger_test`, truncated before each test; the setup refuses any `DATABASE_URL` not ending in `_test`). New DB: `createdb quizz_du_berger_test && DATABASE_URL=postgresql://postgres@localhost/quizz_du_berger_test npx prisma migrate deploy`. CI runs them against a Postgres service before deploying. The Express app lives in `src/app.ts`; `src/index.ts` only starts it.
- Mobile tests: `cd expo && npm test` (Jest + React Native Testing Library, no emulator needed) and `npm run ts:check`. `npm test` also gates the `build-*` / `build-and-upload:*` scripts.

# Polls (sondages)

`app-tanstack/src/content/sondages-2027.json` is **generated**, not hand-written. `npm run fetch-sondages` (`scripts/fetch-sondages.ts`) downloads the MieuxVoter open dataset (`github.com/MieuxVoter/presidentielle2027`, MIT), and writes monthly first-round averages per candidate, the last 12 polls, a `ranking` (every first-round hypothesis of the last 45 days, averaged) and the `secondRound` duels of the same window. The page title targets "sondage présidentielle 2027" (368k searches/month, Nov 2026) and carries the date of the last poll, so a stale dataset shows in the SERP. The local routine `/routines sondages` (`.claude/commands/sondages.md`, also a button in the Pilotage app) runs it every day and opens a draft PR when a new poll landed; there is no GitHub workflow for it any more.

MieuxVoter lags by a few days. `src/content/sondages-extra.json` holds the voting-intention polls published since (same shape, plus `source` and `notice`), merged by the script and dropped automatically once upstream carries the same institut + end date + round. To fill it: list the "IV" notices on `commission-des-sondages.fr/notices/` (the notice proves the poll exists; it rarely holds the results), take the figures from the publication (often a chart image), then `npm run fetch-sondages`.

It feeds `/sondages-presidentielle-2027` (SVG timeline, no chart library) and the "dans les sondages" block on every `/candidat/{slug}`. Candidates the institutes never test are listed explicitly — that is deliberate, it answers the "sondage {candidat}" searches for Branco, Asselineau and the others.

# Candidate proximity

`app-tanstack/src/utils/proximity.ts` ranks every candidate against every other one, reusing `question.scores`. The matrix is asymmetric on purpose (it is authored as "user answer" × "candidate answer"), so a pair averages both directions to stay symmetric. Ties break on identical answers, then alphabetically, never on file order.

It powers the "candidats les plus proches" section of `/candidat/{slug}` **and the figures inside the `{candidat}-droite-ou-gauche` blog articles**, which call `proximityListHtml()`, `proximityLinkHtml()`, `furthestLinksHtml()`, `proximityPercent()`, `proximitySameAnswers()` and `proximityRank()` from their template strings. Adding a question or a candidate therefore updates those articles by itself.

**Never write a proximity figure as a literal in an article** — `src/content/articles/proximity-figures.test.ts` fails if one appears. Party labels next to a name come from `getCandidateParty()` in `utils/seo-light.ts`; add new candidates there, leaving the value empty when the affiliation is unclear.

What still needs a human when the question set changes: sentences that count over a theme ("sur les onze questions de sécurité, neuf réponses identiques"), and prose whose argument depends on a figure. Grep the positioning articles for those and recount.

# Sourced positions

`app-tanstack/src/content/candidate-sources/{slug}.json` holds, per candidate, the public evidence behind their answers (programme, vote, interview, declaration: URL, outlet, date, verbatim quote), and `unsourced` for questions searched in vain. Shown under each answer on `/candidat/{slug}` and on `/question-politique/{slug}` (through the `getQuestionSources` server function, so a page only gets one question's sources). `utils/candidate-sources.test.ts` fails when a file's `answerIndex` disagrees with `candidates-answers.json`: a source never sits under an answer it does not support.

Protocol: `.claude/commands/sourcer-candidat.md`. A research run records a changed answer as `previousAnswerIndex`; `npx tsx scripts/apply-sourced-answers.ts` copies those to the 3 `candidates-answers.json`. Sourced on 2026-11-30: the 13 main declared candidates.

# Open data (data.gouv.fr)

Five datasets under the organisation "Le Quizz du Berger", Licence Ouverte 2.0: positions + sources, candidacies, proximity, polls, quiz + score matrix. `scripts/export-open-data.ts` writes `app-tanstack/open-data/` (gitignored), `scripts/publish-open-data.ts` uploads it, replacing files in place thanks to the ids in `scripts/open-data-datasets.json` (keep it committed). Key: `DATAGOUV_API_KEY` in `app-tanstack/.env`. Weekly refresh: `/routines opendata` (`.claude/commands/open-data.md`). The site links to the datasets from `src/content/open-data.ts`.

# Who is a candidate (in / out)

`app-tanstack/src/content/candidacies.ts` is the tracker of the race itself: one entry per person
of the roster, with a status (`declared` / `withdrawn` / `potential`), the dated events that got
them there, a quote and **at least one press link per event** — the test refuses an undated or
unsourced event. `utils/candidacies.ts` derives the month-by-month timeline, the counts and the
join with `candidateSlugMap`.

Pages: `/qui-est-candidat-2027` (vertical timeline by month, one dot per entry and per exit) and
`/candidature/{slug}` (the history of one candidacy, with its sources). Deliberately outside
`/blog`: these pages get updated in place as the campaign moves, articles do not.

`candidates-answers.json` carries only `withdrawn` / `withdrawnAt` (the three apps share it); the
editorial detail stays in the app. **The two must agree** — `utils/candidacies.test.ts` compares
them, and also fails when a candidate of the quiz has no entry in the tracker. Someone who gave up
keeps their answers in the quiz: comparing yourself to them is still useful, they just get an
"OUT" tag.

French forces `feminine: true` on the entry ("candidate", "elle a renoncé"): a first name does not
tell you, so it is authored.

## Adding a candidate

1. One entry in **all 3** `candidates-answers.json`, with an `answerIndex` for **every** question — a missing answer counts as "did not answer" and drags the score down silently.
2. A picture (see Architecture), or `picture: ""` when no free portrait exists, then `cd app-tanstack && npm run generate-candidate-thumbs` (112px WebP in `public/candidates/thumbs/`, used by every avatar list; the PNG is up to 800 KB) — `utils/seo-light.test.ts` fails without it.
3. A party label in `partyBySlug` (`utils/seo-light.ts`), and their slug in the right party of `content/parties.ts` when it has an entry there.
4. An entry in `content/candidacies.ts` — `utils/candidacies.test.ts` fails without it.
5. The `.txt` export: write the first line by hand (party + factual role), then `node api-express/scripts/extract-all-answers.js`.
6. `cd app-tanstack && npm run generate-candidates-light` (name, picture and colour without the answers, for the main bundle) — `utils/seo-light.test.ts` fails when it is stale.
7. `npx vitest run -u`, then read the `Result.test.tsx.snap` diff: the newcomer should land where their answers say, and everyone else should move by a point or two at most.

# Blog articles

One file per article in `app-tanstack/src/content/articles/{slug}.ts`, each exporting `article: Article` (type in `app-tanstack/src/types/article.ts`). `articles/index.ts` imports them all and exports the `articles` array, newest first.

To add one: create `{slug}.ts`, then add the import line and the array entry in `index.ts`. The file name must equal the `slug` field — it is the `/blog/{slug}` URL, and the sitemap is generated from the array. `.claude/commands/draft-blog-post.md` holds the full editorial process.

# Modifying a question

Quiz questions live in `quizz-2027.json`, **duplicated in 3 places** (no sync script):
- `api-express/src/shared/quizz-2027.json`
- `app-tanstack/src/shared/quizz-2027.json`
- `expo/src/shared/quizz-2027.json`

Question shape: `{ _id, fr, help?, helpUrl?, answers: string[], scores: number[][] }`. `help` is a neutral 2-4 sentence context text (why the question is asked, current law, a dated figure, both sides), never a URL; `helpUrl` is one link, a precise French Wikipedia page checked with the API (not missing, not a disambiguation, not an off-topic redirect) or an official page. **Invariant: `scores.length === answers.length` AND every `scores[i].length === answers.length`** — the scoring algorithm in `*/shared/utils/score.ts` indexes `question.scores[answer.answerIndex]` and will silently break otherwise.

Type definitions are also duplicated, not shared: `api-express/src/types/quizz.ts`, `app-tanstack/src/types/quizz.ts`, `expo/src/types/quizz.ts`.

**Any change to the question set breaks two snapshot tests on purpose** — they exist to force an explicit acknowledgement:
- `app-tanstack/src/pages/__snapshots__/Themes.test.tsx.snap` — per-theme question counts.
- `app-tanstack/src/pages/__snapshots__/Result.test.tsx.snap` — candidate percentages, recomputed over the new question set.

CI (`.github/workflows/deploy.yml`) runs `npm test` before deploying, so stale snapshots block production. After any change below: `cd app-tanstack && npx vitest run -u`, then read the `.snap` diff and confirm it matches what you changed (one theme's count moved by the expected amount; percentages shifted a few points; the pinned candidate still at 100%). A larger diff means the data is wrong — usually a non-square `scores` matrix or a missing/incorrect candidate `answerIndex`. Commit the `.snap` files with the change.

## Adding a question

**One axis per question.** Before writing the `answers[]`, write down in one sentence what single thing the answer index measures (e.g. "how much to increase effectifs/moyens"). If a candidate's real-world position varies independently along a second dimension — which financing mechanism, a legal/status question, an organizational choice — that's a different axis and does not belong in the same answer list. Folding several axes into one question (e.g. "financing technique" + "volunteer status" + "how much") produces answer options that aren't comparable to each other and a candidate mapping nobody can follow. This has gone wrong more than once on this repo — treat it as a hard requirement, not a style preference.

1. Add the entry inside the right theme's `questions[]` in **all 3** `quizz-2027.json` files.
2. For each candidate in **all 3** `candidates-answers.json` files: add `{ themeId, questionId, answerIndex }` to their `answers[]` (otherwise the candidate is considered as not having answered).
3. Regenerate `api-express/src/shared/candidates-answers/*.txt` via `node api-express/scripts/extract-all-answers.js` (human-readable export, optional but keep it in sync).
4. Add its slug to `app-tanstack/src/content/public-question-slugs.json` (`utils/redirects.test.ts` fails otherwise).
5. If it's a "hot topic" question that should have its own SEO page: add an entry in `hotTopicSlugs` in `app-tanstack/src/utils/seo-light.ts` (maps `_id` → `{ slug, seoTitle }`).
6. Regenerate the sitemap: `npx tsx app-tanstack/scripts/generate-sitemap.ts`.
7. Question/theme/candidate counts shown in marketing copy are derived dynamically: `quizzQuestionsCount` and `quizzThemesCount` from `app-tanstack/src/utils/quizz.ts`, `candidatesCount` from `app-tanstack/src/utils/seo-light.ts` (also re-exported by `utils/seo.ts`). Use those when adding new copy — don't hard-code numbers.

## Removing a question

1. Delete the entry in **all 3** `quizz-2027.json`.
2. Delete the matching `{ questionId }` entries in **all 3** `candidates-answers.json` for every candidate.
3. Regenerate the `.txt` candidate files.
4. Remove the `_id` from `hotTopicSlugs` in `app-tanstack/src/utils/seo-light.ts` if it was there.
5. Regenerate sitemap.
6. Orphaned user answers remain in the Prisma `Answer` table (keyed by `questionId`) — harmless but consider a cleanup script if the volume matters.
7. The slug-based `/question-politique/{slug}` (SEO) must not 404: add a 301 in `app-tanstack/src/utils/redirects.mjs` to the theme page (or to the question that replaces it). `utils/redirects.test.ts` fails until you do. The app route `/question/{themeId}/{questionId}` becomes 404 — acceptable for old shares.

**Rewording a question changes its slug** (derived from `fr` unless `hotTopicSlugs` pins it): add a 301 from the old `/question-politique/{slug}` to the new one in `redirects.mjs`, and add the new slug to `public-question-slugs.json`. Never remove a slug from that list: an old slug stays there so the test keeps checking its redirect.

## Quiz rapide

`/quiz-rapide` is not a page: it creates the user if needed and redirects to the first unanswered question of `quickQuizzQuestionIds` (`app-tanstack/src/utils/quick-quizz.ts`), or to `/result`. The mode rides on `?rapide=1` on `/question/...` (like `?importantes=1`): next/skip walk the list, the last question leads to `/result`. The home page shows the first question of the list with its answers as buttons; a click goes to `/quiz-rapide?reponse={answerIndex}`, which records that answer (`POST /answer`, like the question page) before redirecting, so the visitor lands on question 2. An invalid `reponse` is ignored (`parseQuickQuizzAnswer`). `noindex`, out of the sitemap and of llms.txt, on purpose: a second landing page on the home page's head terms cost positions once (`/pour-qui-voter-2027`, merged into `/` on 2026-11-13).

The list is hand-maintained in `app-tanstack/src/shared/quick-quizz-ids.json`, copied to `api-express/src/shared/` (the `/stats` page splits users between quick quiz and more from their answers, since 2026-11-13): 30 questions: 20 taken from the 70 most starred by users (`Answer.isImportant`), kept to the subset whose candidate ranking correlates at 0.97 with the ranking over the full quiz, at most two per theme; plus 10 added on 2026-12-09 (one every third position) for the axes that are not left/right, at most three per theme. Median time for the 20: 5.2 min (prod, Dec 2026), 88% of starters finish. `utils/quick-quizz.test.ts` fails when a listed `_id` is renamed or removed: replace it then, by a question of the same theme.

## Changing a question's `_id`

Treat this as **remove + add** with the same `fr`/`answers`/`scores`. The `_id` is the primary key used by:
- URL routing (`/question/{themeId}/{questionId}`)
- Candidate answers (`candidates-answers.json` `questionId` field)
- User answers in DB (`Answer.questionId`)
- SEO slug mapping (`hotTopicSlugs` key in `seo-light.ts`)

Find/replace the old `_id` everywhere above. User answers in DB referencing the old `_id` become orphaned.

## Changing the answer list of an existing question

1. Update `answers[]` in **all 3** `quizz-2027.json`.
2. **Update `scores[][]` accordingly** — the matrix must stay square and match the new `answers.length`. Verify visually.
3. For **every** candidate in **all 3** `candidates-answers.json`: their `answerIndex` for this question is now potentially invalid (refers to the old order/list). Re-map manually or re-collect the candidate's answer.
4. User answers in DB (`Answer.answerIndex`) referencing the old indexes are now wrong. No automatic migration — accept the breakage or write a migration.
5. Regenerate `.txt` candidate exports.

## Changing only the scores matrix (rebalancing)

Just update `scores[][]` in **all 3** `quizz-2027.json`. Verify the square-matrix invariant. No other file needs updating — user/candidate answer indexes stay valid.
