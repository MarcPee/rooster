import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BOOKING_EMAIL } from '../js/booking.js';
import { siteContent } from '../js/content.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const favicon = readFileSync(new URL('../assets/favicon.svg', import.meta.url), 'utf8');
const contentSource = readFileSync(new URL('../js/content.js', import.meta.url), 'utf8');

function getContentValue(path) {
  return path.split('.').reduce((value, key) => value?.[key], siteContent);
}

test('has one main landmark, one h1, and a named navigation', () => {
  assert.equal((html.match(/<main\b/g) || []).length, 1);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /<nav[^>]*aria-label="Main navigation"/);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<meta name="viewport"/);
});

test('all fragment links resolve to unique IDs', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const fragments = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);

  assert.equal(new Set(ids).size, ids.length, 'IDs must be unique');
  fragments.forEach((fragment) => assert.ok(ids.includes(fragment), `Missing fragment target: ${fragment}`));
  assert.doesNotMatch(html, /href="#"/);
});

test('all local scripts, styles, and images exist', () => {
  const references = [...html.matchAll(/\s(?:src|href)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((reference) => !reference.startsWith('#') && !reference.startsWith('mailto:') && !reference.startsWith('http'));

  assert.ok(references.length > 0);
  references.forEach((reference) => {
    assert.ok(existsSync(new URL(`../${reference}`, import.meta.url)), `Missing local file: ${reference}`);
  });
});

test('keeps the uploaded logo in the header, hero, and footer', () => {
  const logoReferences = html.match(/assets\/rooster-logo\.png/g) || [];

  assert.ok(logoReferences.length >= 3);
  assert.ok(existsSync(new URL('../assets/rooster-logo.png', import.meta.url)));
  assert.match(html, /class="hero-logo"/);
  assert.doesNotMatch(html, /hero-art/);
  assert.equal(siteContent.brand.name, 'ROOSTER');
  assert.equal(siteContent.brand.tagline, 'BLUES & ROCK');
});

test('every content and alternative-text binding resolves to nonempty text', () => {
  const bindings = [...html.matchAll(/data-content="([^"]+)"/g)].map((match) => match[1]);
  const altBindings = [...html.matchAll(/data-content-alt="([^"]+)"/g)].map((match) => match[1]);

  assert.ok(bindings.length >= 30);
  assert.ok(altBindings.length >= 1);
  [...bindings, ...altBindings].forEach((path) => {
    const value = getContentValue(path);
    assert.equal(typeof value, 'string', `Missing content: ${path}`);
    assert.ok(value.trim(), `Empty content: ${path}`);
  });
});

test('includes the proofread Dutch band story without the duplicate band label', () => {
  const story = siteContent.bandStory;
  const paragraphs = [story.intro, story.paragraph1, story.paragraph2, story.paragraph3, story.paragraph4, story.paragraph5];

  assert.match(html, /<article class="band-story" lang="nl" aria-labelledby="band-story-title"/);
  assert.doesNotMatch(html, /01 \/ The band/);
  assert.match(html, /<p class="eyebrow">De band<\/p>/);
  assert.equal(story.title, 'Rooster Blues & Rock Band');
  assert.equal(story.label, 'Beschrijving');
  assert.equal(paragraphs.length, 6);
  assert.ok(paragraphs.every((paragraph) => paragraph.trim().length > 0));
  assert.equal(paragraphs[0], 'Rooster – Blues & Rock Band');
  assert.match(paragraphs[1], /^Maak kennis met Rooster:/);
  assert.match(paragraphs[2], /authentiek geluid/);
  assert.match(paragraphs[2], /recht in je ziel raakt\.$/);
  assert.match(paragraphs[3], /frisse en eigenzinnige draai\.$/);
  assert.match(paragraphs[4], /doorgewinterde bluesfan/);
  assert.match(paragraphs[4], /niet stil blijven staan\.$/);
  assert.match(paragraphs[5], /wild muzikaal avontuur\.$/);
  assert.doesNotMatch(contentSource, /authentieke sound|onweerstaanbare hooks|die-hard bluesfan|eigen twist/);
  for (let index = 1; index <= 5; index += 1) {
    assert.match(html, new RegExp(`data-content="bandStory\\.paragraph${index}"`));
  }
  assert.match(css, /\.band-story\s*\{[^}]*grid-column: 1 \/ -1;/s);
});

test('content-driven source links resolve and open safely', () => {
  const bindings = [...html.matchAll(/data-content-href="([^"]+)"/g)].map((match) => match[1]);
  const links = html.match(/<a\b[^>]*data-content-href[^>]*>/g) || [];

  assert.ok(bindings.length >= 3);
  assert.equal(links.length, bindings.length);
  bindings.forEach((path) => {
    const value = getContentValue(path);
    assert.equal(typeof value, 'string', `Missing link content: ${path}`);
    assert.match(value, /^https:\/\//, `Unsafe link content: ${path}`);
  });
  links.forEach((link) => {
    assert.match(link, /target="_blank"/);
    assert.match(link, /rel="noopener noreferrer"/);
  });
});

test('unconfirmed phone details and event years are not published', () => {
  const phonePattern = /\+31\s*6\s*\d{8}|06\s*\d{8}/;
  assert.doesNotMatch(html, phonePattern);
  assert.doesNotMatch(contentSource, phonePattern);
  assert.match(siteContent.shows.events.heerlen.details, /year not listed/);
  assert.match(siteContent.shows.events.burcht.details, /year not listed/);
  assert.match(siteContent.shows.status, /years to confirm/);
});

test('images have alternative text and form labels resolve', () => {
  const images = html.match(/<img\b[^>]*>/g) || [];
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const labels = [...html.matchAll(/<label for="([^"]+)"/g)].map((match) => match[1]);

  assert.ok(images.length >= 4);
  images.forEach((image) => assert.match(image, /\balt="[^"]*"/));
  assert.ok(labels.length >= 4);
  labels.forEach((label) => assert.ok(ids.has(label), `Missing field: ${label}`));
});

test('booking links use the configured demo inbox', () => {
  assert.ok(html.includes(`mailto:${BOOKING_EMAIL}`));
  assert.ok(html.includes(BOOKING_EMAIL));
  assert.match(html, /Demo inbox: replace/);
});

test('project has no runtime package dependencies', () => {
  assert.equal(packageJson.private, true);
  assert.equal(packageJson.dependencies, undefined);
  assert.equal(packageJson.devDependencies, undefined);
  assert.ok(packageJson.scripts.test);
  assert.ok(packageJson.scripts.dev.includes('127.0.0.1'));
});

test('includes mobile breakpoints and reduced-motion support', () => {
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /@media \(max-width: 560px\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.skip-link:focus/);
  assert.match(css, /:focus-visible/);
});

test('uses whiskey-label typography, animated full-site smoke, and the hero logo', () => {
  for (const token of ['--ink: #0b0907', '--cream: #c9b8a2', '--muted: #9b8870', '--denim: #211811', '--electric: #b07a42', '--amber: #b58a4a', '--crimson: #6f1d24']) {
    assert.ok(css.includes(token), token);
  }
  assert.match(css, /Alfa Slab One/);
  assert.match(css, /Special Elite/);
  assert.match(css, /Roboto Slab/);
  assert.doesNotMatch(css, /Anton|Barlow Condensed|DM Sans|Oswald|--orange|--rust|--sage/);
  assert.match(html, /<meta name="theme-color" content="#0b0907">/);
  assert.match(html, /sound-card sound-card-denim/);
  assert.match(html, /class="manifesto-caption"/);

  const photoReferences = html.match(/assets\/blues-rock-guitar\.jpg/g) || [];
  assert.ok(photoReferences.length >= 1);
  assert.ok(existsSync(new URL('../assets/blues-rock-guitar.jpg', import.meta.url)));
  assert.match(html, /class="hero-photo"/);
  assert.match(css, /\.hero-photo\s*\{[^}]*inset: 0;[^}]*width: 100%;/s);
  assert.match(css, /body::after\s*\{[^}]*position: fixed;[^}]*url\('assets\/blues-rock-guitar\.jpg'\)[^}]*opacity: 0\.34;[^}]*animation: smoke-drift/s);
  assert.match(css, /@keyframes smoke-drift/);
  assert.match(css, /\.hero-logo\s*\{[^}]*grid-column: 2;[^}]*grid-row: 1;/s);
  assert.doesNotMatch(html, /guitar-silhouette|hero-art|manifesto-guitar/);
  assert.doesNotMatch(css, /guitar-silhouette|hero-art|hero-stamp|manifesto-guitar|manifesto img/);
  assert.doesNotMatch(favicon, /<path|<circle|#F5B301|#B3252B|#F5EFE0/);
  assert.match(favicon, /#C9B8A2/);
  assert.match(favicon, />R<\/text>/);
  assert.equal(siteContent.photo.credit, 'Photo: Andre Moura / Pexels');
  assert.match(html, /data-content="photo.credit"/);
});

test('key text color pairs meet WCAG AA contrast', () => {
  function luminance(color) {
    const channels = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16) / 255);
    const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }

  function contrast(foreground, background) {
    const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (lighter + 0.05) / (darker + 0.05);
  }

  const pairs = [
    ['parchment on ink', '#c9b8a2', '#0b0907'],
    ['muted on ink', '#9b8870', '#0b0907'],
    ['muted on surface', '#9b8870', '#17110d'],
    ['muted on charcoal', '#9b8870', '#211811'],
    ['muted on crimson-dark', '#9b8870', '#3d1215'],
    ['amber on ink', '#b58a4a', '#0b0907'],
    ['copper on ink', '#b07a42', '#0b0907'],
    ['copper on surface', '#b07a42', '#17110d'],
    ['copper on charcoal', '#b07a42', '#211811'],
    ['parchment on charcoal', '#c9b8a2', '#211811'],
    ['dim parchment on charcoal', '#a99882', '#211811'],
    ['whiskey light on charcoal', '#c09a5b', '#211811'],
    ['parchment on crimson', '#c9b8a2', '#6f1d24'],
    ['parchment on crimson-dark', '#c9b8a2', '#3d1215'],
    ['whiskey light on crimson-dark', '#c09a5b', '#3d1215'],
    ['ink on ash', '#0b0907', '#b8a58e']
  ];

  pairs.forEach(([name, foreground, background]) => {
    assert.ok(contrast(foreground, background) >= 4.5, `${name} has insufficient contrast`);
  });
});
