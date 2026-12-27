import type { Article } from '~/types/article';

const LCP = 'https://lcp.fr/actualites/presidentielle-2027-les-dates-de-l-election-avancees-aux-11-et-25-avril-annonce-l-elysee';
const DIRECT =
  'https://www.franceinfo.fr/elections/direct-presidentielle-2027-les-dates-de-l-election-avancees-d-une-semaine-suivez-les-reactions-politiques_8341616.html';
const FRANCEINFO = 'https://www.franceinfo.fr/elections/les-dates-de-l-election-presidentielle-2027-avancees-d-une-semaine_8342918.html';
const MCETV = 'https://mcetv.ouest-france.fr/2026/presidentielle-2027-avancee-11-avril-reactions/';
const TOUTELEUROPE =
  'https://www.touteleurope.eu/vie-politique-des-etats-membres/presidentielle-2027-fin-des-incertitudes-sur-le-calendrier-le-scrutin-se-tiendra-les-11-et-25-avril/';
const GOUV = 'https://www.info.gouv.fr/actualite/presidentielle-2027-les-dates-officielles';
const REUTERS =
  'https://www.boursorama.com/actualite-economique/actualites/les-dates-de-la-presidentielle-avancees-aux-11-et-25-avril-2027-27ff4a8f2e39ac32f68acf465253453b';
const JURISTES = 'https://www.leclubdesjuristes.com/en-bref/presidentielle-2027-modification-des-dates-du-1er-et-2nd-tour-19229/';
const LCP_MARS = 'https://lcp.fr/index%2ephp/actualites/pourquoi-la-presidentielle-2027-se-jouera-entre-le-11-avril-et-le-2-mai-434190';

const ext = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;

export const article: Article = {
  slug: 'dates-presidentielle-2027-avancees-11-25-avril-reactions',
  title: 'Présidentielle 2027 avancée aux 11 et 25 avril : pourquoi, et les réactions des candidats',
  excerpt:
    "L'Élysée a avancé la présidentielle d'une semaine : premier tour le 11 avril 2027, second tour le 25 avril. Pourquoi ce changement, ce qu'il modifie pour les parrainages et les électeurs, et qui s'en réjouit ou s'en plaint.",
  date: '2026-12-27',
  tag: 'Actualité',
  content: `
<p>Le premier tour de l'élection présidentielle aura lieu le <strong>dimanche 11 avril 2027</strong>, et le second le <strong>dimanche 25 avril</strong>. ${ext(LCP, "L'Élysée l'a annoncé le 23 décembre 2026")}, après une nouvelle consultation des partis. Le calendrier fixé en juillet prévoyait le 18 avril et le 2 mai. Ce second tour au lendemain du 1er-Mai inquiétait une grande partie de la classe politique, et c'est lui qui a fait bouger la date.</p>

<h2>Les nouvelles dates de la présidentielle 2027</h2>
<ul>
<li><strong>Fin janvier 2027</strong> : publication du décret de convocation des électeurs, ${ext(TOUTELEUROPE, 'au plus tard le 31 janvier')}. La collecte des parrainages s'ouvre le lendemain.</li>
<li><strong>Vendredi 5 mars, 18 heures</strong> : date limite de dépôt des 500 parrainages, et ${ext(FRANCEINFO, "dernier jour pour s'inscrire sur les listes électorales")}.</li>
<li><strong>Autour du 9 mars</strong> : publication de la liste officielle des candidats par le Conseil constitutionnel.</li>
<li><strong>29 mars</strong> : début de la campagne officielle.</li>
<li><strong>Samedi 10 avril</strong> : ${ext(GOUV, 'premier tour en Guadeloupe, Martinique, Guyane, à Saint-Pierre-et-Miquelon, Saint-Barthélemy, Saint-Martin et en Polynésie française')}, à cause du décalage horaire.</li>
<li><strong>Dimanche 11 avril</strong> : premier tour en métropole et dans les autres territoires.</li>
<li><strong>Samedi 24 et dimanche 25 avril</strong> : second tour, selon le même découpage.</li>
<li><strong>13 mai au plus tard</strong> : passation de pouvoirs. Le mandat d'Emmanuel Macron se termine ce jour-là à minuit.</li>
</ul>
<p>Pour voter par procuration, il faut faire la démarche ${ext(TOUTELEUROPE, 'avant le 9 avril pour le premier tour et avant le 23 avril pour le second')}. Pour voter, il faut avoir 18 ans le jour du tour concerné.</p>

<h2>Pourquoi l'Élysée a avancé l'élection d'une semaine</h2>

<h3>Une fenêtre de deux dimanches seulement</h3>
<p>L'article 7 de la Constitution impose que le premier tour ait lieu entre 20 et 35 jours avant la fin du mandat en cours, et le second deux semaines après. Avec un mandat qui s'achève le 13 mai, ${ext(LCP_MARS, 'le premier tour ne pouvait tomber que le 11 ou le 18 avril')}. Il n'y avait donc que deux calendriers possibles.</p>

<h3>Le 2 mai avait été choisi pour la participation</h3>
<p>Le 1er juillet 2026, le Conseil des ministres avait retenu le 18 avril et le 2 mai. ${ext(DIRECT, "L'exécutif voulait limiter l'effet des vacances scolaires")} : à ces dates, une seule zone était en vacances le jour du vote. Avec le nouveau calendrier, les vacances de printemps des trois zones vont du 3 avril au 2 mai, et dans chaque académie l'un des deux tours tombe pendant les vacances.</p>

<h3>Le 1er-Mai, la veille du second tour</h3>
<p>Le code électoral interdit toute propagande à partir de la veille du scrutin. ${ext(JURISTES, 'Avec un vote le 2 mai, cette pause commençait de fait le vendredi 30 avril')}, et les défilés syndicaux du 1er-Mai tombaient en plein silence électoral. Plusieurs territoires d'outre-mer et les Français de la zone Amériques auraient en plus voté le 1er mai. Des responsables politiques et syndicaux craignaient des troubles à l'ordre public. ${ext(TOUTELEUROPE, 'À la demande du chef de l\'État, le ministre de l\'Intérieur Laurent Nuñez a rouvert les consultations à la mi-décembre')}, et le choix s'est inversé.</p>

<h2>Les réactions des candidats et des partis</h2>
<p>${ext(JURISTES, 'Presque tous les candidats demandaient d\'avancer les dates')}, Raphaël Glucksmann et Marine Le Pen compris, tout comme Gérard Larcher, le président du Sénat. Les réactions se partagent en trois groupes. Sauf mention contraire, les propos ci-dessous sont résumés à partir du ${ext(DIRECT, 'direct de franceinfo du 23 décembre')} et de ${ext(MCETV, "l'article de MCE TV")}.</p>

<h3>Ceux qui saluent le changement</h3>
<ul>
<li><a href="/candidat/bruno-retailleau">Bruno Retailleau</a> (LR) — ${ext(REUTERS, '« Mieux vaut tard que jamais »')}, a-t-il écrit sur X. Il dit avoir alerté le gouvernement plusieurs mois plus tôt : un second tour au lendemain du 1er-Mai n'était pas raisonnable, et il faisait voter des électeurs d'outre-mer le 1er mai.</li>
<li><a href="/candidat/raphael-glucksmann">Raphaël Glucksmann</a> (Place publique) — ${ext(REUTERS, "il s'est dit satisfait")}, en rappelant qu'il avait défendu ce changement. Son porte-parole Pierre Jouvet considère le débat clos et voit dans la décision la garantie d'un scrutin serein.</li>
<li>François-Xavier Bellamy (LR), premier vice-président du parti, s'est dit soulagé sur franceinfo : selon lui, des violences de l'extrême gauche le 1er-Mai auraient pu peser sur la sincérité du vote, alors que les candidats n'ont plus le droit de parler la veille.</li>
<li>Erwan Balanant, député MoDem, jugeait difficile de rester neutre entre les défilés syndicaux et le rassemblement du RN le même jour, et regrettait que l'outre-mer et la zone Amériques votent un 1er mai.</li>
</ul>

<h3>D'accord sur le fond, sévères sur la méthode</h3>
<ul>
<li><a href="/candidat/marine-le-pen">Marine Le Pen</a> (RN) — son camp approuve la nouvelle date mais attaque l'exécutif. Sa porte-parole Laure Lavalette estime sur X qu'après dix ans de macronisme, le chaos menace la bonne tenue du scrutin. Le porte-parole Matthieu Valet salue sur BFMTV un changement qui écarte le risque de troubles, en regrettant qu'il arrive si tard. Le député RN Yoann Gillet dénonce l'amateurisme du gouvernement, l'essentiel étant à ses yeux le retour à la normale.</li>
<li>Le Parti socialiste reproche au gouvernement, dans un communiqué publié sur X, son manque d'anticipation et son improvisation, dont les citoyens paieraient les conséquences.</li>
<li><a href="/candidat/olivier-becht">Olivier Becht</a> (sans étiquette) — sur X, il relève que les 18 jours entre le second tour et l'entrée en fonctions sont une durée inédite, qui pourrait éloigner les législatives et priver le nouveau président de majorité.</li>
</ul>

<h3>Ceux qui contestent la décision</h3>
<ul>
<li><a href="/candidat/jean-luc-melenchon">Jean-Luc Mélenchon</a> (LFI) — il ${ext(MCETV, 'juge la situation « insupportable »')}. Sa campagne avait déjà versé des acomptes pour des salles de meeting. Il ${ext(REUTERS, 'demande si les dates sont définitives')} et promet de créer une autorité électorale indépendante s'il est élu. Manuel Bompard, coordinateur de LFI, dénonce un amateurisme inédit et réclame une campagne nationale d'information et un plafond de dépenses relevé. Manon Aubry parle de mépris pour les campagnes déjà organisées.</li>
<li>Éric Coquerel, député LFI, estime sur LCI que des dates fixées de longue date ont été changées pour convenir à la droite et à l'extrême droite. Comme sa collègue Aurélie Trouvé, il craint un effet sur la participation, avec des tours en pleine période de vacances.</li>
<li><a href="/candidat/marine-tondelier">Marine Tondelier</a> (Les Écologistes) — ${ext(DIRECT, '« Quelle plaisanterie »')}, réagit-elle dans un communiqué. Elle affirme que les Écologistes et LFI ont dit non lors de la réunion au ministère de l'Intérieur, et parle d'un bricolage sans consensus au profit d'un camp, qui n'empêchera pas le sien de gagner.</li>
<li><a href="/candidat/fabien-roussel">Fabien Roussel</a> (PCF) — ${ext(JURISTES, 'il ne réclamait pas ce changement')}, comme Jean-Luc Mélenchon.</li>
</ul>

<h2>Ce que le changement modifie</h2>

<h3>Une semaine de moins pour les parrainages</h3>
<p>${ext(REUTERS, 'La date limite des parrainages est fixée au sixième vendredi avant le premier tour')}. Elle recule donc avec lui, au vendredi 5 mars au lieu du 12 mars. Le constitutionnaliste Benjamin Morel ${ext(FRANCEINFO, 'estime que cette semaine en moins pénalise surtout les petits candidats')}, ceux qui peinent à réunir 500 signatures de maires et d'élus. Pour les dizaines de personnes déjà déclarées, la question se pose dès maintenant. Beaucoup ne figureront pas sur la <a href="/qui-est-candidat-2027">liste des candidatures</a> arrêtée vers le 9 mars.</p>

<h3>Pour les électeurs</h3>
<p>Les vacances de printemps couvrent désormais les deux tours, selon les zones. Il faut s'inscrire sur les listes avant le 5 mars et anticiper les procurations, ce que demandent justement LFI et plusieurs élus avec une campagne d'information.</p>

<h3>Et pour le sport</h3>
<p>${ext(DIRECT, 'La course cycliste Paris-Roubaix était prévue le 11 avril')}. Deux solutions sont à l'étude, d'après La Voix du Nord citée par franceinfo : courir le samedi ou échanger la date avec l'Amstel Gold Race. ${ext(DIRECT, 'Le marathon de Nantes, prévu le 25 avril, est reporté')}.</p>

<h2>Les arguments pour et contre le nouveau calendrier</h2>
<table>
<thead><tr><th>Pour le 11 et le 25 avril</th><th>Contre</th></tr></thead>
<tbody>
<tr><td>Le second tour ne tombe plus au lendemain des défilés du 1er-Mai.</td><td>Les dates de juillet étaient connues depuis six mois, et les campagnes avaient réservé leurs salles.</td></tr>
<tr><td>L'outre-mer et les Français des Amériques ne votent plus un 1er mai.</td><td>Dans chaque académie, un des deux tours tombe pendant les vacances, ce qui peut faire baisser la participation.</td></tr>
<tr><td>La décision répond à la demande de la plupart des candidats.</td><td>Les petits candidats ont une semaine de moins pour réunir leurs parrainages.</td></tr>
<tr><td>Le silence électoral de la veille du vote reste compatible avec les manifestations du 1er-Mai.</td><td>Le nouveau président attendra 18 jours avant d'entrer en fonctions.</td></tr>
</tbody>
</table>

<h2>Pour aller plus loin</h2>
<ul>
<li><a href="/qui-est-candidat-2027">Qui est candidat à la présidentielle 2027 ? Les déclarations et renoncements, datés et sourcés</a></li>
<li><a href="/sondages-presidentielle-2027">Les sondages de la présidentielle 2027</a></li>
<li><a href="/theme/gouvernance-et-republique">Le thème Gouvernance et République du quiz</a></li>
<li><a href="/question-politique/respect-volonte-electeurs-democratie-france">La démocratie française respecte-t-elle la volonté des électeurs ?</a></li>
<li><a href="/question-politique/que-pensez-vous-de-la-veme-republique-et-de-sa-constitution">Que pensez-vous de la Ve République et de sa Constitution ?</a></li>
<li><a href="/question-politique/referendum-initiative-citoyenne-ric">Que pensez-vous du référendum et de la démocratie directe ?</a></li>
</ul>

<p><a href="/themes">→ Faire le quiz</a></p>
`,
  schema: {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: 'Présidentielle 2027 avancée aux 11 et 25 avril : pourquoi, et les réactions des candidats',
    datePublished: '2026-12-27',
    dateModified: '2026-12-27',
    author: { '@type': 'Person', name: 'Arnaud Ambroselli' },
    publisher: { '@type': 'Organization', name: 'Le Quizz du Berger' },
    about: [
      { '@type': 'Thing', name: 'Élection présidentielle française de 2027' },
      { '@type': 'Thing', name: 'Calendrier électoral' },
      { '@type': 'Thing', name: 'Parrainages des candidats à la présidentielle' },
    ],
  },
};
