import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOWCASE } from '../src/showcase.js';
import { CATEGORY_IDS } from '../src/validate.js';

test('the catalogue is not empty', () => {
  assert.ok(SHOWCASE.length > 0);
});

test('every piece has a unique slug and SKU', () => {
  const slugs = new Set(SHOWCASE.map((piece) => piece.slug));
  const skus = new Set(SHOWCASE.map((piece) => piece.sku));
  assert.equal(slugs.size, SHOWCASE.length);
  assert.equal(skus.size, SHOWCASE.length);
});

test('a piece is published exactly when it has a price', () => {
  for (const piece of SHOWCASE) {
    assert.equal(piece.status === 'published', piece.price > 0, piece.name_en);
  }
});

test('every published piece belongs to a known category', () => {
  for (const piece of SHOWCASE.filter((entry) => entry.status === 'published')) {
    assert.ok(CATEGORY_IDS.includes(piece.category), piece.name_en + ': ' + piece.category);
  }
});

test('no storage piece is published', () => {
  const live = SHOWCASE.filter((piece) => piece.status === 'published' && piece.category === 'storage');
  assert.deepEqual(live, []);
});

test('every piece points at a gallery photo', () => {
  for (const piece of SHOWCASE) {
    assert.match(piece.image, /^\/assets\/img\/gallery\/[a-z0-9-]+-lux4-960\.webp$/, piece.name_en);
  }
});
