/**
 * Everything utils/seo.ts offers except the candidates' answers: what the home page, the root layout and the
 * route heads need. They all end up in the main bundle, which candidates-answers.json (~800 kB) used to bloat.
 * utils/seo.ts re-exports all of it and adds the answers back.
 */
import rawQuizzData from '~/shared/quizz-2027.json';
import candidatesLight from '@app/content/candidates-light.json';
import candidatesAnswersMeta from '@app/content/candidates-answers-meta.json';
import { quizzQuestionsCount, quizzThemesCount } from './quizz';
import { quickQuizzCount } from './quick-quizz';
import type { QuizzTheme, QuizzQuestion } from '@app/types/quizz';
import { quizzWithFrenchNbsp } from './french-typography';

const quizz: QuizzTheme[] = quizzWithFrenchNbsp(rawQuizzData as QuizzTheme[]);

// --- Native app (App Store) ---

export const APP_STORE_ID = '6786041827';
export const APP_STORE_URL = `https://apps.apple.com/fr/app/quizz-du-berger-vote-2027/id${APP_STORE_ID}`;
export const APP_NAME = 'Quizz du Berger – Vote 2027';
/** Custom URL scheme declared in expo app.config.js (`scheme`). */
export const APP_URL_SCHEME = 'quizz-du-berger';

// --- Theme slug mappings ---

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export interface ThemeSlugEntry {
  slug: string;
  themeId: string;
  fr: string;
  questions: QuizzQuestion[];
}

export const themeSlugMap: ThemeSlugEntry[] = quizz
  .filter((t) => t.questions.length > 0)
  .map((t) => ({
    slug: slugify(t.fr),
    themeId: t._id,
    fr: t.fr,
    questions: t.questions,
  }));

export function getThemeBySlug(slug: string): ThemeSlugEntry | undefined {
  return themeSlugMap.find((t) => t.slug === slug);
}

// --- Candidate slug mappings ---

export interface CandidateSlugEntry {
  slug: string;
  id: string;
  pseudo: string;
  color: string;
  picture: string;
}

export const candidateSlugMap: CandidateSlugEntry[] = candidatesLight.map((c) => ({
  slug: slugify(c.pseudo),
  id: c.id,
  pseudo: c.pseudo,
  color: c.color,
  picture: c.picture || '',
}));

export const candidatesCount = candidateSlugMap.length;

// 112px WebP from scripts/generate-candidate-thumbs.ts, for avatars (the source PNGs weigh up to 800 KB).
export const candidateThumb = (picture: string) => `/${picture.replace(/^candidates\/(.+)\.png$/, 'candidates/thumbs/$1.webp')}`;

export function getCandidateBySlug(slug: string): CandidateSlugEntry | undefined {
  return candidateSlugMap.find((c) => c.slug === slug);
}

// --- Question slug mappings for hot-topic pages ---

export interface QuestionSlugEntry {
  slug: string;
  questionId: string;
  themeId: string;
  themeName: string;
  fr: string;
  answers: string[];
  scores: number[][];
  help?: string;
  seoTitle: string;
  seoDescription: string;
}

// Manually curated hot-topic question slugs with SEO-optimized titles
const hotTopicSlugs: Record<string, { slug: string; seoTitle: string; seoDescription: string }> = {
  'question-2027-soc-10c': {
    slug: 'loi-integrale-violences-sexistes-sexuelles-france',
    seoTitle: 'Loi intégrale contre les VSS : les candidats 2027',
    seoDescription: `Loi « intégrale » contre les violences sexistes et sexuelles : contenu, moyens budgétaires, et les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-ae-01': {
    slug: 'guerre-ukraine-france',
    seoTitle: 'Guerre en Ukraine : que pensent les candidats 2027 ?',
    seoDescription: `Découvrez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur la guerre en Ukraine et le rôle de la France.`,
  },
  'question-2027-ae-02': {
    slug: 'france-otan-alliance',
    seoTitle: 'OTAN : les positions des candidats à la présidentielle 2027',
    seoDescription: 'France et OTAN : sortir, rester, renforcer ? Comparez les positions des candidats à la présidentielle 2027.',
  },
  'question-2027-ae-11': {
    slug: 'intervention-americaine-venezuela-maduro-france',
    seoTitle: 'Capture de Maduro : que pensent les candidats 2027 ?',
    seoDescription: `Intervention américaine au Venezuela et capture de Maduro : soutien, neutralité ou condamnation ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-ae-12': {
    slug: 'france-rivalite-etats-unis-chine-taiwan',
    seoTitle: 'États-Unis ou Chine : la position de la France en 2027',
    seoDescription: `S'aligner sur Washington, rester autonome ou se rapprocher de Pékin ? Les positions des ${candidatesCount} candidats à la présidentielle 2027 face à la rivalité sino-américaine.`,
  },
  'question-2027-ae-14': {
    slug: 'france-position-taiwan-chine',
    seoTitle: 'Taïwan et la Chine : la position de la France en 2027',
    seoDescription: `Reconnaître Taïwan, la soutenir, défendre le statu quo ou laisser faire Pékin ? Les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-ae-04': {
    slug: 'construction-europeenne-avenir',
    seoTitle: 'Construction européenne : que proposent les candidats 2027 ?',
    seoDescription: 'Europe fédérale, souveraineté ou Frexit ? Les positions des candidats à la présidentielle 2027 sur l\'Europe.',
  },
  'question-2027-agri-01': {
    slug: 'pesticides-agriculture-france',
    seoTitle: 'Pesticides : les positions des candidats 2027',
    seoDescription: 'Interdiction des pesticides, agriculture raisonnée ou laisser-faire ? Les candidats répondent.',
  },
  'question-2027-agri-03': {
    slug: 'agriculture-biologique-france',
    seoTitle: 'Agriculture biologique : les positions des candidats 2027',
    seoDescription: `Quelle place pour le bio en France ? Découvrez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-agri-02b': {
    slug: 'crise-eau-secheresse-france',
    seoTitle: 'Crise de l\'eau et sécheresse : les candidats 2027',
    seoDescription: `Bassines, restrictions, sobriété : comment gérer la sécheresse ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-climat-02': {
    slug: 'nucleaire-france-avenir',
    seoTitle: 'Nucléaire : que proposent les candidats 2027 ?',
    seoDescription: `Relancer le nucléaire ou en sortir ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-climat-04': {
    slug: 'voiture-electrique-interdiction-thermique',
    seoTitle: 'Voiture électrique : les positions des candidats 2027',
    seoDescription: 'Voiture individuelle, électrique, fin du thermique : que proposent les candidats à la présidentielle 2027 ?',
  },
  'question-2027-immi-01': {
    slug: 'immigration-france-2027',
    seoTitle: 'Immigration : les positions des candidats 2027',
    seoDescription: `Immigration en France : régularisation, quotas ou immigration zéro ? Comparez les positions des ${candidatesCount} candidats.`,
  },
  'question-2027-dep-04': {
    slug: 'dette-publique-france',
    seoTitle: 'Dette publique : les propositions des candidats 2027',
    seoDescription: 'Réduire la dette, austérité ou relance ? Comparez les positions des candidats à la présidentielle 2027.',
  },
  'question-2027-dep-09': {
    slug: 'regle-d-or-budgetaire-constitution',
    seoTitle: "Règle d'or budgétaire : les positions des candidats 2027",
    seoDescription: `Inscrire la règle d'or dans la Constitution ? Interdire le déficit ou garder la main du Parlement : les positions des ${candidatesCount} candidats.`,
  },
  'question-2027-fisc-01': {
    slug: 'impots-des-plus-riches',
    seoTitle: 'Impôts des plus riches : les positions des candidats 2027',
    seoDescription: 'Faut-il augmenter les impôts des plus riches ? ISF, taxation du capital : les candidats à la présidentielle 2027 répondent.',
  },
  'question-2027-gouv-03': {
    slug: 'proportionnelle-elections',
    seoTitle: 'Proportionnelle : quel candidat est pour ? 2027',
    seoDescription: 'Scrutin proportionnel aux législatives : qui est pour, qui est contre ? Les positions des candidats 2027.',
  },
  'question-2027-gouv-04': {
    slug: 'referendum-initiative-citoyenne-ric',
    seoTitle: 'RIC (Référendum d\'Initiative Citoyenne) : les candidats 2027',
    seoDescription: 'RIC : les candidats à la présidentielle 2027 sont-ils pour ou contre le référendum d\'initiative citoyenne ?',
  },
  'question-2027-soc-07': {
    slug: 'euthanasie-loi-france',
    seoTitle: 'Aide à mourir : les positions des candidats 2027',
    seoDescription: 'Fin de vie, euthanasie, suicide assisté : que proposent les candidats à la présidentielle 2027 sur la loi sur l\'aide à mourir ?',
  },
  'question-2027-san-03b': {
    slug: 'deserts-medicaux-france',
    seoTitle: 'Déserts médicaux : les propositions des candidats 2027',
    seoDescription: 'Déserts médicaux en France : contraindre les médecins, inciter, télémédecine ? Les candidats répondent.',
  },
  'question-2027-pol-07': {
    slug: 'legalisation-cannabis-france',
    seoTitle: 'Légalisation du cannabis : les positions des candidats 2027',
    seoDescription: 'Cannabis : légalisation, dépénalisation ou répression ? Comparez les positions des candidats à la présidentielle.',
  },
  'question-2027-soc-03': {
    slug: 'laicite-religion-france',
    seoTitle: 'Laïcité : les positions des candidats 2027',
    seoDescription: 'Laïcité, port du voile, signes religieux : que proposent les candidats à la présidentielle 2027 ?',
  },
  'question-2027-soc-05b': {
    slug: 'gpa-pma-france',
    seoTitle: 'GPA : les positions des candidats 2027',
    seoDescription: 'GPA, PMA pour toutes : les candidats à la présidentielle 2027 sont-ils pour ou contre ?',
  },
  'question-2027-pol-05': {
    slug: 'police-securite-france',
    seoTitle: 'Terrorisme et sécurité : les propositions des candidats 2027',
    seoDescription: 'Lutte contre le terrorisme : approche sécuritaire, renseignement ou prévention ? Comparez les positions des candidats à la présidentielle 2027.',
  },
  'question-2027-immi-09': {
    slug: 'expulsion-etrangers-condamnes-double-peine',
    seoTitle: 'Expulsion des étrangers condamnés : les candidats 2027',
    seoDescription: `Double peine, OQTF, expulsion après une condamnation : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-trav-05': {
    slug: 'smic-augmentation-salaires',
    seoTitle: 'SMIC et salaires : les propositions des candidats 2027',
    seoDescription: 'Augmentation du SMIC, pouvoir d\'achat : que proposent les candidats à la présidentielle 2027 ?',
  },
  'question-2027-log-10': {
    slug: 'crise-logement-france',
    seoTitle: 'Crise du logement : les propositions des candidats 2027',
    seoDescription: 'Construire plus, normes, permis, objectif ZAN : que proposent les candidats à la présidentielle 2027 face à la crise du logement ?',
  },
  'question-2027-log-09': {
    slug: 'logement-social-hlm-loi-sru',
    seoTitle: 'Logement social et loi SRU : les candidats 2027',
    seoDescription: `HLM, quotas de la loi SRU : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur le logement social.`,
  },
  'question-2027-edu-01b': {
    slug: 'ecole-education-reforme',
    seoTitle: 'Budget de l\'Éducation nationale : les candidats 2027',
    seoDescription: 'Budget de l\'Éducation nationale, moyens pour l\'école : comparez les positions des candidats 2027.',
  },
  'question-2027-num-01': {
    slug: 'intelligence-artificielle-regulation',
    seoTitle: 'Intelligence artificielle : les positions des candidats 2027',
    seoDescription: 'Impact et régulation de l\'IA, souveraineté numérique : que proposent les candidats à la présidentielle 2027 ?',
  },
  'question-2027-eco-02': {
    slug: 'reindustrialisation-france',
    seoTitle: 'Réindustrialisation : les propositions des candidats 2027',
    seoDescription: 'Relocalisation, industrie française : que proposent les candidats à la présidentielle 2027 ?',
  },
  'question-2027-corr-06': {
    slug: 'ineligibilite-elus-condamnes',
    seoTitle: 'Inéligibilité des élus condamnés : les candidats 2027',
    seoDescription: `Exécution provisoire, inéligibilité des élus condamnés : que pensent les ${candidatesCount} candidats à la présidentielle 2027 ?`,
  },
  'question-2027-num-02': {
    slug: 'interdiction-reseaux-sociaux-mineurs-15-ans',
    seoTitle: 'Réseaux sociaux et mineurs : les candidats 2027',
    seoDescription: `Réseaux sociaux et écrans chez les jeunes : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-pol-09': {
    slug: 'rodeos-motorises-sanctions-france',
    seoTitle: 'Rodéos motorisés : sanctions ou prévention ? Candidats 2027',
    seoDescription: `Rodéos motorisés : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 entre répression et prévention.`,
  },
  'question-2027-climat-07b': {
    slug: 'feux-foret-securite-civile-france',
    seoTitle: 'Feux de forêt et sécurité civile : les candidats 2027',
    seoDescription: `Effectifs des pompiers, flotte aérienne : faut-il plus de moyens contre les feux de forêt ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-fisc-09': {
    slug: 'taxe-superprofits-france',
    seoTitle: 'Taxer les superprofits : les candidats 2027',
    seoDescription: `Taxe sur les superprofits des grandes entreprises : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-pol-10': {
    slug: 'presomption-legitime-defense-policiers',
    seoTitle: 'Légitime défense des policiers : les candidats 2027',
    seoDescription: `Loi sur la présomption de légitime défense pour les forces de l'ordre : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-gouv-07b': {
    slug: 'reduction-nombre-parlementaires',
    seoTitle: 'Réduire le nombre de parlementaires : les candidats 2027',
    seoDescription: `Réduire le nombre de députés et de sénateurs : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-pol-11': {
    slug: 'crise-pompiers-financement-recrutement-france',
    seoTitle: 'Crise des pompiers et Sdis : les candidats 2027',
    seoDescription: `Effectifs, moyens matériels et recrutement des Sdis : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-trav-01': {
    slug: 'age-depart-retraite-62-64-ans',
    seoTitle: 'Retraite à 62 ou 64 ans : les candidats 2027',
    seoDescription: `Suspension de la réforme de 2023, retour à 62 ou 60 ans, maintien à 64 : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-trav-07': {
    slug: 'desindexation-pensions-retraite-inflation',
    seoTitle: 'Désindexation des retraites : les candidats 2027',
    seoDescription: `Gel ou sous-indexation des pensions sur l'inflation dans le budget 2027 : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-trav-08b': {
    slug: 'jours-de-carence-arrets-maladie-france',
    seoTitle: 'Jours de carence et arrêts maladie : les candidats 2027',
    seoDescription: `Combien de jours de carence pour les arrêts maladie, dans le public et dans le privé ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-trav-09': {
    slug: 'assurance-chomage-indemnisation-france',
    seoTitle: 'Assurance chômage : les positions des candidats 2027',
    seoDescription: `Élargir, maintenir ou durcir l'indemnisation du chômage : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-trav-10': {
    slug: 'emplois-publics-emploi-garanti-france',
    seoTitle: 'Droit au travail garanti par l\'État : candidats 2027',
    seoDescription: `Le travail est-il un droit que l'État doit garantir, ou une responsabilité de chacun ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-trav-11': {
    slug: 'baisse-cotisations-patronales-embauche-france',
    seoTitle: 'Baisse des cotisations patronales : candidats 2027',
    seoDescription: `Faut-il baisser les cotisations des grandes entreprises pour favoriser l'embauche ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-trav-13': {
    slug: 'baisse-cotisations-pme-embauche-france',
    seoTitle: 'Baisse des cotisations des PME : candidats 2027',
    seoDescription: `Faut-il baisser les cotisations des petites et moyennes entreprises pour favoriser l'embauche ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-immi-10': {
    slug: 'accord-migratoire-royaume-uni-manche-france',
    seoTitle: 'Migrants et Royaume-Uni : les positions des candidats 2027',
    seoDescription: `Accords de réadmission avec Londres, traversées de la Manche : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-edu-07': {
    slug: 'groupes-de-niveau-college-france',
    seoTitle: 'Groupes de niveau au collège : les candidats 2027',
    seoDescription: `Groupes de niveau en français et en maths, mixité sociale au collège : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-gouv-08': {
    slug: 'respect-volonte-electeurs-democratie-france',
    seoTitle: 'Démocratie et volonté des électeurs : candidats 2027',
    seoDescription: `Abstention, référendums, décisions impopulaires : la démocratie française respecte-t-elle les électeurs ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-pol-12': {
    slug: 'violences-en-manifestation-france',
    seoTitle: 'Violences en manifestation : les candidats 2027',
    seoDescription: `Légitime, compréhensible ou injustifiable ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur la violence de certains manifestants.`,
  },
  'question-2027-pol-13': {
    slug: 'violences-casseurs-manifestations-france',
    seoTitle: 'Casseurs : quelle justice ? Les candidats 2027',
    seoDescription: `Amnistie, poursuites, peines planchers : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur la justice après des violences en manifestation.`,
  },
  'question-2027-pol-14': {
    slug: 'maintien-ordre-lbd-manifestations-france',
    seoTitle: 'LBD et maintien de l\'ordre : les candidats 2027',
    seoDescription: `LBD, grenades, gaz lacrymogène : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur les armes de la police en manifestation.`,
  },
  'question-2027-cult-06': {
    slug: 'pluralisme-extremes-audiovisuel-public-france',
    seoTitle: 'Affaire Sapin sur France Inter : candidats 2027',
    seoDescription: `Affaire Charles Sapin sur France Inter : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur le pluralisme politique dans l'audiovisuel public.`,
  },
  'question-2027-ae-13': {
    slug: 'attaques-hybrides-cyber-drones-infrastructure-france',
    seoTitle: 'Attaques hybrides contre la France : candidats 2027',
    seoDescription: `Cyber, drones, sabotage : comment réagir aux attaques hybrides visant la France ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-dep-08': {
    slug: 'salaires-fonctionnaires-point-indice-france',
    seoTitle: 'Salaires des fonctionnaires : les candidats 2027',
    seoDescription: `Gel du point d'indice, rattrapage ou revalorisation massive : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur les salaires de la fonction publique.`,
  },
  'question-2027-pa-06': {
    slug: 'fiscalite-carburants-prix-pompe-france',
    seoTitle: 'Prix des carburants : baisser les taxes ? Candidats 2027',
    seoDescription: `Baisse de la TICPE et de la TVA, blocage des prix ou reversement des surplus : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 face à la flambée des prix à la pompe.`,
  },
  'question-2027-immi-11': {
    slug: 'droit-du-sol-nationalite-france',
    seoTitle: 'Droit du sol : les positions des candidats 2027',
    seoDescription: `Maintenir, durcir ou supprimer le droit du sol ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur l'acquisition de la nationalité française par la naissance.`,
  },
  'question-2027-pol-15': {
    slug: 'etat-urgence-couvre-feu-violences-france',
    seoTitle: 'État d\'urgence ou couvre-feu : les candidats 2027',
    seoDescription: `Après les violences du 17 octobre 2026, état d'urgence, couvre-feux ciblés ou droit commun ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-pol-16': {
    slug: 'interdiction-manifestations-france',
    seoTitle: 'Interdire une manifestation : les candidats 2027',
    seoDescription: `Après les interdictions d'octobre 2026, à partir de quel niveau de risque l'État peut-il interdire une manifestation ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-gouv-09': {
    slug: 'autonomie-corse-france',
    seoTitle: 'Autonomie de la Corse : les positions des candidats 2027',
    seoDescription: `Après le rejet du statut d'autonomie par le Sénat le 27 octobre 2026, large autonomie, statut adapté ou maintien du droit commun ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
  },
  'question-2027-fisc-10': {
    slug: 'comment-rendre-la-fiscalite-plus-verte',
    seoTitle: 'Fiscalité verte : les propositions des candidats 2027',
    seoDescription: `Supprimer, baisser ou augmenter les taxes sur ce qui pollue ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur la fiscalité verte.`,
  },
  'question-2027-trav-14': {
    slug: 'service-minimum-greve-transports-france',
    seoTitle: 'Service minimum dans les grèves : les candidats 2027',
    seoDescription: `Réquisition des grévistes, service minimum renforcé ou droit de grève total ? Comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur les grèves dans les transports.`,
  },
  'question-2027-ae-15': {
    slug: 'dissuasion-nucleaire-francaise-europe-candidats-2027',
    seoTitle: 'Dissuasion nucléaire : les positions des candidats 2027',
    seoDescription: `Désarmement, statu quo ou partage avec l'Europe : comparez les positions des ${candidatesCount} candidats à la présidentielle 2027 sur l'avenir de la dissuasion nucléaire française.`,
  },
};

// Questions that already collect impressions in Search Console but kept an auto-generated
// slug. Google cuts a title around 60 characters, so a title built as "<question text> — Les
// candidats ... répondent" never showed the promise: the whole suffix fell past the cut.
// These titles lead with the searched topic and keep the promise inside the budget.
// Everything else falls back to the raw question text (see buildQuestionSlugMap).
const searchedQuestionTitles: Record<string, string> = {
  'question-2027-fin-05': 'Droits de succession : les positions des candidats 2027',
  'question-2027-climat-05': 'Efforts pour le climat : qui doit payer ? Candidats 2027',
  'question-2027-trav-02': 'Temps de travail légal : les positions des candidats 2027',
  'question-2027-edu-05': 'Parcoursup : les positions des candidats 2027',
  'question-2027-cult-03': 'Pass Culture : les positions des candidats 2027',
  'question-2027-agri-04': 'Indépendance alimentaire : les candidats 2027',
  'question-2027-agri-05': 'Élevage et viande : les positions des candidats 2027',
  'question-2027-gouv-05': 'Bureaucratie : les propositions des candidats 2027',
  'question-2027-san-06': 'Santé mentale des jeunes : les candidats 2027',
  'question-2027-ae-09': 'Israël-Palestine : que doit faire la France ? 2027',
  'question-2027-log-08': 'Réquisition des logements vacants : les candidats 2027',
  'question-2027-eco-05': 'Attractivité économique : les candidats 2027',
  'question-2027-immi-08': 'Intégration des étrangers : les candidats 2027',
  'question-2027-ae-03': 'Armée française en Afrique : les candidats 2027',
  'question-2027-log-03': 'Airbnb et locations touristiques : les candidats 2027',
  'question-2027-pa-05': 'Pouvoir d\'achat : les propositions des candidats 2027',
  'question-2027-ae-06': 'Face à la Chine : les positions des candidats 2027',
  'question-2027-immi-05': 'Régularisation des sans-papiers : les candidats 2027',
  'question-2027-fin-03': 'Patrimoine des candidats : faut-il le publier ? 2027',
  'question-2027-soc-02': 'Droits LGBT+ : les positions des candidats 2027',
  'question-2027-fisc-02': 'Impôts de la classe moyenne : les candidats 2027',
  'question-2027-pol-01': 'Violences policières : les positions des candidats 2027',
  'question-2027-san-05': 'Remboursement des soins : les positions des candidats 2027',
  'question-2027-edu-03': 'Écrans et IA à l\'école : les positions des candidats 2027',
  'question-2027-log-04': 'Zones rurales : les propositions des candidats 2027',
  'question-2027-ae-08': 'Conflit Israël-Palestine : où sont les candidats 2027 ?',
  'question-2027-ae-10b': 'Reconnaissance de la Palestine : les candidats 2027',
  'question-2027-san-07': 'Prévention ou soins : les positions des candidats 2027',
  'question-2027-soc-04': 'PMA : les positions des candidats 2027',
  'question-2027-pol-04': 'Doctrine pénale : fermeté ou réinsertion ? Candidats 2027',
};

// Also auto-generate slugs for all remaining questions
function buildQuestionSlugMap(): QuestionSlugEntry[] {
  const entries: QuestionSlugEntry[] = [];
  for (const theme of quizz) {
    for (const question of theme.questions) {
      const hotTopic = hotTopicSlugs[question._id];
      const slug = hotTopic?.slug || slugify(question.fr);
      entries.push({
        slug,
        questionId: question._id,
        themeId: theme._id,
        themeName: theme.fr,
        fr: question.fr,
        answers: question.answers,
        scores: question.scores,
        help: question.help,
        seoTitle: hotTopic?.seoTitle || searchedQuestionTitles[question._id] || question.fr,
        seoDescription: hotTopic?.seoDescription || `Découvrez les positions des ${candidatesCount} candidats à la présidentielle 2027 : ${question.fr}`,
      });
    }
  }
  return entries;
}

export const questionSlugMap: QuestionSlugEntry[] = buildQuestionSlugMap();

export const hotTopicQuestions: QuestionSlugEntry[] = questionSlugMap.filter((q) =>
  Object.keys(hotTopicSlugs).includes(q.questionId),
);

export function getQuestionBySlug(slug: string): QuestionSlugEntry | undefined {
  return questionSlugMap.find((q) => q.slug === slug);
}

export function getQuestionSlugById(questionId: string): string | undefined {
  return questionSlugMap.find((q) => q.questionId === questionId)?.slug;
}

export function getQuestionsByThemeId(themeId: string): QuestionSlugEntry[] {
  return questionSlugMap.filter((q) => q.themeId === themeId);
}

// --- Candidate comparison pairs (top matchups) ---

export interface ComparisonPair {
  slug: string;
  candidate1Slug: string;
  candidate2Slug: string;
  candidate1Name: string;
  candidate2Name: string;
}

const topPairSlugs = [
  ['marine-le-pen', 'edouard-philippe'],
  ['marine-le-pen', 'jean-luc-melenchon'],
  ['marine-le-pen', 'eric-zemmour'],
  ['edouard-philippe', 'gabriel-attal'],
  ['edouard-philippe', 'laurent-wauquiez'],
  ['jean-luc-melenchon', 'francois-ruffin'],
  ['jean-luc-melenchon', 'raphael-glucksmann'],
  ['marine-le-pen', 'bruno-retailleau'],
  ['francois-ruffin', 'marine-tondelier'],
  ['edouard-philippe', 'francois-bayrou'],
  ['gabriel-attal', 'raphael-glucksmann'],
  ['marine-le-pen', 'gerald-darmanin'],
  ['edouard-philippe', 'bernard-cazeneuve'],
  ['jean-luc-melenchon', 'fabien-roussel'],
  ['laurent-wauquiez', 'bruno-retailleau'],
  ['eric-zemmour', 'nicolas-dupont-aignan'],
  ['francois-hollande', 'bernard-cazeneuve'],
  ['raphael-glucksmann', 'marine-tondelier'],
  ['edouard-philippe', 'dominique-de-villepin'],
  ['francois-ruffin', 'raphael-glucksmann'],
  ['marine-le-pen', 'francois-asselineau'],
  ['gabriel-attal', 'laurent-wauquiez'],
  ['jean-luc-melenchon', 'nathalie-arthaud'],
  ['xavier-bertrand', 'edouard-philippe'],
  ['delphine-batho', 'marine-tondelier'],
  ['jerome-guedj', 'raphael-glucksmann'],
  ['clementine-autain', 'jean-luc-melenchon'],
  ['david-lisnard', 'laurent-wauquiez'],
  ['gabriel-attal', 'gerald-darmanin'],
  ['francois-bayrou', 'dominique-de-villepin'],
];

export const comparisonPairs: ComparisonPair[] = topPairSlugs.map(([c1slug, c2slug]) => {
  const c1 = candidateSlugMap.find((c) => c.slug === c1slug);
  const c2 = candidateSlugMap.find((c) => c.slug === c2slug);
  return {
    slug: `${c1slug}-vs-${c2slug}`,
    candidate1Slug: c1slug,
    candidate2Slug: c2slug,
    candidate1Name: c1?.pseudo || c1slug,
    candidate2Name: c2?.pseudo || c2slug,
  };
});

// --- All possible candidate pairs (C(n, 2)) — canonical form ---

function pairKey(s1: string, s2: string): string {
  return [s1, s2].sort().join('|');
}

const curatedPairsByKey = new Map<string, ComparisonPair>(
  comparisonPairs.map((p) => [pairKey(p.candidate1Slug, p.candidate2Slug), p]),
);

export const allComparisonPairs: ComparisonPair[] = (() => {
  const out: ComparisonPair[] = [];
  for (let i = 0; i < candidateSlugMap.length; i++) {
    for (let j = i + 1; j < candidateSlugMap.length; j++) {
      const a = candidateSlugMap[i];
      const b = candidateSlugMap[j];
      const key = pairKey(a.slug, b.slug);
      const curated = curatedPairsByKey.get(key);
      if (curated) {
        out.push(curated);
      } else {
        const [first, second] = a.slug < b.slug ? [a, b] : [b, a];
        out.push({
          slug: `${first.slug}-vs-${second.slug}`,
          candidate1Slug: first.slug,
          candidate2Slug: second.slug,
          candidate1Name: first.pseudo,
          candidate2Name: second.pseudo,
        });
      }
    }
  }
  return out;
})();

export function getCanonicalPairSlug(c1Slug: string, c2Slug: string): string {
  if (c1Slug === c2Slug) return '';
  const key = pairKey(c1Slug, c2Slug);
  const curated = curatedPairsByKey.get(key);
  if (curated) return curated.slug;
  const [first, second] = c1Slug < c2Slug ? [c1Slug, c2Slug] : [c2Slug, c1Slug];
  return `${first}-vs-${second}`;
}

export function getComparisonPairsForCandidate(candidateSlug: string): ComparisonPair[] {
  return allComparisonPairs.filter(
    (p) => p.candidate1Slug === candidateSlug || p.candidate2Slug === candidateSlug,
  );
}

// --- Candidate party labels ---

/**
 * Party label per candidate slug, for display next to a name. Factual party names
 * only, never a positioning label. An empty string means the affiliation is unclear
 * or disputed (someone who left a party without joining another): nothing is shown
 * rather than something wrong.
 */
const partyBySlug: Record<string, string> = {
  'nathalie-arthaud': 'LO',
  'francois-asselineau': 'UPR',
  'delphine-batho': 'Génération Écologie',
  'xavier-bertrand': 'LR',
  'nicolas-dupont-aignan': 'DLF',
  'jerome-guedj': 'PS',
  'marine-le-pen': 'RN',
  'jordan-bardella': 'RN',
  'edouard-philippe': 'Horizons',
  'laurent-wauquiez': 'LR',
  'clementine-autain': '',
  'francois-ruffin': '',
  'marine-tondelier': 'Les Écologistes',
  'david-lisnard': 'Nouvelle Énergie',
  'gabriel-attal': 'Renaissance',
  'francois-bayrou': 'MoDem',
  'bernard-cazeneuve': 'La Convention',
  'gerald-darmanin': 'Renaissance',
  'raphael-glucksmann': 'Place publique',
  'francois-hollande': 'PS',
  'jean-luc-melenchon': 'LFI',
  'bruno-retailleau': 'LR',
  'fabien-roussel': 'PCF',
  'eric-zemmour': 'Reconquête',
  'dominique-de-villepin': '',
  'juan-branco': '',
  'patrick-sebastien': '',
  'teddy-riner': '',
  'francis-lalanne': 'France Libre',
  'florian-philippot': 'Les Patriotes',
  'karim-bouamrane': 'PS',
  'segolene-royal': 'PS',
  'philippe-brun': 'PS',
  'anasse-kazib': 'Révolution permanente',
  'selma-labib': 'NPA-R',
  'clara-egger': 'Solution démocratique',
  'antoine-mikolajczak': 'Équinoxe',
  'lydie-massard': 'UDB',
  'olivier-faure': 'PS',
  'emmanuel-maurel': 'GRS',
  'fabien-verdier': '',
  'parti-animaliste': 'PA',
  'parti-pirate': 'PP',
  'sylvain-durif': '',
  'benoit-mathieu': '',
  'olivier-becht': '',
  'natacha-polony': 'Nous sommes la France',
};

export function getCandidateParty(slug: string): string {
  return partyBySlug[slug] || '';
}

// --- Home page ---

export const homeTitle = 'Test politique 2027 : quel candidat pense comme vous ?';
export const homeDescription = `Test politique présidentielle 2027 gratuit\u00a0: ${quickQuizzCount} questions en 3 min, ou ${quizzQuestionsCount} au complet. Quel candidat pense comme vous parmi ${candidatesCount}\u00a0? Sans inscription.`;

/** ISO date the candidates' answers last changed (written by `npm run generate-candidates-light`). */
export const candidatesAnswersUpdatedAt: string = candidatesAnswersMeta.updatedAt;
export const candidatesAnswersUpdatedAtLabel = new Date(`${candidatesAnswersUpdatedAt}T12:00:00Z`).toLocaleDateString('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Paris',
});

// --- Home page FAQ ---

export interface FaqEntry {
  question: string;
  answer: string;
  /** Each `label` found in `answer` is rendered as a link; the FAQPage JSON-LD keeps the plain text. */
  links?: { label: string; to: string }[];
}

/** Rendered on the home page and serialised as its FAQPage JSON-LD: one source, so both stay in sync. */
export const homeFaq: FaqEntry[] = [
  {
    question: "Qu'est-ce que le Quizz du Berger\u00a0?",
    answer: `Un test politique gratuit pour la présidentielle 2027. Vous répondez à des questions concrètes, et un algorithme classe les ${candidatesCount} candidats du plus proche au plus éloigné de vos idées, au global et thème par thème.`,
  },
  {
    question: 'Pourquoi avoir créé ce test\u00a0?',
    answer:
      "Plus l'élection approche, plus chacun se range derrière son candidat et oublie le fond. Faire le test, c'est relativiser\u00a0: on découvre qu'on n'est pas d'accord à 100\u00a0% avec son favori, ni en désaccord à 100\u00a0% avec les autres.",
  },
  {
    question: 'Comment fonctionne le test\u00a0?',
    answer:
      "Pour chaque question, chaque candidat reçoit de 0 à 5 points\u00a0: 5 si sa réponse est la même que la vôtre, moins si elle est proche, 0 si elle n'a aucun rapport. Plus vous êtes proches, plus il a de points. Le détail est sur la page Méthodologie.",
    links: [{ label: 'Méthodologie', to: '/methodologie' }],
  },
  {
    question: 'Combien de questions y a-t-il\u00a0?',
    answer: `${quizzQuestionsCount} questions sur ${quizzThemesCount} thèmes. Le test rapide en pose ${quickQuizzCount}, en trois minutes environ.`,
    links: [{ label: 'Le test rapide', to: '/quiz-rapide' }],
  },
  {
    question: 'Faut-il répondre à toutes les questions\u00a0?',
    answer:
      "Non. Seules vos réponses comptent, et cinq suffisent pour un premier classement. Vous répondez dans l'ordre que vous voulez, et vous pouvez revenir plus tard.",
  },
  {
    question: 'Combien de temps prend le test\u00a0?',
    answer: `Trois minutes pour le test rapide, cinq pour un premier classement sur un ou deux thèmes. Comptez trente à quarante minutes pour répondre aux ${quizzQuestionsCount} questions.`,
  },
  {
    question: 'Quels candidats sont comparés\u00a0?',
    answer: `${candidatesCount} personnalités\u00a0: les candidats déclarés, ceux qui pourraient l'être et ceux qui ont renoncé (marqués «\u00a0OUT\u00a0»). La liste est tenue à jour sur la page Qui est candidat en 2027.`,
    links: [{ label: 'Qui est candidat en 2027', to: '/qui-est-candidat-2027' }],
  },
  {
    question: 'Les candidats ont-ils répondu eux-mêmes\u00a0?',
    answer:
      'Non. Leurs réponses sont établies à partir de leurs programmes officiels, de leurs déclarations publiques et de leurs votes. Chaque page candidat détaille ses réponses, question par question, pour que vous puissiez les vérifier.',
    links: [{ label: 'Chaque page candidat', to: '/candidats' }],
  },
  {
    question: 'Les positions des candidats sont-elles à jour\u00a0?',
    answer: `Elles sont corrigées quand un candidat publie son programme ou change de position. Dernière mise à jour\u00a0: ${candidatesAnswersUpdatedAtLabel}.`,
  },
  {
    question: 'Comment est calculé le pourcentage\u00a0?',
    answer:
      "C'est le total des points d'un candidat divisé par le maximum possible, soit 5 points par question à laquelle vous avez répondu. 100\u00a0% signifie que ce candidat a donné exactement vos réponses.",
  },
  {
    question: 'Que se passe-t-il si je réponds «\u00a0pas d\'avis\u00a0»\u00a0?',
    answer: 'La question ne rapporte de points à aucun candidat.',
  },
  {
    question: 'Le test me dit-il pour qui voter\u00a0?',
    answer:
      "Non. Il mesure une proximité d'idées sur des questions précises. La personnalité, le bilan et la crédibilité d'un candidat comptent aussi, et le test ne les mesure pas.",
  },
  {
    question: 'Le test est-il neutre\u00a0?',
    answer:
      "Chaque question propose plusieurs réponses concrètes, qui couvrent tout l'éventail des opinions, plutôt qu'un pour ou contre. Le test ne classe pas les candidats sur un axe gauche-droite et ne recommande personne\u00a0: il calcule une proximité entre vos réponses et les leurs. La méthode est décrite sur la page Méthodologie.",
    links: [{ label: 'Méthodologie', to: '/methodologie' }],
  },
  {
    question: 'Qui êtes-vous\u00a0? Êtes-vous orientés politiquement\u00a0?',
    answer:
      "Ni cabinet de sondage, ni école, ni parti, ni média, ni entreprise\u00a0: trois personnes, un projet indépendant et sans but lucratif, dont le code est open-source. Les premières questions ont été écrites par des étudiants de Sciences Po Toulouse, de droite et de gauche, et chaque position de candidat est vérifiable sur sa page. L'équipe est présentée sur la page Qui sommes-nous.",
    links: [
      { label: 'Qui sommes-nous', to: '/qui-sommes-nous' },
      { label: 'open-source', to: 'https://github.com/ambroselli-io/quizz-berger' },
    ],
  },
  {
    question: "Qu'en retirez-vous, vous\u00a0? Un sondage, une étude\u00a0?",
    answer:
      "Rien de tout ça. Notre seule satisfaction est d'aider chacun à mieux connaître les candidats. Le test ne peut servir ni de sondage, ni d'étude, ni de tendance\u00a0: il est anonyme, une même personne peut le refaire cent fois sans que nous puissions le savoir, et ceux qui le font ne sont pas un échantillon représentatif.",
  },
  {
    question: 'Quelle différence avec les sondages\u00a0?',
    answer:
      "Un sondage mesure des intentions de vote\u00a0; le test mesure une proximité d'idées, et seulement pour vous. Les intentions de vote sont sur la page Sondages présidentielle 2027.",
    links: [{ label: 'Sondages présidentielle 2027', to: '/sondages-presidentielle-2027' }],
  },
  {
    question: 'En quoi est-il différent des autres tests politiques\u00a0?',
    answer:
      "Chaque question propose plusieurs positions graduées plutôt qu'un pour ou contre, et une réponse proche rapporte des points. Le test compare aussi les petits candidats que d'autres outils ignorent, et il donne un résultat thème par thème.",
  },
  {
    question: 'Le test est-il gratuit\u00a0?',
    answer:
      'Oui, gratuit, sans inscription et sans publicité. Créer un pseudo est facultatif et sert seulement à retrouver vos résultats ou à les comparer avec ceux de vos amis.',
    links: [{ label: 'Créer un pseudo', to: '/login' }],
  },
  {
    question: 'Puis-je comparer mes résultats avec mes amis\u00a0?',
    answer:
      'Oui. Créez un pseudo, puis partagez votre lien\u00a0: vos amis apparaissent dans le classement à côté des candidats.',
  },
  {
    question: 'Existe-t-il une application\u00a0?',
    answer: "Oui, sur iPhone, dans l'App Store. Elle propose les mêmes questions et les mêmes candidats.",
    links: [{ label: "dans l'App Store", to: APP_STORE_URL }],
  },
];

export const homeFaqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: homeFaq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

export { quizz, slugify };
