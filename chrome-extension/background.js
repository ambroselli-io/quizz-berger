// Content scripts cannot read the pixels of a cross-origin image (tainted canvas).
// The service worker has host_permissions, so it downloads the bytes and hands back a data: URL.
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
