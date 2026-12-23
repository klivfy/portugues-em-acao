import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', raiz), 'utf8');

test('todo arquivo citado na página existe', () => {
  const arquivos = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]);
  assert.ok(arquivos.length > 0);
  for (const a of arquivos) assert.ok(existsSync(new URL(a, raiz)), a);
});

test('a página não carrega nada de fora (privacidade e uso offline)', () => {
  const css = readFileSync(new URL('css/estilo.css', raiz), 'utf8');
  assert.doesNotMatch(html + css, /https?:\/\/(?!www\.w3\.org)/);
});

test('a política de privacidade só cita arquivos que existem', () => {
  const politica = readFileSync(new URL('privacidade.html', raiz), 'utf8');
  for (const [, a] of politica.matchAll(/(?:src|href)="(?!https:|mailto:|\.\/)([^"#]+)"/g)) assert.ok(existsSync(new URL(a, raiz)), a);
});

test('sem script embutido, como as extensões de navegador exigem', () => {
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/);
  assert.doesNotMatch(html, /\son\w+="/);
});
