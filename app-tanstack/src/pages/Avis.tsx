import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import API from '@app/services/api';
import { MISSING } from '@app/components/result/QuizzFeedback';
import { candidateSlugMap } from '@app/utils/seo-light';

interface AvisData {
  from: string | null;
  to: string;
  firstDay: string | null;
  totals: { count: number; average: number | null; comments: number; positive: number };
  ratings: { rating: number; count: number }[];
  timeline: { bucket: string; count: number; average: number }[];
  byAnswers: { bracket: number; count: number; average: number }[];
  byPlatform: { name: string; count: number; average: number }[];
  missing: { key: string; count: number; answered: number }[];
  expectedCandidates: { id: string; count: number }[];
  comments: {
    id: string;
    date: string;
    rating: number;
    comment: string;
    missing: string[];
    expectedCandidate: string | null;
    answersCount: number;
    pseudo: string | null;
  }[];
}

// Same order as RATINGS in components/result/QuizzFeedback.tsx, shown on 1-5 like the notification e-mail.
const RATINGS = ['Pas du tout', 'Plutôt pas', 'Mitigé', 'Plutôt oui', "Carrément, j'ai adoré !"];
const RATING_COLORS = ['#ef4444', '#f97316', '#9ca3af', '#84cc16', '#16a34a'];
const ANSWER_BRACKETS = ['< 20 réponses', '20 – 49', '50 – 99', '100 – 199', '200 et +'];
const PLATFORMS: Record<string, string> = {
  ios: 'App iOS',
  android: 'App Android',
  'web-mobile': 'Web mobile',
  'web-desktop': 'Web ordinateur',
  'web-tablet': 'Web tablette',
  inconnu: 'Sans compte / inconnu',
};

const parisDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' });
const daysAgo = (days: number) => parisDay.format(new Date(Date.now() - days * 24 * 3600 * 1000));

const PRESETS: { label: string; days: number | null; single?: boolean }[] = [
  { label: 'Depuis le début', days: null },
  { label: "Aujourd'hui", days: 0 },
  { label: 'Hier', days: 1, single: true },
  { label: '7 jours', days: 6 },
  { label: '30 jours', days: 29 },
  { label: '90 jours', days: 89 },
];

const missingLabel = (key: string) => MISSING.find((m) => m.key === key)?.label ?? key;

const candidateName = (id: string) => candidateSlugMap.find((c) => c.id === id)?.pseudo ?? id;

const formatCount = (n: number) => n.toLocaleString('fr-FR');
const formatAverage = (n: number | null) => (n === null ? '–' : n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const percent = (part: number, total: number) => (total ? `${Math.round((part / total) * 100)} %` : '–');

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{value}</div>
      {hint && <div className="text-xs text-gray-400">{hint}</div>}
    </div>
  );
}

function AverageTable({ rows }: { rows: { name: string; count: number; average: number }[] }) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-gray-400">Aucune donnée</p>;
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-gray-500">
          <th className="py-1 font-normal" />
          <th className="py-1 text-right font-normal">Avis</th>
          <th className="py-1 text-right font-normal">Note moyenne</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name} className="border-t border-gray-100">
            <td className="py-1.5">{row.name}</td>
            <td className="py-1.5 text-right tabular-nums">{formatCount(row.count)}</td>
            <td className="py-1.5 text-right tabular-nums">{formatAverage(row.average)} / 5</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Avis() {
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState(daysAgo(0));
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [data, setData] = useState<AvisData | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'forbidden'>('loading');

  useEffect(() => {
    const query: Record<string, string> = { to };
    if (from) query.from = from;
    API.get({ path: '/quizz-feedback/stats', query }).then((res) => {
      if (res?.ok) {
        setData(res.data);
        setStatus('ok');
      } else {
        setStatus('forbidden');
      }
    });
  }, [from, to]);

  if (status === 'forbidden') {
    return <div className="p-12 text-center">Page réservée aux administrateurs : connectez-vous avec un compte admin.</div>;
  }
  if (!data) return <div className="p-12 text-center">Chargement...</div>;

  const { totals } = data;
  const distribution = RATINGS.map((label, rating) => ({
    label: `${rating + 1}. ${label}`,
    count: data.ratings.find((r) => r.rating === rating)?.count ?? 0,
    color: RATING_COLORS[rating],
  }));
  const comments = ratingFilter === null ? data.comments : data.comments.filter((c) => c.rating === ratingFilter);
  const isPreset = (preset: (typeof PRESETS)[number]) =>
    preset.days === null
      ? from === null && to === daysAgo(0)
      : from === daysAgo(preset.days) && to === daysAgo(preset.single ? preset.days : 0);

  return (
    <div className="w-full">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-8 max-lg:p-4">
        <header className="flex flex-col gap-3">
          <h1 className="font-[Merriweather] text-2xl font-bold">Avis sur le quiz</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setFrom(preset.days === null ? null : daysAgo(preset.days));
                  setTo(daysAgo(preset.single && preset.days !== null ? preset.days : 0));
                }}
                className={`rounded-full border px-3 py-1 ${isPreset(preset) ? 'border-quizz-dark bg-quizz-dark text-white' : 'border-gray-200 hover:bg-gray-100'}`}
              >
                {preset.label}
              </button>
            ))}
            <input
              type="date"
              value={from ?? data.firstDay ?? ''}
              max={to}
              onChange={(e) => e.target.value && setFrom(e.target.value)}
              className="rounded border border-gray-200 px-2 py-1"
            />
            <span>→</span>
            <input type="date" value={to} min={from ?? undefined} onChange={(e) => e.target.value && setTo(e.target.value)} className="rounded border border-gray-200 px-2 py-1" />
          </div>
        </header>

        <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-2">
          <Tile label="Avis" value={formatCount(totals.count)} />
          <Tile label="Note moyenne" value={`${formatAverage(totals.average)} / 5`} />
          <Tile label="Avis positifs (4 et 5)" value={percent(totals.positive, totals.count)} hint={`${formatCount(totals.positive)} avis`} />
          <Tile label="Avec commentaire" value={percent(totals.comments, totals.count)} hint={`${formatCount(totals.comments)} commentaires`} />
        </div>

        <div className="grid grid-cols-2 gap-4 max-lg:grid-cols-1">
          <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-gray-200 p-4">
            <h2 className="font-bold">Répartition des notes</h2>
            <ul className="flex flex-col gap-1">
              {distribution
                .slice()
                .reverse()
                .map((row) => (
                  <li key={row.label} className="relative">
                    <div
                      className="absolute inset-y-0 left-0 rounded opacity-25"
                      style={{ width: `${totals.count ? (row.count / totals.count) * 100 : 0}%`, background: row.color }}
                    />
                    <div className="relative flex items-center justify-between gap-4 px-2 py-1.5 text-sm">
                      <span>{row.label}</span>
                      <span className="shrink-0 tabular-nums">
                        {formatCount(row.count)} <span className="text-gray-400">· {percent(row.count, totals.count)}</span>
                      </span>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
          <section className="flex min-w-0 flex-col gap-3 rounded-xl border border-gray-200 p-4">
            <h2 className="font-bold">Note selon le nombre de réponses au quiz</h2>
            <AverageTable rows={data.byAnswers.map((row) => ({ ...row, name: ANSWER_BRACKETS[row.bracket] }))} />
            <h2 className="mt-2 font-bold">Note selon la plateforme</h2>
            <AverageTable rows={data.byPlatform.map((row) => ({ ...row, name: PLATFORMS[row.name] ?? row.name }))} />
          </section>
        </div>

        <section className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
          <h2 className="font-bold">
            Qu'est-ce qui vous a manqué&nbsp;? <span className="font-normal text-gray-500">(notes 1 à 3, plusieurs choix possibles)</span>
          </h2>
          {data.missing.length ? (
            <ul className="flex flex-col gap-1">
              {data.missing.map((row) => (
                <li key={row.key} className="relative">
                  <div className="absolute inset-y-0 left-0 rounded bg-quizz-dark opacity-15" style={{ width: `${(row.count / row.answered) * 100}%` }} />
                  <div className="relative flex items-center justify-between gap-4 px-2 py-1.5 text-sm">
                    <span>{missingLabel(row.key)}</span>
                    <span className="shrink-0 tabular-nums">
                      {formatCount(row.count)} <span className="text-gray-400">· {percent(row.count, row.answered)}</span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-gray-400">Aucune réponse sur la période</p>
          )}
          {data.missing.length > 0 && (
            <p className="text-xs text-gray-400">Sur {formatCount(data.missing[0].answered)} avis qui ont coché au moins une case.</p>
          )}
        </section>

        <section className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
          <h2 className="font-bold">
            Quel candidat aurait dû vous correspondre&nbsp;?{' '}
            <span className="font-normal text-gray-500">(quand «&nbsp;{missingLabel('correspondance')}&nbsp;» est coché)</span>
          </h2>
          {data.expectedCandidates.length ? (
            <ul className="flex flex-col gap-1">
              {data.expectedCandidates.map((row) => (
                <li key={row.id} className="relative">
                  <div
                    className="absolute inset-y-0 left-0 rounded bg-quizz-dark opacity-15"
                    style={{ width: `${(row.count / data.expectedCandidates[0].count) * 100}%` }}
                  />
                  <div className="relative flex items-center justify-between gap-4 px-2 py-1.5 text-sm">
                    <span>{candidateName(row.id)}</span>
                    <span className="shrink-0 tabular-nums">{formatCount(row.count)}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-gray-400">Aucune réponse sur la période</p>
          )}
        </section>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data.timeline} margin={{ top: 10, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="bucket" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="count" allowDecimals={false} tick={{ fontSize: 12 }} />
              <YAxis yAxisId="average" orientation="right" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip />
              <Legend />
              <Bar yAxisId="count" dataKey="count" name="Avis (axe gauche)" fill="#facc15" />
              <Line yAxisId="average" type="monotone" dataKey="average" name="Note moyenne (axe droit)" stroke="#111827" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={distribution} margin={{ top: 10, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" name="Avis" fill="#111827" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-2 font-[Merriweather] text-xl font-bold">Commentaires</h2>
            {[null, 5, 4, 3, 2, 1].map((rating) => (
              <button
                key={rating ?? 'all'}
                type="button"
                onClick={() => setRatingFilter(rating)}
                className={`rounded-full px-3 py-1 text-sm ${ratingFilter === rating ? 'bg-quizz-dark text-white' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                {rating === null ? 'Toutes les notes' : `${rating}/5`}
              </button>
            ))}
          </div>
          {comments.length ? (
            <ul className="flex flex-col gap-2">
              {comments.map((c) => (
                <li key={c.id} className="rounded-xl border border-gray-200 p-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                    <span className="rounded-full px-2 py-0.5 font-bold text-white" style={{ background: RATING_COLORS[c.rating - 1] }}>
                      {c.rating}/5 · {RATINGS[c.rating - 1]}
                    </span>
                    <span>{c.date}</span>
                    <span>{formatCount(c.answersCount)} réponses</span>
                    {c.pseudo && (
                      <a href={`/result/${c.pseudo}`} target="_blank" rel="noreferrer" className="underline">
                        {c.pseudo}
                      </a>
                    )}
                  </div>
                  {c.missing.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {c.missing.map((key) => (
                        <span key={key} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                          {missingLabel(key)}
                        </span>
                      ))}
                      {c.expectedCandidate && (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                          Candidat attendu&nbsp;: {candidateName(c.expectedCandidate)}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="mt-2 text-sm whitespace-pre-wrap">{c.comment}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-gray-400">Aucun commentaire sur la période</p>
          )}
        </section>
      </div>
    </div>
  );
}
