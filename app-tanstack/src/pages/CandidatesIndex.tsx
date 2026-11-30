import { Link } from '@app/lib/router';
import { candidatesCount, candidateThumb } from '@app/utils/seo';
import { quizzQuestionsCount } from '@app/utils/quizz';
import { quickQuizzCount } from '@app/utils/quick-quizz';
import {
  declaredCandidacies,
  potentialCandidacies,
  withdrawnCandidacies,
  formatEventDate,
  latestTimelineItem,
  movementLabel,
  type CandidacyEntry,
} from '@app/utils/candidacies';
import { getCandidatesFaq } from '@app/utils/candidates-faq';
import { formatPercent, sondagesData } from '@app/utils/sondages';
import Footer from '@app/components/Footer';

const pollBySlug = new Map(
  sondagesData.ranking.candidates.filter((c) => c.slug !== null).map((c) => [c.slug as string, c.value]),
);

const byName = (a: CandidacyEntry, b: CandidacyEntry) => a.candidate.pseudo.localeCompare(b.candidate.pseudo, 'fr');

function lastEventOfType(candidacy: CandidacyEntry, type: 'declaration' | 'withdrawal') {
  return [...candidacy.events].reverse().find((event) => event.type === type);
}

function CandidateCard({ candidacy }: { candidacy: CandidacyEntry }) {
  const { candidate } = candidacy;
  const poll = pollBySlug.get(candidacy.slug);
  const e = candidacy.feminine ? 'e' : '';
  const declaration = lastEventOfType(candidacy, 'declaration');
  const withdrawal = lastEventOfType(candidacy, 'withdrawal');
  const dateLine =
    candidacy.status === 'declared' && declaration
      ? `Déclaré${e} le ${formatEventDate(declaration.date)}`
      : candidacy.status === 'withdrawn' && withdrawal
        ? `A renoncé le ${formatEventDate(withdrawal.date)}`
        : null;
  return (
    <li>
      <Link
        to={`/candidat/${candidacy.slug}`}
        className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 no-underline transition hover:shadow-sm"
      >
        {candidate.picture ? (
          <img
            src={candidateThumb(candidate.picture)}
            alt={candidate.pseudo}
            width={56}
            height={56}
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-full bg-gray-100 object-cover object-top"
          />
        ) : (
          <span className="inline-block h-14 w-14 shrink-0 rounded-full" style={{ backgroundColor: candidate.color }} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-quizz-dark">{candidate.pseudo}</span>
          <span className="block truncate text-xs text-gray-500">{movementLabel(candidacy)}</span>
          {dateLine && <span className="block text-xs text-gray-400">{dateLine}</span>}
        </span>
        {poll !== undefined && (
          <span className="shrink-0 text-right text-xs text-gray-500">
            <span className="block text-base font-bold text-quizz-dark">{formatPercent(poll)} %</span>
            sondages
          </span>
        )}
      </Link>
    </li>
  );
}

function Group({ id, title, intro, list }: { id: string; title: string; intro: string; list: CandidacyEntry[] }) {
  if (list.length === 0) return null;
  return (
    <section id={id} className="mx-auto w-full max-w-5xl px-5 py-10">
      <h2 className="mb-2 font-[Merriweather] text-2xl font-bold text-quizz-dark">{title}</h2>
      <p className="mb-6 text-sm text-gray-600">{intro}</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[...list].sort(byName).map((candidacy) => (
          <CandidateCard key={candidacy.slug} candidacy={candidacy} />
        ))}
      </ul>
    </section>
  );
}

export default function CandidatesIndex() {
  const faq = getCandidatesFaq();
  const lastMoveDate = latestTimelineItem ? formatEventDate(latestTimelineItem.event.date) : null;
  return (
    <>
      <div className="flex flex-col items-center bg-white">
        <section className="w-full bg-quizz-dark px-5 py-16 text-center text-white">
          <div className="mx-auto max-w-3xl">
            <h1 className="mb-4 font-[Merriweather] text-3xl font-bold leading-tight max-lg:text-2xl">
              Candidats à la présidentielle 2027 : la liste complète
            </h1>
            <p className="text-lg text-white/80">
              {declaredCandidacies.length} personnalités ont déclaré leur candidature,{' '}
              {potentialCandidacies.length} sont citées sans s'être déclarées et {withdrawnCandidacies.length} y
              ont renoncé{lastMoveDate ? ` (dernier mouvement le ${lastMoveDate})` : ''}. La liste officielle sera
              arrêtée par le Conseil constitutionnel, après le dépôt des 500 parrainages d'élus.
            </p>
            <p className="mt-4 text-sm text-white/70">
              Chaque fiche donne le programme et les positions du candidat sur les {quizzQuestionsCount}{' '}
              questions du quiz. Classement par ordre alphabétique.{' '}
              <Link to="/qui-est-candidat-2027" className="text-white underline">
                La chronologie des candidatures →
              </Link>
            </p>
          </div>
        </section>

        <Group
          id="declares"
          title={`Les ${declaredCandidacies.length} candidats déclarés à la présidentielle 2027`}
          intro="Ils ont annoncé publiquement leur candidature. Le chiffre à droite est leur moyenne dans les sondages du premier tour des 45 derniers jours, quand un institut les teste."
          list={declaredCandidacies}
        />
        <Group
          id="pressentis"
          title="Les candidats pressentis, pas encore déclarés"
          intro="Cités comme candidats possibles, ils n'ont pas annoncé leur candidature. Leurs positions sont déjà dans le quiz."
          list={potentialCandidacies}
        />
        <Group
          id="renoncements"
          title="Ceux qui ont renoncé"
          intro="Ils étaient candidats, ou sur le point de l'être, et ont abandonné. Leurs réponses restent dans le quiz : se comparer à eux reste utile."
          list={withdrawnCandidacies}
        />

        <section className="w-full bg-gray-50 px-5 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-6 font-[Merriweather] text-xl font-bold text-quizz-dark">
              Questions fréquentes sur les candidats 2027
            </h2>
            <div className="space-y-4">
              {faq.map((item) => (
                <details key={item.question} className="rounded-lg border border-gray-200 bg-white p-5">
                  <summary className="cursor-pointer font-medium text-quizz-dark">{item.question}</summary>
                  <p className="mt-3 text-sm leading-relaxed text-gray-600">{item.answer}</p>
                </details>
              ))}
            </div>
            <p className="mt-6 text-sm text-gray-600">
              Les intentions de vote, mois par mois et au second tour :{' '}
              <Link to="/sondages-presidentielle-2027" className="text-blue-600 no-underline hover:underline">
                les sondages de la présidentielle 2027
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="w-full bg-quizz-dark px-5 py-16 text-center text-white">
          <h2 className="mb-4 font-[Merriweather] text-2xl font-bold">Lequel de ces {candidatesCount} candidats pense comme vous ?</h2>
          <p className="mb-8 text-white/80">
            {quickQuizzCount} questions, 3 minutes, et le classement des candidats du plus proche au plus éloigné de vos idées.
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
