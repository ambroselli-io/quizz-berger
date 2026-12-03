export type PressMention = {
  outlet: string;
  title: string;
  url: string;
  date?: string;
  lang?: 'es' | 'en';
};

export const pressMentions: PressMention[] = [
  {
    outlet: 'Stratégies',
    title: 'Présidentielle : le Quizz du Berger prend le contre-pied',
    url: 'https://www.strategies.fr/actualites/culture-tech/LQ7021230C/presidentielle-le-quizz-du-berger-prend-le-contre-pied.html',
    date: '2 décembre 2026',
  },
  {
    outlet: 'La Dépêche du Midi (AFP)',
    title: "Présidentielle française : des apps ou sites pour s'aider à choisir un candidat",
    url: 'https://www.ladepeche.fr/2022/04/08/presidentielle-francaise-des-apps-ou-sites-pour-saider-a-choisir-un-candidat-10223674.php',
    date: '8 avril 2022',
  },
  {
    outlet: 'La Provence (AFP)',
    title: "Présidentielle française : des apps ou sites pour s'aider à choisir un candidat",
    url: 'https://www.laprovence.com/article/sorties-loisirs/6721995/presidentielle-francaise-des-apps-ou-sites-pour-saider-a-choisir-un-candidat.html',
    date: '8 avril 2022',
  },
  {
    outlet: 'CIDJ',
    title: 'Présidentielle 2022 : les bons outils pour choisir son candidat',
    url: 'https://www.cidj.com/actualite/presidentielle-2022-les-bons-outils-pour-choisir-son-candidat',
    date: 'avril 2022',
  },
  {
    outlet: 'CommentCaMarche',
    title: 'Présidentielle 2022 : un quiz pour choisir un candidat',
    url: 'https://www.commentcamarche.net/applis-sites/services-en-ligne/25367-quizz-du-berger-un-questionnaire-pour-choisir-un-candidat/',
    date: '2022',
  },
  {
    outlet: 'Ámbito (Argentine, AFP)',
    title: 'Elecciones en Francia: ¿no sabés a quién votar? las apps lo solucionan',
    url: 'https://www.ambito.com/mundo/candidato/elecciones-francia-no-sabes-quien-votar-las-apps-lo-solucionan-n5412293',
    date: '8 avril 2022',
    lang: 'es',
  },
  {
    outlet: 'TVN (Panama, AFP)',
    title: 'La tecnología, al rescate del voto clave de los indecisos en la presidencial en Francia',
    url: 'https://www.tvn-2.com/mundo/europa/tecnologia-rescate-indecisos-presidencial-Francia_0_6099140031.html',
    date: '8 avril 2022',
    lang: 'es',
  },
];
