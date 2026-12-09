const SCRIPTS = ['names.js', 'blueify.js', 'content.js'];

// false: quizz-du-berger.com only (first Chrome Web Store submission).
// true: also any site on an icon click; then add "activeTab" and "scripting" to the manifest's permissions.
const WORLDWIDE = false;
const isQuizzSite = (url) => /^https:\/\/([^/]+\.)?quizz-du-berger\.com\//.test(url || '');

// Icon click. On quizz-du-berger.com it flips the on/off setting (same as the header switch).
// Anywhere else, activeTab grants access to this tab for this click only: inject the scripts now.
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  if (isQuizzSite(tab.url)) {
    const { enabled } = await chrome.storage.local.get({ enabled: true });
    await chrome.storage.local.set({ enabled: !enabled });
    chrome.tabs.reload(tab.id);
    return;
  }
  if (WORLDWIDE) await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: SCRIPTS });
});

// Content scripts cannot read the pixels of a cross-origin image (tainted canvas).
// The service worker downloads the bytes when it has access to the image's host
// (the active tab's origin, or quizz-du-berger.com), and hands back a data: URL.
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== 'fetch-image') return false;
  fetch(message.url, { credentials: 'omit' })
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      }
      sendResponse({ dataUrl: `data:${blob.type || 'image/jpeg'};base64,${btoa(binary)}` });
    })
    .catch((error) => sendResponse({ error: String(error) }));
  return true;
});
