import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CORES, MAXIMO, comecarTraco, contarPontos, desfazer, sanear, seguirTraco } from '../js/rabisco.js';

test('um toque deixa um ponto, e o dedo deixa um traço', () => {
  let r = comecarTraco([], 1, 10, 10);
  assert.deepEqual(r, [{ cor: 1, pontos: '10,10 10,10' }]);
  r = seguirTraco(r, 20.4, 10.6);
  assert.deepEqual(r, [{ cor: 1, pontos: '10,10 10,10 20,11' }]);
});

test('tremer no mesmo lugar não gasta espaço', () => {
  const r = comecarTraco([], 0, 10, 10);
  assert.equal(seguirTraco(r, 11, 10), r);
});

test('o traço fica dentro do papel', () => {
  const r = seguirTraco(comecarTraco([], 0, -5, 10), 999, 999);
  assert.equal(r[0].pontos, '0,10 0,10 300,200');
});

test('desfazer tira só o último traço', () => {
  const r = comecarTraco(comecarTraco([], 0, 1, 1), 2, 50, 50);
  assert.deepEqual(desfazer(r), [{ cor: 0, pontos: '1,1 1,1' }]);
  assert.deepEqual(desfazer([]), []);
});

test('o desenho tem um tamanho máximo', () => {
  let r = comecarTraco([], 0, 0, 0);
  for (let i = 1; i < MAXIMO * 2; i++) r = seguirTraco(r, (i * 7) % 300, (i * 5) % 200);
  assert.equal(contarPontos(r), MAXIMO);
  assert.equal(comecarTraco(r, 0, 5, 5), r);
});

test('só entra desenho feito aqui', () => {
  const bom = { cor: CORES.length - 1, pontos: '1,2 3,4' };
  assert.deepEqual(sanear([bom, { cor: CORES.length, pontos: '1,2' }, { cor: 0, pontos: 'url(x)' }, null, { cor: 0 }]), [bom]);
  assert.deepEqual(sanear('x'), []);
});
