/**
 * Writes src/content/candidates-light.json: every candidate of candidates-answers.json, without the answers.
 * Run: npm run generate-candidates-light.
 *
 * The home page, the root layout and the route heads only need names, pictures and colours. Getting them from
 * candidates-answers.json shipped every candidate's answers (~800 kB) in the main bundle of every page.
 * utils/seo-light.test.ts fails when this file drifts from candidates-answers.json.
 *
 * Also writes src/content/candidates-answers-meta.json: the date the answers last changed, shown on the home
 * page and in its structured data. The date only moves when the answers' hash does, so re-running this script
 * without an answer change keeps it.
 */

import { existsSync, readFileSync, writeFileSync } from 'fs';
import candidatesData from '../src/shared/candidates-answers.json';
import { candidatesAnswersHash } from '../src/utils/candidates-answers-hash';

const light = candidatesData.map(({ id, pseudo, picture, color }) => ({ id, pseudo, picture, color }));

writeFileSync('src/content/candidates-light.json', `${JSON.stringify(light, null, 2)}\n`);
console.log(`candidates-light.json: ${light.length} candidates`);

const metaPath = 'src/content/candidates-answers-meta.json';
const answersHash = candidatesAnswersHash(candidatesData);
const previous = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf-8')) : null;
if (previous?.answersHash === answersHash) {
  console.log(`candidates-answers-meta.json: answers unchanged since ${previous.updatedAt}`);
} else {
  const updatedAt = new Date().toISOString().slice(0, 10);
  writeFileSync(metaPath, `${JSON.stringify({ updatedAt, answersHash }, null, 2)}\n`);
  console.log(`candidates-answers-meta.json: answers changed, updatedAt = ${updatedAt}`);
}
