import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ApiError,
  CATEGORY_IDS,
  decimal,
  httpUrl,
  imageSource,
  integer,
  jsonArray,
  oneOf,
  readJson,
  slugify,
  text,
} from '../src/validate.js';

const isApiError = (status) => (error) => error instanceof ApiError && error.status === status;

test('text trims, enforces required and rejects non-strings', () => {
  assert.equal(text('  oak  ', { field: 'name' }), 'oak');
  assert.equal(text(undefined, { field: 'name' }), '');
  assert.throws(() => text('', { field: 'name', required: true }), isApiError(422));
  assert.throws(() => text('x'.repeat(11), { field: 'name', max: 10 }), isApiError(422));
  assert.throws(() => text(42, { field: 'name' }), isApiError(422));
});

test('integer parses formatted numbers and rejects out-of-range values', () => {
  assert.equal(integer('1,200', { field: 'price' }), 1200);
  assert.equal(integer('', { field: 'price' }), null);
  assert.throws(() => integer('', { field: 'price', required: true }), isApiError(422));
  assert.throws(() => integer('abc', { field: 'price' }), isApiError(422));
  assert.throws(() => integer(6, { field: 'rating', min: 0, max: 5 }), isApiError(422));
});

test('decimal rounds to two places and returns null when empty', () => {
  assert.equal(decimal('4.567', { field: 'rating', max: 5 }), 4.57);
  assert.equal(decimal('', { field: 'rating' }), null);
  assert.throws(() => decimal('9', { field: 'rating', max: 5 }), isApiError(422));
});

test('oneOf only accepts listed values', () => {
  assert.equal(oneOf('draft', ['draft', 'published'], { field: 'status' }), 'draft');
  assert.equal(oneOf('', ['draft', 'published'], { field: 'status', fallback: 'draft' }), 'draft');
  assert.throws(() => oneOf('deleted', ['draft', 'published'], { field: 'status' }), isApiError(422));
  assert.throws(() => oneOf('', ['draft'], { field: 'status', required: true }), isApiError(422));
});

test('slugify builds URL-safe slugs and rejects unusable input', () => {
  assert.equal(slugify('Cream Showroom Sofa Set'), 'cream-showroom-sofa-set');
  assert.equal(slugify('  Oak & Walnut  Table  '), 'oak-walnut-table');
  assert.throws(() => slugify('a'), isApiError(422));
  assert.throws(() => slugify('!!!'), isApiError(422));
});

test('httpUrl accepts only full https addresses', () => {
  assert.equal(httpUrl('https://example.com/a', 'link'), 'https://example.com/a');
  assert.equal(httpUrl('', 'link'), null);
  assert.throws(() => httpUrl('http://example.com', 'link'), isApiError(422));
  assert.throws(() => httpUrl('not a url', 'link'), isApiError(422));
});

test('imageSource accepts uploaded media paths and https addresses', () => {
  assert.equal(imageSource('/media/products/abcdefgh.jpg', 'image'), '/media/products/abcdefgh.jpg');
  assert.equal(imageSource('https://cdn.example.com/a.webp', 'image'), 'https://cdn.example.com/a.webp');
  assert.equal(imageSource('', 'image'), null);
  assert.throws(() => imageSource('/etc/passwd', 'image'), isApiError(422));
});

test('jsonArray parses JSON strings and applies the item mapper', () => {
  assert.deepEqual(jsonArray('[1,2]', { field: 'list' }), [1, 2]);
  assert.deepEqual(jsonArray([1, 2], { field: 'list', item: (n) => n * 2 }), [2, 4]);
  assert.throws(() => jsonArray('{"a":1}', { field: 'list' }), isApiError(422));
  assert.throws(() => jsonArray([1, 2, 3], { field: 'list', max: 2 }), isApiError(422));
});

test('readJson requires a JSON object and enforces the size limit', async () => {
  const post = (body, type = 'application/json') =>
    new Request('https://example.com/api', { method: 'POST', headers: { 'content-type': type }, body });

  assert.deepEqual(await readJson(post('{"a":1}')), { a: 1 });
  await assert.rejects(async () => readJson(post('{"a":1}', 'text/plain')), isApiError(415));
  await assert.rejects(async () => readJson(post('not json')), isApiError(400));
  await assert.rejects(async () => readJson(post('[1,2]')), isApiError(400));
  await assert.rejects(async () => readJson(post('{"a":"' + 'x'.repeat(100) + '"}'), 32), isApiError(413));
});

test('the removed storage category is no longer accepted', () => {
  assert.ok(!CATEGORY_IDS.includes('storage'));
  assert.ok(CATEGORY_IDS.includes('sofas'));
});
