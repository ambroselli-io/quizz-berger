(() => {
  // Hide the page until we know whether the sheep are on, so no real face or name flashes on screen.
  // Constructed sheets add no DOM node, so React hydration sees the page exactly as the server sent it.
  const addSheet = (css) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return sheet;
  };
  const removeSheet = (sheet) => {
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
  };
  const guard = addSheet('html{visibility:hidden!important}');

  chrome.storage.onChanged.addListener((changes) => {
    if ('enabled' in changes) location.reload();
  });

  chrome.storage.local.get('enabled', ({ enabled }) => {
    if (enabled) start();
    removeSheet(guard);
  });

  function shuffle(array) {
    const a = [...array];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function start() {
    const herd = shuffle(SHEEP).map((s) => ({ ...s, url: chrome.runtime.getURL(s.file) }));
    const sheepByPseudo = new Map(CANDIDATES.map((c, i) => [c.pseudo, herd[i % herd.length]]));
    const sheepBySlug = new Map(CANDIDATES.filter((c) => c.slug).map((c) => [c.slug, sheepByPseudo.get(c.pseudo)]));
    const colorCount = new Map();
    for (const c of CANDIDATES) colorCount.set(norm(c.color), (colorCount.get(norm(c.color)) || 0) + 1);
    const sheepByUniqueColor = new Map(
      CANDIDATES.filter((c) => c.color && colorCount.get(norm(c.color)) === 1).map((c) => [norm(c.color), sheepByPseudo.get(c.pseudo)]),
    );
    const candidateColors = new Set(CANDIDATES.map((c) => norm(c.color)).filter(Boolean));
    const fallbackSheep = herd[herd.length - 1];
    const sheepByName = new Map(herd.map((s) => [s.name, s]));
    const seen = new Set();

    // Every way a name is written on the site -> sheep name.
    const firstNames = new Set(CANDIDATES.map((c) => c.pseudo.split(' ')[0]));
    const replacements = new Map();
    for (const c of CANDIDATES) {
      const name = sheepByPseudo.get(c.pseudo).name;
      replacements.set(c.pseudo, name);
      const space = c.pseudo.indexOf(' ');
      if (space < 1) continue;
      replacements.set(`${c.pseudo[0]}. ${c.pseudo.slice(space + 1)}`, name);
      if (c.pseudo.startsWith('Parti ')) continue;
      const last = c.pseudo.slice(space + 1).replace(/^de /, '');
      if (!firstNames.has(last)) replacements.set(last, name);
    }
    const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const keys = [...replacements.keys()].sort((a, b) => b.length - a.length);
    const nameRegex = new RegExp(`(?<![\\p{L}])(${keys.map(escape).join('|')})(?![\\p{L}])`, 'gu');

    function norm(color) {
      if (!color) return '';
      const c = color.trim().toLowerCase();
      const m = c.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) return '#' + m.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, '0')).join('');
      return c;
    }

    function replaceText(text) {
      return text.replace(nameRegex, (m) => {
        const name = replacements.get(m);
        seen.add(name);
        return name;
      });
    }

    addSheet(`
      img[src*="/candidates/"]:not([data-mouton]) { visibility: hidden !important; }
      img[alt^="Aperçu de l'image"] { filter: blur(18px) !important; }
      #mouton-card { position: fixed; z-index: 2147483647; pointer-events: none; width: 220px; background: #fff; color: #111827;
        border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.25); padding: 10px; font: 14px/1.35 system-ui, sans-serif; display: none; }
      #mouton-card img { width: 200px; height: 200px; object-fit: cover; border-radius: 10px; display: block; }
      #mouton-card b { display: block; margin: 8px 0 2px; font-size: 16px; }
      #mouton-btn { position: fixed; z-index: 2147483646; right: 16px; bottom: 16px; width: 48px; height: 48px; border-radius: 50%;
        border: 0; background: #fff; box-shadow: 0 4px 14px rgba(0,0,0,.25); font-size: 26px; cursor: pointer; }
      #mouton-panel { position: fixed; z-index: 2147483646; right: 16px; bottom: 76px; width: 340px; max-height: 70vh; overflow: auto;
        background: #fff; color: #111827; border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.25); padding: 12px;
        font: 14px/1.35 system-ui, sans-serif; display: none; }
      #mouton-panel h3 { margin: 0 0 8px; font-size: 17px; }
      #mouton-panel li { display: flex; gap: 10px; align-items: center; margin: 0 0 10px; list-style: none; }
      #mouton-panel ul { margin: 0; padding: 0; }
      #mouton-panel li img { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
      #mouton-panel small { color: #6b7280; }
    `);

    function markAvatar(el, sheep) {
      el.dataset.mouton = sheep.name;
      el.style.borderColor = '#fff';
      el.style.backgroundColor = '#fff';
      seen.add(sheep.name);
    }

    function processImg(img) {
      const m = (img.getAttribute('src') || '').match(/\/candidates\/(?:thumbs\/)?([a-z0-9-]+)\.(?:png|webp|jpe?g)/i);
      if (!m) return;
      const sheep = sheepBySlug.get(m[1]) || fallbackSheep;
      img.removeAttribute('srcset');
      img.src = sheep.url;
      img.style.objectPosition = 'center';
      markAvatar(img, sheep);
    }

    // The links to /all-questions/{pseudo} tell which candidate a colour dot belongs to; the URL itself shows in the status bar on hover.
    function processLink(a) {
      const m = (a.getAttribute('href') || '').match(/\/all-questions\/([^?#]+)/);
      if (!m) return;
      const sheep = sheepByPseudo.get(decodeURIComponent(m[1]));
      if (!sheep) return;
      a.dataset.moutonPseudo = decodeURIComponent(m[1]);
      a.dataset.mouton = sheep.name;
      a.setAttribute('href', '#');
    }

    function isDot(el) {
      return (
        el.tagName === 'SPAN' &&
        !el.dataset.mouton &&
        el.childElementCount === 0 &&
        !el.textContent.trim() &&
        el.classList.contains('rounded-full') &&
        el.classList.contains('border-2') &&
        el.style.width &&
        el.style.width === el.style.height &&
        candidateColors.has(norm(el.style.backgroundColor))
      );
    }

    function sheepForDot(dot) {
      let node = dot.parentElement;
      for (let depth = 0; node && depth < 5; depth++, node = node.parentElement) {
        const links = [...node.querySelectorAll('a[data-mouton-pseudo]')];
        if (!links.length) continue;
        const avatars = [...node.querySelectorAll('span.rounded-full, img[data-mouton]')].filter(
          (el) => el.tagName === 'IMG' || isDot(el) || el.dataset.moutonDot,
        );
        if (avatars.length === links.length) return sheepByPseudo.get(links[avatars.indexOf(dot)].dataset.moutonPseudo);
        break;
      }
      return sheepByUniqueColor.get(norm(dot.style.backgroundColor)) || fallbackSheep;
    }

    function processDot(dot) {
      const sheep = sheepForDot(dot);
      dot.dataset.moutonDot = '1';
      dot.style.backgroundImage = `url("${sheep.url}")`;
      dot.style.backgroundSize = 'cover';
      dot.style.backgroundPosition = 'center';
      markAvatar(dot, sheep);
    }

    const ATTRS = ['title', 'alt', 'aria-label', 'placeholder'];
    function processElement(el) {
      for (const attr of ATTRS) {
        const v = el.getAttribute(attr);
        if (v) {
          const nv = replaceText(v);
          if (nv !== v) el.setAttribute(attr, nv);
        }
      }
      if (el.tagName === 'A') processLink(el);
      if (el.tagName === 'IMG') processImg(el);
    }

    function processTextNode(node) {
      const parent = node.parentElement;
      if (!parent || parent.closest('script,style,#mouton-panel,#mouton-card')) return;
      const v = node.nodeValue;
      nameRegex.lastIndex = 0;
      if (!nameRegex.test(v)) return;
      node.nodeValue = replaceText(v);
    }

    function processTree(root) {
      if (root.nodeType === Node.TEXT_NODE) return processTextNode(root);
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      processElement(root);
      root.querySelectorAll('a,img,[title],[alt],[aria-label],[placeholder]').forEach(processElement);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) processTextNode(n);
    }

    let dotsQueued = false;
    function queueDots() {
      if (dotsQueued) return;
      dotsQueued = true;
      queueMicrotask(() => {
        dotsQueued = false;
        document.querySelectorAll('span.rounded-full').forEach((el) => {
          if (isDot(el)) processDot(el);
        });
        renderPanel();
      });
    }

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData') processTextNode(m.target);
        else if (m.type === 'attributes') {
          // React may re-render an avatar with a new candidate: undo our mark so it is processed again.
          if (m.attributeName === 'src' && !m.target.src.startsWith('chrome-extension:')) delete m.target.dataset.mouton;
          if (m.attributeName === 'href' && m.target.getAttribute('href') !== '#') delete m.target.dataset.moutonPseudo;
          if (m.attributeName === 'style' && m.target.dataset.moutonDot && !m.target.style.backgroundImage) {
            delete m.target.dataset.moutonDot;
            delete m.target.dataset.mouton;
          }
          processElement(m.target);
        } else m.addedNodes.forEach(processTree);
      }
      queueDots();
    });
    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['src', 'href', 'style', ...ATTRS],
    });
    processTree(document.documentElement);
    queueDots();

    // Hover card and the "troupeau" panel, built once the body exists.
    let card, panel;
    function onBody() {
      card = document.createElement('div');
      card.id = 'mouton-card';
      const btn = document.createElement('button');
      btn.id = 'mouton-btn';
      btn.textContent = '🐑';
      btn.title = 'Le troupeau';
      panel = document.createElement('div');
      panel.id = 'mouton-panel';
      btn.addEventListener('click', () => {
        panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
        renderPanel();
      });
      document.body.append(card, panel, btn);

      document.addEventListener('mouseover', (e) => {
        const el = e.target.closest && e.target.closest('[data-mouton]');
        const sheep = el && sheepByName.get(el.dataset.mouton);
        if (!sheep) return (card.style.display = 'none');
        card.innerHTML = '';
        const img = document.createElement('img');
        img.src = sheep.url;
        const b = document.createElement('b');
        b.textContent = sheep.name;
        const p = document.createElement('div');
        p.textContent = sheep.desc;
        card.append(img, b, p);
        const r = el.getBoundingClientRect();
        card.style.display = 'block';
        const left = Math.min(r.right + 12, innerWidth - 232);
        const top = Math.max(8, Math.min(r.top - 20, innerHeight - card.offsetHeight - 8));
        card.style.left = `${left}px`;
        card.style.top = `${top}px`;
      });
    }
    // After hydration, so React never meets our nodes in <body>.
    if (document.readyState === 'complete') setTimeout(onBody, 500);
    else addEventListener('load', () => setTimeout(onBody, 500));

    let lastPanel = '';
    function renderPanel() {
      if (!panel || panel.style.display !== 'block') return;
      const list = herd.filter((s) => seen.has(s.name));
      const key = list.map((s) => s.name).join('|');
      if (key === lastPanel) return;
      lastPanel = key;
      panel.innerHTML = '<h3>Le troupeau</h3><ul></ul>';
      const ul = panel.querySelector('ul');
      for (const s of list) {
        const li = document.createElement('li');
        const img = document.createElement('img');
        img.src = s.url;
        const div = document.createElement('div');
        const b = document.createElement('b');
        b.textContent = s.name;
        const small = document.createElement('small');
        small.textContent = s.desc;
        div.append(b, document.createElement('br'), small);
        li.append(img, div);
        ul.append(li);
      }
    }
  }
})();
