/**
 * Read helpers over src/content/sondages-2027.json, refreshed weekly by
 * scripts/fetch-sondages.ts from the MieuxVoter open dataset.
 */

import sondages from '@app/content/sondages-2027.json';

export type PolledCandidate = (typeof sondages.candidates)[number];

const byCandidateSlug = new Map<string, PolledCandidate>(
  sondages.candidates.filter((c) => c.slug !== null).map((c) => [c.slug as string, c]),
);

export const sondagesData = sondages;

/** Null when no published first-round poll tests this candidate. */
export function getPollingForCandidate(candidateSlug: string): PolledCandidate | null {
  return byCandidateSlug.get(candidateSlug) || null;
}

const MONTH_LABELS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

export function formatMonthLong(month: string): string {
  const [year, monthNumber] = month.split('-');
  return `${MONTH_LABELS[Number(monthNumber) - 1]} ${year}`;
}

/** French decimal separator: the dataset stores 7.5, France writes 7,5. */
export function formatPercent(value: number): string {
  return String(value).replace('.', ',');
}

/** "2026-11-19" -> "19 novembre 2026". */
export function formatDateLong(date: string): string {
  const [year, month, day] = date.split('-');
  return `${Number(day)} ${MONTH_LABELS[Number(month) - 1]} ${year}`;
}

/** "2026-11-19" -> "19 novembre", for titles where the year is already in the query. */
export function formatDayMonth(date: string): string {
  const [, month, day] = date.split('-');
  return `${Number(day)} ${MONTH_LABELS[Number(month) - 1]}`;
}

/** The most recent survey, with every hypothesis it tested (they share institut and dates). */
export function getLatestSurvey() {
  const [latest] = sondages.latestPolls;
  if (!latest) return null;
  const hypotheses = sondages.latestPolls.filter(
    (poll) => poll.institut === latest.institut && poll.fin === latest.fin,
  );
  return { ...latest, hypotheses: hypotheses.length };
}

function leaderSentence(): string {
  const [first, second, third] = sondages.ranking.candidates;
  if (!first || !second) return '';
  return `${first.candidat} (${formatPercent(first.value)} %), devant ${second.candidat} (${formatPercent(second.value)} %)${
    third ? ` et ${third.candidat} (${formatPercent(third.value)} %)` : ''
  }`;
}

function duelSentence(duel: (typeof sondages.secondRound.duels)[number]): string {
  const [winner, loser] = duel.sides;
  return `${winner.candidat} ${formatPercent(winner.value)} % contre ${loser.candidat} ${formatPercent(loser.value)} %`;
}

/** Shared by the page and its FAQPage JSON-LD, so the two never disagree. Plain text answers. */
export function getSondagesFaq(): { question: string; answer: string }[] {
  const { ranking, secondRound, source, pollCount } = sondages;
  const latest = getLatestSurvey();
  const faq: { question: string; answer: string }[] = [];
  if (ranking.candidates.length >= 2) {
    faq.push({
      question: 'Qui est en tête des sondages de la présidentielle 2027 ?',
      answer: `Sur les sondages du premier tour publiés du ${formatDateLong(ranking.from)} au ${formatDateLong(ranking.to)}, la moyenne place ${leaderSentence()}. Ce classement mélange toutes les hypothèses de candidatures testées par les instituts sur la période.`,
    });
  }
  if (latest) {
    faq.push({
      question: 'Quel est le dernier sondage de la présidentielle 2027 ?',
      answer: `Le dernier sondage du premier tour pris en compte est celui de ${latest.institut}${
        latest.commanditaire ? ` pour ${latest.commanditaire}` : ''
      }, réalisé du ${formatDateLong(latest.debut)} au ${formatDateLong(latest.fin)}${
        latest.echantillon ? ` auprès de ${latest.echantillon} personnes` : ''
      }. ${latest.resultats
        .slice(0, 3)
        .map((r) => `${r.candidat} ${formatPercent(r.intentions)} %`)
        .join(', ')}${latest.hypotheses > 1 ? ` (première des ${latest.hypotheses} hypothèses testées)` : ''}.`,
    });
  }
  if (secondRound.duels.length > 0) {
    faq.push({
      question: 'Que disent les sondages du second tour de la présidentielle 2027 ?',
      answer: `Les duels les plus testés depuis le ${formatDateLong(secondRound.from as string)} donnent : ${secondRound.duels
        .slice(0, 3)
        .map(duelSentence)
        .join(' ; ')}. Un second tour testé aujourd'hui suppose un premier tour dont personne ne connaît l'issue.`,
    });
  }
  faq.push({
    question: "D'où viennent ces chiffres ?",
    answer: `Du jeu de données ouvert ${source.name}, qui compile les sondages déposés auprès de la Commission des sondages (${pollCount} sondages du premier tour à ce jour). Nous calculons des moyennes, sans rien ajouter, et la page est mise à jour chaque semaine.`,
  });
  faq.push({
    question: 'Pourquoi un candidat peut-il être absent des sondages ?',
    answer:
      "Parce qu'aucun institut ne l'a testé. La liste des noms soumis aux sondés est un choix éditorial de l'institut et de son commanditaire. Être absent des sondages ne veut pas dire ne pas être candidat, ni ne pas avoir de programme.",
  });
  return faq;
}
