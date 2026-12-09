const setBadge = (enabled) => {
  chrome.action.setBadgeText({ text: enabled ? 'ON' : '' });
  chrome.action.setBadgeBackgroundColor({ color: '#16a34a' });
};

const refreshBadge = () => chrome.storage.local.get('enabled', ({ enabled }) => setBadge(!!enabled));
chrome.runtime.onInstalled.addListener(refreshBadge);
chrome.runtime.onStartup.addListener(refreshBadge);

chrome.action.onClicked.addListener(async () => {
  const { enabled } = await chrome.storage.local.get('enabled');
  await chrome.storage.local.set({ enabled: !enabled });
  setBadge(!enabled);
});
