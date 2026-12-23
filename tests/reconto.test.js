import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIMITE, conviteDa, marcar, paginaEm } from '../js/reconto.js';

test('ao se ouvir, a criança vê a cena que estava na tela quando ela contou', () => {
  let marcas = marcar([], 0, 0);
  marcas = marcar(marcas, 4.2, 1);
  marcas = marcar(marcas, 9, 0); // voltou uma página para contar de novo
  assert.equal(paginaEm(marcas, 0), 0);
  assert.equal(paginaEm(marcas, 4.1), 0);
  assert.equal(paginaEm(marcas, 5), 1);
  assert.equal(paginaEm(marcas, 60), 0);
});

test('antes da primeira marca vale a primeira cena contada', () => {
  assert.equal(paginaEm(marcar([], 0.3, 2), 0), 2);
});

test('a Bianca convida a contar o começo, o meio e o fim', () => {
  const convites = [0, 1, 2, 3].map((n) => conviteDa(n, 4));
  assert.match(convites[0], /começa/);
  assert.equal(convites[1], convites[2]);
  assert.match(convites[3], /termin/);
});

test('dá tempo de contar uma história inteira', () => {
  assert.ok(LIMITE >= 60000 && LIMITE <= 180000);
});
