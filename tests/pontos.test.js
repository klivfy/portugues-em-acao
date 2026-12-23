import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PONTOS, SINAIS, perguntasDePontos } from '../js/pontos.js';

test('cada frase tem três melodias, e a escrita só muda no fim', () => {
  assert.deepEqual(Object.keys(SINAIS), ['.', '?', '!']);
  assert.ok(PONTOS.length >= 6);
  for (const { frase, sons } of PONTOS) {
    assert.doesNotMatch(frase, /[.?!]$/, frase);
    assert.deepEqual(Object.keys(sons), ['.', '?', '!'], frase);
    for (const som of Object.values(sons)) assert.ok(existsSync(new URL(`../audio/${som}.mp3`, import.meta.url)), som);
  }
});

test('a rodada traz os três pontos, sem repetir a frase', () => {
  const perguntas = perguntasDePontos(PONTOS, 5);
  assert.equal(perguntas.length, 5);
  assert.equal(new Set(perguntas.map((p) => p.frase)).size, 5);
  assert.deepEqual(new Set(perguntas.map((p) => p.certa)), new Set(['.', '?', '!']));
  for (const { certa, audio, sons } of perguntas) assert.equal(audio, sons[certa]);
});
