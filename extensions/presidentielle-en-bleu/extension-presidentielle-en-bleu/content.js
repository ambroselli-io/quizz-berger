(() => {
  // A second click on the icon injects the scripts again: run once per page.
  if (window.__presidentielleEnBleu) return;
  window.__presidentielleEnBleu = true;

  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const byLength = (a, b) => b.length - a.length;
  const boundary = (alts) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${alts.sort(byLength).map(escape).join('|')})(?![\\p{L}\\p{N}])`, 'gu');

  const nicknameByPattern = new Map();
  const realNameByPattern = new Map();
  for (const c of CANDIDATES) {
    for (const p of c.patterns) {
      nicknameByPattern.set(p, c.nickname);
      realNameByPattern.set(p, c.patterns[0]);
    }
  }
  const ignored = new Set(IGNORED);
  const NAME_RE = boundary([...nicknameByPattern.keys(), ...IGNORED]);
  // An image is a candidate's when its context names them, before or after renaming.
  const CONTEXT_RE = boundary([...nicknameByPattern.keys(), ...CANDIDATES.map((c) => c.nickname)]);

  const SKIPPED_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'CODE', 'PRE', 'svg']);

  const rename = (text) => text.replace(NAME_RE, (m) => (ignored.has(m) ? m : nicknameByPattern.get(m)));

  // Each nickname becomes a <span title="real name">, so hovering it shows who it is.
  function renameTextNode(node) {
    const parent = node.parentElement;
    if (!parent || SKIPPED_TAGS.has(parent.tagName) || parent.isContentEditable) return;
    const text = node.nodeValue;
    NAME_RE.lastIndex = 0;
    if (!text || !NAME_RE.test(text)) return;
    NAME_RE.lastIndex = 0; // matchAll starts from the regex's lastIndex, which test() just moved
    const fragment = document.createDocumentFragment();
    let last = 0;
    let replaced = false;
    for (const match of text.matchAll(NAME_RE)) {
      const name = match[0];
      if (ignored.has(name)) continue;
      fragment.append(text.slice(last, match.index));
      const span = document.createElement('span');
      span.textContent = nicknameByPattern.get(name);
      span.title = realNameByPattern.get(name);
      fragment.append(span);
      last = match.index + name.length;
      replaced = true;
    }
    if (!replaced) return;
    fragment.append(text.slice(last));
    node.replaceWith(fragment);
  }

  function renameIn(root) {
    if (root.nodeType === Node.TEXT_NODE) return renameTextNode(root);
    if (root.nodeType !== Node.ELEMENT_NODE || SKIPPED_TAGS.has(root.tagName)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    // Collected first: replacing the walker's current node detaches it and ends the walk.
    const nodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    nodes.forEach(renameTextNode);
  }

  // ---------- images ----------
  const blueSrcByImg = new WeakMap();
  const queue = [];
  let running = 0;

  function imageContext(img) {
    const parts = [img.alt, img.title, img.getAttribute('aria-label')];
    const figcaption = img.closest('figure')?.querySelector('figcaption');
    if (figcaption) parts.push(figcaption.textContent);
    let el = img.parentElement;
    for (let depth = 0; el && depth < 4; depth++, el = el.parentElement) {
      // textContent glues sibling texts ("1" + "Jean-Luc Mélenchon" + "65%"), and the
      // letter/digit boundary of CONTEXT_RE then refuses the name: join them with spaces.
      const text = textWithSpaces(el);
      if (text && text.length < 400) parts.push(text);
    }
    return parts.filter(Boolean).join(' ');
  }

  function textWithSpaces(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.push(n.nodeValue);
    return texts.join(' ');
  }

  function isCandidateImage(img) {
    CONTEXT_RE.lastIndex = 0;
    return CONTEXT_RE.test(imageContext(img));
  }

  // On quizz-du-berger.com, a candidate photo (/candidates/{slug}.png or /candidates/thumbs/{slug}.webp)
  // is swapped for pictures/{slug}.png when that file exists in the extension.
  const SITE_PICTURE_RE = /\/candidates\/(?:thumbs\/)?([a-z0-9-]+)\.(?:png|webp|jpe?g)(?:\?|$)/;
  const customPictureExists = new Map();
  async function customPictureUrl(slug) {
    const url = chrome.runtime.getURL(`pictures/${slug}.png`);
    if (!customPictureExists.has(slug)) {
      customPictureExists.set(slug, fetch(url).then((r) => r.ok, () => false));
    }
    return (await customPictureExists.get(slug)) ? url : null;
  }

  async function swapSitePicture(img) {
    const slug = (img.currentSrc || img.src).match(SITE_PICTURE_RE)?.[1];
    if (!slug) return false;
    const url = await customPictureUrl(slug);
    if (!url) return false;
    img.closest('picture')?.querySelectorAll('source').forEach((s) => s.remove());
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.src = url;
    blueSrcByImg.set(img, url);
    return true;
  }

  function considerImage(img) {
    if (blueSrcByImg.get(img) === img.currentSrc || img.dataset.bleuPending) return;
    if (img.src.startsWith('chrome-extension:')) return;
    // A site photo names its candidate in its URL: no need for the surrounding text.
    const isSitePicture = SITE_PICTURE_RE.test(img.currentSrc || img.src);
    if (!isSitePicture && !isCandidateImage(img)) return;
    img.dataset.bleuPending = '1';
    queue.push(img);
    pump();
  }

  function pump() {
    while (running < 3 && queue.length) {
      const img = queue.shift();
      running++;
      paintBlue(img)
        .catch((error) => console.debug('[Présidentielle en bleu]', error))
        .finally(() => {
          delete img.dataset.bleuPending;
          running--;
          pump();
        });
    }
  }

  async function paintBlue(img) {
    if (await swapSitePicture(img)) return;
    if (!img.complete || !img.naturalWidth) {
      await new Promise((resolve) => img.addEventListener('load', resolve, { once: true }));
    }
    if (img.naturalWidth < 80 || img.naturalHeight < 80) return;
    const src = img.currentSrc || img.src;
    let dataUrl = src;
    if (!src.startsWith('data:')) {
      const res = await chrome.runtime.sendMessage({ type: 'fetch-image', url: src });
      // No access to the image's host (a CDN, with activeTab only): try a CORS load instead,
      // which throws on a tainted canvas when the CDN does not allow it. The image then stays as is.
      dataUrl = res?.dataUrl || src;
    }
    const blue = await blueifyUrl(dataUrl, BLUE_SETTINGS);
    // Without this the browser would keep picking the original from srcset / <source>.
    img.closest('picture')?.querySelectorAll('source').forEach((s) => s.remove());
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.src = blue;
    blueSrcByImg.set(img, img.src);
  }

  function imagesIn(root) {
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    if (root.tagName === 'IMG') considerImage(root);
    root.querySelectorAll?.('img').forEach(considerImage);
  }

  // ---------- run ----------
  function run(root) {
    imagesIn(root); // before renaming: the context still holds the real name (either works)
    renameIn(root);
  }

  // Changing the DOM while React (or Vue...) hydrates the server HTML makes it throw
  // a hydration error and re-render the page: wait until the page is loaded and idle.
  const whenSettled = () =>
    new Promise((resolve) => {
      const idle = () => setTimeout(resolve, 300);
      if (document.readyState === 'complete') idle();
      else window.addEventListener('load', idle, { once: true });
    });

  // ---------- on/off switch, shown on the page itself ----------
  function buildToggle(enabled) {
    const label = document.createElement('label');
    label.dataset.bleuToggle = '1';
    label.title = enabled ? 'Désactiver le mode schtroumpf' : 'Activer le mode schtroumpf';
    label.style.cssText =
      'display:inline-flex;align-items:center;gap:8px;cursor:pointer;font:600 13px system-ui,sans-serif;' +
      'color:#fff;user-select:none;white-space:nowrap;';
    const track = document.createElement('span');
    track.style.cssText =
      `position:relative;width:36px;height:20px;border-radius:10px;transition:background .2s;` +
      `background:${enabled ? '#3b8fd9' : '#6b7280'};`;
    const knob = document.createElement('span');
    knob.style.cssText =
      `position:absolute;top:2px;left:${enabled ? '18px' : '2px'};width:16px;height:16px;` +
      'border-radius:50%;background:#fff;transition:left .2s;';
    track.append(knob);
    const text = document.createElement('span');
    text.textContent = 'Mode schtroumpf';
    label.append(track, text);
    label.addEventListener('click', (e) => {
      e.preventDefault();
      chrome.storage.local.set({ enabled: !enabled }, () => location.reload());
    });
    return label;
  }

  // Only in the quizz-du-berger.com header; elsewhere the extension popup does the job.
  const IS_QUIZZ_SITE = /(^|\.)quizz-du-berger\.com$/.test(location.hostname);

  function mountToggle(enabled) {
    if (!IS_QUIZZ_SITE || document.querySelector('[data-bleu-toggle]')) return;
    const headerList = document.querySelector('nav ul');
    if (!headerList) return;
    const li = document.createElement('li');
    li.style.cssText = 'display:flex;align-items:center;';
    li.append(buildToggle(enabled));
    headerList.prepend(li);
  }

  chrome.storage.local.get({ enabled: true }, async (stored) => {
    // Outside quizz-du-berger.com the scripts only run after a click on the icon: always on.
    const enabled = IS_QUIZZ_SITE ? stored.enabled : true;
    await whenSettled();
    mountToggle(enabled);
    // React may re-render the header and drop the switch: put it back.
    if (IS_QUIZZ_SITE) setInterval(() => mountToggle(enabled), 1000);
    if (!enabled) return;
    document.title = rename(document.title);
    run(document.body);

    const pending = new Set();
    let timer = null;
    const flush = () => {
      timer = null;
      for (const node of pending) if (node.isConnected) run(node);
      pending.clear();
    };
    new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'childList') m.addedNodes.forEach((n) => pending.add(n));
        else if (m.type === 'characterData') pending.add(m.target);
        else if (m.type === 'attributes' && m.target.tagName === 'IMG') pending.add(m.target);
      }
      if (!timer) timer = setTimeout(flush, 200);
    }).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['src', 'srcset', 'alt'],
    });
  });
})();
