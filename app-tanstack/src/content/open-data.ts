/** Our datasets on data.gouv.fr (published by scripts/publish-open-data.ts). */
export const openDataOrganizationUrl = 'https://www.data.gouv.fr/organizations/6b0da920b51b3b99278a5ad8/';

export const openDataDatasets = {
  positions: {
    title: 'Positions des candidats sur 200 questions, avec sources et citations',
    url: 'https://www.data.gouv.fr/datasets/presidentielle-2027-positions-des-candidats-sur-200-questions-avec-sources-et-citations',
  },
  candidatures: {
    title: "Qui est candidat, qui s'est retiré : la chronologie sourcée",
    url: 'https://www.data.gouv.fr/datasets/candidats-a-la-presidentielle-2027-qui-est-candidat-qui-sest-retire-chronologie-sourcee',
  },
  proximite: {
    title: 'Proximité politique entre les candidats, au total et thème par thème',
    url: 'https://www.data.gouv.fr/datasets/presidentielle-2027-proximite-politique-entre-les-candidats-au-total-et-theme-par-theme',
  },
  sondages: {
    title: 'Moyenne des sondages, premier et second tour',
    url: 'https://www.data.gouv.fr/datasets/sondages-presidentielle-2027-moyenne-des-intentions-de-vote-au-premier-tour-et-duels-du-second-tour',
  },
  quiz: {
    title: 'Les 200 questions du quiz et la matrice de calcul',
    url: 'https://www.data.gouv.fr/datasets/quiz-presidentielle-2027-200-questions-politiques-et-la-matrice-de-calcul-des-affinites',
  },
} as const;
