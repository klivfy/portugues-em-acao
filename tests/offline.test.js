import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const raiz = new URL('../', import.meta.url);
const texto = (a) => readFileSync(new URL(a, raiz), 'utf8');

test('a lista para uso sem internet tem todos os arquivos do jogo', () => {
  const pastas = ['audio', 'css', 'historias', 'img', 'js'];
  const noDisco = [
    'index.html',
    'privacidade.html',
    'manifest.webmanifest',
    ...pastas.flatMap((p) => readdirSync(new URL(p, raiz)).map((f) => `${p}/${f}`)),
  ].sort();
  // Se falhar, rode: node ferramentas/listar_offline.mjs
  assert.deepEqual(JSON.parse(texto('offline.json')), noDisco);
});

test('o manifesto aponta para ícones que existem', () => {
  const { icons, start_url, display } = JSON.parse(texto('manifest.webmanifest'));
  assert.equal(start_url, '.');
  assert.equal(display, 'standalone');
  for (const tamanho of ['192x192', '512x512']) assert.ok(icons.some((i) => i.sizes === tamanho));
  for (const { src } of icons) assert.ok(existsSync(new URL(src, raiz)), src);
});

test('pedido de um pedaço do áudio recebe só o pedaço (o Safari exige)', async () => {
  const caixa = { self: { addEventListener() {} }, Response, Headers };
  vm.runInNewContext(texto('sw.js'), caixa);
  const inteiro = new Response(new Uint8Array([0, 1, 2, 3, 4]), { headers: { 'content-type': 'audio/mpeg' } });
  for (const [pedido, bytes, faixa] of [
    ['bytes=0-1', [0, 1], 'bytes 0-1/5'],
    ['bytes=3-', [3, 4], 'bytes 3-4/5'],
    ['bytes=-2', [3, 4], 'bytes 3-4/5'],
  ]) {
    const r = await caixa.recortar(inteiro.clone(), pedido);
    assert.equal(r.status, 206, pedido);
    assert.equal(r.headers.get('content-range'), faixa);
    assert.deepEqual([...new Uint8Array(await r.arrayBuffer())], bytes);
  }
  assert.equal((await caixa.recortar(inteiro.clone(), 'bytes=9-')).status, 416);
});
