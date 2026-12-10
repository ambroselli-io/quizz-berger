import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from '@app/lib/router';
import { quizz } from '@app/utils/quizz';
import { getQuestionHelp, helpLinkLabel } from '@app/utils/quizz-help';
import { readableTextColor } from '@app/utils/contrast';
import { QUICK_QUIZZ_SEARCH, isInQuickQuizz, nextQuickQuizzStep, quickQuizzPath } from '@app/utils/quick-quizz';
import useUser from '@app/hooks/useUser';
import useUserAnswers from '@app/hooks/useUserAnswers';
import ModalQuestionFeedback from '@app/components/modals/ModalQuestionFeedback';
import { Star } from 'lucide-react';
import { SKIPPED_ANSWER_INDEX } from '@app/shared/utils/score';

export default function Question() {
  useUser({ redirectOnLoggedOut: '/' });
  const { userAnswers, setAnswer, setImportant } = useUserAnswers();
  const navigate = useNavigate();
  const { themeId, questionId } = useParams<{ themeId: string; questionId: string }>();

  const theme = useMemo(
    () => quizz.find((t) => t._id === themeId) ?? { _id: '', fr: '', backgroundColor: '', questions: [] },
    [themeId],
  );
  // Coming from "Questions importantes pour moi" on /themes: next/previous walk the starred questions
  // across themes. The current one stays in the list even once unstarred, so the walk doesn't lose its place.
  const search = useLocation().search as { importantes?: unknown; rapide?: unknown };
  const importantMode = Boolean(search?.importantes);
  // Coming from /quiz-rapide: next/previous walk the hand-picked list, and the end of it leads to the result.
  const quickMode = !importantMode && Boolean(search?.rapide) && isInQuickQuizz(questionId);
  const path = useMemo(() => {
    if (quickMode) return quickQuizzPath;
    if (!importantMode) return theme.questions.map((q) => ({ themeId: theme._id, questionId: q._id }));
    const importantIds = userAnswers.filter((a) => a.isImportant).map((a) => a.questionId);
    return quizz.flatMap((t) =>
      t.questions
        .filter((q) => q._id === questionId || importantIds.includes(q._id))
        .map((q) => ({ themeId: t._id, questionId: q._id })),
    );
  }, [quickMode, importantMode, theme, userAnswers, questionId]);
  const pathIndex = path.findIndex((q) => q.questionId === questionId);
  const questions = theme.questions;
  const headerTextColor = readableTextColor(theme.backgroundColor ?? '', 0.8);

  const questionIndex = useMemo(
    () => questions.findIndex((q) => q._id === questionId),
    [questions, questionId],
  );
  const question = questions[questionIndex];
  const { help, helpUrl } = question ? getQuestionHelp(question._id) : {};

  const [currentAnswerIndex, setCurrentAnswerIndex] = useState<number | undefined>(
    userAnswers.find((a) => a.questionId === questionId)?.answerIndex,
  );

  useEffect(() => {
    setCurrentAnswerIndex(userAnswers.find((a) => a.questionId === questionId)?.answerIndex);
  }, [questionId, userAnswers]);

  const currentAnswer = userAnswers.find((a) => a.questionId === questionId);
  // Before the question is answered, the flag waits here and goes out with the answer.
  const [pendingImportant, setPendingImportant] = useState(false);
  useEffect(() => {
    setPendingImportant(false);
  }, [questionId]);
  const isImportant = currentAnswer ? Boolean(currentAnswer.isImportant) : pendingImportant;
  const toggleImportant = () => {
    if (currentAnswer) return setImportant(currentAnswer.questionId, !isImportant);
    setPendingImportant(!isImportant);
  };

  const [showHelpText, setShowHelpText] = useState(false);
  useEffect(() => {
    setShowHelpText(false);
  }, [question]);

  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const userThemes = useMemo(
    () => [
      ...userAnswers.reduce((themes: Set<string>, answer) => themes.add(answer.themeId), new Set<string>()),
    ],
    [userAnswers],
  );
  const showResultsButton = userThemes.length > 0;

  const goToPathQuestion = (index: number) => {
    const target = path[index];
    if (!target) return navigate('/themes');
    return navigate({
      to: `/question/${target.themeId}/${target.questionId}`,
      search: importantMode ? { importantes: 1 } : quickMode ? QUICK_QUIZZ_SEARCH : {},
    });
  };
  const goToNextQuestion = () => {
    if (quickMode && !nextQuickQuizzStep(questionId)) return navigate('/result');
    return goToPathQuestion(pathIndex + 1);
  };
  const goToPreviousQuestion = () => goToPathQuestion(pathIndex - 1);

  const goToResults = () => navigate('/result');
  const goToThemes = () => navigate('/themes');

  const { user } = useUser();
  const sendAnswer = async (answerIndex: number) => {
    await setAnswer({
      userId: user?._id ?? '',
      themeId: theme._id,
      questionId: questionId ?? '',
      answerIndex,
      ...(currentAnswer ? {} : { isImportant: pendingImportant }),
    });
    goToNextQuestion();
  };

  useEffect(() => {
    if (questionId) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [questionId]);

  return (
    <>
      {/* Theme header */}
      <div
        className="flex h-20 items-center justify-center px-5 max-lg:h-auto max-lg:min-h-[70px] max-lg:px-3"
        style={{ backgroundColor: `${theme.backgroundColor}CC`, color: headerTextColor }}
      >
        <div className="flex w-full max-w-[1024px] items-center justify-between gap-2">
          <button className="shrink-0 cursor-pointer border-none bg-transparent text-sm text-inherit" onClick={goToThemes}>
            ‹ <span className="max-lg:hidden">Retour aux thèmes</span>
            <span className="lg:hidden">Thèmes</span>
          </button>
          <h2 className="text-center font-[Merriweather] text-xl font-bold max-lg:text-base">{theme.fr}</h2>
          <button
            className="shrink-0 cursor-pointer border-none bg-transparent text-sm text-inherit"
            onClick={goToResults}
            style={{ opacity: showResultsButton ? 1 : 0 }}
          >
            <span className="max-lg:hidden">Voir les résultats</span>
            <span className="lg:hidden">Résultats</span> ›
          </button>
        </div>
      </div>

      {/* Question */}
      <div
        key={questionId}
        className="flex flex-col items-center justify-center bg-white px-5 pb-28 pt-10 max-lg:px-2.5 max-lg:pb-24"
      >
        <h2 className="mb-10 text-center text-2xl font-bold text-balance">{question?.fr}</h2>
        {!help && helpUrl && (
          <a
            href={helpUrl}
            target="_blank"
            rel="noreferrer"
            className="-mt-[30px] mb-10 text-center text-xs font-normal"
          >
            Cliquez <strong className="underline">ici</strong> pour en savoir plus
          </a>
        )}
        {help && !showHelpText && (
          <button
            type="button"
            onClick={() => setShowHelpText(true)}
            className="-mt-[30px] mb-10 cursor-pointer border-none bg-transparent text-center text-xs font-normal text-inherit"
          >
            Cliquez <strong className="underline">ici</strong> pour en savoir plus
          </button>
        )}
        {help && showHelpText && (
          <div className="-mt-[30px] mb-10 max-w-2xl text-center text-sm text-gray-600">
            <p>{help}</p>
            {helpUrl && (
              <a href={helpUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs underline">
                {helpLinkLabel(helpUrl)}
              </a>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={toggleImportant}
          aria-pressed={isImportant}
          className={`mb-8 inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm ${isImportant ? 'border-yellow-400 bg-yellow-400 font-semibold text-black' : 'border-gray-300 bg-white text-gray-700'}`}
        >
          <Star size={16} fill={isImportant ? 'currentColor' : 'none'} />
          {isImportant ? 'Question importante pour moi' : 'Marquer comme importante pour moi'}
        </button>
        <div className="flex w-full max-w-prose flex-col items-center gap-4 font-sans">
          {question?.answers.map((answer, index) => (
            <button
              key={index}
              onClick={() => sendAnswer(index)}
              className="w-full cursor-pointer rounded-lg border border-gray-200 px-2.5 py-2.5 text-base tracking-[0.01rem] text-balance"
              style={{
                backgroundColor: currentAnswerIndex === index ? '#111827' : '#ffffff',
                color: currentAnswerIndex === index ? '#ffffff' : 'black',
                minHeight: '60px',
              }}
            >
              {answer}
            </button>
          ))}
          <button
            type="button"
            onClick={() => sendAnswer(SKIPPED_ANSWER_INDEX)}
            aria-pressed={currentAnswerIndex === SKIPPED_ANSWER_INDEX}
            className={`cursor-pointer rounded-lg border border-dashed px-6 py-2 text-sm ${currentAnswerIndex === SKIPPED_ANSWER_INDEX ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-600'}`}
          >
            Passer
            <span className="block text-xs opacity-75">Cette question ne comptera pas dans vos résultats</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowFeedbackModal(true)}
          className="mt-6 cursor-pointer border-none bg-transparent text-xs text-gray-500 underline"
        >
          Un avis sur cette question ?
        </button>

        {/* Progress bar */}
        <div className="fixed bottom-0 left-0 flex h-20 w-screen items-center justify-center bg-white shadow-[0px_-2px_3px_#ddddddcc] max-lg:h-[11vh] max-lg:max-h-20 max-lg:min-h-[50px]">
          <div className="flex h-full w-full max-w-[1024px] items-center justify-between max-lg:px-2.5">
            <button
              onClick={goToPreviousQuestion}
              className="mr-12 h-[17px] min-w-[19px] cursor-pointer border-none bg-white bg-[url('/left-arrow.svg')] bg-cover bg-no-repeat max-lg:mr-2.5"
            />
            <div className="mx-1 h-1 w-full rounded-lg bg-gray-100">
              <div
                className="h-1 rounded-lg bg-quizz-dark"
                style={{ width: `${(pathIndex / path.length) * 100}%` }}
              />
            </div>
            {quickMode && (
              <span className="ml-3 shrink-0 text-sm tabular-nums text-quizz-dark max-lg:ml-2">
                {pathIndex + 1} / {path.length}
              </span>
            )}
            <button
              onClick={goToNextQuestion}
              className="ml-12 h-[17px] min-w-[19px] cursor-pointer border-none bg-white bg-[url('/right-arrow.svg')] bg-cover bg-no-repeat max-lg:ml-2.5"
            />
          </div>
        </div>
      </div>

      {question && (
        <ModalQuestionFeedback
          isActive={showFeedbackModal}
          onClose={() => setShowFeedbackModal(false)}
          question={question}
          theme={theme}
          userAnswerIndex={currentAnswerIndex}
        />
      )}
    </>
  );
}
