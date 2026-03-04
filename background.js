/**
 * Decisão CRM — Background Service Worker
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log('[Decisão CRM] Extension installed');
});

// When clicking the extension icon, open or focus WhatsApp Web
chrome.action.onClicked.addListener(async () => {
  const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
  
  if (tabs.length > 0) {
    chrome.tabs.update(tabs[0].id, { active: true });
    chrome.windows.update(tabs[0].windowId, { focused: true });
  } else {
    chrome.tabs.create({ url: 'https://web.whatsapp.com/' });
  }
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ping') {
    sendResponse({ status: 'ok', version: '1.0.0' });
  }
  return true;
});
