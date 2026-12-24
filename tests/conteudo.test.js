import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PALAVRAS } from '../js/conteudo.js';

test('há pelo menos 140 palavras, sem repetição', () => {
  assert.ok(PALAVRAS.length >= 140);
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

test('os sinais do português aparecem todos, e nem toda palavra é nome de coisa', () => {
  const letras = new Set(PALAVRAS.flatMap((p) => [...p.palavra]));
  assert.deepEqual([...'ÁÂÃÉÊÍÓÔÕÚÇ'].filter((l) => !letras.has(l)), []);
  assert.ok(PALAVRAS.some((p) => p.palavra.startsWith('H')));
  for (const palavra of ['NADAR', 'DORMIR', 'FELIZ', 'AZUL']) assert.ok(PALAVRAS.some((p) => p.palavra === palavra), palavra);
  assert.equal(new Set(PALAVRAS.map((p) => p.audio)).size, PALAVRAS.length); // sem dois arquivos com o mesmo nome
});
