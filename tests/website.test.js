import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BOOKING_EMAIL } from '../js/booking.js';
import { siteContent } from '../js/content.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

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
  const references = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((reference) => !reference.startsWith('#') && !reference.startsWith('mailto:') && !reference.startsWith('http'));

  assert.ok(references.length > 0);
  references.forEach((reference) => {
    assert.ok(existsSync(new URL(`../${reference}`, import.meta.url)), `Missing local file: ${reference}`);
  });
});

test('uses the uploaded logo and extracted brand text', () => {
  const logoReferences = html.match(/assets\/rooster-logo\.png/g) || [];

  assert.ok(logoReferences.length >= 3);
  assert.ok(existsSync(new URL('../assets/rooster-logo.png', import.meta.url)));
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

test('images have alternative text and form labels resolve', () => {
  const images = html.match(/<img\b[^>]*>/g) || [];
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const labels = [...html.matchAll(/<label for="([^"]+)"/g)].map((match) => match[1]);

  assert.ok(images.length >= 3);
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
