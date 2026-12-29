'use strict';
/* PixelWash right-click helper.
 *
 * Privacy by design: this extension NEVER fetches the image, never
 * reads page content, and never sends the image URL anywhere. It only
 * opens the PixelWash site; the user drags/saves the image there and
 * cleaning happens 100% locally in that tab. Permissions: contextMenus
 * only — no host permissions, no tabs, no scripting.
 */

// TODO(deploy): replace with the real deployed site URL before publishing
// to the Chrome Web Store, e.g. 'https://pixelwash.example.com/'.
const SITE_URL = 'https://example.com/pixelwash/';

const MENU_ID = 'pixelwash-clean-image';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: chrome.i18n.getMessage('menuTitle'),
    contexts: ['image'],
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== MENU_ID) return;
  // Deliberately do NOT append info.srcUrl: the image address stays private.
  chrome.tabs.create({ url: SITE_URL });
});
