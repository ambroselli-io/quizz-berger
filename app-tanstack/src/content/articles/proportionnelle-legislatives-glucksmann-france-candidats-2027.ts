import type { Article } from '~/types/article';
import { candidatesCount } from '~/utils/seo';

const FRANCEINFO_MEETING =
  'https://www.franceinfo.fr/politique/raphael-glucksmann/video-s-il-est-elu-raphael-glucksmann-promet-l-instauration-de-la-proportionnelle-avant-de-dissoudre-l-assemblee-nationale_8317320.html';
const LCP = 'https://lcp.fr/actualites/proportionnelle-pour-les-legislatives-comment-la-proposition-de-raphael-glucksmann';
const SURLIGNEURS =
  'https://lessurligneurs.eu/presidentielle-2027-raphael-glucksmann-pourra-t-il-instaurer-la-proportionnelle-avant-de-dissoudre-lassemblee-nationale/';
const FRANCEINFO_PARTIS =
  'https://www.franceinfo.fr/politique/proportionnelle-aux-elections-legislatives-qu-en-pensent-les-differents-partis-politiques_7271859.html';
const MELENCHON_PROGRAMME = 'https://melenchon2027.fr/programme/livre/fonder-la-6e-republique/chapitre1';
const PLACE_PUBLIQUE = 'https://place-publique.eu/document/6J8wjk3EW8dBCLwKxa7J96/projet-placepublique-acte1.pdf';
const EQUINOXE = 'https://parti-equinoxe.fr/programme-2027/operation-montesquieu-partage-du-pouvoir/';

const ext = (url: string, text: string) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;

const title = `Proportionnelle aux législatives : la promesse de Glucksmann et les positions des ${candidatesCount} candidats à la présidentielle 2027`;

export const article: Article = {
  slug: 'proportionnelle-legislatives-glucksmann-france-candidats-2027',
  title,
  excerpt:
    "Raphaël Glucksmann promet de changer le mode d'élection des députés avant de dissoudre l'Assemblée. Comment fonctionnerait la proportionnelle, et quels candidats à 2027 la veulent ?",
  date: '2026-12-14',
  tag: 'Analyse',
  content: `
<p>« ${ext(SURLIGNEURS, "Avant de dissoudre, nous passerons la proportionnelle")} », a lancé Raphaël Glucksmann le 6 décembre à La Villette, lors de son premier grand meeting de campagne. Élu, le candidat du Parti socialiste et de Place publique ferait voter un nouveau mode de scrutin par l'Assemblée actuelle, puis seulement ensuite appellerait les Français à élire de nouveaux députés. Il veut une Assemblée « ${ext(FRANCEINFO_MEETING, "représentative des choix du peuple français")} », où les partis n'auraient plus à se « compromettre dans des marchandages piteux ».</p>

<h2>La proportionnelle aux législatives, c'est quoi ?</h2>
<p>Aujourd'hui, les 577 députés sont élus au scrutin majoritaire à deux tours, un par circonscription. Ce mode de scrutin n'est pas écrit dans la Constitution, ${ext(SURLIGNEURS, "seulement dans l'article L. 123 du code électoral")}. Avec la proportionnelle, chaque parti reçoit un nombre de sièges proche de son score. Elle n'a servi qu'une fois sous la V<sup>e</sup> République, en 1986. François Mitterrand l'avait instaurée, ${ext(FRANCEINFO_PARTIS, "sans empêcher la victoire du RPR de Jacques Chirac, qui a rétabli le scrutin majoritaire")}.</p>
<p>Il existe plusieurs versions. La proportionnelle intégrale par département, comme en 1986, est ${ext(FRANCEINFO_PARTIS, "celle que défend le MoDem")}. Le RN plaide pour une proportionnelle avec une prime de sièges pour la liste arrivée en tête. Le système mixte, sur le modèle allemand, combine des députés de circonscription et des députés élus sur des listes.</p>

<h3>Laquelle choisirait Raphaël Glucksmann ?</h3>
<p>Il ne l'a pas encore dit. Le projet de Place publique parle d'${ext(PLACE_PUBLIQUE, "une proportionnelle « de préférence par circonscriptions régionales avec un fléchage départemental des candidats »")}. Une autre piste vient de ses soutiens : en octobre 2025, Jérôme Guedj, Emmanuel Maurel, Jérémie Iordanoff et Aurélien Rousseau ont cosigné une proposition de loi transpartisane qui ferait élire ${ext(LCP, "347 députés en circonscription et 230 sur des listes nationales à la proportionnelle")}. Emmanuel Maurel reconnaît que ce système « n'est pas le plus simple à mettre en œuvre rapidement » et annonce que le candidat précisera sa position en janvier.</p>

<h2>Comment le débat est revenu</h2>
<ul>
<li><strong>1986</strong> : seules législatives de la V<sup>e</sup> République à la proportionnelle.</li>
<li><strong>2018</strong> : Emmanuel Macron propose ${ext(FRANCEINFO_PARTIS, "un système mixte avec 15 % des députés élus à la proportionnelle")}. La réforme est abandonnée.</li>
<li><strong>Avril-mai 2025</strong> : François Bayrou, alors Premier ministre, reçoit tous les partis à Matignon pour les consulter sur ce changement. Le RN, LFI, les Écologistes et Place publique se disent favorables, Horizons et LR opposés, le PS et le PCF hésitants.</li>
<li><strong>Octobre 2025</strong> : dépôt à l'Assemblée de la proposition de loi transpartisane sur un scrutin mixte « à l'allemande ».</li>
<li><strong>Février 2026</strong> : environ 70 parlementaires, dont Élisabeth Borne, François Hollande et Raphaël Glucksmann, signent une tribune qui rappelle que la France est ${ext(FRANCEINFO_MEETING, "« la seule en Europe » à élire ses députés au scrutin uninominal majoritaire à deux tours")}.</li>
<li><strong>6 décembre 2026</strong> : Raphaël Glucksmann promet de faire voter la proportionnelle « sitôt élu président », avant toute dissolution.</li>
</ul>

<h2>Pourquoi la proportionnelle divise</h2>

<h3>1. Représenter les électeurs ou dégager une majorité</h3>
<p>Ses partisans veulent que la composition de l'Assemblée colle aux votes. Ses adversaires craignent qu'aucun parti ne puisse gouverner. Bruno Retailleau y voit ${ext(FRANCEINFO_PARTIS, "« le plus sûr moyen de ne pas donner à la France une majorité »")}, et Édouard Philippe une Assemblée sans majorité qui pourrait « distendre le lien entre l'électeur et le député ». Les défenseurs de la réforme répondent que l'Assemblée élue en 2024 au scrutin majoritaire n'a pas de majorité non plus.</p>

<h3>2. Les accords entre partis</h3>
<p>Avec le scrutin majoritaire, les partis proches doivent se répartir les circonscriptions pour ne pas se faire éliminer au premier tour. Jérôme Guedj veut la proportionnelle ${ext(LCP, "« pour que les députés ne soient plus cadenassés par des accords électoraux »")}, en citant la Nupes et le Nouveau Front populaire. Raphaël Glucksmann vise l'accord conclu fin novembre entre La France insoumise et les Écologistes, qui réserve 95 circonscriptions aux écologistes. « ${ext(FRANCEINFO_MEETING, "Plus personne ne vendra l'Ukraine et l'Europe pour des circonscriptions")} », a-t-il dit.</p>

<h3>3. Une réforme possible avant de dissoudre ?</h3>
<p>Un président ne peut pas changer seul le mode de scrutin. Il faut une loi, examinée par l'Assemblée et par le Sénat, l'Assemblée ayant le dernier mot en cas de désaccord. Cette loi devrait donc passer par ${ext(SURLIGNEURS, "l'Assemblée élue en 2024")}, et ${ext(LCP, "réunir une majorité sur le type de proportionnelle retenu")}, pas seulement sur le principe. Les Surligneurs rappellent aussi l'usage qui interdit de modifier un mode de scrutin dans l'année qui précède une élection. S'il est respecté, de nouvelles législatives n'auraient pas lieu avant 2028.</p>

<h3>4. Une priorité pour les électeurs ?</h3>
<p>Tous les partisans du changement ne le placent pas en tête de leur programme. En 2025, Fabien Roussel jugeait que le mode de scrutin n'est ${ext(FRANCEINFO_PARTIS, "« pas la priorité » des Français, d'abord préoccupés par leur pouvoir d'achat")}. Le premier secrétaire du PS de l'époque, Olivier Faure, estimait qu'« on ne résout pas une crise politique avec un mode de scrutin ».</p>

<h2>Les positions des ${candidatesCount} candidats à la présidentielle 2027</h2>
<p>Le Quizz du Berger pose la question : <a href="/question-politique/proportionnelle-elections">faut-il passer à la proportionnelle pour les élections législatives ?</a> Les familles ci-dessous suivent les réponses des candidats dans le quiz. Ces réponses ont été établies à partir de leurs programmes et de leurs déclarations publiques, et le texte signale quand une position est estimée.</p>

<h3>Famille 1 : la proportionnelle pour tous les députés</h3>
<ul>
<li><a href="/candidat/raphael-glucksmann">Raphaël Glucksmann</a> (Place publique) — veut la proportionnelle avant toute dissolution, « de préférence » par circonscriptions régionales. Il dit depuis 2025 qu'elle est ${ext(FRANCEINFO_PARTIS, "« c'est la clarification, c'est l'esprit de compromis »")}.</li>
<li><a href="/candidat/jean-luc-melenchon">Jean-Luc Mélenchon</a> (La France insoumise) — son programme prévoit d'${ext(MELENCHON_PROGRAMME, "« élire l'Assemblée nationale au scrutin proportionnel »")}, dans le cadre d'une VI<sup>e</sup> République. En 2025, LFI défendait ${ext(FRANCEINFO_PARTIS, "un scrutin proportionnel régional")}, comme les Écologistes.</li>
<li><a href="/candidat/fabien-roussel">Fabien Roussel</a> (Parti communiste français) — le quiz le place sur la proportionnelle intégrale, mais en 2025 il jugeait la réforme secondaire et le projet de François Bayrou « un peu vague ».</li>
<li><a href="/candidat/delphine-batho">Delphine Batho</a> (Génération Écologie) — position estimée, dans la ligne des écologistes qui réclament une proportionnelle régionale.</li>
<li><a href="/candidat/juan-branco">Juan Branco</a> (Les Ruches) — position estimée : son projet confie le choix du mode de scrutin à une assemblée constituante, élue elle-même aux deux tiers à la proportionnelle.</li>
<li><a href="/candidat/florian-philippot">Florian Philippot</a> (Les Patriotes) — position estimée, à partir de ses réponses au quiz sur la représentation des petits partis.</li>
<li><a href="/candidat/nathalie-arthaud">Nathalie Arthaud</a> (Lutte ouvrière) — position estimée.</li>
<li><a href="/candidat/anasse-kazib">Anasse Kazib</a> (Révolution permanente) — position estimée.</li>
<li><a href="/candidat/selma-labib">Selma Labib</a> (NPA-Révolutionnaires) — position estimée.</li>
<li><a href="/candidat/clara-egger">Clara Egger</a> (Solution démocratique) — position estimée, cohérente avec sa campagne pour le référendum d'initiative citoyenne.</li>
<li><a href="/candidat/francis-lalanne">Francis Lalanne</a> (France Libre) — position estimée.</li>
<li><a href="/candidat/sylvain-durif">Sylvain Durif</a> (sans étiquette) — position estimée.</li>
<li><a href="/candidat/parti-animaliste">Parti animaliste</a> — position estimée.</li>
<li><a href="/candidat/parti-pirate">Parti pirate</a> — position estimée.</li>
</ul>

<h3>Famille 2 : au moins une part de proportionnelle</h3>
<ul>
<li><a href="/candidat/marine-le-pen">Marine Le Pen</a> (Rassemblement national) — le RN plaide pour une proportionnelle intégrale avec une prime à la liste arrivée en tête. En 2025, elle jugeait la proportionnelle par département de 1986 ${ext(FRANCEINFO_PARTIS, "« un moindre mal par rapport à un système majoritaire »")}.</li>
<li><a href="/candidat/francois-hollande">François Hollande</a> (Parti socialiste) — se dit depuis 2024 ${ext(FRANCEINFO_PARTIS, "« convaincu que ce mode de scrutin est nécessaire »")}, et a signé la tribune de février 2026.</li>
<li><a href="/candidat/gabriel-attal">Gabriel Attal</a> (Renaissance) — le quiz le place sur une dose de proportionnelle, comme le projet d'Emmanuel Macron en 2018. Reçu à Matignon en mai 2025, il jugeait pourtant le scrutin actuel ${ext(FRANCEINFO_PARTIS, "« le moins pire des scrutins »")}.</li>
<li><a href="/candidat/antoine-mikolajczak">Antoine Mikolajczak</a> (Équinoxe) — son programme propose un scrutin mixte, où ${ext(EQUINOXE, "une partie des sièges est attribuée à la proportionnelle à l'échelle nationale")}.</li>
<li><a href="/candidat/francois-asselineau">François Asselineau</a> (Union populaire républicaine) — son programme de 2022 proposait une proportionnelle partielle.</li>
<li><a href="/candidat/nicolas-dupont-aignan">Nicolas Dupont-Aignan</a> (Debout la France) — position estimée.</li>
<li><a href="/candidat/eric-zemmour">Éric Zemmour</a> (Reconquête) — position estimée.</li>
<li><a href="/candidat/dominique-de-villepin">Dominique de Villepin</a> (La France humaniste) — position estimée.</li>
<li><a href="/candidat/natacha-polony">Natacha Polony</a> (Nous sommes la France) — position estimée.</li>
<li><a href="/candidat/olivier-becht">Olivier Becht</a> (sans étiquette, centre) — position estimée, proche de celle du camp présidentiel en 2018.</li>
<li><a href="/candidat/benoit-mathieu">Benoît Mathieu</a> (sans étiquette) — position estimée.</li>
<li><a href="/candidat/teddy-riner">Teddy Riner</a> (sans étiquette) — position estimée.</li>
</ul>

<h3>Famille 3 : garder le scrutin majoritaire</h3>
<ul>
<li><a href="/candidat/edouard-philippe">Édouard Philippe</a> (Horizons) — favorable à une dose de proportionnelle quand il était Premier ministre, il s'y dit désormais plutôt opposé, parce qu'elle conduirait à ${ext(FRANCEINFO_PARTIS, "« une absence de majorité »")}.</li>
<li><a href="/candidat/david-lisnard">David Lisnard</a> (Nouvelle Énergie) — position estimée, d'après ses réponses au quiz qui privilégient la stabilité des majorités.</li>
<li><a href="/candidat/xavier-bertrand">Xavier Bertrand</a> (Nous France) — position estimée, dans la ligne historique de la droite.</li>
</ul>

<h3>Famille 4 : contre toute proportionnelle</h3>
<ul>
<li><a href="/candidat/bruno-retailleau">Bruno Retailleau</a> (Les Républicains) — juge que la proportionnelle est ${ext(FRANCEINFO_PARTIS, "« le plus sûr moyen de ne pas donner à la France une majorité »")}.</li>
</ul>

<p>Ceux qui ont renoncé à se présenter gardent leurs réponses dans le quiz. Marine Tondelier, Jordan Bardella, François Bayrou, François Ruffin, Clémentine Autain, Olivier Faure, Jérôme Guedj, Emmanuel Maurel et Lydie Massard y sont pour la proportionnelle intégrale. Bernard Cazeneuve, Ségolène Royal, Karim Bouamrane, Philippe Brun, Fabien Verdier et Patrick Sébastien y sont pour une dose de proportionnelle. Laurent Wauquiez et Gérald Darmanin veulent garder le scrutin actuel.</p>

<h2>Arguments pour et contre la proportionnelle aux législatives</h2>
<table>
<thead><tr><th>Pour</th><th>Contre</th></tr></thead>
<tbody>
<tr><td>Chaque parti a un nombre de députés proche de son score, et les petits partis entrent à l'Assemblée.</td><td>Aucun parti n'obtient seul la majorité, et le gouvernement dépend de coalitions formées après le vote.</td></tr>
<tr><td>Les partis n'ont plus à se partager les circonscriptions avant le premier tour.</td><td>Les accords se négocient alors après l'élection, sans que l'électeur les ait choisis.</td></tr>
<tr><td>La plupart des pays européens élisent leurs députés à la proportionnelle.</td><td>Avec des listes, le lien entre un député et sa circonscription se distend.</td></tr>
</tbody>
</table>

<h2>Pour aller plus loin</h2>
<ul>
<li><a href="/question-politique/proportionnelle-elections">La question du quiz sur la proportionnelle</a></li>
<li><a href="/question-politique/referendum-initiative-citoyenne-ric">Le référendum et la démocratie directe</a></li>
<li><a href="/question-politique/que-pensez-vous-de-la-veme-republique-et-de-sa-constitution">Que pensez-vous de la V<sup>e</sup> République et de sa Constitution ?</a></li>
<li><a href="/question-politique/que-pensez-vous-de-la-dissolution-de-l-assemblee-nationale-par-le-president-en-2024">La dissolution de l'Assemblée nationale en 2024</a></li>
<li><a href="/blog/reduction-nombre-parlementaires-france-candidats-2027">Faut-il réduire le nombre de parlementaires ?</a></li>
<li><a href="/theme/gouvernance-et-republique">Toutes les questions du thème gouvernance et République</a></li>
</ul>

<p><a href="/themes">→ Faire le quiz</a></p>
`,
  schema: {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: `Proportionnelle aux législatives : la promesse de Raphaël Glucksmann, les modes de scrutin possibles, et les positions des ${candidatesCount} candidats à la présidentielle 2027.`,
    author: { '@type': 'Person', name: 'Arnaud Ambroselli' },
    datePublished: '2026-12-14',
    about: [
      { '@type': 'Thing', name: 'Scrutin proportionnel' },
      { '@type': 'Thing', name: 'Élections législatives en France' },
      { '@type': 'Thing', name: 'Élection présidentielle française de 2027' },
    ],
  },
};
