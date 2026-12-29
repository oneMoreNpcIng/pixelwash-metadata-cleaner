'use strict';
// TODO(deploy): keep in sync with SITE_URL in background.js.
const SITE_URL = 'https://example.com/pixelwash/';

document.getElementById('desc').textContent = chrome.i18n.getMessage('popupDesc');
const btn = document.getElementById('open');
btn.textContent = chrome.i18n.getMessage('popupOpen');
btn.addEventListener('click', () => chrome.tabs.create({ url: SITE_URL }));
