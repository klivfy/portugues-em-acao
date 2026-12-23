import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ligarSons, sonsLigados } from '../js/sons.js';

test('os efeitos começam ligados e a escolha fica guardada', () => {
  const guardado = new Map();
  const memoria = { getItem: (k) => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v) };
  assert.equal(sonsLigados(memoria), true);
  ligarSons(false, memoria);
  assert.equal(sonsLigados(memoria), false);
  ligarSons(true, memoria);
  assert.equal(sonsLigados(memoria), true);
});

test('sem armazenamento, os efeitos seguem ligados', () => {
  const quebrada = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  ligarSons(false, quebrada);
  assert.equal(sonsLigados(quebrada), true);
});
