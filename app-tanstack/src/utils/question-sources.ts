import { createServerFn } from '@tanstack/react-start';
import type { CandidateSourcesFile, SourcedPosition } from '@app/utils/candidate-sources';

// Runs on the server only: the client gets the few sources of one question, not the files
// of every candidate (about 260 KB gzipped).
export const getQuestionSources = createServerFn({ method: 'GET' })
  .validator((questionId: string) => questionId)
  .handler(async ({ data: questionId }) => {
    const files = import.meta.glob<CandidateSourcesFile>('/src/content/candidate-sources/*.json', {
      import: 'default',
      eager: true,
    });
    const byCandidate: Record<string, SourcedPosition> = {};
    for (const file of Object.values(files)) {
      const position = file.positions[questionId];
      if (position) byCandidate[file.candidate] = position;
    }
    return byCandidate;
  });
