import { createFileRoute } from '@tanstack/react-router';
import { seoHead } from '@app/utils/seo-head';
import { candidatesCount } from '@app/utils/seo-light';
import { candidateSlugMap } from '@app/utils/seo';
import { getCandidacyStatus } from '@app/utils/candidacies';
import Methodologie from '@app/pages/Methodologie';

export const Route = createFileRoute('/methodologie')({
  // In the loader, split out of the main bundle with the page: utils/seo and utils/candidacies carry every answer.
  loader: () => {
    const statuses = candidateSlugMap.map((c) => getCandidacyStatus(c.slug));
    return {
      declared: statuses.filter((s) => s === 'declared').length,
      potential: statuses.filter((s) => s === 'potential').length,
      withdrawn: statuses.filter((s) => s === 'withdrawn').length,
    };
  },
  head: () =>
    seoHead({
      title: 'Méthode du test politique 2027 | Quizz du Berger',
      description: `Comment le Quizz du Berger établit les positions des ${candidatesCount} candidats et calcule votre score : questions, sources, points de proximité, limites.`,
      canonicalPath: '/methodologie',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Comment fonctionne le Quizz du Berger',
        url: 'https://www.quizz-du-berger.com/methodologie',
        inLanguage: 'fr',
        isPartOf: { '@type': 'WebSite', name: 'Le Quizz du Berger', url: 'https://www.quizz-du-berger.com' },
      },
    }),
  component: MethodologieRoute,
});

function MethodologieRoute() {
  const counts = Route.useLoaderData();
  return <Methodologie {...counts} />;
}
