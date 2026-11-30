import { Fragment } from 'react';
import { Link } from '@app/lib/router';
import { quizz, quizzQuestionsCount, quizzThemesCount } from '@app/utils/quizz';
import { quickQuizzCount } from '@app/utils/quick-quizz';
import { openDataDatasets, openDataOrganizationUrl } from '@app/content/open-data';
import {
  candidatesCount,
  themeSlugMap,
  candidatesAnswersUpdatedAt,
  candidatesAnswersUpdatedAtLabel,
} from '@app/utils/seo-light';

const EXAMPLE_QUESTION_ID = 'question-2027-ae-01';

interface MethodologieProps {
  declared: number;
  potential: number;
  withdrawn: number;
}

export default function Methodologie({ declared, potential, withdrawn }: MethodologieProps) {
  const example = quizz.flatMap((theme) => theme.questions).find((q) => q._id === EXAMPLE_QUESTION_ID);
  // The "pas d'avis" answer scores 0 everywhere: leave it out of the example grid.
  const exampleIndexes = example
    ? example.answers.map((_, i) => i).filter((i) => example.scores[i].some(Boolean))
    : [];

  return (
    <div className="flex flex-col items-center justify-center overflow-y-scroll bg-white px-2.5 py-10">
      <main className="max-w-[65ch] [&_a]:underline [&_h1]:mt-16 [&_h1]:mb-8 [&_h1]:text-center [&_h2]:mt-12 [&_h2]:mb-8 [&_h2]:text-center [&_li]:mb-2 [&_p]:mb-8 [&_p]:font-sans [&_p]:leading-relaxed [&_ul]:mb-8 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:font-sans">
        <h1 className="font-[Merriweather] text-3xl font-bold text-quizz-dark">Comment fonctionne le Quizz du Berger</h1>
        <p>
          Le Quizz du Berger compare vos réponses à celles de {candidatesCount} candidats à la présidentielle 2027,
          question par question. Cette page explique d'où viennent les questions, comment les positions des
          candidats sont établies et comment votre score est calculé. Positions des candidats mises à jour le{' '}
          <time dateTime={candidatesAnswersUpdatedAt}>{candidatesAnswersUpdatedAtLabel}</time>.
        </p>

        <h2 className="font-[Merriweather] text-2xl font-bold text-quizz-dark">Les questions</h2>
        <p>
          Le test compte {quizzQuestionsCount} questions réparties sur {quizzThemesCount} thèmes&nbsp;:{' '}
          {themeSlugMap.map((theme, index) => (
            <Fragment key={theme.slug}>
              {index > 0 && ', '}
              <Link to={`/theme/${theme.slug}`}>{theme.fr.toLowerCase()}</Link>
            </Fragment>
          ))}
          . Chaque question mesure une seule chose. «&nbsp;Que pensez-vous d'une armée européenne commune&nbsp;?&nbsp;»
          mesure jusqu'où aller dans l'intégration militaire, et rien d'autre.
        </p>
        <p>
          Chaque question propose de 3 à 6 réponses concrètes, jamais un simple pour ou contre. Les réponses
          couvrent tout l'éventail des opinions présentes dans le débat public, qu'un candidat les défende ou non.
          La réponse «&nbsp;Ça ne m'intéresse pas / Je n'ai pas d'avis&nbsp;» est toujours possible.
        </p>
        <p>
          Les premières questions ont été rédigées en 2022 par les étudiants d'Interface Junior Conseil, la Junior
          Entreprise de Sciences Po Toulouse. L'équipe comptait des étudiants de droite et de gauche, et{' '}
          <a href="/Analyse_Quizz_du_Berger.pdf" target="_blank" rel="noreferrer">
            leur analyse est en ligne
          </a>
          . Pour 2027, le questionnaire a été mis à jour, et une question est ajoutée quand un sujet entre dans la
          campagne. <Link to="/all-questions">Toutes les questions</Link> sont consultables avec leurs réponses
          possibles.
        </p>

        <h2 className="font-[Merriweather] text-2xl font-bold text-quizz-dark">Les positions des candidats</h2>
        <p>
          Les candidats n'ont pas rempli le questionnaire eux-mêmes. Leurs réponses sont établies à partir de leurs
          programmes, de leurs déclarations publiques et de leurs votes. Parfois, un candidat ne s'est jamais
          exprimé précisément sur une question. On retient alors la réponse la plus cohérente avec ses prises de
          position proches, et on la corrige dès qu'une déclaration claire paraît.
        </p>
        <p>
          Pour les principaux candidats déclarés, nous avons cherché, question par question, une preuve publique et
          datée&nbsp;: d'abord le programme, puis les votes (Assemblée, Sénat, Parlement européen), puis les
          interviews et déclarations reprises par la presse. La citation est recopiée mot pour mot et vérifiée sur la
          page d'origine. Quand la source contredisait notre lecture, la réponse a été corrigée. Ces sources
          s'affichent sous chaque réponse, sur la page du candidat et sur la page de chaque question.
        </p>
        <p>
          Le test compare {declared} candidats déclarés, {potential} candidatures possibles et {withdrawn} personnes
          qui ont renoncé. Ces dernières restent dans le test avec la mention «&nbsp;OUT&nbsp;»&nbsp;: se comparer à
          elles reste utile. La liste à jour est sur la page{' '}
          <Link to="/qui-est-candidat-2027">Qui est candidat en 2027</Link>.
        </p>
        <p>
          Chaque <Link to="/candidats">page candidat</Link> montre ses réponses question par question, pour que vous
          puissiez les vérifier. Une position vous semble fausse&nbsp;? <Link to="/contact">Écrivez-nous</Link> avec
          une source&nbsp;: nous la corrigeons.
        </p>

        <h2 className="font-[Merriweather] text-2xl font-bold text-quizz-dark">Les données en accès libre</h2>
        <p>
          Toutes ces données sont publiées sur{' '}
          <a href={openDataOrganizationUrl} target="_blank" rel="noopener noreferrer">
            data.gouv.fr
          </a>
          , sous Licence Ouverte&nbsp;: chacun peut les télécharger, les vérifier et les réutiliser, à condition de
          citer le Quizz du Berger.
        </p>
        <ul>
          {Object.values(openDataDatasets).map((dataset) => (
            <li key={dataset.url}>
              <a href={dataset.url} target="_blank" rel="noopener noreferrer">
                {dataset.title}
              </a>
            </li>
          ))}
        </ul>

        <h2 className="font-[Merriweather] text-2xl font-bold text-quizz-dark">Le calcul du score</h2>
        <p>
          Pour chaque question à laquelle vous répondez, chaque candidat reçoit de 0 à 5 points selon la proximité
          de sa réponse avec la vôtre&nbsp;: plus vous êtes proches, plus il a de points.
        </p>
        <ul>
          <li>5 points si sa réponse est la même que la vôtre&nbsp;;</li>
          <li>de 1 à 4 points si sa réponse est proche&nbsp;;</li>
          <li>0 point si elle n'a aucun rapport, ou si le candidat n'a pas de position connue.</li>
        </ul>
        {example && (
          <>
            <p className="!mb-4">
              Exemple avec la question «&nbsp;{example.fr}&nbsp;». Chaque ligne est votre réponse, chaque colonne
              celle du candidat.
            </p>
            <div className="mb-8 overflow-x-auto">
              <table className="w-full border-collapse font-sans text-sm">
                <thead>
                  <tr>
                    <th className="border border-gray-200 p-2 text-left">Vous \ Le candidat</th>
                    {exampleIndexes.map((j) => (
                      <th key={j} className="border border-gray-200 p-2 text-center font-normal">
                        {String.fromCharCode(65 + j)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {exampleIndexes.map((i) => (
                    <tr key={i}>
                      <th className="border border-gray-200 p-2 text-left font-normal">
                        <b>{String.fromCharCode(65 + i)}.</b> {example.answers[i]}
                      </th>
                      {exampleIndexes.map((j) => (
                        <td
                          key={j}
                          className={`border border-gray-200 p-2 text-center ${i === j ? 'font-bold' : ''}`}
                        >
                          {example.scores[i][j]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <p>
          Votre pourcentage avec un candidat est égal à ses points divisés par le maximum possible, soit 5 points
          par question répondue. Les candidats sont classés selon ce total, au global et thème par thème. Seules
          les questions auxquelles vous avez répondu comptent&nbsp;: cinq réponses suffisent pour un premier
          classement.
        </p>
        <p>Si vous répondez «&nbsp;Je n'ai pas d'avis&nbsp;», la question ne rapporte de points à aucun candidat.</p>

        <h2 className="font-[Merriweather] text-2xl font-bold text-quizz-dark">Les questions importantes pour vous</h2>
        <p>
          Une étoile permet de marquer une question comme importante. Ces questions forment un deuxième podium,
          calculé de la même façon mais seulement sur les questions marquées. Le classement principal ne change
          pas.
        </p>

        <h2 className="font-[Merriweather] text-2xl font-bold text-quizz-dark">Le test rapide</h2>
        <p>
          Le test rapide pose {quickQuizzCount} questions, choisies parmi les 70 que les utilisateurs marquent le
          plus souvent comme importantes. Nous avons gardé la combinaison qui donne presque le même classement des
          candidats que le test complet (corrélation de 0,97), avec au plus deux questions par thème.
        </p>

        <h2 className="font-[Merriweather] text-2xl font-bold text-quizz-dark">Ce que le test ne fait pas</h2>
        <ul>
          <li>
            Il ne place personne sur un axe gauche-droite. Il mesure une proximité entre vos réponses et celles de
            chaque candidat.
          </li>
          <li>
            Il ne recommande aucun vote. La personnalité, le bilan et la crédibilité d'un candidat comptent aussi,
            et le test ne les mesure pas.
          </li>
          <li>
            Ce n'est pas un sondage. Il mesure une proximité d'idées, pas des intentions de vote. Les intentions de
            vote sont sur la page <Link to="/sondages-presidentielle-2027">Sondages présidentielle 2027</Link>.
          </li>
          <li>
            Nous n'en tirons ni étude ni tendance. Le test est anonyme, une même personne peut le refaire cent fois
            sans que nous puissions le savoir, et ceux qui le font ne sont pas un échantillon représentatif.
          </li>
        </ul>

        <h2 className="font-[Merriweather] text-2xl font-bold text-quizz-dark">Pourquoi ce test</h2>
        <p>
          Plus l'élection approche, plus chacun se range derrière son candidat et oublie le fond. Faire le test,
          c'est relativiser&nbsp;: on découvre qu'on n'est pas d'accord à 100&nbsp;% avec son favori, ni en
          désaccord à 100&nbsp;% avec les autres. C'est la seule chose que nous en retirons.
        </p>
        <p>
          Le Quizz du Berger n'appartient à aucun parti, média ou entreprise. Il est gratuit, sans publicité, et
          son{' '}
          <a target="_blank" rel="noreferrer" href="https://github.com/ambroselli-io/quizz-berger">
            code est open-source
          </a>
          . Vos réponses restent anonymes, et un pseudo ne sert qu'à retrouver vos résultats ou à les comparer avec
          vos amis. L'équipe est présentée sur la page <Link to="/qui-sommes-nous">Qui sommes-nous</Link>.
        </p>

        <div className="mt-10 text-center">
          <Link
            to="/themes"
            className="inline-block rounded-full bg-quizz-dark px-8 py-3 font-semibold text-white !no-underline hover:bg-black"
          >
            Faire le test politique 2027
          </Link>
        </div>
      </main>
    </div>
  );
}
