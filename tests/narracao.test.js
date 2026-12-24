import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { calar, falar, preparar } from '../js/narracao.js';

let tocados = [];
// O tocador é um só durante todo o jogo, então o falso também é criado uma vez.
globalThis.Audio = class {
  async play() {
    const nome = this.src.split('/').pop();
    if (nome.startsWith('falta')) throw new Error('sem arquivo');
    tocados.push(nome);
    if (!nome.startsWith('longo')) setTimeout(() => this.onended?.());
  }
  pause() {}
};
beforeEach(() => {
  calar();
  tocados = [];
});

test('toca os áudios na ordem', async () => {
  assert.equal(await falar('muito-bem', 'bola'), true);
  assert.deepEqual(tocados, ['muito-bem.mp3', 'bola.mp3']);
});

test('uma fala nova interrompe a anterior', async () => {
  const antiga = falar('longo-1', 'bola');
  await Promise.resolve();
  assert.equal(await falar('gato'), true);
  assert.equal(await antiga, true);
  assert.deepEqual(tocados, ['longo-1.mp3', 'gato.mp3']);
});

test('avisa quando o som não toca', async () => {
  assert.equal(await falar('falta-1'), false);
});

test('a voz fica mais devagar para quem o responsável escolheu', async () => {
  let ritmo;
  const tocar = globalThis.Audio.prototype.play;
  globalThis.Audio.prototype.play = function () { ritmo = this.defaultPlaybackRate; return tocar.call(this); };
  await falar('bola');
  assert.equal(ritmo, 1);
  globalThis.localStorage = { getItem: (k) => (k === 'pea-leitura' ? '{"fala":"devagar"}' : null) };
  await falar('bola');
  assert.equal(ritmo, 0.8);
  delete globalThis.localStorage;
  globalThis.Audio.prototype.play = tocar;
});

test('a voz da família toca pelo mesmo tocador', async () => {
  const jeito = globalThis.Audio.prototype.play;
  let endereco;
  globalThis.Audio.prototype.play = function () { endereco = this.src; return jeito.call(this); };
  assert.equal(await falar('blob:https://jogo/abc'), true);
  assert.equal(endereco, 'blob:https://jogo/abc');
  globalThis.Audio.prototype.play = jeito;
});

test('pula o que ainda não tem gravação e fala o resto', async () => {
  preparar(null); // não busca nada
  assert.equal(await falar('bola', null, 'gato'), true);
  assert.deepEqual(tocados, ['bola.mp3', 'gato.mp3']);
});
