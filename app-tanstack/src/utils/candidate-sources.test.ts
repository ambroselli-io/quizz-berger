import { describe, it, expect } from 'vitest';
import candidatesData from '@app/shared/candidates-answers.json';
import quizz from '@app/shared/quizz-2027.json';
import { candidateSlugMap } from '@app/utils/seo-light';
import { SOURCE_KIND_LABEL, type CandidateSourcesFile } from '@app/utils/candidate-sources';

const files = import.meta.glob<CandidateSourcesFile>('../content/candidate-sources/*.json', {
  import: 'default',
  eager: true,
});

const questions = new Map(quizz.flatMap((theme) => theme.questions.map((q) => [q._id, q] as const)));

describe.each(Object.entries(files))('%s', (path, file) => {
  const slug = path.split('/').pop()!.replace('.json', '');
  const candidateEntry = candidateSlugMap.find((c) => c.slug === slug);
  const candidate = candidatesData.find((c) => c.id === candidateEntry?.id);

  it('belongs to a quiz candidate', () => {
    expect(file.candidate).toBe(slug);
    expect(candidate).toBeDefined();
  });

  // A source recorded for another answer than the quiz gives is a change nobody applied yet:
  // apply it to the 3 candidates-answers.json, or drop it.
  it('agrees with candidates-answers.json', () => {
    const disagreements = Object.entries(file.positions)
      .filter(([questionId, position]) => {
        const current = candidate?.answers.find((a) => a.questionId === questionId)?.answerIndex;
        return current !== position.answerIndex;
      })
      .map(([questionId, position]) => `${questionId}: sources say ${position.answerIndex}`);
    expect(disagreements).toEqual([]);
  });

  it('only holds complete sources for existing questions', () => {
    const problems: string[] = [];
    for (const [questionId, position] of Object.entries(file.positions)) {
      const question = questions.get(questionId);
      if (!question) problems.push(`${questionId}: unknown question`);
      if (!position.sources.length) problems.push(`${questionId}: no source`);
      for (const source of position.sources) {
        if (!/^https?:\/\//.test(source.url)) problems.push(`${questionId}: bad url ${source.url}`);
        if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(source.date)) problems.push(`${questionId}: bad date ${source.date}`);
        if (!(source.kind in SOURCE_KIND_LABEL)) problems.push(`${questionId}: bad kind ${source.kind}`);
        if (!source.quote || !source.title || !source.publisher) problems.push(`${questionId}: incomplete source`);
        if (/swipeyourpresident|wikipedia\.org/.test(source.url)) problems.push(`${questionId}: forbidden source`);
      }
    }
    for (const questionId of file.unsourced ?? []) {
      if (!questions.has(questionId)) problems.push(`${questionId}: unknown question in unsourced`);
      if (file.positions[questionId]) problems.push(`${questionId}: both sourced and unsourced`);
    }
    expect(problems).toEqual([]);
  });
});
