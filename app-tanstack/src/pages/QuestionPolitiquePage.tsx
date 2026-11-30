import { useMemo } from 'react';
import { Link, useParams } from '@app/lib/router';
import {
  getQuestionBySlug,
  candidateSlugMap,
  candidatesCount,
  getCandidateAnswerForQuestion,
  isNoOpinionAnswer,
  themeSlugMap,
  getQuestionsByThemeId,
  comparisonPairs,
} from '@app/utils/seo';
import { quizzQuestionsCount } from '@app/utils/quizz';
import Footer from '@app/components/Footer';
import { getRouteApi } from '@tanstack/react-router';
import { SOURCE_KIND_LABEL } from '@app/utils/candidate-sources';
import { formatEventDate } from '@app/utils/candidacies';

const routeApi = getRouteApi('/question-politique/$questionSlug');

export default function QuestionPolitiquePage() {
  const { questionSlug } = useParams<{ questionSlug: string }>();
  const question = useMemo(() => getQuestionBySlug(questionSlug || ''), [questionSlug]);
  const { sources } = routeApi.useLoaderData();

  if (!question) return null; // loader throws notFound() for unknown slugs

  const themeSlug = themeSlugMap.find((t) => t.themeId === question.themeId)?.slug;

  const candidateAnswers = useMemo(() => {
    return candidateSlugMap.map((candidate) => {
      const answerIndex = candidate.answers.find((a) => a.questionId === question.questionId)?.answerIndex ?? -1;
      const position = sources[candidate.slug];
      return {
        ...candidate,
        answerText: getCandidateAnswerForQuestion(candidate.answers, question.questionId, question.answers),
        answerIndex,
        // A source backing another answer than the quiz gives is not shown under it.
        sources: position && position.answerIndex === answerIndex ? position.sources : [],
      };
    });
  }, [question, sources]);

  const sourcedCount = candidateAnswers.filter((c) => c.sources.length > 0).length;

  // Group candidates by answer
  const candidatesByAnswer = useMemo(() => {
    const groups: Record<number, typeof candidateAnswers> = {};
    for (const c of candidateAnswers) {
      if (c.answerIndex === -1) continue;
      if (!groups[c.answerIndex]) groups[c.answerIndex] = [];
      groups[c.answerIndex].push(c);
    }
    return groups;
  }, [candidateAnswers]);

  // Other questions in the same theme (sibling questions)
  const relatedQuestions = useMemo(() => {
    if (!question) return [];
    return getQuestionsByThemeId(question.themeId)
      .filter((q) => q.questionId !== question.questionId)
      .slice(0, 8);
  }, [question]);

  // Comparer pairs where the two candidates take opposing answers on this question
  const divergentPairs = useMemo(() => {
    if (!question) return [];
    return comparisonPairs
      .map((pair) => {
        const c1 = candidateAnswers.find((c) => c.slug === pair.candidate1Slug);
        const c2 = candidateAnswers.find((c) => c.slug === pair.candidate2Slug);
        const disagree =
          c1?.answerText &&
          c2?.answerText &&
          !isNoOpinionAnswer(c1.answerText) &&
          !isNoOpinionAnswer(c2.answerText) &&
          c1.answerIndex !== c2.answerIndex;
        return { pair, disagree };
      })
      .filter((p) => p.disagree)
      .slice(0, 6)
      .map((p) => p.pair);
  }, [question, candidateAnswers]);

  return (
    <>
      <div className="flex flex-col items-center bg-white">
        {/* Hero */}
        <section className="w-full bg-quizz-dark px-5 py-16 text-center text-white">
          <div className="mx-auto max-w-3xl">
            {themeSlug && (
              <Link
                to={`/theme/${themeSlug}`}
                className="mb-4 inline-block text-sm text-yellow-400 no-underline hover:underline"
              >
                ← {question.themeName}
              </Link>
            )}
            <h1 className="mb-6 font-[Merriweather] text-3xl font-bold leading-tight max-lg:text-2xl">
              {question.seoTitle}
            </h1>
            <p className="text-lg leading-relaxed text-white/80">
              Découvrez ce que pensent les {candidatesCount} candidats à la présidentielle 2027 sur cette question clé.
            </p>
          </div>
        </section>

        {/* Context */}
        {question.help && (
          <section className="mx-auto w-full max-w-4xl px-5 pt-8">
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
              {question.help.startsWith('http') ? (
                <p className="text-sm text-blue-800">
                  Pour mieux comprendre le contexte de cette question :{' '}
                  <a href={question.help} target="_blank" rel="noreferrer" className="font-medium underline">
                    {question.help.includes('wikipedia.org') ? "Lire l'article Wikipedia" : "Lire notre article"}
                  </a>
                </p>
              ) : (
                <p className="text-sm text-blue-800">{question.help}</p>
              )}
            </div>
          </section>
        )}

        {/* Answer spectrum */}
        <section className="mx-auto w-full max-w-4xl px-5 py-12">
          <h2 className="mb-6 font-[Merriweather] text-xl font-bold text-quizz-dark">
            Les positions possibles
          </h2>
          <div className="space-y-4">
            {question.answers.map((answer, idx) => {
              const candidatesForAnswer = candidatesByAnswer[idx] || [];
              const isLastAnswer = isNoOpinionAnswer(answer);
              if (isLastAnswer && candidatesForAnswer.length === 0) return null;
              return (
                <div
                  key={idx}
                  className={`rounded-lg border p-5 ${isLastAnswer ? 'border-gray-100 bg-gray-50' : 'border-gray-200'}`}
                >
                  <div className="mb-3 flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${isLastAnswer ? 'bg-gray-300' : 'bg-quizz-dark'}`}
                    >
                      {idx + 1}
                    </span>
                    <p className={`font-medium ${isLastAnswer ? 'text-gray-400' : 'text-quizz-dark'}`}>
                      {answer}
                    </p>
                  </div>
                  {candidatesForAnswer.length > 0 && (
                    <div className="ml-9 flex flex-wrap gap-2">
                      {candidatesForAnswer.map((c) => (
                        <Link
                          key={c.id}
                          to={`/candidat/${c.slug}`}
                          className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1 text-xs text-quizz-dark no-underline hover:bg-gray-50"
                        >
                          <span
                            className="inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: c.color }}
                          />
                          {c.pseudo}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Detailed candidate positions */}
        <section className="w-full bg-gray-50 px-5 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-6 font-[Merriweather] text-xl font-bold text-quizz-dark">
              Les {candidatesCount} candidats répondent
            </h2>
            {sourcedCount > 0 && (
              <p className="-mt-3 mb-6 text-sm text-gray-600">
                {sourcedCount} positions s'appuient sur une source publique et datée (programme, vote,
                interview), citée mot pour mot. Les autres sont notre lecture de leurs prises de position.
              </p>
            )}
            <div className="grid gap-4 lg:grid-cols-2">
              {candidateAnswers
                .filter((c) => c.answerText)
                .sort((a, b) => Number(b.sources.length > 0) - Number(a.sources.length > 0))
                .map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-4 hover:shadow-sm"
                  >
                    <span
                      className="mt-1 inline-block h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    <div className="min-w-0">
                      <Link to={`/candidat/${c.slug}`} className="no-underline">
                        <p className="font-semibold text-quizz-dark hover:underline">{c.pseudo}</p>
                        <p className="mt-1 text-sm italic text-gray-600">→ {c.answerText}</p>
                      </Link>
                      {c.sources.map((source) => (
                        <blockquote
                          key={source.url}
                          className="mt-2 border-l-2 border-gray-200 pl-3 text-xs text-gray-600"
                        >
                          <p>« {source.quote} »</p>
                          <footer className="mt-1 text-gray-500">
                            {SOURCE_KIND_LABEL[source.kind]} ·{' '}
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer nofollow"
                              className="break-words underline hover:text-blue-700"
                              title={source.title}
                            >
                              {source.publisher}
                            </a>
                            , {source.date.length === 4 ? source.date : formatEventDate(source.date)}
                          </footer>
                        </blockquote>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>

        {/* Compare candidates on this topic */}
        {divergentPairs.length > 0 && (
          <section className="mx-auto w-full max-w-4xl px-5 py-12">
            <h2 className="mb-2 font-[Merriweather] text-xl font-bold text-quizz-dark">
              Comparer les candidats qui s'opposent sur ce sujet
            </h2>
            <p className="mb-6 text-sm text-gray-600">
              Ces candidats prennent des positions différentes sur cette question. Voyez l'ensemble de leurs désaccords.
            </p>
            <div className="grid gap-3 lg:grid-cols-2">
              {divergentPairs.map((pair) => (
                <Link
                  key={pair.slug}
                  to={`/comparer/${pair.slug}`}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 no-underline transition hover:shadow-sm"
                >
                  <span className="text-sm font-medium text-quizz-dark">
                    {pair.candidate1Name} <span className="text-gray-400">vs</span> {pair.candidate2Name}
                  </span>
                  <span className="text-sm text-blue-600">→</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related questions on the same theme */}
        {relatedQuestions.length > 0 && (
          <section className="w-full bg-gray-50 px-5 py-12">
            <div className="mx-auto max-w-4xl">
              <h2 className="mb-2 font-[Merriweather] text-xl font-bold text-quizz-dark">
                Voir aussi sur le thème : {question.themeName}
              </h2>
              <p className="mb-6 text-sm text-gray-600">
                D'autres questions clés sur ce thème, avec les positions des {candidatesCount} candidats.
              </p>
              <ul className="grid gap-3 lg:grid-cols-2">
                {relatedQuestions.map((q) => (
                  <li key={q.questionId}>
                    <Link
                      to={`/question-politique/${q.slug}`}
                      className="block rounded-lg border border-gray-200 bg-white p-4 text-sm font-medium text-quizz-dark no-underline transition hover:shadow-sm"
                    >
                      {q.fr}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="mx-auto w-full max-w-4xl px-5 py-12">
          <h2 className="mb-6 font-[Merriweather] text-xl font-bold text-quizz-dark">Questions fréquentes</h2>
          <div className="space-y-4">
            <details className="rounded-lg border border-gray-200 p-5">
              <summary className="cursor-pointer font-medium text-quizz-dark">
                Comment les positions des candidats ont-elles été déterminées ?
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                Les réponses des candidats sont basées sur l'analyse de leurs programmes officiels,
                déclarations publiques et votes passés. Chaque position est classée sur une échelle de nuances
                pour refléter au mieux la complexité des opinions politiques.
              </p>
            </details>
            <details className="rounded-lg border border-gray-200 p-5">
              <summary className="cursor-pointer font-medium text-quizz-dark">
                Comment fonctionne le Quizz du Berger ?
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                Vous répondez aux questions qui vous intéressent, thème par thème. Un algorithme compare vos
                réponses à celles des {candidatesCount} candidats : une réponse identique vaut 5 points, proche 2-4 points,
                opposée 0 point. Le candidat avec le plus de points est le plus proche de vos idées.
              </p>
            </details>
          </div>
        </section>

        {/* CTA */}
        <section className="w-full bg-quizz-dark px-5 py-16 text-center text-white">
          <h2 className="mb-4 font-[Merriweather] text-2xl font-bold">Et vous, qu'en pensez-vous ?</h2>
          <p className="mb-8 text-white/80">
            Répondez à cette question et aux {quizzQuestionsCount - 1} autres pour découvrir quel candidat
            pense comme vous.
          </p>
          <Link
            to="/themes"
            className="inline-block rounded-full bg-yellow-400 px-8 py-3 font-semibold text-black no-underline hover:bg-yellow-300"
          >
            Faire le quiz
          </Link>
        </section>

        <Footer />
      </div>
    </>
  );
}
