import { useEffect, useRef, useState } from 'react';
import { Check, Heart, Megaphone, Newspaper } from 'lucide-react';
import API from '@app/services/api';
import useUser from '@app/hooks/useUser';
import { DONATION_URL } from '@app/content/chat-modes';
import { QUIZZ_FEEDBACK_STORAGE_KEY, setToLocalStorage } from '@app/utils/storage';
import { candidateSlugMap } from '@app/utils/seo-light';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@app/components/ui/dialog';

export const RATINGS = ['Pas du tout', 'Plutôt pas', 'Mitigé', 'Plutôt oui', "Carrément, j'ai adoré\u00a0!"];
const LIKED_FROM = 3;
// Asked below 4/5 instead of the open comment. Same keys as MISSING_KEYS in api-express controllers/quizz-feedback.ts.
export const MISSING = [
  { key: 'questions', label: 'La qualité des questions ou des réponses' },
  { key: 'impartialite', label: 'Pas assez impartial' },
  { key: 'trop-de-candidats', label: 'Trop de candidats' },
  { key: 'convictions', label: 'Il manque des questions qui suivent mes convictions' },
  { key: 'correspondance', label: 'Je ne me reconnais pas dans la correspondance avec les candidats' },
  { key: 'autre', label: 'Autre' },
];
const MISMATCH_KEY = 'correspondance';
const SORTED_CANDIDATES = [...candidateSlugMap].sort((a, b) => a.pseudo.localeCompare(b.pseudo, 'fr'));
const SITE_URL = 'https://www.quizz-du-berger.com';
const SHARE_TEXT = "J'ai fait le Quizz du Berger\u00a0: à quel candidat de 2027 ressemblent vraiment vos idées\u00a0?";

export interface QuizzFeedbackState {
  rating: number | null;
  sent: boolean;
  /** Row of the QuizzFeedback table, created on the first click. */
  id?: string | null;
}

interface QuizzFeedbackProps {
  state: QuizzFeedbackState;
  setState: (state: QuizzFeedbackState) => void;
  answersCount: number;
}

const SHARE_LINKS = [
  { label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${SITE_URL}`)}` },
  { label: 'X', href: `https://x.com/intent/post?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(SITE_URL)}` },
  { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE_URL)}` },
  { label: 'Bluesky', href: `https://bsky.app/intent/compose?text=${encodeURIComponent(`${SHARE_TEXT} ${SITE_URL}`)}` },
  { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(SITE_URL)}` },
];

const QuizzFeedback = ({ state, setState, answersCount }: QuizzFeedbackProps) => {
  const { user } = useUser();
  const [comment, setComment] = useState('');
  const [missing, setMissing] = useState<string[]>([]);
  const [expectedCandidate, setExpectedCandidate] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showNetworks, setShowNetworks] = useState(false);
  const [showMedia, setShowMedia] = useState(false);
  const [media, setMedia] = useState({ text: '', email: '', sent: false });
  const [askEmail, setAskEmail] = useState(false);
  const [email, setEmail] = useState('');
  // The comment reaches us before the email is asked: many close the popup, their words still count.
  const silentlySent = useRef<string | null>(null);

  const update = (next: QuizzFeedbackState) => {
    setState(next);
    setToLocalStorage(QUIZZ_FEEDBACK_STORAGE_KEY, next);
  };

  // The click alone is saved: most visitors will never press "Envoyer mon avis".
  const creating = useRef<Promise<string | null> | null>(null);
  const onRate = async (rating: number) => {
    setState({ ...state, rating });
    const clearMissing = rating >= LIKED_FROM && missing.length > 0;
    if (clearMissing) {
      setMissing([]);
      setExpectedCandidate('');
    }
    const id = state.id ?? (await creating.current);
    if (id) {
      API.put({ path: `/quizz-feedback/${id}`, body: clearMissing ? { rating, missing: [] } : { rating } });
      return;
    }
    creating.current = API.post({ path: '/quizz-feedback', body: { rating, answersCount } }).then((res) =>
      res.ok ? (res.data.id as string) : null,
    );
    const newId = await creating.current;
    if (newId) update({ rating, sent: false, id: newId });
  };

  const toggleMissing = async (key: string) => {
    const next = missing.includes(key) ? missing.filter((k) => k !== key) : [...missing, key];
    setMissing(next);
    if (!next.includes(MISMATCH_KEY)) setExpectedCandidate('');
    const id = state.id ?? (await creating.current);
    if (id) API.put({ path: `/quizz-feedback/${id}`, body: { missing: next } });
  };

  const chooseExpectedCandidate = async (candidateId: string) => {
    setExpectedCandidate(candidateId);
    const id = state.id ?? (await creating.current);
    if (id) API.put({ path: `/quizz-feedback/${id}`, body: { expectedCandidate: candidateId || null } });
  };

  const liked = state.rating !== null && state.rating >= LIKED_FROM;
  const showComment = liked || missing.includes('autre');

  const feedbackMail = (text: string, contactEmail?: string) => {
    if (state.rating === null) return;
    const missingLabels = MISSING.filter(({ key }) => missing.includes(key)).map(({ label }) => label);
    const expectedPseudo = candidateSlugMap.find((c) => c.id === expectedCandidate)?.pseudo;
    return API.post({
      path: '/feedback',
      body: {
        subject: `Quizz du Berger : avis sur le quiz (${state.rating + 1}/5 - ${RATINGS[state.rating]})${contactEmail ? ` - ${contactEmail}` : ''}`,
        text: [
          `Note : ${state.rating + 1}/5 - ${RATINGS[state.rating]}`,
          ...(liked ? [] : [`Ce qui a manqué : ${missingLabels.join(', ') || '(rien de coché)'}`]),
          ...(expectedPseudo ? [`Candidat attendu : ${expectedPseudo}`] : []),
          `Utilisateur : ${user?.pseudo ?? user?._id ?? '(anonyme)'}`,
          `Questions répondues : ${answersCount}`,
          `Email : ${contactEmail ?? '(pas encore donné)'}`,
          '',
          text,
        ].join('\n'),
        email: contactEmail,
      },
    });
  };

  const markSent = () => {
    justSent.current = true;
    update({ ...state, sent: true });
  };

  const sendRating = async () => {
    if (state.rating === null) return;
    const text = showComment ? comment.trim() : '';
    if (!text) {
      setIsSending(true);
      await feedbackMail('(pas de commentaire)');
      setIsSending(false);
      markSent();
      return;
    }
    if (silentlySent.current !== text) {
      silentlySent.current = text;
      const id = state.id ?? (await creating.current);
      if (id) API.put({ path: `/quizz-feedback/${id}`, body: { rating: state.rating, comment: text } });
      feedbackMail(text);
    }
    setAskEmail(true);
  };

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const contactEmail = email.trim();
    if (!contactEmail.includes('@')) return;
    setIsSending(true);
    await feedbackMail(showComment ? comment.trim() : '', contactEmail);
    setIsSending(false);
    setAskEmail(false);
    markSent();
  };

  // The thanks replace a taller form: on mobile the page jumps and the visitor lands lost below it.
  // Bring the title back into view only when it left the screen.
  const titleRef = useRef<HTMLHeadingElement>(null);
  const justSent = useRef(false);
  useEffect(() => {
    if (!state.sent || !justSent.current) return;
    justSent.current = false;
    const title = titleRef.current;
    if (!title) return;
    const { top } = title.getBoundingClientRect();
    if (top < 80 || top > window.innerHeight - 100) title.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [state.sent]);

  const sendMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!media.text.trim()) return;
    setIsSending(true);
    const response = await API.post({
      path: '/feedback',
      body: {
        subject: 'Quizz du Berger : des médias à contacter',
        text: [
          `Utilisateur : ${user?.pseudo ?? user?._id ?? '(anonyme)'}`,
          `Email : ${media.email.trim() || '(non renseigné)'}`,
          '',
          media.text.trim(),
        ].join('\n'),
        email: media.email.trim() || undefined,
      },
    });
    setIsSending(false);
    if (!response.ok) {
      alert(response.error || "Le message n'est pas parti, réessayez dans un instant.");
      return;
    }
    setMedia((m) => ({ ...m, sent: true }));
  };

  const onShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: 'Le Quizz du Berger', text: SHARE_TEXT, url: SITE_URL });
        return;
      } catch {
        // Cancelled by the user, or refused by the browser: the links below remain.
      }
    }
    setShowNetworks(true);
  };

  return (
    <div className="mx-auto flex max-w-[700px] flex-col items-center text-center">
      <h2 ref={titleRef} className="mb-1 scroll-mt-24 font-[Merriweather] text-2xl font-bold text-quizz-dark">
        {state.sent ? 'Merci\u00a0!' : 'Ce quiz vous a plu\u00a0?'}
      </h2>
      {!state.sent && (
        <>
          <p className="mb-4 text-balance text-sm text-gray-600">Votre avis nous aide à l'améliorer.</p>
          <div className="flex w-full flex-col items-center gap-2">
            {RATINGS.map((label, index) => (
              <div key={label} className="flex w-full max-w-[500px] flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onRate(index)}
                  className={`w-full cursor-pointer rounded-lg border px-2.5 py-2.5 text-base text-balance ${
                    state.rating === index
                      ? 'border-quizz-dark bg-quizz-dark text-white'
                      : 'border-gray-200 bg-white text-black hover:border-gray-400'
                  }`}
                  style={{ minHeight: 52 }}
                >
                  {label}
                </button>
                {state.rating === index && (
                  <div className="mb-2 flex w-full flex-col gap-2">
                    {!liked && (
                      <fieldset className="mt-2 flex flex-col gap-1.5 text-left">
                        <legend className="mb-2 font-semibold text-quizz-dark">Qu'est-ce qui vous a manqué&nbsp;?</legend>
                        {MISSING.map(({ key, label }) => {
                          const checked = missing.includes(key);
                          return (
                            <div key={key} className="flex flex-col gap-1.5">
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                onClick={() => toggleMissing(key)}
                                className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-left text-base ${
                                  checked ? 'border-quizz-dark bg-gray-50' : 'border-gray-200 bg-white hover:border-gray-400'
                                }`}
                              >
                                <span
                                  className={`flex size-5 shrink-0 items-center justify-center rounded border ${
                                    checked ? 'border-quizz-dark bg-quizz-dark text-white' : 'border-gray-400'
                                  }`}
                                >
                                  {checked && <Check size={14} strokeWidth={3} />}
                                </span>
                                {label}
                              </button>
                              {key === MISMATCH_KEY && checked && (
                                <label className="mb-1 ml-8 flex flex-col gap-1 text-sm">
                                  <span className="font-medium text-gray-700">
                                    Quel candidat aurait dû vous correspondre, selon vous&nbsp;?
                                  </span>
                                  <select
                                    value={expectedCandidate}
                                    onChange={(e) => chooseExpectedCandidate(e.target.value)}
                                    className="rounded-md border border-gray-300 bg-white px-3 py-2.5 text-base text-quizz-dark"
                                  >
                                    <option value="">— Choisir un candidat —</option>
                                    {SORTED_CANDIDATES.map((c) => (
                                      <option key={c.id} value={c.id}>
                                        {c.pseudo}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              )}
                            </div>
                          );
                        })}
                      </fieldset>
                    )}
                    {showComment && (
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={3}
                        maxLength={2000}
                        placeholder={'Dites-nous en plus\u00a0!'}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-quizz-dark focus:outline-none"
                      />
                    )}
                    <button
                      type="button"
                      disabled={isSending}
                      onClick={sendRating}
                      className="cursor-pointer rounded-lg bg-quizz-dark px-5 py-3 font-semibold text-white disabled:opacity-50"
                    >
                      {isSending ? 'Envoi...' : 'Envoyer mon avis'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      <Dialog
        open={askEmail}
        onOpenChange={(open) => {
          setAskEmail(open);
          // Closed without an email: the comment already reached us, thank them anyway.
          if (!open) markSent();
        }}
      >
        <DialogContent className="max-w-[440px] bg-white max-lg:w-[calc(100%-32px)] max-lg:rounded-lg">
          <DialogHeader>
            <DialogTitle className="sr-only">Votre email</DialogTitle>
            <DialogDescription className="pr-6 text-balance text-base text-gray-700">
              Par expérience, une clarification est toujours nécessaire pour bien cerner votre propos, votre email est donc indispensable pour échanger avec vous.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={sendEmail} className="flex flex-col gap-3">
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.fr"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-quizz-dark focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSending}
              className="cursor-pointer rounded-lg bg-quizz-dark px-5 py-3 font-semibold text-white disabled:opacity-50"
            >
              {isSending ? 'Envoi...' : 'Envoyer mon avis'}
            </button>
          </form>
        </DialogContent>
      </Dialog>
      {state.sent && (
        <>
          <p className="mb-4 text-balance text-base text-gray-700">
            {liked
              ? 'Ça fait vraiment plaisir\u00a0! Vous pouvez nous aider à aller plus loin\u00a0:'
              : 'Votre avis est bien reçu, il nous aide à améliorer le quiz.'}
          </p>
          {liked && (
            <div className="flex w-full flex-col gap-3">
              <div className="mx-auto flex w-full max-w-[500px] flex-col gap-3">
                <a
                  href={DONATION_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-lg bg-quizz-yellow px-4 py-3 font-semibold text-quizz-dark no-underline"
                >
                  <Heart size={18} />
                  Faire un don
                </a>
                <button
                  type="button"
                  onClick={onShare}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-quizz-dark px-4 py-3 font-semibold text-white"
                >
                  <Megaphone size={18} />
                  Partager sur les réseaux
                </button>
                <button
                  type="button"
                  onClick={() => setShowMedia((s) => !s)}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-quizz-dark bg-white px-4 py-3 font-semibold text-quizz-dark"
                >
                  <Newspaper size={18} />
                  Je connais des médias
                </button>
              </div>
              {showNetworks && (
                <div className="flex flex-wrap justify-center gap-2">
                  {SHARE_LINKS.map(({ label, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-gray-300 bg-white px-4 py-1.5 text-sm font-medium text-gray-800 no-underline hover:bg-gray-50"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              )}
              {showMedia &&
                (media.sent ? (
                  <p className="text-sm text-gray-700">Merci&nbsp;! On s'en occupe.</p>
                ) : (
                  <form onSubmit={sendMedia} className="mx-auto flex w-full max-w-[500px] flex-col gap-3 text-left">
                    <label className="text-sm text-gray-700" htmlFor="media-text">
                      Un journaliste, un média, un créateur de contenu qui pourrait parler du quiz&nbsp;?
                    </label>
                    <textarea
                      id="media-text"
                      value={media.text}
                      onChange={(e) => setMedia((m) => ({ ...m, text: e.target.value }))}
                      rows={3}
                      maxLength={2000}
                      required
                      placeholder="Un nom, un contact, un lien..."
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-quizz-dark focus:outline-none"
                    />
                    <input
                      type="email"
                      value={media.email}
                      onChange={(e) => setMedia((m) => ({ ...m, email: e.target.value }))}
                      placeholder="Votre email, si vous voulez qu'on vous réponde (facultatif)"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-quizz-dark focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSending}
                      className="cursor-pointer rounded-lg bg-quizz-dark px-5 py-3 font-semibold text-white disabled:opacity-50"
                    >
                      {isSending ? 'Envoi...' : 'Envoyer'}
                    </button>
                  </form>
                ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default QuizzFeedback;
