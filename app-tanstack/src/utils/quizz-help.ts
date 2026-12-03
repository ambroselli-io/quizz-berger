import helpById from '~/shared/quizz-2027.json?help';
import { frenchNbsp } from './french-typography';

export interface QuestionHelp {
  help?: string;
  helpUrl?: string;
}

// Kept out of the main bundle (see vite-plugin-quizz-help.ts): import this from page components only.
export function getQuestionHelp(questionId: string): QuestionHelp {
  const entry = helpById[questionId];
  if (!entry) return {};
  return { help: entry.help && frenchNbsp(entry.help), helpUrl: entry.helpUrl };
}

export const helpLinkLabel = (url: string) =>
  url.includes('wikipedia.org') ? "Lire l'article Wikipedia" : 'Lire la source';
