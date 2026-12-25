import type {
  PrismaAnswer as Answer,
  CandidateAnswer,
  StaticAnswer,
  UserAnswerWithScore,
  UserAnswerWithScoreLine,
  UserAnswerWithScorePerTheme,
  UserAnswerWithScorePerThemeAndMax,
} from '@api/src/types/answer';
import type { Question } from '@api/src/types/quizz';

const maxScorePerAnswer = 5;

// "Passer": the user saw the question (it counts in their progress) but it stays out of every score.
export const SKIPPED_ANSWER_INDEX = -1;

/*

INPUT

answer: {
  user: ObjectId,
  themeId: Sring,
  questionId: Sring,
  answerIndex: Number,
}
userAnswers: [answer]
candidate: {
  answers: [answer],
  isCandidate: Bool, // is `true`
  pseudo: String,
  themes: [String], // should be all available themes
}
candidates: [candidate]

OUTPUT

newCandidate: {
  pseudo: String,
  scorePerThemes: [{ themeId: String, score: Number }],
  total: Number,
  totalPercentage: percent
}
[newCandidate]

*/

export const getCandidatesScorePerThemes = (
  userAnswers: Array<Answer>,
  candidatesAnswers: Array<CandidateAnswer>,
  quizzQuestions: Array<Question>,
  // How much each answered question counts. It depends on the user only, never on the candidate: every candidate
  // keeps the same maximum, so totals stay comparable.
  getWeight: (answer: Answer) => number = () => 1,
): Array<UserAnswerWithScorePerThemeAndMax> => {
  const userAnswersWithScoreLines: Array<UserAnswerWithScoreLine> = userAnswers
    .filter((answer) => answer.answerIndex !== SKIPPED_ANSWER_INDEX)
    .map(addScoreLinesToAnswers(quizzQuestions));

  return candidatesAnswers
    .map((candidate) => {
      const candidateScores = addScoreToCandidateAnswer(userAnswersWithScoreLines, candidate.answers);
      const scorePerThemes = getScorePerTheme(candidateScores, getWeight).map((theme) => {
        const max = theme.totalWeight * maxScorePerAnswer;
        return {
          themeId: theme.themeId,
          score: theme.score,
          percent: max === 0 ? 0 : Math.round((theme.score / max) * 100),
          max,
        };
      });
      const total = scorePerThemes.reduce((total, { score }) => total + score, 0);
      const totalMax = scorePerThemes.reduce((totalMax, { max }) => totalMax + max, 0);
      return {
        ...candidate,
        scorePerThemes,
        total,
        totalMax,
      };
    })
    .sort((c1, c2) => (c1.total > c2.total ? -1 : 1));
};

const addScoreLinesToAnswers = (quizzQuestions: Array<Question>) => (answer: Answer) => {
  const question = quizzQuestions.find((q) => q._id === answer.questionId);
  if (!question) return { ...answer, scoreLine: [] };
  const scoreLine = question.scores[answer.answerIndex];
  return { ...answer, scoreLine };
};

const addScoreToCandidateAnswer = (
  userAnswersWithScoreLines: Array<UserAnswerWithScoreLine>,
  candidateAnswers: Array<StaticAnswer>,
): Array<UserAnswerWithScore> => {
  const toReturn: Array<UserAnswerWithScore> = [];
  for (const userAnswer of userAnswersWithScoreLines) {
    const candidateMatchingAnswer = candidateAnswers.find(
      (partyAnswer) => partyAnswer.questionId === userAnswer.questionId,
    );
    // Both "Je n'ai pas d'avis": not a topic for either of them, which is an agreement. Its score line is all zeros.
    const isSameAnswer = candidateMatchingAnswer?.answerIndex === userAnswer.answerIndex;
    const isNotInterestedAnswer = !userAnswer.scoreLine.filter(Boolean).length;
    if (isSameAnswer && isNotInterestedAnswer) {
      toReturn.push({ ...userAnswer, score: maxScorePerAnswer });
      continue;
    }
    const politicalPartyMatchingAnswersIndex = candidateMatchingAnswer?.answerIndex;
    toReturn.push({
      ...userAnswer,
      score:
        politicalPartyMatchingAnswersIndex != null && !isNaN(politicalPartyMatchingAnswersIndex)
          ? userAnswer.scoreLine[politicalPartyMatchingAnswersIndex]
          : 0,
    });
  }
  return toReturn;
};

const getScorePerTheme = (
  candidateScores: Array<UserAnswerWithScore>,
  getWeight: (answer: Answer) => number,
): Array<UserAnswerWithScorePerTheme> => {
  return candidateScores.reduce(
    (scoresPerTheme: Array<UserAnswerWithScorePerTheme>, currentAnswer: UserAnswerWithScore) => {
      const existingThemeScore = scoresPerTheme.find(
        (scorePerTheme) => scorePerTheme.themeId === currentAnswer.themeId,
      );

      if (existingThemeScore) {
        return scoresPerTheme.map((themeScore) => {
          if (themeScore.themeId === currentAnswer.themeId) {
            return {
              ...themeScore,
              score: themeScore.score + currentAnswer.score * getWeight(currentAnswer),
              totalWeight: themeScore.totalWeight + getWeight(currentAnswer),
            };
          }
          return themeScore;
        });
      }
      scoresPerTheme.push({
        themeId: currentAnswer.themeId,
        score: currentAnswer.score * getWeight(currentAnswer),
        totalWeight: getWeight(currentAnswer),
      });

      return scoresPerTheme;
    },
    [] as Array<UserAnswerWithScorePerTheme>,
  );
};
