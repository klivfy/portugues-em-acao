import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { versaoDoJogo } from '../ferramentas/versao.mjs';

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

test('o nome da cópia guardada muda quando qualquer arquivo do jogo muda', () => {
  // Se falhar, rode: node ferramentas/listar_offline.mjs
  assert.ok(texto('sw.js').includes(`const CACHE = '${versaoDoJogo()}';`));
});

// Um navegador de mentira: guarda por endereço e conta os pedidos à rede.
function abrirGuarda(rede) {
  const site = 'https://jogo.exemplo/';
  const guardados = new Map();
  const abrir = (nome) => {
    if (!guardados.has(nome)) guardados.set(nome, new Map());
    const dentro = guardados.get(nome);
    const chave = (x) => new URL(x.url ?? x, site).href;
    return {
      match: async (x) => dentro.get(chave(x))?.clone(),
      put: async (x, r) => void dentro.set(chave(x), r),
      keys: async () => [...dentro.keys()].map((url) => ({ url })),
      addAll: async (lista) => { for (const x of lista) dentro.set(chave(x), new Response(`novo ${chave(x)}`)); },
    };
  };
  const ouvintes = {};
  const pedidos = [];
  const caixa = {
    self: { addEventListener: (nome, f) => { ouvintes[nome] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} }, location: { origin: 'https://jogo.exemplo' } },
    caches: { open: async (nome) => abrir(nome), keys: async () => [...guardados.keys()], delete: async (nome) => guardados.delete(nome) },
    fetch: async (x) => { pedidos.push(String(x.url ?? x)); return rede(String(x.url ?? x)); },
    Request: class { constructor(url) { this.url = new URL(url, site).href; } },
    Response, Headers, URL,
  };
  vm.runInNewContext(texto('sw.js'), caixa);
  const pedir = async (url) => {
    let resposta;
    const depois = [];
    ouvintes.fetch({ request: { url: site + url, method: 'GET', headers: new Headers() }, respondWith: (r) => { resposta = r; }, waitUntil: (p) => depois.push(p) });
    return (await resposta).text();
  };
  const instalar = async () => { let fim; ouvintes.install({ waitUntil: (p) => { fim = p; } }); await fim; };
  return { abrir, pedidos, pedir, instalar };
}

test('o que está guardado abre sem esperar a internet, mesmo fraca', async () => {
  const g = abrirGuarda(() => new Promise(() => {})); // a rede nunca responde
  await g.abrir(versaoDoJogo()).put('js/app.js', new Response('guardado'));
  assert.equal(await g.pedir('js/app.js'), 'guardado');
  assert.deepEqual(g.pedidos, []);
});

test('o que ainda não está guardado vem da internet e fica', async () => {
  const g = abrirGuarda(() => new Response('da rede'));
  assert.equal(await g.pedir('historias/historia-1-1.mp3'), 'da rede');
  assert.equal(await (await g.abrir(versaoDoJogo()).match('historias/historia-1-1.mp3')).text(), 'da rede');
});

test('a versão nova leva as historinhas que a criança já tinha aberto', async () => {
  const g = abrirGuarda((url) => new Response(url.endsWith('offline.json') ? '["js/app.js","historias/historia-1-1.mp3"]' : 'x'));
  await g.abrir('pea-antiga').put('historias/historia-1-1.mp3', new Response('voz'));
  await g.abrir('pea-antiga').put('js/app.js', new Response('velho'));
  await g.instalar();
  const nova = g.abrir(versaoDoJogo());
  assert.equal(await (await nova.match('historias/historia-1-1.mp3')).text(), 'voz');
  assert.match(await (await nova.match('js/app.js')).text(), /^novo/);
});
