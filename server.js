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
    if (!['GET', 'HEAD'].includes(request.method)) {
      this.send(response, 405, 'Метод не поддерживается', 'text/plain; charset=utf-8', request.method, {
        Allow: 'GET, HEAD'
      });
      return;
    }

    try {
      const filePath = this.pathResolver.resolve(request.url, request.headers.host);
      const content = await fs.readFile(filePath);
      const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
      this.send(response, 200, content, contentType, request.method);
    } catch (error) {
      await this.handleError(error, request, response);
    }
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
