import { useEffect, type ReactNode } from 'react';
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  useRouterState,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import appCss from '@app/tailwind.css?url';
import '@app/app-init';
import Header from '@app/components/Header';
import BottomTabBar from '@app/components/BottomTabBar';
import NotFound from '@app/components/NotFound';
import UnexpectedError from '@app/components/UnexpectedError';
import PageViewTracker from '@app/components/PageViewTracker';
import { capture } from '@app/services/sentry';
import {
  APP_STORE_ID,
  APP_STORE_URL,
  APP_NAME,
  APP_URL_SCHEME,
  candidatesCount,
  homeTitle,
  homeDescription,
  candidatesAnswersUpdatedAt,
} from '@app/utils/seo-light';
import { quizzQuestionsCount, quizzThemesCount } from '@app/utils/quizz';

const DEFAULT_TITLE = homeTitle;
const DEFAULT_DESCRIPTION = homeDescription;
const DEFAULT_OG_IMAGE = 'https://www.quizz-du-berger.com/og_1200_630.png';

const WEBAPP_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Le Quizz du Berger',
  alternateName: [
    'Quiz politique présidentielle 2027',
    'Test politique 2027',
    'Comparateur politique 2027',
    'Test de compatibilité politique 2027',
    'Boussole politique 2027',
    'Compas politique France',
    'Boussole électorale présidentielle',
  ],
  url: 'https://www.quizz-du-berger.com',
  description: `Comparateur politique gratuit pour l'élection présidentielle française de 2027. Il ne donne pas d'étiquette gauche, droite ou centre : vous répondez aux questions que vous voulez parmi ${quizzQuestionsCount} questions sur ${quizzThemesCount} thèmes, et un algorithme compare vos réponses aux positions publiques et sourcées de ${candidatesCount} candidats, classés du plus proche au plus éloigné.`,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  inLanguage: 'fr',
  dateModified: candidatesAnswersUpdatedAt,
  author: { '@type': 'Person', name: 'Arnaud Ambroselli' },
  sameAs: [APP_STORE_URL],
  keywords: 'quiz politique, test politique, boussole politique, compas politique, présidentielle 2027, pour qui voter, quel candidat, comparateur programmes',
};

const MOBILE_APP_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'MobileApplication',
  name: APP_NAME,
  url: 'https://www.quizz-du-berger.com',
  downloadUrl: APP_STORE_URL,
  installUrl: APP_STORE_URL,
  description:
    "Application iOS du Quizz du Berger : répondez aux questions que vous voulez et découvrez le candidat à la présidentielle 2027 qui pense comme vous.",
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'iOS',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  inLanguage: 'fr',
  author: { '@type': 'Person', name: 'Arnaud Ambroselli' },
};

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
      { name: 'theme-color', content: '#111827' },
      { title: DEFAULT_TITLE },
      { name: 'description', content: DEFAULT_DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: 'https://www.quizz-du-berger.com/' },
      { property: 'og:title', content: DEFAULT_TITLE },
      { property: 'og:description', content: DEFAULT_DESCRIPTION },
      { property: 'og:image', content: DEFAULT_OG_IMAGE },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: DEFAULT_TITLE },
      { name: 'twitter:description', content: DEFAULT_DESCRIPTION },
      { name: 'twitter:image', content: DEFAULT_OG_IMAGE },
      // Safari iOS Smart App Banner (shown on top of the page, prompts to open/install the app)
      { name: 'apple-itunes-app', content: `app-id=${APP_STORE_ID}` },
      // Facebook / OG App Links: let social apps deep-link into the native iOS app
      { property: 'al:ios:app_store_id', content: APP_STORE_ID },
      { property: 'al:ios:app_name', content: APP_NAME },
      { property: 'al:ios:url', content: `${APP_URL_SCHEME}://` },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'shortcut icon', href: '/favicon.ico', type: 'image/x-icon' },
      { rel: 'icon', href: '/favicon.ico' },
      { rel: 'apple-touch-icon', href: '/logo192.png' },
    ],
    scripts: [
      { type: 'application/ld+json', children: JSON.stringify(WEBAPP_JSONLD) },
      { type: 'application/ld+json', children: JSON.stringify(MOBILE_APP_JSONLD) },
    ],
  }),
  component: RootComponent,
  errorComponent: RootErrorComponent,
  notFoundComponent: () => (
    <Layout>
      <NotFound />
    </Layout>
  ),
});

// A conversation (/ia/{mode}, /ia/discussion/{id}) is full-screen on mobile, like a chat app:
// it brings its own top bar with a back arrow, so the global header and tab bar step aside.
const isFullScreenChat = (pathname: string) => /^\/ia\/[^/]+/.test(pathname);
// A quiz question has its own progress bar fixed at the bottom, which the tab bar would cover.
const isQuestion = (pathname: string) => pathname.startsWith('/question/');

function Layout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const fullScreenChat = isFullScreenChat(pathname);
  const question = isQuestion(pathname);
  return (
    <div className="flex min-h-full flex-col bg-white">
      <div className={fullScreenChat ? 'max-lg:hidden' : undefined}>
        <Header />
      </div>
      <main className={`box-border flex grow flex-col ${fullScreenChat || question ? '' : 'max-lg:pb-16'}`}>{children}</main>
      <div className={fullScreenChat || question ? 'max-lg:hidden' : undefined}>
        <BottomTabBar />
      </div>
    </div>
  );
}

function RootComponent() {
  return (
    <RootDocument>
      <Layout>
        <Outlet />
      </Layout>
    </RootDocument>
  );
}

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  // The router catches loader and render errors itself, so Sentry never sees them otherwise.
  useEffect(() => {
    capture(error instanceof Error ? error : String(error), { extra: { pathname: window.location.pathname } });
  }, [error]);
  return (
    <RootDocument>
      <Layout>
        <UnexpectedError resetErrorBoundary={reset} />
      </Layout>
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr" className="h-full">
      <head>
        <HeadContent />
      </head>
      <body className="h-full">
        {children}
        <PageViewTracker />
        <Scripts />
      </body>
    </html>
  );
}
