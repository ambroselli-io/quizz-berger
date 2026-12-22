import React from 'react';
import { render, screen } from '@testing-library/react-native';
import AllQuestionsScreen from '~/screens/AllQuestionsScreen';
import type { QuizzTheme } from '~/types/quizz';

const mockNavigation = { setOptions: jest.fn(), setParams: jest.fn() };

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNavigation,
  useRoute: () => ({ params: { candidatePseudo: 'David Lisnard' } }),
}));

const mockQuizz: QuizzTheme[] = [
  {
    _id: 'theme-1',
    fr: 'Climat',
    questions: ['q-1', 'q-2'].map((_id) => ({
      _id,
      fr: `Question ${_id}`,
      answers: ['Oui', 'Non'],
      scores: [
        [5, 0],
        [0, 5],
      ],
    })),
  },
] as QuizzTheme[];
const answer = (questionId: string, answerIndex: number) => ({ themeId: 'theme-1', questionId, answerIndex });
const mockCandidates = [{ pseudo: 'David Lisnard', answers: [answer('q-1', 0), answer('q-2', 1)] }];
const mockFriends: never[] = [];
let mockUserAnswers: ReturnType<typeof answer>[] = [];

jest.mock('~/hooks/useQuizz', () => () => ({ quizz: mockQuizz }));
jest.mock('~/hooks/useUser', () => () => ({ user: { _id: 'user-1' } }));
jest.mock('~/hooks/useUserAnswers', () => () => ({ userAnswers: mockUserAnswers }));
jest.mock('~/hooks/useCandidates', () => () => ({ candidates: mockCandidates }));
jest.mock('~/hooks/useFriends', () => () => ({ friends: mockFriends }));

const UNANSWERED = "Vous n'avez pas répondu à cette question.";

describe('AllQuestionsScreen, candidate view', () => {
  it('tags both answers and flags a skipped question', async () => {
    mockUserAnswers = [answer('q-1', 1), answer('q-2', -1)];
    await render(<AllQuestionsScreen />);
    expect(screen.getAllByText('D. Lisnard')).toHaveLength(2);
    expect(screen.getAllByText('Vous')).toHaveLength(1);
    expect(screen.getAllByText(UNANSWERED)).toHaveLength(1);
  });

  it('does not flag anything for a visitor without answers', async () => {
    mockUserAnswers = [];
    await render(<AllQuestionsScreen />);
    expect(screen.queryByText('Vous')).toBeNull();
    expect(screen.queryByText(UNANSWERED)).toBeNull();
  });
});
