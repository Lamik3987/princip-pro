'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const test = require('node:test');
const { HttpError, RequestPathResolver, StaticSiteServer, readPort } = require('../server');

const rootDirectory = path.resolve(__dirname, '..');

function request(server, requestPath, method = 'GET') {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: requestPath, method }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({
        body: Buffer.concat(chunks).toString('utf8'),
        headers: response.headers,
        statusCode: response.statusCode
      }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('RequestPathResolver maps the root URL to index.html', () => {
  const resolver = new RequestPathResolver(rootDirectory);
  assert.equal(resolver.resolve('/'), path.join(rootDirectory, 'index.html'));
});

test('RequestPathResolver blocks encoded path traversal', () => {
  const resolver = new RequestPathResolver(rootDirectory);
  assert.throws(() => resolver.resolve('/%2e%2e%2fsecret.txt'), error => {
    assert.ok(error instanceof HttpError);
    return error.statusCode === 403;
  });
});

test('readPort accepts valid ports and rejects invalid values', () => {
  assert.equal(readPort('8080'), 8080);
  assert.equal(readPort('0'), 3000);
  assert.equal(readPort('invalid'), 3000);
});

test('StaticSiteServer serves GET, HEAD, 404 and 405 responses', async t => {
  const site = new StaticSiteServer({ rootDirectory, host: '127.0.0.1', port: 0 });
  await new Promise(resolve => site.server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => site.server.close(resolve)));

  const home = await request(site.server, '/');
  assert.equal(home.statusCode, 200);
  assert.match(home.headers['content-type'], /^text\/html/);
  assert.match(home.body, /<title>Принцип‑Про/);

  const head = await request(site.server, '/css/home.css', 'HEAD');
  assert.equal(head.statusCode, 200);
  assert.equal(head.body, '');
  assert.ok(Number(head.headers['content-length']) > 0);

  const missing = await request(site.server, '/missing-page');
  assert.equal(missing.statusCode, 404);
  assert.match(missing.body, /Страница не найдена/);

  const unsupported = await request(site.server, '/', 'POST');
  assert.equal(unsupported.statusCode, 405);
  assert.equal(unsupported.headers.allow, 'GET, HEAD');

  const equipmentDir = await request(site.server, '/equipment/');
  assert.equal(equipmentDir.statusCode, 301);
  assert.equal(equipmentDir.headers.location, '/equipment.html');
});

test('StaticSiteServer handles POST /api/contact validation and storage', async t => {
  const site = new StaticSiteServer({ rootDirectory, host: '127.0.0.1', port: 0 });
  await new Promise(resolve => site.server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => site.server.close(resolve)));

  const baseUrl = `http://127.0.0.1:${site.server.address().port}`;

  const badMethod = await fetch(`${baseUrl}/api/contact`, { method: 'GET' });
  assert.equal(badMethod.status, 405);
  assert.equal(badMethod.headers.get('allow'), 'POST');

  const noConsent = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Иван', phone: '+7 (918) 123-45-67', consent: false })
  });
  assert.equal(noConsent.status, 400);
  const noConsentData = await noConsent.json();
  assert.equal(noConsentData.ok, false);

  const okResponse = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Иван Петров',
      phone: '+7 (918) 123-45-67',
      message: 'Нужна станция обезжелезивания на 15 м³/ч',
      context: 'Оборудование: Станция обезжелезивания',
      consent: true
    })
  });
  assert.equal(okResponse.status, 200);
  const okData = await okResponse.json();
  assert.equal(okData.ok, true);
  assert.equal(site.submissions.length, 1);
  assert.equal(site.submissions[0].name, 'Иван Петров');
});
