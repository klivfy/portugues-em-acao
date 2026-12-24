import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACERVO } from '../js/biblioteca.js';
import { MOMENTOS, perguntasPara } from '../js/junto.js';

test('todo texto da biblioteca tem três perguntas para o adulto, só dele', () => {
  const todas = ACERVO.flatMap(({ id }) => {
    const perguntas = perguntasPara(id);
    assert.equal(perguntas?.length, 3, id);
    assert.deepEqual(perguntas.map((p) => p.momento), MOMENTOS, id);
    for (const { pergunta } of perguntas) assert.match(pergunta, /\?$/, id);
    return perguntas.map((p) => p.pergunta);
  });
  assert.equal(new Set(todas).size, todas.length);
});

test('texto que não existe não tem pergunta', () => {
  assert.equal(perguntasPara('nada'), null);
});
