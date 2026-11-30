/**
 * Publishes open-data/ (scripts/export-open-data.ts) to data.gouv.fr through its API.
 * Creates the organisation and the datasets on the first run, then only replaces the files.
 * The ids are kept in scripts/open-data-datasets.json (commit it).
 *
 * Usage: npx tsx scripts/publish-open-data.ts [--dry-run]
 * The key comes from DATAGOUV_API_KEY, or from the same line in app-tanstack/.env (gitignored).
 */
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';

const API = 'https://www.data.gouv.fr/api/1';
const SITE = 'https://www.quizz-du-berger.com';
const envFile = resolve(import.meta.dirname, '../.env');
const KEY =
  process.env.DATAGOUV_API_KEY ||
  (existsSync(envFile) ? readFileSync(envFile, 'utf8').match(/^DATAGOUV_API_KEY=(.+)$/m)?.[1].trim() : undefined);
const DRY = process.argv.includes('--dry-run');
const OUT = resolve(import.meta.dirname, '../open-data');
const STATE = resolve(import.meta.dirname, 'open-data-datasets.json');
const LOGO = resolve(import.meta.dirname, '../public/logo512.png');

interface State {
  organization?: string;
  datasets: Record<string, { id: string; resources: Record<string, string> }>;
}
const state: State = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : { datasets: {} };
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');

const ABOUT = `Le Quizz du Berger (${SITE}) est un test politique gratuit pour la présidentielle 2027 : 200 questions sur 21 thèmes, comparées aux positions des candidats. Le site n'est rattaché à aucun parti ni à aucun candidat.`;

const ORGANIZATION = {
  name: 'Le Quizz du Berger',
  url: SITE,
  description: `${ABOUT}\n\nNous publions ici les données qui font tourner le quiz : les positions des candidats avec leurs sources, la chronologie des candidatures, la proximité entre candidats, la moyenne des sondages et les questions elles-mêmes, avec la matrice de calcul.`,
};

interface Resource {
  file: string;
  title: string;
  description: string;
}
interface Dataset {
  key: string;
  title: string;
  description: string;
  tags: string[];
  resources: Resource[];
}

const COMMON = `\n\n## Citer\n\nLe Quizz du Berger, ${SITE}, Licence Ouverte 2.0. Les données sont régénérées à chaque mise à jour du site ; la date de la version figure dans l'historique du jeu de données.\n\nUne erreur, une source manquante : contact via ${SITE}/contact.`;

const DATASETS: Dataset[] = [
  {
    key: 'positions-candidats',
    title: 'Présidentielle 2027 : positions des candidats sur 200 questions, avec sources et citations',
    tags: ['presidentielle-2027', 'election-presidentielle', 'candidats', 'programmes', 'positions-politiques'],
    description: `La position de chaque candidat à la présidentielle 2027 sur les 200 questions du Quizz du Berger, et pour une partie d'entre elles la source publique qui la fonde : programme, vote nominatif, interview ou déclaration, avec la citation mot pour mot, le média et la date.

${ABOUT}

## Méthode

Les candidats n'ont pas répondu eux-mêmes au quiz. Chaque réponse est notre lecture de leurs prises de position publiques. Pour les principaux candidats déclarés, nous avons cherché, question par question, une preuve publique et datée : d'abord leur programme 2027, puis leurs votes (Assemblée, Sénat, Parlement européen), puis leurs interviews et déclarations reprises par la presse. Chaque citation a été copiée depuis la page source puis vérifiée automatiquement sur cette page. Quand la source contredisait notre estimation, la réponse a été corrigée.

La colonne \`sourcee\` distingue les deux cas : \`oui\` quand une source publique soutient la réponse, \`non\` quand la réponse reste notre lecture. Une question sans source n'est pas une question sans position : c'est une question où nous n'avons pas trouvé de preuve assez nette.

Les candidats retirés gardent leurs réponses (colonne \`statut_candidature\`).

## Fichiers

- \`questions.csv\` : les 200 questions. \`question_id\`, \`theme_id\`, \`theme\`, \`question\`, \`nb_reponses\`, \`reponses\` (index et texte, séparés par « | »), \`page_question\`.
- \`positions.csv\` : une ligne par candidat et par question. \`candidat_slug\`, \`candidat\`, \`parti\`, \`statut_candidature\` (déclaré, retiré, pressenti), \`theme_id\`, \`theme\`, \`question_id\`, \`question\`, \`reponse_index\` (0 = première réponse), \`reponse\`, \`sourcee\` (oui/non), \`nb_sources\`, \`page_candidat\`.
- \`sources.csv\` : une ligne par source. \`candidat_slug\`, \`candidat\`, \`question_id\`, \`question\`, \`reponse_index\`, \`reponse\`, \`type\` (programme, vote, interview, declaration, communique, tribune, reseau), \`date\` (AAAA-MM-JJ, AAAA-MM ou AAAA), \`media\`, \`titre\`, \`url\`, \`citation\`.
- \`positions.json\` : le même contenu, regroupé par candidat.

Les citations sont de courts extraits, reproduits au titre du droit de citation avec leur source ; elles restent la propriété de leurs auteurs.${COMMON}`,
    resources: [
      { file: 'positions.csv', title: 'Positions des candidats (une ligne par candidat et par question)', description: 'Réponse de chaque candidat à chaque question, et si elle est sourcée.' },
      { file: 'sources.csv', title: 'Sources et citations (une ligne par source)', description: 'Programme, vote, interview ou déclaration qui fonde une position, avec la citation, le média, la date et le lien.' },
      { file: 'questions.csv', title: 'Questions du quiz et réponses possibles', description: 'Les 200 questions, leur thème et leurs réponses possibles.' },
      { file: 'positions.json', title: 'Positions et sources, regroupées par candidat (JSON)', description: 'Le contenu des trois fichiers CSV en un seul fichier.' },
    ],
  },
  {
    key: 'candidatures',
    title: "Candidats à la présidentielle 2027 : qui est candidat, qui s'est retiré, chronologie sourcée",
    tags: ['presidentielle-2027', 'election-presidentielle', 'candidats', 'candidatures'],
    description: `Toutes les personnes de la course à la présidentielle 2027 suivies par le Quizz du Berger : candidats déclarés, pressentis et retirés, avec chaque étape datée (déclaration, retrait, ralliement) et au moins une source de presse par étape.

${ABOUT}

Ce suivi alimente la page ${SITE}/qui-est-candidat-2027 et les pages ${SITE}/candidature/{slug}. Il est mis à jour au fil de la campagne.

## Fichiers

- \`candidatures.csv\` : une ligne par personne. \`slug\`, \`nom\`, \`statut\` (déclaré, retiré, pressenti), \`mouvement\`, \`date_declaration\`, \`date_retrait\`, \`resume\`, \`page\`.
- \`evenements.csv\` : une ligne par étape et par source. \`slug\`, \`nom\`, \`date\` (AAAA-MM-JJ ou AAAA-MM), \`type\` (déclaration, retrait, étape), \`evenement\`, \`source_numero\`, \`source_media\`, \`source_url\`, \`source_date\`.${COMMON}`,
    resources: [
      { file: 'candidatures.csv', title: 'Candidatures (une ligne par personne)', description: 'Statut de chaque candidature, mouvement, dates de déclaration et de retrait.' },
      { file: 'evenements.csv', title: 'Chronologie des candidatures, avec sources', description: 'Chaque étape datée de chaque candidature, avec ses sources de presse.' },
    ],
  },
  {
    key: 'proximite-candidats',
    title: 'Présidentielle 2027 : proximité politique entre les candidats, au total et thème par thème',
    tags: ['presidentielle-2027', 'election-presidentielle', 'candidats', 'comparaison'],
    description: `Le taux d'accord entre chaque paire de candidats à la présidentielle 2027, calculé sur leurs réponses aux 200 questions du Quizz du Berger, au total et thème par thème.

${ABOUT}

## Calcul

Pour chaque question, la matrice de scores du quiz donne de 0 à 5 points selon l'écart entre deux réponses (5 = même réponse). La matrice n'est pas symétrique : pour une paire, on fait la moyenne des deux sens. Les questions où l'un des deux n'a pas d'avis ne comptent pas. Le taux est le total des points divisé par le maximum possible. La matrice est publiée dans le jeu « Quiz présidentielle 2027 : 200 questions politiques et la matrice de calcul des affinités ».

Ce sont les mêmes chiffres que dans la rubrique « candidats les plus proches » de chaque fiche ${SITE}/candidat/{slug}.

## Fichiers

- \`proximite.csv\` : une ligne par paire. \`candidat_a_slug\`, \`candidat_a\`, \`statut_a\`, \`candidat_b_slug\`, \`candidat_b\`, \`statut_b\`, \`accord_pourcent\` (0-100), \`reponses_identiques\`, \`questions_comparees\`.
- \`proximite-par-theme.csv\` : une ligne par paire et par thème. \`candidat_a_slug\`, \`candidat_a\`, \`candidat_b_slug\`, \`candidat_b\`, \`theme_id\`, \`theme\`, \`accord_pourcent\`, \`reponses_identiques\`, \`questions_comparees\`.${COMMON}`,
    resources: [
      { file: 'proximite.csv', title: "Taux d'accord entre chaque paire de candidats", description: 'Pourcentage d’accord, réponses identiques et questions comparées, pour chaque paire.' },
      { file: 'proximite-par-theme.csv', title: "Taux d'accord par thème", description: 'Le même calcul, thème par thème.' },
    ],
  },
  {
    key: 'sondages',
    title: 'Sondages présidentielle 2027 : moyenne des intentions de vote au premier tour et duels du second tour',
    tags: ['presidentielle-2027', 'election-presidentielle', 'sondages', 'intentions-de-vote'],
    description: `La moyenne des intentions de vote pour la présidentielle 2027 : classement du premier tour sur les 45 derniers jours, moyennes mois par mois depuis 2025, derniers sondages publiés et duels de second tour.

${ABOUT}

## Origine des données

Les sondages viennent du jeu de données ouvert de MieuxVoter (https://github.com/MieuxVoter/presidentielle2027, licence MIT), complété par les sondages publiés depuis sa dernière mise à jour (notices de la Commission des sondages, publications des instituts). Nous calculons les moyennes : chaque hypothèse de premier tour publiée compte pour une observation. Ces chiffres alimentent ${SITE}/sondages-presidentielle-2027.

Un sondage n'est pas une prévision. Les candidats que les instituts ne testent pas n'apparaissent pas.

## Fichiers

- \`moyenne-sondages.csv\` : classement du premier tour. \`rang\`, \`candidat_slug\`, \`candidat\`, \`moyenne_intentions\` (%), \`hypotheses\`, \`periode_debut\`, \`periode_fin\`.
- \`moyennes-mensuelles.csv\` : \`candidat_slug\`, \`candidat\`, \`mois\`, \`moyenne_intentions\`, \`hypotheses\`.
- \`derniers-sondages.csv\` : une ligne par candidat et par sondage. \`institut\`, \`commanditaire\`, \`debut\`, \`fin\`, \`echantillon\`, \`hypothese\`, \`candidat\`, \`intentions\`, \`source\`.
- \`second-tour.csv\` : \`candidat_a\`, \`score_a\`, \`candidat_b\`, \`score_b\`, \`sondages\`, \`dernier_sondage\`, \`instituts\`, \`periode_debut\`.${COMMON}`,
    resources: [
      { file: 'moyenne-sondages.csv', title: 'Moyenne des sondages du premier tour (45 derniers jours)', description: 'Classement des candidats testés par les instituts.' },
      { file: 'moyennes-mensuelles.csv', title: 'Moyennes mensuelles des intentions de vote', description: 'Historique mois par mois depuis 2025.' },
      { file: 'derniers-sondages.csv', title: 'Derniers sondages publiés', description: 'Résultats des derniers sondages, candidat par candidat, avec leur source.' },
      { file: 'second-tour.csv', title: 'Duels de second tour', description: 'Moyenne de chaque duel testé.' },
    ],
  },
  {
    key: 'quiz-questions',
    title: 'Quiz présidentielle 2027 : 200 questions politiques et la matrice de calcul des affinités',
    tags: ['presidentielle-2027', 'election-presidentielle', 'quiz', 'test-politique'],
    description: `Les 200 questions du Quizz du Berger, réparties en 21 thèmes, avec leurs réponses possibles et la matrice qui note l'écart entre deux réponses. C'est tout ce qu'il faut pour refaire le calcul des affinités entre un électeur et les candidats.

${ABOUT}

## Calcul

Pour une question, \`points\` est le nombre de points (0 à 5) que gagne un candidat dont la réponse est \`reponse_candidat_index\` quand l'utilisateur a répondu \`reponse_utilisateur_index\`. Le score d'un candidat est la somme de ses points divisée par le maximum possible. La réponse « Ça ne m'intéresse pas / Je n'ai pas d'avis » donne 0 partout et ne compte pas.

## Fichiers

- \`questions.csv\` : \`question_id\`, \`theme_id\`, \`theme\`, \`question\`, \`nb_reponses\`, \`reponses\`, \`page_question\`.
- \`matrice-scores.csv\` : \`question_id\`, \`reponse_utilisateur_index\`, \`reponse_utilisateur\`, \`reponse_candidat_index\`, \`reponse_candidat\`, \`points\`.
- \`quiz-2027.json\` : le fichier source du quiz (thèmes, questions, réponses, matrice).${COMMON}`,
    resources: [
      { file: 'questions.csv', title: 'Les 200 questions et leurs réponses possibles', description: 'Questions du quiz, thème et réponses.' },
      { file: 'matrice-scores.csv', title: 'Matrice de scores (points entre deux réponses)', description: 'Points de 0 à 5 pour chaque couple de réponses, question par question.' },
      { file: 'quiz-2027.json', title: 'Fichier source du quiz (JSON)', description: 'Thèmes, questions, réponses et matrice de scores.' },
    ],
  },
];

async function call(method: string, path: string, body?: unknown, form?: FormData) {
  if (DRY) {
    console.log(`[dry-run] ${method} ${path}`);
    return { id: `dry-${path}` };
  }
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'X-API-KEY': KEY!, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : {};
}

function fileForm(path: string) {
  const form = new FormData();
  const name = path.split('/').pop()!;
  form.append('file', new Blob([readFileSync(path)], { type: ({ png: 'image/png', csv: 'text/csv', json: 'application/json' } as Record<string, string>)[name.split('.').pop()!] ?? 'application/octet-stream' }), name);
  return form;
}

async function main() {
  if (!KEY && !DRY) throw new Error('DATAGOUV_API_KEY is missing');

  if (!state.organization) {
    const org = await call('POST', '/organizations/', ORGANIZATION);
    state.organization = org.id;
    save();
    if (existsSync(LOGO)) await call('POST', `/organizations/${org.id}/logo/`, undefined, fileForm(LOGO));
    console.log(`organisation créée : ${org.id}`);
  }

  for (const dataset of DATASETS) {
    const meta = {
      title: dataset.title,
      description: dataset.description,
      organization: state.organization,
      license: 'lov2',
      frequency: 'weekly',
      tags: dataset.tags,
    };
    let entry = state.datasets[dataset.key];
    if (!entry) {
      const created = await call('POST', '/datasets/', meta);
      entry = state.datasets[dataset.key] = { id: created.id, resources: {} };
      save();
      console.log(`jeu créé : ${dataset.key} → ${created.page ?? created.id}`);
    } else {
      await call('PUT', `/datasets/${entry.id}/`, meta);
    }

    for (const resource of dataset.resources) {
      const path = resolve(OUT, dataset.key, resource.file);
      const rid = entry.resources[resource.file];
      const uploaded = rid
        ? await call('POST', `/datasets/${entry.id}/resources/${rid}/upload/`, undefined, fileForm(path))
        : await call('POST', `/datasets/${entry.id}/upload/`, undefined, fileForm(path));
      const id = rid ?? uploaded.id;
      entry.resources[resource.file] = id;
      save();
      await call('PUT', `/datasets/${entry.id}/resources/${id}/`, {
        title: resource.title,
        description: resource.description,
      });
      console.log(`  ${resource.file} ${rid ? 'remplacé' : 'ajouté'}`);
    }
  }
  if (DRY) console.log('[dry-run] nothing sent');
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
