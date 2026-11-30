import { createFileRoute } from '@tanstack/react-router';
import {
  declaredCandidacies,
  potentialCandidacies,
  withdrawnCandidacies,
  formatEventDate,
  latestTimelineItem,
} from '@app/utils/candidacies';
import { getCandidatesFaq } from '@app/utils/candidates-faq';
import { seoHead } from '@app/utils/seo-head';
import CandidatesIndex from '@app/pages/CandidatesIndex';

export const Route = createFileRoute('/candidats')({
  // In the loader, split out of the main bundle with the page: utils/candidacies reads every candidate's answers.
  loader: () => ({
    declaredCount: declaredCandidacies.length,
    potentialCount: potentialCandidacies.length,
    withdrawnCount: withdrawnCandidacies.length,
    lastMoveDate: latestTimelineItem ? formatEventDate(latestTimelineItem.event.date) : null,
    declared: declaredCandidacies
      .map((c) => ({ pseudo: c.candidate.pseudo, slug: c.slug }))
      .sort((a, b) => a.pseudo.localeCompare(b.pseudo, 'fr')),
    faq: getCandidatesFaq(),
  }),
  head: ({ loaderData }) =>
    seoHead({
      title: 'Candidats présidentielle 2027 : la liste complète et à jour',
      description: loaderData
        ? `${loaderData.declaredCount} candidats déclarés, ${loaderData.potentialCount} pressentis, ${loaderData.withdrawnCount} renoncements${
            loaderData.lastMoveDate ? ` au ${loaderData.lastMoveDate}` : ''
          } : la liste des candidats à la présidentielle 2027, avec leur parti, leur programme et leurs sondages.`
        : undefined,
      canonicalPath: '/candidats',
      jsonLd: loaderData
        ? [
            {
              '@context': 'https://schema.org',
              '@type': 'ItemList',
              name: 'Candidats déclarés à l’élection présidentielle française de 2027',
              numberOfItems: loaderData.declaredCount,
              itemListElement: loaderData.declared.map((c, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: c.pseudo,
                url: `https://www.quizz-du-berger.com/candidat/${c.slug}`,
              })),
            },
            {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: loaderData.faq.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: { '@type': 'Answer', text: item.answer },
              })),
            },
          ]
        : undefined,
    }),
  component: CandidatesIndex,
});
