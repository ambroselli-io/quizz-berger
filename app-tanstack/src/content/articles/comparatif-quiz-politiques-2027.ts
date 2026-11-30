import type { Article } from '~/types/article';
import { quizzQuestionsCount, quizzThemesCount } from '~/utils/quizz';
import { candidatesCount } from '~/utils/seo';

export const article: Article = {
  slug: 'comparatif-quiz-politiques-2027',
  title: 'Quel test politique faire pour la présidentielle 2027 ?',
  excerpt: `Une douzaine de tests politiques existent pour 2027 : Quizz du Berger (${quizzQuestionsCount} questions, ${candidatesCount} candidats), MonVote2027, Swipe Your President, Votons, ÉlyséeScope, Isoloir 2027, Ça vote ?, MonParti, Votona, QuiVoter 2027… Formats, nombre de questions, sources : le comparatif.`,
  date: '2026-02-11',
  tag: 'Comparatif',
  content: `
<p><em>Mis à jour le 30 novembre 2026.</em></p>

<p><strong>Réponse courte :</strong> en 2022, il y avait Elyze et la Boussole présidentielle. Pour 2027, on compte au moins douze tests politiques gratuits. La plupart fonctionnent pareil : une affirmation, vous dites si vous êtes d'accord. Ils se distinguent sur la longueur, le nombre de candidats, et la façon dont ils documentent les positions des candidats. Le <a href="/">Quizz du Berger</a> est le seul à proposer plusieurs réponses concrètes par question plutôt qu'une échelle d'accord.</p>

<p><strong>Vous avez 3 minutes ?</strong> <a href="/quiz-rapide">Faites le quiz rapide du Quizz du Berger : 20 questions</a>, et voyez de quels candidats vous êtes proche. Vous comparerez ensuite avec les autres tests.</p>

<h2>Le tableau</h2>

<table>
<tr><th>Test</th><th>Questions</th><th>Format</th><th>Candidats</th><th>À retenir</th></tr>
<tr><td><strong><a href="/">Quizz du Berger</a></strong></td><td><strong>20 (rapide) ou ${quizzQuestionsCount}</strong></td><td><strong>3 à 6 réponses concrètes</strong></td><td><strong>${candidatesCount}</strong></td><td><strong>Résultats par thème, comparaison entre amis, 207 000 utilisateurs en 2022</strong></td></tr>
<tr><td><a href="https://monvote2027.fr">MonVote2027</a></td><td>20 ou 100</td><td>Échelle d'accord à 5 niveaux</td><td>Non précisé</td><td>Pondération des thèmes, données ouvertes</td></tr>
<tr><td><a href="https://swipeyourpresident.com">Swipe Your President</a></td><td>40 (jusqu'à 100)</td><td>Échelle d'accord, parcours adaptatif</td><td>22 classés</td><td>Chaque position citée et datée, classement complet à 1,99 €</td></tr>
<tr><td><a href="https://votons-2027.fr">Votons</a></td><td>Non précisé</td><td>Swipe pour / contre</td><td>20</td><td>Appli iOS et Android, 30 propositions par candidat</td></tr>
<tr><td><a href="https://elyseescope.com">ÉlyséeScope</a></td><td>15 ou 30</td><td>Pour / contre, poids x2</td><td>Non précisé</td><td>Concordance par thème, open source</td></tr>
<tr><td><a href="https://isoloir2027.fr">Isoloir 2027</a></td><td>20 ou 77</td><td>Échelle d'accord à 5 niveaux</td><td>25</td><td>Citations vérifiées mot pour mot, mini-jeux</td></tr>
<tr><td><a href="https://xn--avote-xra.fr">Ça vote ?</a></td><td>24 ou 111</td><td>Pour, contre ou entre les deux</td><td>37</td><td>Positions trouvées par IA, citations sourcées</td></tr>
<tr><td><a href="https://mon-parti.fr/quiz/">MonParti</a></td><td>33 ou 210</td><td>Échelle d'accord et curseurs chiffrés</td><td>27 partis</td><td>Compare des partis, marge d'erreur affichée</td></tr>
<tr><td><a href="https://votona.fr">Votona</a></td><td>37 sujets</td><td>D'accord, pas d'accord, neutre</td><td>34</td><td>Veille quotidienne assistée par IA</td></tr>
<tr><td><a href="https://pourqui2027.fr">Pour qui ? 2027</a></td><td>Jusqu'à 63</td><td>Questions par thème choisi</td><td>12</td><td>Proximité par thème, actualité sourcée</td></tr>
<tr><td><a href="https://quivoter2027.com">QuiVoter 2027</a></td><td>14 ou 32 sujets</td><td>Échelle de -2 à +2</td><td>19</td><td>Positions résumées à la main, pas des citations</td></tr>
<tr><td>presid</td><td>Non précisé</td><td>Swipe sur des mesures</td><td>Non précisé</td><td>Appli iOS, noms révélés après les réponses</td></tr>
</table>

<p>Chiffres relevés sur chaque site le 30 novembre 2026. Ils bougent avec les déclarations de candidature.</p>

<h2>Pourquoi des réponses plutôt qu'une échelle d'accord</h2>
<p>Prenez les armes de la police en manifestation. Un test à échelle vous montre une affirmation, « Il faut interdire le LBD », et vous demande si vous êtes d'accord. Mais si vous êtes d'accord, vous voulez aussi retirer le gaz lacrymogène ? Ou seulement le LBD ? Le test ne le saura jamais.</p>
<p>Le Quizz du Berger pose la question et vous laisse choisir votre position :</p>
<ul>
<li>Aucune arme : retirer LBD, grenades, gaz lacrymogène et canons à eau</li>
<li>Interdire le LBD et les grenades, garder le gaz lacrymogène et les canons à eau</li>
<li>Garder l'arsenal actuel</li>
<li>Élargir l'arsenal avec de nouveaux équipements</li>
</ul>
<p>Vous répondez ce que vous pensez vraiment, pas un degré d'accord avec la phrase de quelqu'un d'autre. Et une réponse voisine de celle d'un candidat rapporte des points : on n'est pas noté tout ou rien.</p>

<h2>Le Quizz du Berger</h2>
<p>En 2022, plus de 207 000 personnes l'ont fait, pour 9,7 millions de réponses. Un quart est allé jusqu'au bout de toutes les questions. Il revient pour 2027 avec ${quizzQuestionsCount} questions sur ${quizzThemesCount} thèmes et ${candidatesCount} candidats.</p>
<p>Ce qui fait qu'on y revient : le <strong>résultat thème par thème</strong>. Vous pensez comme un candidat sur l'économie, comme un autre sur l'immigration, et comme un troisième, que vous n'auriez jamais imaginé, sur l'écologie. C'est là que les surprises arrivent. Ensuite, vous <strong>comparez avec vos amis</strong> sous un pseudonyme, et la discussion part de vraies réponses plutôt que d'étiquettes.</p>
<p>Vous marquez d'une étoile les questions qui comptent pour vous, elles ont leur propre classement. Vous répondez aux thèmes qui vous intéressent, dans l'ordre que vous voulez, ou au <a href="/quiz-rapide">quiz rapide de 20 questions</a> pour commencer. Gratuit, sans inscription, code open source.</p>
<p><a href="/quiz-rapide">→ Lancer le quiz rapide</a></p>

<h2>Les tests à échelle d'accord</h2>
<p><strong><a href="https://monvote2027.fr">MonVote2027</a></strong> est le plus visité. 20 ou 100 affirmations, une échelle à 5 niveaux, la possibilité de donner plus de poids à un thème (de 0,5 à 3). Les sources sont listées question par question sur chaque fiche candidat. Notre <a href="/blog/monvote2027-vs-quizz-du-berger">comparatif détaillé avec MonVote2027</a>.</p>
<p><strong><a href="https://swipeyourpresident.com">Swipe Your President</a></strong> pose 40 questions en 4 minutes, avec un parcours qui s'adapte à vos réponses. C'est le plus documenté : plus de 1 500 positions, chacune reliée à une citation, un lien et une date. Le résultat de base est gratuit, le classement complet coûte 1,99 €. Disponible aussi en appli.</p>
<p><strong><a href="https://isoloir2027.fr">Isoloir 2027</a></strong> propose 20 ou 77 affirmations et 25 candidats. Un programme vérifie que chaque citation figure mot pour mot sur la page source. Le site ajoute une moyenne des sondages et des petits jeux (« Qui a dit ça ? »).</p>
<p><strong><a href="https://mon-parti.fr/quiz/">MonParti</a></strong> compare à 27 partis plutôt qu'à des candidats, en 33 ou 210 questions. Il affiche une marge d'erreur à côté de chaque résultat, ce que personne d'autre ne fait.</p>

<h2>Les tests pour / contre</h2>
<p><strong><a href="https://votons-2027.fr">Votons</a></strong> reprend le principe d'Elyze : on swipe à droite pour, à gauche contre. Un candidat n'entre dans le quiz qu'avec 30 propositions tirées de ses propres textes. Appli iOS et Android, sans publicité.</p>
<p><strong><a href="https://elyseescope.com">ÉlyséeScope</a></strong> propose 15 ou 30 affirmations, pour ou contre, avec un bouton pour compter double une question importante. Concordance affichée thème par thème. Open source.</p>
<p><strong><a href="https://xn--avote-xra.fr">Ça vote ?</a></strong> va jusqu'à 111 affirmations (24 en version rapide) et 37 candidatures. Les positions sont collectées par IA, « avec le moins d'intervention humaine possible », et chacune cite la phrase exacte du candidat.</p>
<p><strong><a href="https://votona.fr">Votona</a></strong> couvre 37 sujets et 34 candidatures, avec une note d'importance par sujet. Une veille quotidienne assistée par IA met les positions à jour.</p>
<p><strong>presid</strong> est une appli iOS créée par deux étudiants. On swipe sur des mesures sans savoir qui les porte, les noms ne sont révélés qu'à la fin.</p>

<h2>Les autres</h2>
<p><strong><a href="https://pourqui2027.fr">Pour qui ? 2027</a></strong> vous fait choisir vos thèmes prioritaires, puis jusqu'à 63 questions sur 12 candidats, avec une proximité par thème. <strong><a href="https://quivoter2027.com">QuiVoter 2027</a></strong> pose 14 ou 32 sujets notés de -2 à +2, pour 19 candidats ; ses positions sont résumées à la main, ce ne sont pas des citations.</p>

<h2>Et Elyze, la Boussole présidentielle ?</h2>
<p>Les deux références de 2022 n'ont pas de version 2027 à ce jour. Le domaine d'Elyze est parqué, et nous n'avons pas trouvé de Boussole présidentielle pour 2027. Notre ancien <a href="/blog/alternative-elyze-2027">comparatif avec Elyze</a> reste en ligne pour mémoire.</p>

<h2>Lequel choisir</h2>
<p>Pour aller vite : Votons ou ÉlyséeScope en version express. Pour vérifier chaque position avec sa citation : Swipe Your President ou Isoloir 2027. Pour se comparer à des partis plutôt qu'à des personnes : MonParti. Pour répondre ce que vous pensez vraiment, découvrir avec qui vous êtes d'accord thème par thème et comparer avec vos amis : le Quizz du Berger.</p>
<p>Le plus instructif reste d'en faire deux ou trois. Quand un candidat arrive en tête partout, c'est un signal. Quand il change d'un test à l'autre, ça vaut le coup de regarder pourquoi. Commencez par le nôtre, vous aurez votre résultat par thème pour comparer.</p>

<p><a href="/quiz-rapide">→ Le quiz rapide (20 questions)</a> · <a href="/themes">→ Le quiz complet, thème par thème</a></p>
`,
  schema: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Quel test politique faire pour la présidentielle 2027 ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Une douzaine de tests politiques gratuits existent pour la présidentielle 2027 : le Quizz du Berger (${quizzQuestionsCount} questions, ${candidatesCount} candidats, 3 à 6 réponses concrètes par question), MonVote2027, Swipe Your President, Votons, ÉlyséeScope, Isoloir 2027, Ça vote ?, MonParti, Votona, Pour qui ? 2027, QuiVoter 2027 et presid. La plupart demandent si l'on est d'accord avec une affirmation ; ils diffèrent par la longueur, le nombre de candidats et la façon de sourcer les positions.`,
        },
      },
      {
        '@type': 'Question',
        name: 'Quel est le test politique 2027 le plus détaillé ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `MonParti (210 questions) et le Quizz du Berger (${quizzQuestionsCount} questions sur ${quizzThemesCount} thèmes) sont les plus longs. Le Quizz du Berger est le seul à proposer 3 à 6 réponses concrètes par question au lieu d'une échelle d'accord, avec un classement des ${candidatesCount} candidats thème par thème.`,
        },
      },
      {
        '@type': 'Question',
        name: 'Elyze existe-t-il pour la présidentielle 2027 ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Pas à ce jour : le domaine d'Elyze est parqué au 30 novembre 2026. Votons reprend le même principe de swipe pour / contre, en appli iOS et Android.",
        },
      },
      {
        '@type': 'Question',
        name: 'Ces tests politiques 2027 sont-ils gratuits ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Oui, tous permettent de faire le test gratuitement et sans compte. Seul Swipe Your President fait payer une partie du résultat (classement complet à 1,99 €).',
        },
      },
    ],
  },
};
