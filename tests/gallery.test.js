import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { siteContent } from '../js/content.js';
import { formatGalleryCounter, wrapGalleryIndex } from '../js/gallery.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const gallerySource = readFileSync(new URL('../js/gallery.js', import.meta.url), 'utf8');
const mainSource = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');

test('gallery navigation wraps in both directions and rejects invalid input', () => {
  assert.equal(wrapGalleryIndex(0, 15), 0);
  assert.equal(wrapGalleryIndex(14, 15), 14);
  assert.equal(wrapGalleryIndex(15, 15), 0);
  assert.equal(wrapGalleryIndex(16, 15), 1);
  assert.equal(wrapGalleryIndex(-1, 15), 14);
  assert.throws(() => wrapGalleryIndex(0, 0), RangeError);
  assert.throws(() => wrapGalleryIndex(0.5, 15), TypeError);
});

test('gallery counter uses central labels and wraps at both ends', () => {
  const labels = { photoLabel: 'Photo', ofLabel: 'of' };
  assert.equal(formatGalleryCounter(0, 15, labels), 'Photo 1 of 15');
  assert.equal(formatGalleryCounter(14, 15, labels), 'Photo 15 of 15');
  assert.equal(formatGalleryCounter(15, 15, labels), 'Photo 1 of 15');
  assert.equal(formatGalleryCounter(-1, 15, labels), 'Photo 15 of 15');
});

test('photo viewer has an accessible native dialog and named controls', () => {
  const dialog = html.match(/<dialog\b[^>]*data-photo-viewer[^>]*>/)?.[0] || '';
  assert.match(dialog, /id="photo-viewer"/);
  assert.match(dialog, /aria-modal="true"/);
  assert.match(dialog, /aria-labelledby="photo-viewer-title"/);
  assert.match(dialog, /aria-describedby="photo-viewer-caption"/);
  assert.match(html, /id="photo-viewer-title" data-content="gallery\.viewer\.title"/);
  assert.match(html, /id="photo-viewer-caption" data-viewer-caption/);
  assert.match(html, /data-viewer-count role="status" aria-live="polite" aria-atomic="true"/);
  for (const control of ['close', 'previous', 'next', 'image', 'caption', 'count']) {
    assert.equal((html.match(new RegExp(`data-viewer-${control}\\b`, 'g')) || []).length, 1, control);
  }
  Object.values(siteContent.gallery.viewer).forEach((label) => {
    assert.equal(typeof label, 'string');
    assert.ok(label.trim());
  });
});

test('photo viewer wires keyboard, focus restoration, scroll lock, and fallback', () => {
  const requiredSource = [
    "typeof dialog.showModal !== 'function'",
    'dialog.showModal()',
    "event.key === 'ArrowLeft'",
    "event.key === 'ArrowRight'",
    "dialog.addEventListener('cancel'",
    "dialog.addEventListener('close'",
    'activeTrigger?.focus()',
    "document.body.classList.add('photo-viewer-open')",
    "document.body.classList.remove('photo-viewer-open')",
    "trigger.setAttribute('aria-haspopup', 'dialog')",
    "trigger.setAttribute('aria-controls', 'photo-viewer')"
  ];
  requiredSource.forEach((token) => assert.ok(gallerySource.includes(token), token));
  assert.match(mainSource, /initializeGalleryViewer\(siteContent\.gallery\.viewer\)/);
});

test('photo viewer styles contain the image and adapt to mobile and contrast settings', () => {
  assert.match(css, /body\.photo-viewer-open\s*\{[^}]*overflow: hidden;/s);
  assert.match(css, /\.photo-viewer\s*\{[^}]*height: 100dvh;/s);
  assert.match(css, /\.photo-viewer-stage\s*\{[^}]*grid-template-rows: minmax\(0, 1fr\);/s);
  assert.match(css, /\.photo-viewer-image\s*\{[^}]*max-height: 100%;[^}]*object-fit: contain;/s);
  assert.match(css, /@media \(max-width: 560px\)\s*\{[\s\S]*?\.photo-viewer-nav\s*\{[^}]*width: 100%;/s);
  assert.match(css, /@media \(prefers-contrast: more\)[\s\S]*?\.photo-viewer-close/s);
  assert.match(css, /@media \(forced-colors: active\)[\s\S]*?\.photo-viewer::backdrop/s);
});
