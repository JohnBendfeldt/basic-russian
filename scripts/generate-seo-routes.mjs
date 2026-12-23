import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const BASE_URL = 'https://basicrussian.org';
const SITE_NAME = 'Basic Russian';
const PERSON_ID = 'https://johnbendfeldt.com/#person';

const ROUTES = [
  {
    path: '/alphabet',
    title: 'Russian Alphabet (Cyrillic): 33 Letters & Free Audio',
    description:
      'Learn all 33 letters of the Russian Cyrillic alphabet with pronunciation guides, transliteration, example words, and free studio neural audio for beginners.',
    heading: 'Russian Alphabet (Cyrillic) — All 33 Letters',
    summary:
      'Learn all 33 letters of the Russian Cyrillic alphabet with studio neural audio pronunciation, example words, and Latin transliteration.',
  },
  {
    path: '/phrases',
    title: 'Basic Russian Phrases | Basic Russian',
    description:
      'Learn essential Russian phrases for beginners with audio pronunciation. Greetings, introductions, common expressions, and everyday Russian phrases with English translations.',
    heading: 'Basic Russian Phrases for Beginners',
    summary:
      'Practice essential Russian greetings, introductions, polite expressions, and everyday travel phrases with native audio pronunciation.',
  },
  {
    path: '/numbers',
    title: 'Numbers in Russian (0–1,000): Free Chart & Native Audio',
    description:
      'Learn Russian numbers from 0 to 1,000 (1–100, tens & thousands) and telling time with Cyrillic, transliteration, and authentic native audio.',
    heading: 'Russian Numbers (0–1,000) & Counting Guide',
    summary:
      'Learn how to count in Russian from 0 to 1,000 with studio neural audio pronunciation and transliteration guides.',
  },
  {
    path: '/time',
    title: 'Russian Time & Telling Time: Free Guide & Audio',
    description:
      'Learn how to tell time in Russian with authentic native audio pronunciation. Hours, minutes, and practical time expressions for beginners.',
    heading: 'Telling Time in Russian',
    summary:
      'Learn how to ask and tell time in Russian with grammar rules for hours, minutes, and authentic native audio pronunciation.',
  },
  {
    path: '/words',
    title: 'Common Russian Words | Basic Russian',
    description:
      'Learn the most common Russian words with audio pronunciation and English translations. Build your Russian vocabulary with essential everyday words for beginners.',
    heading: 'Common Russian Words & Vocabulary',
    summary:
      'Build your core Russian vocabulary with high-frequency everyday words, transliteration guides, and native audio pronunciation.',
  },
  {
    path: '/quiz',
    title: 'Russian Quiz | Basic Russian',
    description:
      'Test your Russian knowledge with interactive quizzes covering the alphabet, phrases, numbers, and vocabulary. Free Russian language practice for beginners.',
    heading: 'Interactive Russian Practice Quiz',
    summary:
      'Test your Russian Cyrillic alphabet, phrases, numbers, time, and vocabulary with adaptive quizzes and an on-screen Cyrillic keyboard.',
  },
];

const ROUTE_FAQS = {
  '/alphabet': [
    {
      question: 'How many letters are in the Russian Cyrillic alphabet?',
      answer: 'The modern Russian Cyrillic alphabet has 33 letters: 10 vowels, 21 consonants, and 2 modifier signs (hard sign ъ and soft sign ь).',
    },
    {
      question: 'Can I hear native pronunciation for every Russian letter?',
      answer: 'Yes. Every Cyrillic letter card includes native studio neural audio, Latin transliteration, and example vocabulary words.',
    },
  ],
  '/numbers': [
    {
      question: 'How high can I learn to count in Russian here?',
      answer: 'This free chart covers Russian numbers from 0 to 1,000, including 1–20, tens up to 100, and hundreds up to 1,000, with transliteration and audio.',
    },
  ],
  '/time': [
    {
      question: 'How do you ask what time it is in Russian?',
      answer: 'You can ask "Сколько времени?" (Skolko vremeni?) or "Который час?" (Kotory chas?), both covered with native audio in this guide.',
    },
  ],
};

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function buildRouteJsonLd(baseJsonLd, route) {
  const canonicalUrl = `${BASE_URL}${route.path}`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;
  const graph = Array.isArray(baseJsonLd['@graph']) ? [...baseJsonLd['@graph']] : [];

  graph.push(
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: route.title,
      description: route.description,
      inLanguage: ['en', 'ru'],
      isPartOf: { '@id': `${BASE_URL}/#website` },
      about: { '@id': `${BASE_URL}/#course` },
      author: { '@id': PERSON_ID },
      breadcrumb: { '@id': breadcrumbId },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: SITE_NAME,
          item: `${BASE_URL}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: route.heading,
          item: canonicalUrl,
        },
      ],
    }
  );

  const faqs = ROUTE_FAQS[route.path];
  if (faqs && faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    ...baseJsonLd,
    '@graph': graph,
  };
}

export function generateSeoRoutes() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Missing built index.html at ${indexPath}`);
  }

  const template = fs.readFileSync(indexPath, 'utf-8');
  const ldMatch = template.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  const baseJsonLd = ldMatch ? JSON.parse(ldMatch[1]) : null;

  for (const route of ROUTES) {
    const canonicalUrl = `${BASE_URL}${route.path}`;
    if (!canonicalUrl.startsWith('https://')) {
      throw new Error(`Invalid non-HTTPS canonical URL: ${canonicalUrl}`);
    }
    const escapedCanonicalUrl = escapeHtml(canonicalUrl);
    const escapedTitle = escapeHtml(route.title);
    const escapedDesc = escapeHtml(route.description);

    const navHtml = `      <nav aria-label="Lessons and resources">
        <ul>
          <li><a href="/">Basic Russian Home</a></li>
          <li><a href="/alphabet">Russian Alphabet (Cyrillic)</a></li>
          <li><a href="/phrases">Basic Russian Phrases</a></li>
          <li><a href="/numbers">Russian Numbers</a></li>
          <li><a href="/time">Telling Time in Russian</a></li>
          <li><a href="/words">Common Russian Words</a></li>
          <li><a href="/quiz">Russian Quiz</a></li>
          <li><a href="/privacy">Privacy Policy</a></li>
          <li><a href="/terms">Terms of Service</a></li>
          <li><a href="https://basiclanguage.school/learn/ru/grammar">Russian Grammar Reference on Basic Language School</a></li>
          <li><a href="https://basiclanguage.school/">Basic Language School – Learn 15 World Languages Free</a></li>
          <li><a href="https://basicenglish.school/">Basic English – Free Online English for Beginners</a></li>
          <li><a href="https://basicfrench.org/">Basic French – Free Online French for Beginners</a></li>
        </ul>
      </nav>`;

    const staticShellHtml = `<main>
      <h1>${escapeHtml(route.heading)}</h1>
      <p>${escapeHtml(route.summary)}</p>
      <p>Free online Russian course by <a href="https://johnbendfeldt.com/" rel="author">John Bendfeldt</a>.</p>
${navHtml}
    </main>`;

    let html = template
      .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapedTitle}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="description" content="${escapedDesc}" />`
      )
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        () => `<link rel="canonical" href="${escapedCanonicalUrl}" />`
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:url" content="${escapedCanonicalUrl}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:title" content="${escapedTitle}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:description" content="${escapedDesc}" />`
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:title" content="${escapedTitle}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:description" content="${escapedDesc}" />`
      )
      .replace(
        /<noscript>[\s\S]*?<\/noscript>/i,
        () => `<noscript>
      <h1>${escapeHtml(route.heading)}</h1>
      <p>${escapeHtml(route.summary)} Created by <a href="https://johnbendfeldt.com/" rel="author">John Bendfeldt</a>. Please enable JavaScript to use the full interactive app.</p>
${navHtml}
    </noscript>`
      )
      .replace(
        /<div\s+id="root"><\/div>/i,
        () => `<div id="root">${staticShellHtml}</div>`
      );

    if (baseJsonLd) {
      const routeJsonLd = buildRouteJsonLd(baseJsonLd, route);
      const serializedLd = JSON.stringify(routeJsonLd, null, 2)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      html = html.replace(
        /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
        () => `<script type="application/ld+json">\n${serializedLd}\n    </script>`
      );
    }

    const outFile = path.resolve(DIST_DIR, `${route.path.replace(/^\/+/, '')}.html`);
    if (!outFile.startsWith(`${DIST_DIR}${path.sep}`)) {
      throw new Error(`Refusing to write route HTML outside dist/: ${outFile}`);
    }
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html, 'utf-8');
  }

  // Stamp dist/sitemap.xml <lastmod> with the build date so deploys stay fresh
  const distSitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (fs.existsSync(distSitemapPath)) {
    const today = new Date().toISOString().slice(0, 10);
    const sitemapXml = fs
      .readFileSync(distSitemapPath, 'utf-8')
      .replace(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g, `<lastmod>${today}</lastmod>`);
    fs.writeFileSync(distSitemapPath, sitemapXml, 'utf-8');
  }

  console.log(`Generated ${ROUTES.length} static SEO route HTML files in dist/`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  generateSeoRoutes();
}

