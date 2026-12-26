#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const title = page.match(/<title>([^<]*)<\/title>/i);
const description = page.match(/<meta name="description" content="([^"]*)"/i);
const ogDescription = page.match(/<meta property="og:description" content="([^"]*)"/i);

assert.ok(title && title[1].length <= 60, 'page title should stay within 60 characters');
assert.ok(description && description[1].length <= 155, 'meta description should stay within 155 characters');
assert.ok(ogDescription && ogDescription[1].length <= 160, 'Open Graph description should stay concise');

for (const href of ['../', '../arrowout/', '../pikanews/', '../sarkari-sarthi/']) {
  assert.ok(page.includes('href="' + href + '"'), 'noscript should link to ' + href);
}

console.log('Crystal Quest SEO metadata and crawlable product links: PASS');

assert.equal([...page.matchAll(/<h1\b/gi)].length, 1, 'only the visible game title should be H1');
const schemas = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const game = schemas.find(schema => schema['@type'] === 'VideoGame');
assert.ok(game && game.publisher && game.publisher.logo === 'https://gogocompany.in/favicon.svg',
  'VideoGame publisher should include the GoGo Company logo');
assert.match(page, /twitter:title/);

const guide = fs.readFileSync(path.join(root, 'guide/index.html'), 'utf8');
assert.ok(guide.includes('<title>Crystal Quest Guide: Match-3 Tips, Gems &amp; Levels</title>'));
assert.ok(guide.includes('href="https://gogocompany.in/crystalquest/guide/"'));
assert.match(fs.readFileSync(path.join(root, "guide.html"), "utf8"), /noindex, follow/);
assert.equal([...guide.matchAll(/<h1\b/gi)].length, 1);
assert.match(guide, /Crystal Resonance/);
assert.match(guide, /The Guardian/);
assert.ok(page.includes('<a href="guide/">Read the full Crystal Quest match-3 guide</a>'),
  'in-game help should link directly to the canonical guide');
const strategy = fs.readFileSync(path.join(root, 'strategy.html'), 'utf8');
assert.ok(strategy.includes('rel="canonical" href="https://gogocompany.in/crystalquest/strategy.html"'));
assert.ok(strategy.includes('href="guide/"'), 'strategy guide should link to the canonical how-to-play page');
assert.ok(!strategy.includes('href="guide.html"'));
const strategySchemaMatch = strategy.match(/<script type="application\\/ld\\+json">([\\s\\S]*?)<\\/script>/);
assert.ok(strategySchemaMatch, 'strategy guide should expose structured data');
const strategySchema = JSON.parse(strategySchemaMatch[1]);
const strategyFaq = strategySchema['@graph'].find(node => node['@type'] === 'FAQPage');
const visibleStrategyFaq = [...strategy.matchAll(/<h3>([^<]+)<\\/h3>\\s*<p>([\\s\\S]*?)<\\/p>/g)]
  .map(([, question, answer]) => ({ question, answer: answer.replace(/<[^>]*>/g, '').replace(/\\s+/g, ' ').trim() }));
assert.deepEqual(strategyFaq.mainEntity.map(item => item.name), visibleStrategyFaq.map(item => item.question));
assert.deepEqual(strategyFaq.mainEntity.map(item => item.acceptedAnswer.text), visibleStrategyFaq.map(item => item.answer));

assert.ok(guide.includes('href="../strategy.html"'), 'how-to-play guide should link to the strategy guide');
const legacyGuide = fs.readFileSync(path.join(root, 'guide.html'), 'utf8');
assert.match(legacyGuide, /property="og:url" content="https:\/\/gogocompany\.in\/crystalquest\/guide\/"/);
assert.match(legacyGuide, /"url": "https:\/\/gogocompany\.in\/crystalquest\/guide\/"/);

assert.ok(page.includes('GTM-TH4NX8MH'), 'game page should load the shared GoGo analytics container');
