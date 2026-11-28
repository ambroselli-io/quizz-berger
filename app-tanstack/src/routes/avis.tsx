import { createFileRoute } from '@tanstack/react-router';
import { seoHead } from '@app/utils/seo-head';
import Avis from '@app/pages/Avis';

export const Route = createFileRoute('/avis')({
  // Admin-only dashboard (the API refuses non-admins): kept out of the index and the sitemap.
  head: () =>
    seoHead({
      title: 'Avis | Le Quizz du Berger',
      description: 'Tableau de bord interne du Quizz du Berger : les avis laissés sur le quiz.',
      robots: 'noindex, nofollow',
    }),
  component: Avis,
});
