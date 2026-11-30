/**
 * Open data export for data.gouv.fr (Licence Ouverte 2.0), one folder per dataset in open-data/.
 * Usage: npx tsx --tsconfig tsconfig.node.json scripts/export-open-data.ts
 * Upload: scripts/publish-open-data.ts.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import quizz from '../src/shared/quizz-2027.json';
import sondages from '../src/content/sondages-2027.json';
import { candidateSlugMap, getCandidateParty, getQuestionSlugById } from '@app/utils/seo';
import { candidacyList } from '@app/utils/candidacies';
import { getProximityBetween } from '@app/utils/proximity';
import type { CandidateSourcesFile } from '@app/utils/candidate-sources';

const SITE = 'https://www.quizz-du-berger.com';
const OUT = resolve(import.meta.dirname, '../open-data');
const TODAY = process.argv[2] || new Date().toISOString().slice(0, 10);

const sourcesDir = resolve(import.meta.dirname, '../src/content/candidate-sources');
const sourceFiles: CandidateSourcesFile[] = readdirSync(sourcesDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(resolve(sourcesDir, f), 'utf8')));
const sourcesBySlug = new Map(sourceFiles.map((f) => [f.candidate, f]));

const questions = quizz.flatMap((theme) => theme.questions.map((q) => ({ theme, q })));
const statusLabel = { declared: 'déclaré', withdrawn: 'retiré', potential: 'pressenti' } as const;
const status = (slug: string) => {
  const s = candidacyList.find((c) => c.slug === slug)?.status;
  return s ? statusLabel[s] : '';
};
const questionPage = (id: string) => {
  const slug = getQuestionSlugById(id);
  return slug ? `${SITE}/question-politique/${slug}` : '';
};

function csv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const cell = (v: unknown) => {
    const s = v === undefined || v === null ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n') + '\n';
}

function write(dataset: string, file: string, content: string) {
  mkdirSync(resolve(OUT, dataset), { recursive: true });
  writeFileSync(resolve(OUT, dataset, file), content);
}

rmSync(OUT, { recursive: true, force: true });

// --- 1. Positions + sources -------------------------------------------------------------------

const questionRows = questions.map(({ theme, q }) => ({
  question_id: q._id,
  theme_id: theme._id,
  theme: theme.fr,
  question: q.fr,
  nb_reponses: q.answers.length,
  reponses: q.answers.map((a, i) => `${i}: ${a}`).join(' | '),
  page_question: questionPage(q._id),
}));

const positionRows = candidateSlugMap.flatMap((c) =>
  questions.map(({ theme, q }) => {
    const answerIndex = c.answers.find((a) => a.questionId === q._id)?.answerIndex;
    const position = sourcesBySlug.get(c.slug)?.positions[q._id];
    const sourced = !!position && position.answerIndex === answerIndex;
    return {
      candidat_slug: c.slug,
      candidat: c.pseudo,
      parti: getCandidateParty(c.slug),
      statut_candidature: status(c.slug),
      theme_id: theme._id,
      theme: theme.fr,
      question_id: q._id,
      question: q.fr,
      reponse_index: answerIndex ?? '',
      reponse: answerIndex === undefined ? '' : q.answers[answerIndex],
      sourcee: sourced ? 'oui' : 'non',
      nb_sources: sourced ? position.sources.length : 0,
      page_candidat: `${SITE}/candidat/${c.slug}`,
    };
  }),
);

const sourceRows = sourceFiles.flatMap((file) => {
  const c = candidateSlugMap.find((x) => x.slug === file.candidate)!;
  return questions.flatMap(({ q }) => {
    const position = file.positions[q._id];
    const current = c.answers.find((a) => a.questionId === q._id)?.answerIndex;
    if (!position || position.answerIndex !== current) return [];
    return position.sources.map((s) => ({
      candidat_slug: c.slug,
      candidat: c.pseudo,
      question_id: q._id,
      question: q.fr,
      reponse_index: position.answerIndex,
      reponse: q.answers[position.answerIndex],
      type: s.kind,
      date: s.date,
      media: s.publisher,
      titre: s.title,
      url: s.url,
      citation: s.quote,
    }));
  });
});

const D1 = 'positions-candidats';
write(D1, 'questions.csv', csv(questionRows));
write(D1, 'positions.csv', csv(positionRows));
write(D1, 'sources.csv', csv(sourceRows));
write(
  D1,
  'positions.json',
  JSON.stringify(
    {
      producteur: 'Le Quizz du Berger',
      site: SITE,
      licence: 'Licence Ouverte 2.0',
      date: TODAY,
      questions: questionRows,
      candidats: candidateSlugMap.map((c) => ({
        slug: c.slug,
        nom: c.pseudo,
        parti: getCandidateParty(c.slug),
        statut_candidature: status(c.slug),
        positions: positionRows
          .filter((p) => p.candidat_slug === c.slug)
          .map((p) => ({
            question_id: p.question_id,
            reponse_index: p.reponse_index,
            reponse: p.reponse,
            sources: sourceRows
              .filter((s) => s.candidat_slug === c.slug && s.question_id === p.question_id)
              .map(({ type, date, media, titre, url, citation }) => ({ type, date, media, titre, url, citation })),
          })),
      })),
    },
    null,
    1,
  ),
);

// --- 2. Candidacies ---------------------------------------------------------------------------

const D2 = 'candidatures';
write(
  D2,
  'candidatures.csv',
  csv(
    candidacyList.map((c) => {
      const declaration = c.events.find((e) => e.type === 'declaration');
      const withdrawal = [...c.events].reverse().find((e) => e.type === 'withdrawal');
      return {
        slug: c.slug,
        nom: candidateSlugMap.find((x) => x.slug === c.slug)?.pseudo ?? c.slug,
        statut: statusLabel[c.status],
        mouvement: c.movement,
        date_declaration: declaration?.date ?? '',
        date_retrait: withdrawal?.date ?? '',
        resume: c.summary,
        page: `${SITE}/candidature/${c.slug}`,
      };
    }),
  ),
);
write(
  D2,
  'evenements.csv',
  csv(
    candidacyList.flatMap((c) =>
      c.events.flatMap((e) =>
        e.sources.map((s, i) => ({
          slug: c.slug,
          nom: candidateSlugMap.find((x) => x.slug === c.slug)?.pseudo ?? c.slug,
          date: e.date,
          type: { declaration: 'déclaration', withdrawal: 'retrait', step: 'étape' }[e.type],
          evenement: e.label,
          source_numero: i + 1,
          source_media: s.label,
          source_url: s.url,
          source_date: s.date ?? '',
        })),
      ),
    ),
  ),
);

// --- 3. Proximity ---------------------------------------------------------------------------

const pairRows = [];
const themeRows = [];
for (let i = 0; i < candidateSlugMap.length; i++) {
  for (let j = i + 1; j < candidateSlugMap.length; j++) {
    const a = candidateSlugMap[i];
    const b = candidateSlugMap[j];
    const p = getProximityBetween(a, b);
    pairRows.push({
      candidat_a_slug: a.slug,
      candidat_a: a.pseudo,
      statut_a: status(a.slug),
      candidat_b_slug: b.slug,
      candidat_b: b.pseudo,
      statut_b: status(b.slug),
      accord_pourcent: p.percent,
      reponses_identiques: p.sameAnswers,
      questions_comparees: p.comparedQuestions,
    });
    for (const theme of quizz) {
      const ids = new Set(theme.questions.map((q) => q._id));
      const only = (c: typeof a) => ({ ...c, answers: c.answers.filter((x) => ids.has(x.questionId)) });
      const t = getProximityBetween(only(a), only(b));
      if (!t.comparedQuestions) continue;
      themeRows.push({
        candidat_a_slug: a.slug,
        candidat_a: a.pseudo,
        candidat_b_slug: b.slug,
        candidat_b: b.pseudo,
        theme_id: theme._id,
        theme: theme.fr,
        accord_pourcent: t.percent,
        reponses_identiques: t.sameAnswers,
        questions_comparees: t.comparedQuestions,
      });
    }
  }
}
write('proximite-candidats', 'proximite.csv', csv(pairRows));
write('proximite-candidats', 'proximite-par-theme.csv', csv(themeRows));

// --- 4. Polls -------------------------------------------------------------------------------

const D4 = 'sondages';
write(
  D4,
  'moyenne-sondages.csv',
  csv(
    sondages.ranking.candidates.map((c, i) => ({
      rang: i + 1,
      candidat_slug: c.slug,
      candidat: c.candidat,
      moyenne_intentions: c.value,
      hypotheses: c.polls,
      periode_debut: sondages.ranking.from,
      periode_fin: sondages.ranking.to,
    })),
  ),
);
write(
  D4,
  'moyennes-mensuelles.csv',
  csv(
    sondages.candidates.flatMap((c) =>
      c.series.map((s) => ({
        candidat_slug: c.slug,
        candidat: c.candidat,
        mois: s.month,
        moyenne_intentions: s.value,
        hypotheses: s.polls,
      })),
    ),
  ),
);
write(
  D4,
  'derniers-sondages.csv',
  csv(
    sondages.latestPolls.flatMap((p) =>
      p.resultats.map((r) => ({
        institut: p.institut,
        commanditaire: p.commanditaire,
        debut: p.debut,
        fin: p.fin,
        echantillon: p.echantillon,
        hypothese: p.hypothese,
        candidat: r.candidat,
        intentions: r.intentions,
        source: p.source,
      })),
    ),
  ),
);
write(
  D4,
  'second-tour.csv',
  csv(
    sondages.secondRound.duels.map((d) => ({
      candidat_a: d.sides[0].candidat,
      score_a: d.sides[0].value,
      candidat_b: d.sides[1].candidat,
      score_b: d.sides[1].value,
      sondages: d.polls,
      dernier_sondage: d.lastDate,
      instituts: d.instituts.join(' | '),
      periode_debut: sondages.secondRound.from,
    })),
  ),
);

// --- 5. The quiz itself -------------------------------------------------------------------

const D5 = 'quiz-questions';
write(D5, 'questions.csv', csv(questionRows));
write(
  D5,
  'matrice-scores.csv',
  csv(
    questions.flatMap(({ q }) =>
      q.scores.flatMap((line, userIndex) =>
        line.map((points, candidateIndex) => ({
          question_id: q._id,
          reponse_utilisateur_index: userIndex,
          reponse_utilisateur: q.answers[userIndex],
          reponse_candidat_index: candidateIndex,
          reponse_candidat: q.answers[candidateIndex],
          points,
        })),
      ),
    ),
  ),
);
write(D5, 'quiz-2027.json', JSON.stringify(quizz, null, 1));

console.log(
  `open-data/ (${TODAY}): ${questionRows.length} questions, ${positionRows.length} positions, ${sourceRows.length} sources, ` +
    `${candidacyList.length} candidatures, ${pairRows.length} paires, ${sondages.latestPolls.length} derniers sondages`,
);
