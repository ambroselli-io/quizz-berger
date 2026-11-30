/**
 * FAQ of /candidats, shared by the page and its FAQPage JSON-LD so the two never disagree.
 * Every figure is derived (candidacy tracker, poll ranking): nothing to update by hand.
 */

import {
  declaredCandidacies,
  potentialCandidacies,
  withdrawnCandidacies,
  formatEventDate,
  latestTimelineItem,
} from '@app/utils/candidacies';
import { formatPercent, sondagesData } from '@app/utils/sondages';

function names(list: { candidate: { pseudo: string } }[]): string {
  const sorted = list.map((c) => c.candidate.pseudo).sort((a, b) => a.localeCompare(b, 'fr'));
  if (sorted.length <= 1) return sorted.join('');
  return `${sorted.slice(0, -1).join(', ')} et ${sorted[sorted.length - 1]}`;
}

export function getCandidatesFaq(): { question: string; answer: string }[] {
  const lastMove = latestTimelineItem ? ` (dernier mouvement le ${formatEventDate(latestTimelineItem.event.date)})` : '';
  const [first, second, third] = sondagesData.ranking.candidates;
  const faq = [
    {
      question: 'Combien y a-t-il de candidats à la présidentielle 2027 ?',
      answer: `${declaredCandidacies.length} personnalités ont déclaré leur candidature${lastMove}, et ${potentialCandidacies.length} autres sont citées sans s'être déclarées. Le nombre de candidats officiels ne sera connu qu'après le dépôt des 500 parrainages d'élus : ils étaient 12 en 2022 et 11 en 2017.`,
    },
    {
      question: 'Qui sont les candidats déclarés à la présidentielle 2027 ?',
      answer: `Par ordre alphabétique : ${names(declaredCandidacies)}.`,
    },
    {
      question: 'Quand la liste officielle des candidats sera-t-elle connue ?',
      answer:
        "Le Conseil constitutionnel arrête la liste officielle après avoir vérifié les parrainages : chaque candidat doit réunir 500 signatures d'élus, venant d'au moins 30 départements ou collectivités d'outre-mer. La liste est publiée quelques semaines avant le premier tour.",
    },
  ];
  if (withdrawnCandidacies.length > 0) {
    faq.push({
      question: 'Qui a renoncé à être candidat en 2027 ?',
      answer: `${names(withdrawnCandidacies)}.`,
    });
  }
  if (first && second && third) {
    faq.push({
      question: 'Quel candidat est en tête des sondages pour 2027 ?',
      answer: `Sur la moyenne des sondages du premier tour des 45 derniers jours : ${first.candidat} (${formatPercent(first.value)} %), ${second.candidat} (${formatPercent(second.value)} %) et ${third.candidat} (${formatPercent(third.value)} %).`,
    });
  }
  return faq;
}
