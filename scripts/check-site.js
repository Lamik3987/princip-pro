'use strict';

const fs = require('node:fs');
const path = require('node:path');

class SiteAuditor {
  constructor(rootDirectory) {
    this.rootDirectory = path.resolve(rootDirectory);
    this.errors = [];
    this.files = this.collectFiles(this.rootDirectory);
    this.htmlFiles = this.files.filter(file => file.endsWith('.html'));
    this.sourceFiles = this.files.filter(file => /\.(?:css|html|js)$/i.test(file));
  }

  collectFiles(directory) {
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
      if (['.git', 'node_modules'].includes(entry.name)) return [];
      const entryPath = path.join(directory, entry.name);
      return entry.isDirectory() ? this.collectFiles(entryPath) : [entryPath];
    });
  }

  run() {
    this.htmlFiles.forEach(file => this.auditHtml(file));
    this.auditOrphanImages();

    if (this.errors.length > 0) {
      this.errors.forEach(error => console.error(`- ${error}`));
      console.error(`\nПроверка не пройдена: ошибок — ${this.errors.length}.`);
      process.exitCode = 1;
      return;
    }

    console.log(`Проверено HTML-страниц: ${this.htmlFiles.length}. Ошибок не найдено.`);
  }

  auditHtml(file) {
    const html = fs.readFileSync(file, 'utf8');
    const displayPath = this.relative(file);

    this.requirePattern(html, /<html\b[^>]*\blang="ru"/i, displayPath, 'не указан lang="ru"');
    this.requirePattern(html, /<title>[^<]+<\/title>/i, displayPath, 'отсутствует непустой title');
    this.requirePattern(html, /<meta\s+name="description"\s+content="[^"]+"/i, displayPath, 'отсутствует meta description');
    this.requirePattern(html, /<main\b/i, displayPath, 'отсутствует семантический тег <main>');
    this.requirePattern(html, /<link\b[^>]*rel="icon"/i, displayPath, 'отсутствует иконка rel="icon"');
    this.requirePattern(html, /<h1\b/i, displayPath, 'отсутствует заголовок h1');
    if (/\bfa-file-certificate\b/i.test(html)) {
      this.errors.push(`${displayPath}: использована Pro-иконка Font Awesome fa-file-certificate`);
    }
    if (/\b(?:href|src)=""/i.test(html)) {
      this.errors.push(`${displayPath}: найден пустой атрибут href или src`);
    }

    this.auditDuplicateIds(html, displayPath);
    this.auditLocalReferences(html, file, displayPath);
    this.auditImages(html, displayPath);
    this.auditIframes(html, displayPath);
  }

  requirePattern(content, pattern, file, message) {
    if (!pattern.test(content)) this.errors.push(`${file}: ${message}`);
  }

  auditDuplicateIds(html, displayPath) {
    const ids = [...html.matchAll(/\bid="([^"]+)"/gi)].map(match => match[1]);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    [...new Set(duplicates)].forEach(id => {
      this.errors.push(`${displayPath}: повторяется id="${id}"`);
    });
  }

  auditLocalReferences(html, file, displayPath) {
    for (const match of html.matchAll(/\b(?:href|src)="([^"]*)"/gi)) {
      const reference = match[1].trim();
      if (!reference || /^(?:https?:|mailto:|tel:|data:)/i.test(reference)) continue;

      if (reference.startsWith('#')) {
        const id = reference.slice(1);
        if (id && !new RegExp(`\\bid=["']${this.escapeRegExp(id)}["']`).test(html)) {
          this.errors.push(`${displayPath}: якорь ${reference} не найден`);
        }
        continue;
      }

      if (displayPath === '404.html' && !reference.startsWith('/')) {
        this.errors.push(`${displayPath}: локальная ссылка должна начинаться с "/" (${reference})`);
      }

      const cleanReference = reference.split(/[?#]/)[0];
      const decoded = decodeURIComponent(cleanReference);
      const target = decoded.startsWith('/')
        ? path.resolve(this.rootDirectory, decoded.slice(1))
        : path.resolve(path.dirname(file), decoded);
      if (!fs.existsSync(target)) {
        this.errors.push(`${displayPath}: не найден локальный ресурс ${reference}`);
      }
    }
  }

  auditImages(html, displayPath) {
    for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
      if (!/\balt="[^"]*"/i.test(match[0])) {
        this.errors.push(`${displayPath}: у изображения отсутствует alt`);
      }
    }
  }

  auditIframes(html, displayPath) {
    for (const match of html.matchAll(/<iframe\b[^>]*>/gi)) {
      if (!/\btitle="[^"]+"/i.test(match[0])) {
        this.errors.push(`${displayPath}: у iframe отсутствует title`);
      }
    }
  }

  auditOrphanImages() {
    const source = this.sourceFiles.map(file => fs.readFileSync(file, 'utf8')).join('\n');
    const imageRoot = path.join(this.rootDirectory, 'images');
    const imageFiles = this.files.filter(file => file.startsWith(`${imageRoot}${path.sep}`));

    imageFiles.forEach(file => {
      const relativeImagePath = this.relative(file).replaceAll('\\', '/');
      if (!source.includes(relativeImagePath)) {
        this.errors.push(`${relativeImagePath}: изображение нигде не используется`);
      }
    });
  }

  relative(file) {
    return path.relative(this.rootDirectory, file);
  }

  escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

new SiteAuditor(path.join(__dirname, '..')).run();
