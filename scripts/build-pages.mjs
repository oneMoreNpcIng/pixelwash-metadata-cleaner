#!/usr/bin/env node
// Zero-dependency static landing page, sitemap.xml, and robots.txt generator.
// Reads site/index.html as the single template and engine source so every
// generated landing page embeds the verbatim /* CORE START */../* CORE END */
// engine and UI logic and works standalone offline.
//
// Usage: node scripts/build-pages.mjs

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DEFAULT_SITE_URL, LOCALES, PAGES, REPO_URL } from './pages-data.mjs';

export { DEFAULT_SITE_URL, LOCALES, PAGES, REPO_URL };

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/<\//g, '<\\/').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function replaceBlock(html, startMarker, endMarker, replacement) {
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) {
    throw new Error(`Missing template markers: ${startMarker} .. ${endMarker}`);
  }
  return html.slice(0, startIdx) + startMarker + '\n' + replacement + '\n' + endMarker + html.slice(endIdx + endMarker.length);
}

function buildPageMeta(page, siteUrl) {
  const base = siteUrl.replace(/\/+$/, '');
  const en = page.i18n.en;
  const url = `${base}/${page.slug}/`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: `PixelWash — ${en.h1}`,
        url,
        description: en.description,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: [
          'Lossless byte-level metadata removal for JPEG, PNG, WebP, and GIF',
          'EXIF and GPS coordinate inspection and stripping',
          'C2PA Content Credentials detection and removal',
          'Stable Diffusion parameters and ComfyUI workflow inspection and removal',
          '100% local offline processing with zero uploads or tracking',
        ],
        codeRepository: REPO_URL,
        license: 'https://opensource.org/licenses/MIT',
      },
      {
        '@type': 'FAQPage',
        mainEntity: en.faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.repoLink ? `${item.a} ${REPO_URL}` : item.a,
          },
        })),
      },
    ],
  };

  return [
    `<title>${escHtml(en.title)}</title>`,
    `<meta name="description" content="${escHtml(en.description)}">`,
    `<link rel="canonical" href="${escHtml(url)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="PixelWash">',
    `<meta property="og:title" content="${escHtml(en.title)}">`,
    `<meta property="og:description" content="${escHtml(en.description)}">`,
    `<meta property="og:url" content="${escHtml(url)}">`,
    '<meta name="twitter:card" content="summary">',
    `<meta name="twitter:title" content="${escHtml(en.title)}">`,
    `<meta name="twitter:description" content="${escHtml(en.description)}">`,
    '<script type="application/ld+json">',
    safeJsonForScript(jsonLd),
    '</script>',
  ].join('\n');
}

function buildHeaderLogo() {
  return [
    '    <a class="logo" href="../">',
    '      <svg width="44" height="44" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="22" fill="#6d5cff"/><path d="M50 18c14 18 24 30 24 44a24 24 0 1 1-48 0c0-14 10-26 24-44z" fill="white"/></svg>',
    '      <div>',
    '        <span class="brand-name">PixelWash</span>',
    '        <p id="tagline"></p>',
    '      </div>',
    '    </a>',
  ].join('\n');
}

function buildHero(page) {
  const en = page.i18n.en;
  return [
    '  <div class="hero">',
    `    <h1 id="pageH1">${escHtml(en.h1)}</h1>`,
    `    <p class="intro" id="pageIntro">${escHtml(en.intro)}</p>`,
    '  </div>',
  ].join('\n');
}

function buildFaqSection(page) {
  const en = page.i18n.en;
  const itemsHtml = en.faq.map((item, idx) => {
    let ans = escHtml(item.a);
    if (item.repoLink) {
      ans += ` <a class="repo-link" href="${escHtml(REPO_URL)}" target="_blank" rel="noopener noreferrer">Inspect the public source code on GitHub (${escHtml(REPO_URL)})</a>`;
    }
    return `      <details${idx === 0 ? ' open' : ''}><summary>${escHtml(item.q)}</summary><p class="faq-a">${ans}</p></details>`;
  }).join('\n');

  return [
    '  <section class="faq" aria-labelledby="faqTitle">',
    '    <h2 id="faqTitle">Frequently asked questions</h2>',
    '    <div id="faqList">',
    itemsHtml,
    '    </div>',
    '  </section>',
  ].join('\n');
}

function buildLandingNav(currentSlug) {
  const links = [
    '      <li><a href="../" data-nav-key="navHome">All-in-one PixelWash Cleaner</a></li>',
    ...PAGES.filter((p) => p.slug !== currentSlug).map((p) => {
      const label = p.i18n.en.h1;
      return `      <li><a href="../${p.slug}/" data-nav-key="${p.navKey}">${escHtml(label)}</a></li>`;
    }),
  ];
  return [
    '  <nav class="tools-nav" aria-labelledby="navTitle">',
    '    <h2 id="navTitle">Metadata cleaners by task</h2>',
    '    <ul>',
    ...links,
    '    </ul>',
    '  </nav>',
  ].join('\n');
}

function buildPageI18nScript(page) {
  const clientI18n = {};
  for (const loc of LOCALES) {
    const entry = page.i18n[loc];
    clientI18n[loc] = {
      title: entry.title,
      h1: entry.h1,
      intro: entry.intro,
      faq: entry.faq,
    };
  }
  return [
    `const PAGE_I18N = ${safeJsonForScript(clientI18n)};`,
    `const REPO_URL = '${REPO_URL}';`,
  ].join('\n');
}

export function buildLandingPageHtml(templateHtml, page, siteUrl = DEFAULT_SITE_URL) {
  let out = templateHtml;
  out = replaceBlock(out, '<!-- PAGE META START -->', '<!-- PAGE META END -->', buildPageMeta(page, siteUrl));
  out = replaceBlock(out, '<!-- PAGE HEADER LOGO START -->', '<!-- PAGE HEADER LOGO END -->', buildHeaderLogo());
  out = replaceBlock(out, '<!-- PAGE HERO START -->', '<!-- PAGE HERO END -->', buildHero(page));
  out = replaceBlock(out, '<!-- PAGE FAQ START -->', '<!-- PAGE FAQ END -->', buildFaqSection(page));
  out = replaceBlock(out, '<!-- PAGE NAV START -->', '<!-- PAGE NAV END -->', buildLandingNav(page.slug));
  out = replaceBlock(out, '/* PAGE I18N START */', '/* PAGE I18N END */', buildPageI18nScript(page));
  return out;
}

export function buildSitemapXml(siteUrl = DEFAULT_SITE_URL) {
  const base = siteUrl.replace(/\/+$/, '');
  const urls = [
    `${base}/`,
    ...PAGES.map((p) => `${base}/${p.slug}/`),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url>\n    <loc>${escHtml(u)}</loc>\n  </url>`),
    '</urlset>',
    '',
  ].join('\n');
}

export function buildRobotsTxt(siteUrl = DEFAULT_SITE_URL) {
  const base = siteUrl.replace(/\/+$/, '');
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildAllFiles(templateHtml, siteUrl = DEFAULT_SITE_URL) {
  const files = new Map();
  for (const page of PAGES) {
    const html = buildLandingPageHtml(templateHtml, page, siteUrl);
    files.set(`site/${page.slug}/index.html`, html);
    // GitHub Pages serves the repo root, so mirror every page at root too;
    // canonical/sitemap URLs point at the root copies.
    files.set(`${page.slug}/index.html`, html);
  }
  files.set('index.html', templateHtml);
  files.set('site/sitemap.xml', buildSitemapXml(siteUrl));
  files.set('sitemap.xml', buildSitemapXml(siteUrl));
  files.set('site/robots.txt', buildRobotsTxt(siteUrl));
  files.set('robots.txt', buildRobotsTxt(siteUrl));
  return files;
}

export function writeAllFiles(rootDir, siteUrl = process.env.SITE_URL || DEFAULT_SITE_URL) {
  const templateHtml = readFileSync(join(rootDir, 'site/index.html'), 'utf8');
  const files = buildAllFiles(templateHtml, siteUrl);
  for (const [relPath, content] of files.entries()) {
    const absPath = join(rootDir, relPath);
    mkdirSync(dirname(absPath), { recursive: true });
    writeFileSync(absPath, content, 'utf8');
  }
  return files;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
  const files = writeAllFiles(rootDir);
  console.log(`Generated ${files.size} files:`);
  for (const relPath of files.keys()) console.log(`  - ${relPath}`);
}
