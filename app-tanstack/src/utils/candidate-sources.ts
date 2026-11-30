export type SourceKind = 'programme' | 'vote' | 'interview' | 'declaration' | 'communique' | 'tribune' | 'reseau';

export interface PositionSource {
  url: string;
  title: string;
  publisher: string;
  date: string;
  kind: SourceKind;
  quote: string;
}

export interface SourcedPosition {
  answerIndex: number;
  previousAnswerIndex?: number;
  note?: string;
  sources: PositionSource[];
}

export interface CandidateSourcesFile {
  candidate: string;
  updatedAt: string;
  positions: Record<string, SourcedPosition>;
  unsourced?: string[];
}

export const SOURCE_KIND_LABEL: Record<SourceKind, string> = {
  programme: 'Programme',
  vote: 'Vote',
  interview: 'Interview',
  declaration: 'Déclaration',
  communique: 'Communiqué',
  tribune: 'Tribune',
  reseau: 'Réseaux sociaux',
};

// One lazy chunk per candidate: the page only downloads the file of the candidate it shows.
const sourceFiles = import.meta.glob<CandidateSourcesFile>('../content/candidate-sources/*.json', {
  import: 'default',
});

export function hasCandidateSources(slug: string): boolean {
  return `../content/candidate-sources/${slug}.json` in sourceFiles;
}

export async function loadCandidateSources(slug: string): Promise<CandidateSourcesFile | null> {
  const load = sourceFiles[`../content/candidate-sources/${slug}.json`];
  return load ? load() : null;
}

/**
 * Sources whose recorded answer is the one the quiz currently gives the candidate.
 * A source backing another answer is a change waiting for review: it is not shown
 * under an answer it does not support.
 */
export function getSourcesForAnswer(
  file: CandidateSourcesFile | null,
  questionId: string,
  currentAnswerIndex: number | undefined,
): PositionSource[] {
  const position = file?.positions[questionId];
  if (!position || currentAnswerIndex === undefined) return [];
  return position.answerIndex === currentAnswerIndex ? position.sources : [];
}
