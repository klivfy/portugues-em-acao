import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PALAVRAS } from '../js/conteudo.js';

test('há pelo menos 20 palavras, sem repetição', () => {
  assert.ok(PALAVRAS.length >= 20);
  assert.equal(new Set(PALAVRAS.map((p) => p.palavra)).size, PALAVRAS.length);
});

test('as sílabas de cada palavra formam a palavra, e toda palavra tem figura', () => {
  for (const { palavra, silabas, figura } of PALAVRAS) {
    assert.equal(silabas.join(''), palavra);
    assert.ok(silabas.length >= 2, palavra);
    assert.ok(new Set(silabas).size >= 2, palavra);
    assert.ok(existsSync(new URL(`../${figura}`, import.meta.url)), figura);
  }
});
