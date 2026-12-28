import { createFileRoute } from '@tanstack/react-router';
import { candidatesCount } from '@app/utils/seo-light';
import { seoHead } from '@app/utils/seo-head';
import sondages from '@app/content/sondages-2027.json';
import { formatDayMonth, formatPercent, getSondagesFaq } from '@app/utils/sondages';
import SondagesPage from '@app/pages/SondagesPage';

export const Route = createFileRoute('/sondages-presidentielle-2027')({
  // In the loader, split out of the main bundle with the page, rather than the whole JSON in head().
  loader: () => {
    const top = sondages.ranking.candidates
      .slice(0, 3)
      .map((c) => `${c.candidat} ${formatPercent(c.value)} %`)
      .join(', ');
    const [duel] = sondages.secondRound.duels;
    const duelText = duel
      ? ` Second tour : ${duel.sides.map((s) => `${s.candidat} ${formatPercent(s.value)} %`).join(' – ')}.`
      : '';
    return {
      pollCount: sondages.pollCount,
      firstMonth: sondages.months[0],
      lastPollDate: sondages.lastPollDate,
      lastPollDayMonth: formatDayMonth(sondages.lastPollDate),
      fetchedAt: sondages.fetchedAt,
      sourceUrl: sondages.source.url,
      summary: `${top}.${duelText}`,
      faq: getSondagesFaq(),
    };
  },
  head: ({ loaderData }) =>
    seoHead({
      title: `Sondage présidentielle 2027 au ${loaderData?.lastPollDayMonth} : courbe et classement`,
      description: `Dernier sondage présidentielle 2027 et moyenne des 45 derniers jours : ${loaderData?.summary} Mis à jour chaque semaine.`,
      canonicalPath: '/sondages-presidentielle-2027',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Dataset',
          name: 'Sondages de la présidentielle française de 2027',
          description: `Moyennes des intentions de vote au premier et au second tour de l'élection présidentielle française de 2027, agrégées à partir de ${loaderData?.pollCount} sondages du premier tour, et couverture des ${candidatesCount} candidats du Quizz du Berger.`,
          url: 'https://www.quizz-du-berger.com/sondages-presidentielle-2027',
          temporalCoverage: `${loaderData?.firstMonth}/${loaderData?.lastPollDate}`,
          dateModified: loaderData?.fetchedAt,
          license: 'https://opensource.org/licenses/MIT',
          isBasedOn: loaderData?.sourceUrl,
          creator: { '@type': 'Organization', name: 'Le Quizz du Berger' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: (loaderData?.faq ?? []).map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        },
      ],
    }),
  component: SondagesPage,
});
