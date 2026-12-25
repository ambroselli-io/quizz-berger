import { describe, it, expect, vi } from 'vitest';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import Result from '@app/pages/Result';
import { renderWithRouter } from '@app/test/renderWithRouter';
import { mockApi } from '@app/test/mockApi';
import { pinnedCandidate, pinnedUserAnswers, allTestCandidates } from '@app/test/fixtures';
import { quizz, quizzQuestions } from '@app/utils/quizz';
import { getCandidatesScorePerThemes } from '@app/shared/utils/score';
import { getPodium } from '@app/shared/utils/podium';
import { isInQuickQuizz } from '@app/utils/quick-quizz';

// The page renders every podium (hidden rows included): slower than 5 s when the whole suite runs in parallel.
vi.setConfig({ testTimeout: 20000 });

const setupResult = () =>
  mockApi({
    POST: { '/user/me': { ok: false } },
    GET: {
      '/answer': { ok: true, data: pinnedUserAnswers },
      '/answer/candidates': { ok: true, data: allTestCandidates },
      '/answer/friends': { ok: true, data: [] },
    },
  });

describe('Result (/result)', () => {
  it('puts the pinned user at the top of the main podium with 100%', async () => {
    setupResult();

    renderWithRouter(<Result />, { path: '/result' });

    await waitFor(() => {
      expect(screen.getAllByText(pinnedCandidate.pseudo).length).toBeGreaterThan(0);
    });

    // The main <main> contains the global podium. Find it and assert pinned candidate is there at 100%.
    const mainPodium = document.querySelector('main') as HTMLElement;
    expect(mainPodium).not.toBeNull();
    expect(within(mainPodium).getAllByText(pinnedCandidate.pseudo).length).toBeGreaterThan(0);
    expect(within(mainPodium).getByText('100%')).toBeInTheDocument();
  });

  it('renders every candidate in the race and locks their global percentages via snapshot', async () => {
    setupResult();

    renderWithRouter(<Result />, { path: '/result' });

    // Wait for candidates list to be populated (main podium has multiple pseudos).
    await waitFor(() => {
      const mainPodium = document.querySelector('main') as HTMLElement;
      expect(within(mainPodium).getAllByRole('link').length).toBeGreaterThan(1);
    });

    // Every candidate still in the race appears at least once in the page.
    for (const c of allTestCandidates.filter((candidate) => !candidate.withdrawn)) {
      const occurrences = screen.getAllByText(c.pseudo);
      expect(occurrences.length, `${c.pseudo} should be rendered somewhere`).toBeGreaterThan(0);
    }

    // Compute the expected podium percentages with the same algorithm the UI uses.
    // Snapshot makes any change to questions/scores/candidate-answers an explicit acknowledgement.
    const scored = getCandidatesScorePerThemes(
      pinnedUserAnswers as unknown as Parameters<typeof getCandidatesScorePerThemes>[0],
      allTestCandidates as unknown as Parameters<typeof getCandidatesScorePerThemes>[1],
      quizzQuestions as unknown as Parameters<typeof getCandidatesScorePerThemes>[2],
    );
    const podium = getPodium(scored);
    const expectedRanking = podium.map((step) => ({
      pseudos: [...step.pseudos].sort(),
      percent: step.percent,
    }));

    expect(expectedRanking).toMatchSnapshot();

    // Sanity: the pinned candidate is the top with 100%.
    expect(expectedRanking[0].pseudos).toContain(pinnedCandidate.pseudo);
    expect(expectedRanking[0].percent).toBe(100);
  });

  it('renders one per-theme podium for each answered theme', async () => {
    setupResult();

    renderWithRouter(<Result />, { path: '/result' });

    await waitFor(() => {
      expect(screen.getAllByText(pinnedCandidate.pseudo).length).toBeGreaterThan(0);
    });

    // Each themed podium uses the theme name as its <h3> title — see VerticalPodium.tsx.
    const answeredThemeIds = Array.from(new Set(pinnedUserAnswers.map((a) => a.themeId)));
    for (const themeId of answeredThemeIds) {
      const themeName = quizz.find((t) => t._id === themeId)?.fr;
      if (!themeName) continue;
      const headings = screen.getAllByRole('heading', { name: themeName });
      // Each answered theme gets a podium with its name as a heading.
      expect(headings.length, `Missing podium for theme "${themeName}"`).toBeGreaterThan(0);
    }
  });

  it('hides candidates who left the race from the podium by default', async () => {
    const withdrawn = allTestCandidates.find((c) => c.withdrawn);
    expect(withdrawn, 'the fixture needs at least one withdrawn candidate').toBeDefined();
    setupResult();

    renderWithRouter(<Result />, { path: '/result' });

    await waitFor(() => {
      const mainPodium = document.querySelector('main') as HTMLElement;
      expect(within(mainPodium).getAllByRole('link').length).toBeGreaterThan(1);
    });
    const mainPodium = document.querySelector('main') as HTMLElement;
    expect(within(mainPodium).queryAllByText(withdrawn!.pseudo)).toHaveLength(0);
  });

  it('offers the ranking by priorities once a question is weighted, the classic one staying the default', async () => {
    const other = allTestCandidates.find((c) => c.pseudo !== pinnedCandidate.pseudo && !c.withdrawn)!;
    const agreed = other.answers.find(
      (a) => pinnedUserAnswers.find((u) => u.questionId === a.questionId)?.answerIndex === a.answerIndex,
    )!;
    mockApi({
      POST: { '/user/me': { ok: false } },
      GET: {
        // Only the question they agree on matters: that candidate reaches 100% too.
        '/answer': {
          ok: true,
          data: pinnedUserAnswers.map((a) => ({ ...a, importance: a.questionId === agreed.questionId ? 3 : 0 })),
        },
        '/answer/candidates': { ok: true, data: allTestCandidates },
        '/answer/friends': { ok: true, data: [] },
      },
    });

    renderWithRouter(<Result />, { path: '/result' });

    const weighted = await screen.findByRole('button', { name: 'Selon mes priorités' });
    expect(weighted).toHaveAttribute('aria-pressed', 'false');
    const firstStep = () => within(document.querySelector('main') as HTMLElement).getAllByRole('link').map((l) => l.textContent);
    const classic = firstStep();
    fireEvent.click(weighted);
    expect(weighted).toHaveAttribute('aria-pressed', 'true');
    expect(firstStep()).not.toEqual(classic);
  });

  it('does not offer the ranking by priorities when nothing is weighted', async () => {
    setupResult();
    renderWithRouter(<Result />, { path: '/result' });
    await waitFor(() => expect(screen.getAllByText(pinnedCandidate.pseudo).length).toBeGreaterThan(0));
    expect(screen.queryByRole('button', { name: 'Selon mes priorités' })).toBeNull();
  });

  it('offers the full version only while every answer belongs to the quick quiz', async () => {
    const quickAnswers = pinnedUserAnswers.filter((a) => isInQuickQuizz(a.questionId));
    expect(quickAnswers.length).toBeGreaterThan(0);
    mockApi({
      POST: { '/user/me': { ok: false } },
      GET: {
        '/answer': { ok: true, data: quickAnswers },
        '/answer/candidates': { ok: true, data: allTestCandidates },
        '/answer/friends': { ok: true, data: [] },
      },
    });

    renderWithRouter(<Result />, { path: '/result' });

    // Shown at the top and again at the bottom of the page.
    const links = await screen.findAllByRole('link', { name: 'Faire la version intégrale' });
    expect(links).toHaveLength(2);
    for (const link of links) expect(link).toHaveAttribute('href', '/themes');
  });

  it('hides the full-version box once an answer outside the quick quiz exists', async () => {
    expect(pinnedUserAnswers.some((a) => !isInQuickQuizz(a.questionId))).toBe(true);
    setupResult();

    renderWithRouter(<Result />, { path: '/result' });

    await waitFor(() => {
      expect(screen.getAllByText(pinnedCandidate.pseudo).length).toBeGreaterThan(0);
    });
    expect(screen.queryByRole('link', { name: 'Faire la version intégrale' })).toBeNull();
  });
});
