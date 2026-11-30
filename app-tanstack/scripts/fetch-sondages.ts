/**
 * Refreshes src/content/sondages-2027.json from the MieuxVoter open dataset.
 * Run: npm run fetch-sondages   (daily, via the local routine /routines sondages)
 *
 * Source: https://github.com/MieuxVoter/presidentielle2027 (MIT). One entry per
 * poll hypothesis, each holding the first- or second-round voting intentions of
 * every tested candidate. Only first-round entries are kept: the second round is
 * a different question and mixing them would distort the averages.
 *
 * The output is a small, pre-aggregated file — the raw dataset is ~700 KB and has
 * no business being shipped in the browser bundle.
 */

import { readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

import { candidateSlugMap } from '../src/utils/seo';

const __dirname = dirname(fileURLToPath(import.meta.url));

const SOURCE_URL =
  'https://raw.githubusercontent.com/MieuxVoter/presidentielle2027/main/presidentielle2027.json';
const SOURCE_REPO = 'https://github.com/MieuxVoter/presidentielle2027';
const OUTPUT = resolve(__dirname, '../src/content/sondages-2027.json');
const EXTRA = resolve(__dirname, '../src/content/sondages-extra.json');

/** Monthly points older than this are dropped: the campaign only became readable in 2025. */
const FIRST_MONTH = '2025-01';
const LATEST_POLLS_KEPT = 12;
/** Rolling window of the current ranking and of the second-round duels, as poll aggregators do. */
const RECENT_WINDOW_DAYS = 45;
const RANKING_MIN_HYPOTHESES = 5;

function daysBefore(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

interface RawCandidate {
  candidat: string;
  parti: string | null;
  intentions: number | null;
}

interface RawPoll {
  poll_id: string;
  institut: string;
  commanditaire: string | null;
  debut_enquete: string;
  fin_enquete: string;
  echantillon: number | null;
  hypothese: string | null;
  population?: string;
  tour: string;
  candidats: RawCandidate[];
  /** Only on hand-added entries of sondages-extra.json: the publication the figures come from. */
  source?: string;
}

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function average(values: number[]): number {
  return Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * 10) / 10;
}

async function main() {
  const response = await fetch(SOURCE_URL);
  if (!response.ok) {
    throw new Error(`Could not download the poll dataset: HTTP ${response.status}`);
  }
  // The dataset moved from a bare array to { source, usage_guidelines, hypotheses, polls } in September 2026.
  const json = (await response.json()) as RawPoll[] | { polls: RawPoll[] };
  const upstream = Array.isArray(json) ? json : json.polls;
  if (!Array.isArray(upstream)) throw new Error('Unexpected dataset shape: no polls array.');
  // MieuxVoter is maintained by volunteers and lags by a few days. Polls we added by hand in
  // sondages-extra.json fill the gap, until upstream carries the same survey (then ours is dropped).
  const surveyKey = (poll: RawPoll) => `${poll.institut.toLowerCase()}|${poll.fin_enquete}|${poll.tour}`;
  const upstreamKeys = new Set(upstream.map(surveyKey));
  const extra = (JSON.parse(readFileSync(EXTRA, 'utf8')) as { polls: RawPoll[] }).polls;
  const extraKept = extra.filter((poll) => !upstreamKeys.has(surveyKey(poll)));
  if (extraKept.length < extra.length) {
    console.log(`sondages-extra.json: ${extra.length - extraKept.length} poll(s) now upstream, remove them from the file.`);
  }
  const raw = [...upstream, ...extraKept];
  // Polls of a specific population (e.g. an LGBTQIA+ sample) would distort a national average.
  // Both "représentatif de…" and "personnes représentatives de…" (Cluster17, some IFOP) are national samples.
  const national = (poll: RawPoll) => !poll.population || /représentati/i.test(poll.population);
  const firstRound = raw
    .filter((poll) => poll.tour === '1er Tour' && national(poll))
    .sort((a, b) => a.fin_enquete.localeCompare(b.fin_enquete));
  const secondRoundPolls = raw
    .filter((poll) => poll.tour === '2nd Tour' && national(poll) && poll.candidats.length === 2)
    .sort((a, b) => a.fin_enquete.localeCompare(b.fin_enquete));

  if (firstRound.length === 0) throw new Error('The dataset holds no first-round poll.');

  const lastPollDate = firstRound[firstRound.length - 1].fin_enquete;

  // candidate name -> { parti, monthly buckets, values of the most recent month }
  const byCandidate = new Map<
    string,
    { parti: string | null; months: Map<string, number[]>; appearances: number }
  >();

  for (const poll of firstRound) {
    const month = poll.fin_enquete.slice(0, 7);
    for (const candidate of poll.candidats) {
      if (candidate.intentions == null) continue;
      let entry = byCandidate.get(candidate.candidat);
      if (!entry) {
        entry = { parti: candidate.parti || null, months: new Map(), appearances: 0 };
        byCandidate.set(candidate.candidat, entry);
      }
      entry.appearances += 1;
      if (!entry.parti && candidate.parti) entry.parti = candidate.parti;
      if (month < FIRST_MONTH) continue;
      const bucket = entry.months.get(month) || [];
      bucket.push(candidate.intentions);
      entry.months.set(month, bucket);
    }
  }

  const siteSlugByName = new Map(candidateSlugMap.map((c) => [slugify(c.pseudo), c.slug]));

  const candidates = [...byCandidate.entries()]
    .map(([name, entry]) => {
      const series = [...entry.months.entries()]
        .sort(([m1], [m2]) => m1.localeCompare(m2))
        .map(([month, values]) => ({ month, value: average(values), polls: values.length }));
      const last = series[series.length - 1];
      return {
        candidat: name,
        parti: entry.parti,
        /** Slug of the matching /candidat page, null when the site does not cover them. */
        slug: siteSlugByName.get(slugify(name)) || null,
        appearances: entry.appearances,
        latest: last ? last.value : null,
        latestMonth: last ? last.month : null,
        series,
      };
    })
    .filter((c) => c.series.length > 0)
    .sort((a, b) => (b.latest ?? 0) - (a.latest ?? 0));

  const polledSlugs = new Set(candidates.map((c) => c.slug).filter(Boolean));
  const notPolled = candidateSlugMap
    .filter((c) => !polledSlugs.has(c.slug))
    .map((c) => ({ pseudo: c.pseudo, slug: c.slug }));

  const latestPolls = firstRound
    .slice(-LATEST_POLLS_KEPT)
    .reverse()
    .map((poll) => ({
      institut: poll.institut,
      commanditaire: poll.commanditaire,
      debut: poll.debut_enquete,
      fin: poll.fin_enquete,
      echantillon: poll.echantillon,
      hypothese: poll.hypothese,
      source: poll.source ?? null,
      resultats: poll.candidats
        .filter((c) => c.intentions != null)
        .sort((a, b) => (b.intentions as number) - (a.intentions as number))
        .map((c) => ({ candidat: c.candidat, intentions: c.intentions as number })),
    }));

  const months = [...new Set(candidates.flatMap((c) => c.series.map((p) => p.month)))].sort();

  // Institutes test several candidate line-ups ("hypothèses") in the same survey, and a
  // candidate's score moves with the line-up. The widest such gap, taken from the most
  // recent survey that tested more than one, is the honest way to show it.
  const surveys = new Map<string, RawPoll[]>();
  for (const poll of firstRound) {
    const key = `${poll.institut}|${poll.debut_enquete}|${poll.fin_enquete}`;
    surveys.set(key, [...(surveys.get(key) || []), poll]);
  }
  let spreadExample = null;
  for (const polls of surveys.values()) {
    if (polls.length < 2) continue;
    const scores = new Map<string, number[]>();
    for (const poll of polls) {
      for (const candidate of poll.candidats) {
        if (candidate.intentions == null) continue;
        scores.set(candidate.candidat, [...(scores.get(candidate.candidat) || []), candidate.intentions]);
      }
    }
    for (const [name, values] of scores) {
      if (values.length < 2) continue;
      const low = Math.min(...values);
      const high = Math.max(...values);
      const candidate = {
        institut: polls[0].institut,
        debut: polls[0].debut_enquete,
        fin: polls[0].fin_enquete,
        hypotheses: polls.length,
        candidat: name,
        low,
        high,
      };
      // Later surveys win ties, so the example stays current as the campaign moves.
      if (
        !spreadExample ||
        candidate.fin > spreadExample.fin ||
        (candidate.fin === spreadExample.fin && high - low > spreadExample.high - spreadExample.low)
      ) {
        spreadExample = candidate;
      }
    }
  }

  // Current ranking: every first-round hypothesis of the last RECENT_WINDOW_DAYS days, averaged.
  const recentFrom = daysBefore(lastPollDate, RECENT_WINDOW_DAYS);
  const recentPolls = firstRound.filter((poll) => poll.fin_enquete >= recentFrom);
  const recentScores = new Map<string, number[]>();
  for (const poll of recentPolls) {
    for (const candidate of poll.candidats) {
      if (candidate.intentions == null) continue;
      recentScores.set(candidate.candidat, [...(recentScores.get(candidate.candidat) || []), candidate.intentions]);
    }
  }
  const recentRows = [...recentScores.entries()]
    .map(([name, values]) => ({
      candidat: name,
      slug: siteSlugByName.get(slugify(name)) || null,
      value: average(values),
      polls: values.length,
    }))
    .sort((a, b) => b.value - a.value || a.candidat.localeCompare(b.candidat));
  const ranking = {
    from: recentFrom,
    to: lastPollDate,
    surveys: new Set(recentPolls.map((poll) => `${poll.institut}|${poll.fin_enquete}`)).size,
    candidates: recentRows.filter((row) => row.polls >= RANKING_MIN_HYPOTHESES),
    /** Tested in too few hypotheses to sit in the ranking: two polls at 11 % would outrank 80 at 9 %. */
    rare: recentRows.filter((row) => row.polls < RANKING_MIN_HYPOTHESES),
  };

  // Second round: one entry per duel tested in the window, both sides averaged.
  const secondLast = secondRoundPolls.length ? secondRoundPolls[secondRoundPolls.length - 1].fin_enquete : null;
  const duels = new Map<string, { names: [string, string]; values: [number[], number[]]; lastDate: string; instituts: Set<string> }>();
  if (secondLast) {
    const secondFrom = daysBefore(secondLast, RECENT_WINDOW_DAYS);
    for (const poll of secondRoundPolls) {
      if (poll.fin_enquete < secondFrom) continue;
      const [x, y] = poll.candidats;
      if (x.intentions == null || y.intentions == null) continue;
      const [first, second] = x.candidat.localeCompare(y.candidat) <= 0 ? [x, y] : [y, x];
      const key = `${first.candidat}|${second.candidat}`;
      const duel = duels.get(key) || {
        names: [first.candidat, second.candidat] as [string, string],
        values: [[], []] as [number[], number[]],
        lastDate: poll.fin_enquete,
        instituts: new Set<string>(),
      };
      duel.values[0].push(first.intentions as number);
      duel.values[1].push(second.intentions as number);
      duel.lastDate = poll.fin_enquete;
      duel.instituts.add(poll.institut);
      duels.set(key, duel);
    }
  }
  const secondRound = {
    pollCount: secondRoundPolls.length,
    lastPollDate: secondLast,
    from: secondLast ? daysBefore(secondLast, RECENT_WINDOW_DAYS) : null,
    duels: [...duels.values()]
      .map((duel) => {
        const sides = duel.names
          .map((name, idx) => ({
            candidat: name,
            slug: siteSlugByName.get(slugify(name)) || null,
            value: average(duel.values[idx]),
          }))
          .sort((a, b) => b.value - a.value);
        return { sides, polls: duel.values[0].length, lastDate: duel.lastDate, instituts: [...duel.instituts].sort() };
      })
      .sort((a, b) => b.polls - a.polls || b.lastDate.localeCompare(a.lastDate)),
  };

  const instituts = [...new Set(firstRound.map((poll) => poll.institut))].sort();
  const hypothesesCount = new Set(firstRound.map((poll) => poll.hypothese)).size;

  const output = {
    // Date of the run, not of the data: lastPollDate is the one that matters editorially.
    fetchedAt: new Date().toISOString().slice(0, 10),
    source: { name: 'MieuxVoter / presidentielle2027', url: SOURCE_REPO, licence: 'MIT' },
    pollCount: firstRound.length,
    lastPollDate,
    instituts,
    hypothesesCount,
    spreadExample,
    months,
    candidates,
    notPolled,
    latestPolls,
    ranking,
    secondRound,
  };

  writeFileSync(OUTPUT, `${JSON.stringify(output, null, 2)}\n`);
  console.log(
    `sondages-2027.json: ${firstRound.length} first-round polls, ${candidates.length} candidates, last poll ${lastPollDate}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
