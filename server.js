'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const DEFAULT_PORT = 3000;
const DEFAULT_HOST = '127.0.0.1';

const MIME_TYPES = Object.freeze({
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
});

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

class RequestPathResolver {
  constructor(rootDirectory) {
    this.rootDirectory = path.resolve(rootDirectory);
  }

  resolve(rawUrl, host = 'localhost') {
    let pathname;

    try {
      const requestUrl = new URL(rawUrl, `http://${host}`);
      pathname = decodeURIComponent(requestUrl.pathname);
    } catch {
      throw new HttpError(400, 'Некорректный адрес');
    }

    const requestedPath = pathname.endsWith('/')
      ? `${pathname}index.html`
      : pathname;
    const absolutePath = path.resolve(
      this.rootDirectory,
      requestedPath.replace(/^[/\\]+/, '')
    );
    const relativePath = path.relative(this.rootDirectory, absolutePath);

    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
      throw new HttpError(403, 'Доступ запрещён');
    }

    return absolutePath;
  }
}

class StaticSiteServer {
  constructor({ rootDirectory = __dirname, host = DEFAULT_HOST, port = DEFAULT_PORT } = {}) {
    this.rootDirectory = path.resolve(rootDirectory);
    this.host = host;
    this.port = port;
    this.pathResolver = new RequestPathResolver(this.rootDirectory);
    this.server = http.createServer(this.handle.bind(this));
  }

  async handle(request, response) {
    const pathname = this.getPathname(request.url);

    if (pathname === '/api/contact') {
      if (request.method !== 'POST') {
        this.send(response, 405, 'Метод не поддерживается', 'text/plain; charset=utf-8', request.method, {
          Allow: 'POST'
        });
        return;
      }
      await this.handleContact(request, response);
      return;
    }

    if (!['GET', 'HEAD'].includes(request.method)) {
      this.send(response, 405, 'Метод не поддерживается', 'text/plain; charset=utf-8', request.method, {
        Allow: 'GET, HEAD'
      });
      return;
    }

    if (pathname === '/equipment' || pathname === '/equipment/') {
      this.send(response, 301, '', 'text/plain; charset=utf-8', request.method, {
        Location: '/equipment.html'
      });
      return;
    }

    try {
      const filePath = this.pathResolver.resolve(request.url, request.headers.host);
      const content = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const extraMime = ext === '.txt'
        ? 'text/plain; charset=utf-8'
        : ext === '.xml'
          ? 'application/xml; charset=utf-8'
          : 'application/octet-stream';
      const contentType = MIME_TYPES[ext] || extraMime;
      const cacheControl = ['.html', '.css', '.js'].includes(ext) ? 'no-cache' : 'public, max-age=86400';
      this.send(response, 200, content, contentType, request.method, {
        'Cache-Control': cacheControl
      });
    } catch (error) {
      await this.handleError(error, request, response);
    }
  }

  getPathname(rawUrl = '/') {
    try {
      return new URL(rawUrl, 'http://localhost').pathname;
    } catch {
      return '/';
    }
  }

  async handleContact(request, response) {
    try {
      const rawBody = await this.readJsonBody(request, 16 * 1024);
      const payload = JSON.parse(rawBody || '{}');
      const name = String(payload.name || '').trim();
      const phone = String(payload.phone || '').trim();
      const message = String(payload.message || '').trim();
      const context = String(payload.context || '').trim();
      const consent = payload.consent === true || payload.consent === 'true' || payload.consent === 'on';

      if (name.length < 2) {
        this.sendJson(response, 400, { ok: false, error: 'Укажите имя (минимум 2 символа).' });
        return;
      }
      if (phone.replace(/\D/g, '').length < 7) {
        this.sendJson(response, 400, { ok: false, error: 'Укажите корректный номер телефона.' });
        return;
      }
      if (!consent) {
        this.sendJson(response, 400, { ok: false, error: 'Необходимо согласие на обработку персональных данных.' });
        return;
      }

      if (!Array.isArray(this.submissions)) {
        this.submissions = [];
      }
      this.submissions.push({
        name,
        phone,
        message,
        context,
        receivedAt: new Date().toISOString()
      });

      this.sendJson(response, 200, {
        ok: true,
        message: 'Заявка принята. Инженер свяжется с вами в ближайшее время.'
      });
    } catch (error) {
      const status = error?.statusCode || 400;
      const message = status === 413
        ? 'Превышен допустимый размер запроса.'
        : 'Некорректный формат данных заявки.';
      this.sendJson(response, status, { ok: false, error: message });
    }
  }

  readJsonBody(request, maxBytes) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let size = 0;

      request.on('data', chunk => {
        size += chunk.length;
        if (size > maxBytes) {
          const err = new Error('Payload Too Large');
          err.statusCode = 413;
          reject(err);
          request.destroy();
          return;
        }
        chunks.push(chunk);
      });

      request.on('end', () => {
        resolve(Buffer.concat(chunks).toString('utf8'));
      });

      request.on('error', reject);
    });
  }

  sendJson(response, statusCode, data) {
    this.send(response, statusCode, JSON.stringify(data), 'application/json; charset=utf-8', 'POST', {
      'Cache-Control': 'no-store'
    });
  }

  async handleError(error, request, response) {
    if (error instanceof HttpError) {
      this.send(response, error.statusCode, error.message, 'text/plain; charset=utf-8', request.method);
      return;
    }

    if (error.code === 'ENOENT' || error.code === 'EISDIR') {
      try {
        const notFoundPage = await fs.readFile(path.join(this.rootDirectory, '404.html'));
        this.send(response, 404, notFoundPage, MIME_TYPES['.html'], request.method);
      } catch {
        this.send(response, 404, '404 — Страница не найдена', 'text/plain; charset=utf-8', request.method);
      }
      return;
    }

    console.error(error);
    this.send(response, 500, 'Ошибка сервера', 'text/plain; charset=utf-8', request.method);
  }

  send(response, statusCode, content, contentType, method, additionalHeaders = {}) {
    const body = Buffer.isBuffer(content) ? content : Buffer.from(content);
    response.writeHead(statusCode, {
      'Content-Type': contentType,
      'Content-Length': body.length,
      'X-Content-Type-Options': 'nosniff',
      ...additionalHeaders
    });
    response.end(method === 'HEAD' ? undefined : body);
  }

  start() {
    this.server.listen(this.port, this.host, () => {
      console.log(`Сервер запущен: http://${this.host}:${this.port}/`);
      console.log('Нажмите Ctrl+C для остановки');
    });
    return this.server;
  }
}

function readPort(value) {
  const port = Number.parseInt(value || '', 10);
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : DEFAULT_PORT;
}

if (require.main === module) {
  new StaticSiteServer({
    host: process.env.HOST || DEFAULT_HOST,
    port: readPort(process.env.PORT)
  }).start();
}

module.exports = { HttpError, RequestPathResolver, StaticSiteServer, readPort };
