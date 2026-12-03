import { readFileSync } from 'fs';
import type { Plugin } from 'vite';

const QUIZZ_FILE = /[\\/]src[\\/]shared[\\/]quizz-2027\.json$/;
const HELP_ID = '\0quizz-help.js';

type RawQuestion = { _id: string; help?: string; helpUrl?: string };
type RawTheme = { questions: RawQuestion[] };

/**
 * The quiz JSON ships in the main bundle of every page, but the "en savoir plus" texts (help + helpUrl)
 * almost double its size and only a few pages show them. A plain import of `quizz-2027.json` gets the quiz
 * without them; `quizz-2027.json?help` gets `{ [questionId]: { help, helpUrl } }`, imported by
 * `utils/quizz-help.ts` from page components only, so it lands in a lazy chunk.
 */
export default function quizzHelpPlugin(): Plugin {
  let quizzFile = '';
  return {
    name: 'quizz-help-split',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (!source.endsWith('quizz-2027.json?help')) return null;
      const resolved = await this.resolve(source.replace(/\?help$/, ''), importer, { skipSelf: true });
      if (!resolved) return null;
      quizzFile = resolved.id;
      return HELP_ID;
    },
    load(id) {
      if (id === HELP_ID) {
        this.addWatchFile(quizzFile);
        const quizz: RawTheme[] = JSON.parse(readFileSync(quizzFile, 'utf8'));
        const help: Record<string, { help?: string; helpUrl?: string }> = {};
        for (const theme of quizz) {
          for (const { _id, help: text, helpUrl } of theme.questions) {
            if (text || helpUrl) help[_id] = { help: text, helpUrl };
          }
        }
        return `export default ${JSON.stringify(help)};`;
      }
      if (!QUIZZ_FILE.test(id)) return null;
      const quizz: RawTheme[] = JSON.parse(readFileSync(id, 'utf8'));
      return JSON.stringify(
        quizz.map((theme) => ({
          ...theme,
          questions: theme.questions.map(({ help: _help, helpUrl: _helpUrl, ...question }) => question),
        })),
      );
    },
  };
}
