import test from 'node:test';
import assert from 'node:assert/strict';
import * as auth from '../src/auth.js';

const httpsRequest = new Request('https://finefurniture.com.et/api/auth/login');
const httpRequest = new Request('http://localhost:8787/api/auth/login');

test('email normalisation and validation', () => {
  assert.equal(auth.normaliseEmail('  Name@Example.COM '), 'name@example.com');
  assert.equal(auth.validEmail('name@example.com'), true);
  assert.equal(auth.validEmail('name@example'), false);
  assert.equal(auth.validEmail(''), false);
});

test('password rules reject short, long and repetitive passwords', () => {
  assert.match(auth.passwordProblem('short'), /8 characters/);
  assert.match(auth.passwordProblem('a'.repeat(201)), /200 characters/);
  assert.match(auth.passwordProblem('aaaaaaaa'), /repetitive/);
  assert.equal(auth.passwordProblem('correct horse battery'), '');
});

test('safeNext only allows same-site paths', () => {
  assert.equal(auth.safeNext('/account'), '/account');
  assert.equal(auth.safeNext('/shop?cat=sofas'), '/shop?cat=sofas');
  assert.equal(auth.safeNext('https://evil.example'), '');
  assert.equal(auth.safeNext('//evil.example'), '');
  assert.equal(auth.safeNext('/\\evil.example'), '');
  assert.equal(auth.safeNext('/admin'), '');
  assert.equal(auth.safeNext('/api/auth/me'), '');
});

test('safeEqual compares values in constant time', () => {
  assert.equal(auth.safeEqual('abc', 'abc'), true);
  assert.equal(auth.safeEqual('abc', 'abd'), false);
  assert.equal(auth.safeEqual('abc', 'abcd'), false);
  assert.equal(auth.safeEqual('', ''), true);
});

test('parseCookies reads the cookie header', () => {
  const request = new Request('https://example.com/', { headers: { cookie: 'ff_user=abc; ff_oauth=state.1' } });
  assert.deepEqual(auth.parseCookies(request), { ff_user: 'abc', ff_oauth: 'state.1' });
  assert.deepEqual(auth.parseCookies(new Request('https://example.com/')), {});
});

test('session cookies are HttpOnly, scoped to the site and Secure on https', () => {
  const user = auth.userCookie(httpsRequest, 'token123');
  assert.match(user, /^ff_user=token123; Path=\/; HttpOnly; SameSite=Lax; Max-Age=2592000; Secure$/);

  const owner = auth.sessionCookie(httpsRequest, 'token123');
  assert.match(owner, /^ff_admin=token123; Path=\/; HttpOnly; SameSite=Strict; Max-Age=604800; Secure$/);

  const oauth = auth.oauthCookie(httpsRequest, 'state.next');
  assert.match(oauth, /^ff_oauth=state\.next; Path=\/; HttpOnly; SameSite=Lax; Max-Age=600; Secure$/);

  const local = auth.userCookie(httpRequest, 'token123');
  assert.ok(!local.includes('Secure'));
});

test('an empty cookie value clears the cookie', () => {
  assert.match(auth.userCookie(httpsRequest, ''), /^ff_user=; Path=\/; HttpOnly; SameSite=Lax; Max-Age=0; Secure$/);
  assert.match(auth.sessionCookie(httpsRequest, ''), /Max-Age=0/);
  assert.match(auth.oauthCookie(httpsRequest, ''), /Max-Age=0/);
});

test('random tokens are URL-safe and unique', () => {
  const a = auth.randomToken();
  const b = auth.randomToken();
  assert.equal(a.length, 43);
  assert.match(a, /^[A-Za-z0-9_-]+$/);
  assert.notEqual(a, b);
});

test('sha256 returns the known digest', async () => {
  assert.equal(await auth.sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('passwords hash with a random salt and verify', async () => {
  const first = await auth.hashPassword('correct horse battery');
  const second = await auth.hashPassword('correct horse battery');
  assert.notEqual(first.salt, second.salt);
  assert.notEqual(first.hash, second.hash);

  const row = { password_hash: first.hash, password_salt: first.salt, iterations: first.iterations };
  assert.equal(await auth.verifyPassword('correct horse battery', row), true);
  assert.equal(await auth.verifyPassword('wrong password', row), false);
  assert.equal(await auth.verifyPassword('anything', null), false);
});
