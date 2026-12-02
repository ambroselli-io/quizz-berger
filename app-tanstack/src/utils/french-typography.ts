import type { QuizzTheme } from '@app/types/quizz';

// French puts a space before : ; ? ! and inside « » — make it non-breaking so the
// punctuation never starts a line on its own.
export function frenchNbsp(text: string): string {
  return text.replace(/[ \t]+([:;?!»])/g, '\u00a0$1').replace(/«[ \t]+/g, '«\u00a0');
}

export function quizzWithFrenchNbsp(quizz: QuizzTheme[]): QuizzTheme[] {
  return quizz.map((theme) => ({
    ...theme,
    fr: frenchNbsp(theme.fr),
    questions: theme.questions.map((question) => ({
      ...question,
      fr: frenchNbsp(question.fr),
      help: question.help && !question.help.startsWith('http') ? frenchNbsp(question.help) : question.help,
      answers: question.answers.map(frenchNbsp),
    })),
  }));
}
