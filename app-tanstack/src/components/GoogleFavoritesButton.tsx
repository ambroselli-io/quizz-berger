import { useEffect } from 'react';

const SCRIPT_SRC = 'https://news.google.com/swg/js/v1/publisher.js';

// Google scans the DOM for [google-favorites-btn] once, when publisher.js loads:
// keep this component mounted after its first render.
const GoogleFavoritesButton = () => {
  useEffect(() => {
    if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    document.head.appendChild(script);
  }, []);

  return <div google-favorites-btn="" data-theme="dark" data-lang="fr" />;
};

export default GoogleFavoritesButton;
