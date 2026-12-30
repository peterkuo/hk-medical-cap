import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const sha256 = text => "'sha256-" + createHash('sha256').update(text, 'utf8').digest('base64') + "'";

// Package the original markup, never a visitor's live data or preferences.
// Computes strict SHA-256 CSP hashes for all inlined <style> and <script> blocks (zero 'unsafe-inline').
export function offlineHTML() {
  const source = read('index.html');
  const styleBody = '\n' + read('style.css');
  const styleHash = sha256(styleBody);

  const scriptHashes = [];
  const scripts = [...source.matchAll(/<script defer src="\.\/([^"]+)"><\/script>/g)]
    .map(match => match[1])
    .filter(file => !['site.js', 'download.js', 'versions.js'].includes(file))
    .map(file => {
      const code = read(file);
      if (/<\/script/i.test(code)) throw Error('Unsafe inline script in ' + file);
      const body = '\n' + code;
      scriptHashes.push(sha256(body));
      return '<script>' + body + '</script>';
    });

  const cspContent = [
    "default-src 'none'",
    `style-src ${styleHash}`,
    `script-src ${scriptHashes.join(' ')}`,
    "img-src 'self' data:",
    "font-src 'none'",
    "connect-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'"
  ].join('; ');

  const notice = read('LICENSE').trimEnd().replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return source
    .replace(/<meta\b[^>]*\bname\s*=\s*(?:"robots"|'robots'|robots\b)[^>]*>\s*/gi, '')
    .replace(/<meta\b[^>]*\bhttp-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy')[^>]*>\s*/gi, '')
    .replace(/<!-- web:head -->[\s\S]*?<!-- \/web:head -->/, () =>
      `<meta name="robots" content="noindex">\n  <meta http-equiv="Content-Security-Policy" content="${cspContent}">\n  <style>${styleBody}</style>`)
    .replace(/ *<!-- web:install -->[\s\S]*?<!-- \/web:install -->\n/, '    <p data-text="fixedVersion"></p>\n')
    .replace(/<a href="\.\/LICENSE" dir="ltr">([^<]+)<\/a>/, (_, label) =>
      '<details dir="ltr" lang="en"><summary>' + label + '</summary><pre>' + notice + '</pre></details>')
    .replace('</body>', () => scripts.join('\n') + '\n</body>');
}

export function buildOffline() {
  writeFileSync('offline.html', offlineHTML());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) buildOffline();
