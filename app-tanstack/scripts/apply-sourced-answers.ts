/**
 * Applies the answers that sourcing changed (src/content/candidate-sources/*.json, entries with a
 * previousAnswerIndex) to the 3 copies of candidates-answers.json.
 * Usage: npx tsx scripts/apply-sourced-answers.ts
 */
import { readFileSync, readdirSync, writeFileSync } from 'fs';
import { resolve } from 'path';

const root = resolve(import.meta.dirname, '../..');
const copies = [
  'app-tanstack/src/shared/candidates-answers.json',
  'api-express/src/shared/candidates-answers.json',
  'expo/src/shared/candidates-answers.json',
].map((p) => resolve(root, p));

const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const sourcesDir = resolve(root, 'app-tanstack/src/content/candidate-sources');
const changes = readdirSync(sourcesDir)
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => {
    const file = JSON.parse(readFileSync(resolve(sourcesDir, f), 'utf8'));
    return Object.entries(file.positions as Record<string, { answerIndex: number; previousAnswerIndex?: number }>)
      .filter(([, p]) => p.previousAnswerIndex !== undefined)
      .map(([questionId, p]) => ({ slug: file.candidate as string, questionId, answerIndex: p.answerIndex }));
  });

const data = JSON.parse(readFileSync(copies[0], 'utf8'));
let applied = 0;
for (const change of changes) {
  const candidate = data.find((c: { pseudo: string }) => slugify(c.pseudo) === change.slug);
  const answer = candidate?.answers.find((a: { questionId: string }) => a.questionId === change.questionId);
  if (!answer) {
    console.warn(`skipped ${change.slug} ${change.questionId}: no such answer`);
    continue;
  }
  if (answer.answerIndex !== change.answerIndex) {
    console.log(`${change.slug} ${change.questionId}: ${answer.answerIndex} → ${change.answerIndex}`);
    answer.answerIndex = change.answerIndex;
    applied++;
  }
}

const out = JSON.stringify(data, null, 2) + '\n';
for (const copy of copies) writeFileSync(copy, out);
console.log(`${applied} answer(s) changed, written to ${copies.length} copies`);
