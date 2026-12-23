import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manterAcesa, soltarTela } from '../js/aparelho.js';

const travas = [];
const pedirTrava = async () => {
  const trava = { released: false, release: async () => { trava.released = true; } };
  travas.push(trava);
  return trava;
};
const usarNavegador = (wakeLock) => Object.defineProperty(globalThis, 'navigator', { value: { wakeLock }, configurable: true });

test('a tela fica acesa até soltar', async () => {
  usarNavegador({ request: pedirTrava });
  await manterAcesa();
  assert.equal(travas.at(-1).released, false);
  soltarTela();
  assert.equal(travas.at(-1).released, true);
});

test('soltar antes de o navegador responder não deixa a tela presa', async () => {
  const pedido = manterAcesa();
  soltarTela();
  await pedido;
  assert.equal(travas.at(-1).released, true);
});

test('pedir duas vezes não deixa uma trava esquecida', async () => {
  await manterAcesa();
  await manterAcesa();
  soltarTela();
  assert.ok(travas.every((t) => t.released));
});

test('no app do Android, quem segura a tela é o aparelho', async () => {
  usarNavegador(undefined);
  const pedidos = [];
  globalThis.aparelho = { manterTela: (ligar) => pedidos.push(ligar) };
  await manterAcesa();
  soltarTela();
  delete globalThis.aparelho;
  assert.deepEqual(pedidos, [true, false]);
});
