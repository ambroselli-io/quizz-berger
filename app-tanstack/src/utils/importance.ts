import type { Answer } from '@app/types/quizz';

export const DEFAULT_IMPORTANCE = 1;

/** The value is both what the API stores and the weight of the question in the weighted ranking. */
export const importanceLevels = [
  { value: 0, label: 'Pas importante' },
  { value: 1, label: 'Normale' },
  { value: 2, label: 'Importante' },
  { value: 3, label: 'Essentielle' },
];

export const getImportance = (answer: Pick<Answer, 'importance'>): number => answer.importance ?? DEFAULT_IMPORTANCE;

export const importanceLabel = (answer: Pick<Answer, 'importance'>): string =>
  importanceLevels.find(({ value }) => value === getImportance(answer))?.label ?? '';
