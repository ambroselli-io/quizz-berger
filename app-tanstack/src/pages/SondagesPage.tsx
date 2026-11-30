import { useMemo, useRef, useState } from 'react';
import { Link } from '@app/lib/router';
import { candidateSlugMap, candidatesCount } from '@app/utils/seo';
import { formatDateLong, formatPercent, getLatestSurvey, getSondagesFaq } from '@app/utils/sondages';
import { getCandidacyStatus } from '@app/utils/candidacies';
import { quizzQuestionsCount } from '@app/utils/quizz';
import { quickQuizzCount } from '@app/utils/quick-quizz';
import sondages from '@app/content/sondages-2027.json';
import Footer from '@app/components/Footer';

const CHART_WIDTH = 820;
const CHART_HEIGHT = 380;
const PADDING = { top: 20, right: 16, bottom: 34, left: 38 };

/** Poll candidates the quiz does not cover have no colour of their own. */
const FALLBACK_COLORS = ['#334155', '#7c3aed', '#0891b2', '#b45309', '#be123c', '#15803d'];

const MONTH_LABELS = [
  'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
  'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
];

function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-');
  return `${MONTH_LABELS[Number(monthNumber) - 1]} ${year.slice(2)}`;
}

function formatDate(date: string): string {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

const colorBySlug = new Map(candidateSlugMap.map((c) => [c.slug, c.color]));
const slugByName = new Map(
  sondages.candidates.filter((c) => c.slug !== null).map((c) => [c.candidat, c.slug as string]),
);

function colorOf(slug: string | null, idx: number): string {
  return (slug ? colorBySlug.get(slug) : undefined) || FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
}

function CandidateName({ candidat, slug }: { candidat: string; slug: string | null }) {
  if (!slug) return <span>{candidat}</span>;
  return (
    <Link to={`/candidat/${slug}`} className="text-quizz-dark no-underline hover:underline">
      {candidat}
    </Link>
  );
}

function ScoreBars({
  rows,
  max,
}: {
  rows: { candidat: string; slug: string | null; value: number; detail?: string }[];
  max: number;
}) {
  return (
    <ol className="space-y-2">
      {rows.map((row, idx) => (
        <li key={row.candidat} className="grid grid-cols-[11rem_1fr] items-center gap-3 text-sm max-lg:grid-cols-[8rem_1fr]">
          <span className="truncate font-medium text-quizz-dark">
            <CandidateName candidat={row.candidat} slug={row.slug} />
          </span>
          <span className="flex items-center gap-2">
            <span
              className="h-4 rounded-r"
              style={{ width: `${Math.max(1, (row.value / max) * 85)}%`, backgroundColor: colorOf(row.slug, idx) }}
            />
            <span className="shrink-0 font-semibold text-quizz-dark">{formatPercent(row.value)} %</span>
            {row.detail && <span className="shrink-0 text-xs text-gray-400">{row.detail}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function SondagesPage() {
  const {
    months,
    candidates,
    notPolled,
    latestPolls,
    pollCount,
    source,
    instituts,
    hypothesesCount,
    spreadExample,
    fetchedAt,
    ranking,
    secondRound,
  } = sondages;
  const latestSurvey = getLatestSurvey();
  const faq = getSondagesFaq();

  const lastMonth = months[months.length - 1];

  // Every polled candidate of the quiz who is still in the race, however rarely tested.
  const charted = useMemo(() => {
    return candidates
      .filter(
        (c) =>
          c.slug !== null &&
          c.latest !== null &&
          getCandidacyStatus(c.slug) !== undefined &&
          getCandidacyStatus(c.slug) !== 'withdrawn',
      )
      .map((candidate, idx) => ({
        ...candidate,
        color:
          (candidate.slug ? colorBySlug.get(candidate.slug) : undefined) ||
          FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
      }));
  }, [candidates]);

  const occasional = useMemo(
    () =>
      candidates.filter(
        (c) => c.slug === null && c.latest !== null,
      ),
    [candidates],
  );

  const yMax = useMemo(() => {
    const highest = Math.max(...charted.flatMap((c) => c.series.map((p) => p.value)), 10);
    return Math.ceil(highest / 5) * 5;
  }, [charted]);

  const plotWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const xOf = (month: string) =>
    PADDING.left + (months.indexOf(month) / Math.max(1, months.length - 1)) * plotWidth;
  const yOf = (value: number) => PADDING.top + (1 - value / yMax) * plotHeight;

  const yTicks = Array.from({ length: yMax / 5 + 1 }, (_, i) => i * 5);

  const svgRef = useRef<SVGSVGElement>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [hoverPoint, setHoverPoint] = useState<{ candidat: string; month: string } | null>(null);

  // Snaps the tooltip to the point of the hovered line closest to the pointer, horizontally.
  const onLinePointer = (candidate: (typeof charted)[number], event: React.PointerEvent) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((event.clientX - rect.left) / rect.width) * CHART_WIDTH;
    const nearest = candidate.series.reduce((best, p) =>
      Math.abs(xOf(p.month) - x) < Math.abs(xOf(best.month) - x) ? p : best,
    );
    setHighlighted(candidate.candidat);
    setHoverPoint({ candidat: candidate.candidat, month: nearest.month });
  };

  const clearHover = () => {
    setHighlighted(null);
    setHoverPoint(null);
  };

  const tooltip = (() => {
    if (!hoverPoint) return null;
    const candidate = charted.find((c) => c.candidat === hoverPoint.candidat);
    const point = candidate?.series.find((p) => p.month === hoverPoint.month);
    if (!candidate || !point) return null;
    return { candidate, point, x: xOf(point.month), y: yOf(point.value) };
  })();

  return (
    <>
      <div className="flex flex-col items-center bg-white">
        {/* Hero */}
        <section className="w-full bg-quizz-dark px-5 py-16 text-center text-white">
          <div className="mx-auto max-w-3xl">
            <h1 className="mb-6 font-[Merriweather] text-3xl font-bold leading-tight max-lg:text-2xl">
              Sondage présidentielle 2027 : le dernier sondage et le classement
            </h1>
            <p className="text-lg leading-relaxed text-white/80">
              Le dernier sondage publié, la moyenne des 45 derniers jours, les duels du second tour et
              la courbe depuis {formatMonth(months[0])}, sur {pollCount} sondages du premier tour.
            </p>
            <p className="mt-4 text-sm text-white/60">
              Mis à jour le {formatDateLong(fetchedAt)}. Un sondage n'est pas une élection : il mesure
              une intention, à un moment, sur une liste de noms choisie par l'institut.
            </p>
          </div>
        </section>

        {/* Latest survey */}
        {latestSurvey && (
          <section className="mx-auto w-full max-w-5xl px-5 pt-12">
            <h2 className="mb-2 font-[Merriweather] text-2xl font-bold text-quizz-dark">
              Dernier sondage présidentielle 2027 : {latestSurvey.institut}, {formatDateLong(latestSurvey.fin)}
            </h2>
            <p className="mb-6 text-sm text-gray-600">
              {latestSurvey.institut}
              {latestSurvey.commanditaire ? ` pour ${latestSurvey.commanditaire}` : ''}, terrain du{' '}
              {formatDate(latestSurvey.debut)} au {formatDate(latestSurvey.fin)}
              {latestSurvey.echantillon ? `, ${latestSurvey.echantillon} personnes interrogées` : ''}.
              {latestSurvey.source && (
                <>
                  {' '}
                  <a href={latestSurvey.source} target="_blank" rel="noreferrer" className="underline">
                    Source
                  </a>
                  .
                </>
              )}
              {latestSurvey.hypotheses > 1 &&
                ` L'enquête teste ${latestSurvey.hypotheses} listes de candidats : voici la première, les autres sont plus bas.`}
            </p>
            <ScoreBars
              rows={latestSurvey.resultats.map((r) => ({
                candidat: r.candidat,
                slug: slugByName.get(r.candidat) ?? null,
                value: r.intentions,
              }))}
              max={latestSurvey.resultats[0]?.intentions ?? 10}
            />
          </section>
        )}

        {/* Rolling ranking */}
        <section className="mx-auto w-full max-w-5xl px-5 py-12">
          <h2 className="mb-2 font-[Merriweather] text-2xl font-bold text-quizz-dark">
            Le classement : moyenne des sondages des 45 derniers jours
          </h2>
          <p className="mb-6 text-sm text-gray-600">
            Toutes les hypothèses du premier tour publiées du {formatDateLong(ranking.from)} au{' '}
            {formatDateLong(ranking.to)}, soit {ranking.surveys} enquêtes. Le chiffre entre parenthèses
            dit dans combien d'hypothèses le candidat a été testé : une moyenne sur 4 hypothèses pèse
            moins lourd qu'une moyenne sur 80.
          </p>
          <ScoreBars
            rows={ranking.candidates.map((c) => ({ ...c, detail: `(${c.polls})` }))}
            max={ranking.candidates[0]?.value ?? 10}
          />
          {ranking.rare.length > 0 && (
            <p className="mt-4 text-xs text-gray-500">
              Testés dans moins de 5 hypothèses, donc hors classement :{' '}
              {ranking.rare
                .map((c) => `${c.candidat} ${formatPercent(c.value)} % (${c.polls})`)
                .join(', ')}
              .
            </p>
          )}
        </section>

        {/* Second round */}
        {secondRound.duels.length > 0 && (
          <section className="w-full bg-gray-50 px-5 py-12">
            <div className="mx-auto max-w-5xl">
              <h2 className="mb-2 font-[Merriweather] text-2xl font-bold text-quizz-dark">
                Sondage présidentielle 2027 au second tour
              </h2>
              <p className="mb-6 text-sm text-gray-600">
                Les duels testés par les instituts depuis le {formatDateLong(secondRound.from as string)},
                moyenne de chaque duel. Un second tour mesuré aujourd'hui suppose un premier tour dont
                personne ne connaît l'issue.
              </p>
              <ul className="grid gap-4 md:grid-cols-2">
                {secondRound.duels.map((duel) => {
                  const [winner, loser] = duel.sides;
                  return (
                    <li key={`${winner.candidat}-${loser.candidat}`} className="rounded-lg border border-gray-200 bg-white p-5">
                      <div className="mb-2 flex items-baseline justify-between gap-3 text-sm font-semibold text-quizz-dark">
                        <CandidateName candidat={winner.candidat} slug={winner.slug} />
                        <CandidateName candidat={loser.candidat} slug={loser.slug} />
                      </div>
                      <div className="flex h-8 overflow-hidden rounded-full text-xs font-bold text-white">
                        <div
                          className="flex items-center pl-3"
                          style={{ width: `${winner.value}%`, backgroundColor: colorOf(winner.slug, 0) }}
                        >
                          {formatPercent(winner.value)} %
                        </div>
                        <div
                          className="flex flex-1 items-center justify-end pr-3"
                          style={{ backgroundColor: colorOf(loser.slug, 1) }}
                        >
                          {formatPercent(loser.value)} %
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-gray-500">
                        {duel.polls} sondage{duel.polls > 1 ? 's' : ''} ({duel.instituts.join(', ')}), le
                        dernier le {formatDate(duel.lastDate)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {/* Chart */}
        <section className="mx-auto w-full max-w-5xl px-5 py-12">
          <h2 className="mb-2 font-[Merriweather] text-2xl font-bold text-quizz-dark">
            L'évolution des sondages mois par mois depuis {formatMonth(months[0])}
          </h2>
          <p className="mb-6 text-sm text-gray-600">
            Chaque point est la moyenne des sondages du mois. Les mois sans sondage pour un candidat sont
            reliés en ligne droite.
          </p>

          <div className="overflow-x-auto">
            <div className="relative min-w-[640px]" onPointerLeave={clearHover}>
              <svg
                ref={svgRef}
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                className="h-auto w-full"
                role="img"
                aria-label={`Évolution des intentions de vote au premier tour de la présidentielle 2027, de ${formatMonth(months[0])} à ${formatMonth(lastMonth)}`}
              >
                {yTicks.map((tick) => (
                  <g key={tick}>
                    <line
                      x1={PADDING.left}
                      x2={CHART_WIDTH - PADDING.right}
                      y1={yOf(tick)}
                      y2={yOf(tick)}
                      stroke="#e5e7eb"
                      strokeWidth={1}
                    />
                    <text x={0} y={yOf(tick) + 4} fontSize={11} fill="#9ca3af">
                      {tick}%
                    </text>
                  </g>
                ))}

                {months.map((month, idx) =>
                  idx % 2 === 0 || idx === months.length - 1 ? (
                    <text
                      key={month}
                      x={xOf(month)}
                      y={CHART_HEIGHT - 12}
                      fontSize={11}
                      fill="#9ca3af"
                      textAnchor="middle"
                    >
                      {formatMonth(month)}
                    </text>
                  ) : null,
                )}

                {charted.map((candidate) => {
                  const points = candidate.series.map((p) => `${xOf(p.month)},${yOf(p.value)}`);
                  const dimmed = highlighted !== null && highlighted !== candidate.candidat;
                  return (
                    <g
                      key={candidate.candidat}
                      opacity={dimmed ? 0.15 : 1}
                      className="transition-opacity"
                    >
                      <polyline
                        points={points.join(' ')}
                        fill="none"
                        stroke={candidate.color}
                        strokeWidth={highlighted === candidate.candidat ? 4 : 2.5}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                      {candidate.series.map((p) => (
                        <circle
                          key={p.month}
                          cx={xOf(p.month)}
                          cy={yOf(p.value)}
                          r={3}
                          fill={candidate.color}
                        />
                      ))}
                    </g>
                  );
                })}

                {/* Wide transparent strokes on top, so a line is easy to hover */}
                {charted.map((candidate) => (
                  <polyline
                    key={candidate.candidat}
                    points={candidate.series.map((p) => `${xOf(p.month)},${yOf(p.value)}`).join(' ')}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={14}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    pointerEvents="stroke"
                    className="cursor-pointer"
                    onPointerEnter={(event) => onLinePointer(candidate, event)}
                    onPointerMove={(event) => onLinePointer(candidate, event)}
                  />
                ))}

                {tooltip && (
                  <circle
                    cx={tooltip.x}
                    cy={tooltip.y}
                    r={6}
                    fill="white"
                    stroke={tooltip.candidate.color}
                    strokeWidth={3}
                    pointerEvents="none"
                  />
                )}
              </svg>

              {tooltip && (
                <div
                  className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs whitespace-nowrap shadow-lg"
                  style={{
                    left: `${(tooltip.x / CHART_WIDTH) * 100}%`,
                    top: `calc(${(tooltip.y / CHART_HEIGHT) * 100}% - 12px)`,
                  }}
                >
                  <span className="flex items-center gap-2 font-semibold text-quizz-dark">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: tooltip.candidate.color }}
                    />
                    {tooltip.candidate.candidat}
                  </span>
                  <span className="block text-gray-600">
                    {formatMonth(tooltip.point.month)} : {formatPercent(tooltip.point.value)} % (
                    {tooltip.point.polls} sondage{tooltip.point.polls > 1 ? 's' : ''})
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Legend, doubles as the "who is where today" table */}
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {charted.map((candidate) => (
              <li
                key={candidate.candidat}
                className={`flex items-center gap-3 rounded-lg border p-3 transition-colors ${
                  highlighted === candidate.candidat ? 'border-quizz-dark' : 'border-gray-200'
                }`}
                onPointerEnter={() => setHighlighted(candidate.candidat)}
                onPointerLeave={() => setHighlighted(null)}
              >
                <span
                  className="inline-block h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: candidate.color }}
                />
                <span className="min-w-0 flex-1">
                  {candidate.slug ? (
                    <Link
                      to={`/candidat/${candidate.slug}`}
                      className="text-sm font-semibold text-quizz-dark no-underline hover:underline"
                    >
                      {candidate.candidat}
                    </Link>
                  ) : (
                    <span className="text-sm font-semibold text-quizz-dark">{candidate.candidat}</span>
                  )}
                  {candidate.parti && (
                    <span className="block text-xs text-gray-500">{candidate.parti}</span>
                  )}
                </span>
                <span className="shrink-0 text-lg font-bold" style={{ color: candidate.color }}>
                  {formatPercent(candidate.latest as number)} %
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-4 text-xs text-gray-500">
            Source des sondages :{' '}
            <a href={source.url} target="_blank" rel="noreferrer" className="underline">
              {source.name}
            </a>
            , jeu de données ouvert sous licence {source.licence}. Compilation des sondages déposés
            auprès de la Commission des sondages, complétée à la main par les sondages publiés que le
            jeu de données n'a pas encore intégrés.
          </p>
        </section>

        {/* Candidates absent from the polls */}
        {notPolled.length > 0 && (
          <section className="w-full bg-gray-50 px-5 py-12">
            <div className="mx-auto max-w-5xl">
              <h2 className="mb-2 font-[Merriweather] text-2xl font-bold text-quizz-dark">
                Les candidats qui n'apparaissent dans aucun sondage
              </h2>
              <p className="mb-6 text-sm text-gray-600">
                Un institut ne teste que les noms qu'il choisit de tester. Ces {notPolled.length}{' '}
                personnalités sont dans le quiz, mais aucun sondage du premier tour publié à ce jour ne
                mesure leurs intentions de vote. Leur programme, lui, est comparable comme celui des
                autres.
              </p>
              <ul className="flex flex-wrap gap-3">
                {notPolled.map((candidate) => (
                  <li key={candidate.slug}>
                    <Link
                      to={`/candidat/${candidate.slug}`}
                      className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-quizz-dark no-underline hover:shadow-sm"
                    >
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: colorBySlug.get(candidate.slug) || '#94a3b8' }}
                      />
                      {candidate.pseudo}
                    </Link>
                  </li>
                ))}
              </ul>

              {occasional.length > 0 && (
                <>
                  <h3 className="mb-3 mt-8 font-semibold text-quizz-dark">
                    Testés seulement de temps en temps
                  </h3>
                  <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {occasional.map((candidate) => (
                      <li
                        key={candidate.candidat}
                        className="rounded-lg border border-gray-200 bg-white p-3 text-sm"
                      >
                        {candidate.slug ? (
                          <Link
                            to={`/candidat/${candidate.slug}`}
                            className="font-medium text-quizz-dark no-underline hover:underline"
                          >
                            {candidate.candidat}
                          </Link>
                        ) : (
                          <span className="font-medium text-quizz-dark">{candidate.candidat}</span>
                        )}
                        <span className="block text-xs text-gray-500">
                          {formatPercent(candidate.latest as number)} % en{' '}
                          {candidate.latestMonth ? formatMonth(candidate.latestMonth) : '—'}
                          {' · '}
                          {candidate.appearances} apparitions
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        )}

        {/* Latest polls */}
        <section className="mx-auto w-full max-w-5xl px-5 py-12">
          <h2 className="mb-2 font-[Merriweather] text-2xl font-bold text-quizz-dark">
            Les derniers sondages de la présidentielle 2027
          </h2>
          <p className="mb-6 text-sm text-gray-600">
            Un institut teste souvent plusieurs hypothèses de candidatures dans la même enquête. Chaque
            ligne ci-dessous est une hypothèse.
          </p>
          <div className="space-y-4">
            {latestPolls.map((poll, idx) => (
              <div key={`${poll.institut}-${poll.fin}-${idx}`} className="rounded-lg border border-gray-200 p-5">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-quizz-dark">
                    {poll.institut}
                    {poll.commanditaire && (
                      <span className="font-normal text-gray-500"> pour {poll.commanditaire}</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    Terrain du {formatDate(poll.debut)} au {formatDate(poll.fin)}
                    {poll.echantillon ? ` · ${poll.echantillon} personnes` : ''}
                    {poll.hypothese ? ` · hypothèse ${poll.hypothese}` : ''}
                  </p>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {poll.resultats.map((result) => (
                    <li
                      key={result.candidat}
                      className="rounded-full border border-gray-200 px-3 py-1 text-xs text-quizz-dark"
                    >
                      {result.candidat} <span className="font-semibold">{formatPercent(result.intentions)} %</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="w-full bg-gray-50 px-5 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-6 font-[Merriweather] text-xl font-bold text-quizz-dark">
              Questions fréquentes sur les sondages 2027
            </h2>
            <div className="space-y-4">
              {faq.map((item) => (
                <details key={item.question} className="rounded-lg border border-gray-200 bg-white p-5">
                  <summary className="cursor-pointer font-medium text-quizz-dark">{item.question}</summary>
                  <p className="mt-3 text-sm leading-relaxed text-gray-600">{item.answer}</p>
                </details>
              ))}
              <details className="rounded-lg border border-gray-200 bg-white p-5">
                <summary className="cursor-pointer font-medium text-quizz-dark">
                  Pourquoi deux sondages donnent-ils des chiffres différents ?
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">
                  Souvent parce qu'ils ne testent pas la même liste de noms. Un institut soumet
                  plusieurs « hypothèses » de candidatures dans la même enquête, et le score d'un
                  candidat bouge selon ceux qui figurent à côté de lui. Le jeu de données en compte{' '}
                  {hypothesesCount} depuis le début de la campagne.
                  {spreadExample && (
                    <>
                      {' '}Dans son enquête du {formatDate(spreadExample.debut)} au{' '}
                      {formatDate(spreadExample.fin)}, {spreadExample.institut} a testé{' '}
                      {spreadExample.hypotheses} hypothèses. {spreadExample.candidat} y obtient entre{' '}
                      {formatPercent(spreadExample.low)} % et {formatPercent(spreadExample.high)} %, avec les mêmes sondés et les mêmes
                      jours de terrain.
                    </>
                  )}{' '}
                  S'y ajoutent la marge d'erreur, la taille de l'échantillon et la méthode de
                  redressement, qui varient d'un institut à l'autre. {instituts.length} instituts
                  figurent dans ce jeu de données : {instituts.join(', ')}.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="w-full bg-quizz-dark px-5 py-16 text-center text-white">
          <h2 className="mb-4 font-[Merriweather] text-2xl font-bold">
            Les sondages disent qui est en tête. Pas qui pense comme vous.
          </h2>
          <p className="mb-8 text-white/80">
            Répondez à {quickQuizzCount} questions en 3 minutes (ou aux {quizzQuestionsCount}, si vous avez le temps),
            et regardez lequel des {candidatesCount} candidats répond comme vous.
          </p>
          <Link
            to="/quiz-rapide"
            className="inline-block rounded-full bg-yellow-400 px-8 py-3 font-semibold text-black no-underline hover:bg-yellow-300"
          >
            Faire le quiz
          </Link>
        </section>

        <Footer />
      </div>
    </>
  );
}
