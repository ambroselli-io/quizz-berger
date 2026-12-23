import { describe, it, expect } from 'vitest';
import { SKIPPED_ANSWER_INDEX, getCandidatesScorePerThemes } from '@app/shared/utils/score';
import { getImportance } from '@app/utils/importance';

type Args = Parameters<typeof getCandidatesScorePerThemes>;

const scores = [
  [5, 0],
  [0, 5],
];
const questions = ['q1', 'q2', 'q3'].map((_id) => ({ _id, fr: _id, answers: ['oui', 'non'], scores }));
const answer = (questionId: string, answerIndex: number, importance?: number) => ({
  themeId: questionId === 'q3' ? 't2' : 't1',
  questionId,
  answerIndex,
  importance,
});
// Anne agrees on q1 only, Bob on q2 and q3.
const candidates = [
  { pseudo: 'Anne', answers: [answer('q1', 0), answer('q2', 1), answer('q3', 1)] },
  { pseudo: 'Bob', answers: [answer('q1', 1), answer('q2', 0), answer('q3', 0)] },
];
const rank = (answers: ReturnType<typeof answer>[], weighted = true) =>
  getCandidatesScorePerThemes(
    answers as unknown as Args[0],
    candidates as unknown as Args[1],
    questions as unknown as Args[2],
    ...(weighted ? [getImportance as unknown as Args[3]] : []),
  );

describe('weighted ranking', () => {
  it('changes nothing while every question has the default importance', () => {
    const answers = [answer('q1', 0), answer('q2', 0, 1), answer('q3', 0)];
    expect(rank(answers)).toEqual(rank(answers, false));
  });

  it('can reverse the ranking when one question is essential', () => {
    const answers = [answer('q1', 0, 3), answer('q2', 0), answer('q3', 0)];
    expect(rank(answers, false)[0].pseudo).toBe('Bob');
    const [first, second] = rank(answers);
    expect(first).toMatchObject({ pseudo: 'Anne', total: 15, totalMax: 25 });
    expect(second).toMatchObject({ pseudo: 'Bob', total: 10, totalMax: 25 });
  });

  it('leaves a "not important" question out, even alone in its theme', () => {
    const [bob] = rank([answer('q1', 0), answer('q2', 0, 2), answer('q3', 0, 0)]);
    expect(bob).toMatchObject({ pseudo: 'Bob', total: 10, totalMax: 15 });
    expect(bob.scorePerThemes.find((t) => t.themeId === 't2')).toMatchObject({ percent: 0, max: 0 });
  });

  it('never counts a skipped question, however important', () => {
    const answers = [answer('q1', 0), answer('q2', SKIPPED_ANSWER_INDEX, 3)];
    expect(rank(answers)[0]).toMatchObject({ pseudo: 'Anne', totalMax: 5 });
  });
});
