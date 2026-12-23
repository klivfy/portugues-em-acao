import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { calar, falar } from '../js/narracao.js';
import { ouvirFamilia } from '../js/ouvir.js';

let tocados = [];
let ritmos = [];
globalThis.Audio = class {
  async play() {
    tocados.push(this.src.split('/').pop());
    ritmos.push(this.defaultPlaybackRate);
    setTimeout(() => this.onended?.());
  }
  pause() {}
};
const soltos = [];
let feitos = 0;
URL.createObjectURL = () => `blob:familia/${(feitos += 1)}`;
URL.revokeObjectURL = (endereco) => soltos.push(endereco);
beforeEach(() => {
  calar();
  tocados = [];
  ritmos = [];
  soltos.length = 0;
  feitos = 0;
});
const gravados = (...nomes) => async (nome) => (nomes.includes(nome) ? new Blob(['oi']) : null);

test('toca a voz da família e, no que ninguém gravou, a da Bianca', async () => {
  assert.equal(await ouvirFamilia(['historia-1', 'historia-1-1', 'historia-1-2'], gravados('historia-1-1', 'historia-1-2')), true);
  assert.deepEqual(tocados, ['historia-1.mp3', '1', '2']);
  assert.deepEqual(soltos, ['blob:familia/1', 'blob:familia/2']);
});

test('quem virou a página antes de o som abrir não ouve a página antiga', async () => {
  let abrir;
  const demora = ouvirFamilia(['poema-1-1'], () => new Promise((r) => { abrir = r; }));
  const nova = falar('bola');
  abrir(new Blob(['oi']));
  await Promise.all([demora, nova]);
  assert.deepEqual(tocados, ['bola.mp3']);
  assert.equal(soltos.length, 1);
});

test('só a voz da Bianca fica mais devagar: a voz gravada em casa toca como é', async () => {
  globalThis.localStorage = { getItem: (k) => (k === 'pea-leitura' ? '{"fala":"devagar"}' : null) };
  await ouvirFamilia(['historia-1', 'historia-1-1'], gravados('historia-1-1'));
  delete globalThis.localStorage;
  assert.deepEqual(ritmos, [0.8, 1]);
});
