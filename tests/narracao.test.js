import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { calar, falar } from '../js/narracao.js';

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
