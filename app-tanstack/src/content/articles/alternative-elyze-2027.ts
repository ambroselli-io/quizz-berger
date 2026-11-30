import type { Article } from '~/types/article';
import { quizzQuestionsCount, quizzThemesCount } from '~/utils/quizz';
import { candidatesCount } from '~/utils/seo';

export const article: Article = {
  slug: 'alternative-elyze-2027',
  title: 'Elyze 2027 : pas de nouvelle version, quelle alternative ?',
  excerpt:
    "Elyze, le « Tinder de la présidentielle » de 2022, n'a pas de version 2027 : son site est fermé. Le Quizz du Berger, déjà utilisé par 207 000 personnes en 2022, revient avec des réponses plus nuancées et des résultats par thème.",
  date: '2026-02-11',
  tag: 'Comparatif',
  content: `
<p><em>Mis à jour le 30 novembre 2026.</em></p>

<p><strong>Réponse courte :</strong> Elyze n'existe pas pour 2027. Son nom de domaine est parqué, il n'y a plus de quiz en ligne. Si vous cherchez un test pour savoir de quel candidat vous êtes proche, le <a href="/">Quizz du Berger</a> est là : ${quizzQuestionsCount} questions, ${candidatesCount} candidats, ou un <a href="/quiz-rapide">quiz rapide de 20 questions</a>. Gratuit, sans inscription.</p>

<h2>Ce qu'était Elyze</h2>
<p>Elyze a popularisé les quiz politiques en France pendant la présidentielle 2022. Le principe : une carte par proposition, on swipe à droite si on est d'accord, à gauche sinon, comme sur Tinder. Rapide, ludique, et un gros succès.</p>
<p>La même année, le Quizz du Berger a été utilisé par plus de 207 000 personnes, avec 9,7 millions de réponses. Un quart des utilisateurs a répondu à toutes les questions. Il revient pour 2027, Elyze non.</p>

<h2>Ce que le Quizz du Berger fait différemment</h2>

<table>
<tr><th>Critère</th><th>Quizz du Berger</th><th>Elyze (2022)</th></tr>
<tr><td>Disponible en 2027</td><td>Oui</td><td>Non</td></tr>
<tr><td>Format des réponses</td><td>3 à 6 réponses concrètes par question</td><td>D'accord / Pas d'accord</td></tr>
<tr><td>Résultats</td><td>Global et thème par thème (${quizzThemesCount} thèmes)</td><td>Classement global</td></tr>
<tr><td>Comparaison avec ses amis</td><td>Oui</td><td>Non</td></tr>
<tr><td>Candidats</td><td>${candidatesCount}</td><td>Ceux de 2022</td></tr>
<tr><td>Open source</td><td>Oui</td><td>Non</td></tr>
</table>

<h3>Des réponses plutôt qu'un oui ou un non</h3>
<p>Sur la plupart des sujets, on n'est pas simplement « pour » ou « contre ». Sur les armes de la police en manifestation, par exemple, on peut vouloir tout retirer, interdire seulement le LBD et les grenades, garder l'arsenal actuel ou l'élargir. Le Quizz du Berger propose ces positions telles quelles, et une réponse voisine de celle d'un candidat rapporte des points, même si ce n'est pas exactement la même.</p>

<h3>Un résultat par thème</h3>
<p>Vous pouvez penser comme un candidat sur l'économie et comme un autre sur l'immigration. Le classement thème par thème le montre, là où un score global l'écrase. C'est souvent là que les surprises arrivent.</p>

<h3>Comparer avec ses amis</h3>
<p>Vous enregistrez vos résultats sous un pseudonyme et vous comparez avec vos proches. La discussion part de vraies réponses, pas d'étiquettes.</p>

<h2>Et si je veux le swipe d'Elyze ?</h2>
<p><a href="https://votons-2027.fr">Votons</a> reprend le principe pour 2027 : swipe pour / contre, en appli iOS et Android. Le <a href="/blog/comparatif-quiz-politiques-2027">comparatif des tests politiques 2027</a> présente aussi les autres.</p>

<p><a href="/themes">→ Faire le Quizz du Berger</a></p>
`,
  schema: {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Elyze 2027 : pas de nouvelle version, quelle alternative ?',
    description:
      "Elyze n'a pas de version pour la présidentielle 2027. Le Quizz du Berger en est l'alternative, avec des réponses nuancées et des résultats par thème.",
    author: { '@type': 'Person', name: 'Arnaud Ambroselli' },
    datePublished: '2026-02-11',
    dateModified: '2026-11-30',
  },
};
