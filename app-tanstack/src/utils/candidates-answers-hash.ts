import { createHash } from 'node:crypto';

/**
 * Node-only (scripts and tests): fingerprint of every candidate's answers, so the "positions mises à jour le"
 * date in content/candidates-answers-meta.json moves whenever an answer does, and only then.
 */
export function candidatesAnswersHash(candidates: { id: string; answers: unknown[] }[]): string {
  const answers = candidates.map(({ id, answers }) => ({ id, answers }));
  return createHash('sha256').update(JSON.stringify(answers)).digest('hex');
}
