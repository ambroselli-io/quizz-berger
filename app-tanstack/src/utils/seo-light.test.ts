import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import candidatesData from '@app/shared/candidates-answers.json';
import candidatesLight from '@app/content/candidates-light.json';
import candidatesAnswersMeta from '@app/content/candidates-answers-meta.json';
import { candidatesAnswersHash } from './candidates-answers-hash';
import * as seoLight from './seo-light';
import * as seo from './seo';

describe('seo-light', () => {
  it('candidates-light.json matches candidates-answers.json (run `npm run generate-candidates-light`)', () => {
    expect(candidatesLight).toEqual(candidatesData.map(({ id, pseudo, picture, color }) => ({ id, pseudo, picture, color })));
  });

  it('candidates-answers-meta.json dates the current answers (run `npm run generate-candidates-light`)', () => {
    expect(candidatesAnswersMeta.answersHash).toBe(candidatesAnswersHash(candidatesData));
    expect(seoLight.candidatesAnswersUpdatedAtLabel).toMatch(/^\d{1,2} \p{L}+ \d{4}$/u);
  });

  it('utils/seo adds the answers to the same candidates, in the same order', () => {
    expect(seo.candidateSlugMap.map(({ answers: _answers, ...light }) => light)).toEqual(seoLight.candidateSlugMap);
    expect(seo.candidateSlugMap.every((c) => c.answers.length > 0)).toBe(true);
    expect(seo.candidatesCount).toBe(candidatesData.length);
  });

  it('every candidate picture has its avatar thumbnail (run `npm run generate-candidate-thumbs`)', () => {
    const missing = seoLight.candidateSlugMap
      .filter((c) => c.picture && !existsSync(join(import.meta.dirname, '../../public', seoLight.candidateThumb(c.picture))))
      .map((c) => c.pseudo);
    expect(missing).toEqual([]);
  });

  it('keeps the home title and description short enough for Google not to truncate them', () => {
    expect(seoLight.homeTitle.length).toBeLessThanOrEqual(60);
    expect(seoLight.homeDescription.length).toBeLessThanOrEqual(155);
  });
});
