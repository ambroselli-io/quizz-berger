import { describe, expect, it } from 'vitest';
import { fitTitle } from './seo-head';

describe('fitTitle', () => {
  it('keeps a short title with its brand suffix', () => {
    expect(fitTitle('Programme LFI 2027 | Le Quizz du Berger')).toBe('Programme LFI 2027 | Le Quizz du Berger');
  });

  it('drops the brand suffix from a title longer than 70 characters', () => {
    const title = 'Désindexation des retraites : ce qu’en disent les candidats 2027';
    expect(fitTitle(`${title} | Le Quizz du Berger`)).toBe(title);
  });

  it('leaves a long title without suffix untouched', () => {
    const title = 'x'.repeat(80);
    expect(fitTitle(title)).toBe(title);
  });
});
