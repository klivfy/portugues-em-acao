import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novaPergunta, responder } from '../js/escolha.js';

const item = { frase: 'O gato mia.', certa: 'a', erradas: ['b', 'c'] };

test('a pergunta mistura a certa com as erradas, sem perder nenhuma', () => {
  for (const sorte of [0, 0.5, 0.99999]) {
    assert.deepEqual([...novaPergunta(item, () => sorte).opcoes].sort(), ['a', 'b', 'c']);
  }
});

test('a certa resolve a pergunta', () => {
  const r = responder(novaPergunta(item), 'a');
  assert.equal(r.acertou, true);
  assert.equal(r.pergunta.resolvida, true);
  assert.deepEqual(r.pergunta.descartadas, []);
});

test('algumas perguntas têm mais de uma resposta certa', () => {
  const pistas = { ...novaPergunta({ certa: 'a', erradas: ['b', 'c'] }), certas: ['a', 'b'] };
  assert.equal(responder(pistas, 'b').acertou, true);
  assert.equal(responder(pistas, 'c').acertou, false);
});

test('a errada sai do jogo e a pergunta continua', () => {
  const r = responder(novaPergunta(item), 'b');
  assert.equal(r.acertou, false);
  assert.equal(r.pergunta.resolvida, false);
  assert.deepEqual(r.pergunta.descartadas, ['b']);
});

test('não conta de novo uma opção já descartada nem responde depois de resolvida', () => {
  const uma = responder(novaPergunta(item), 'b').pergunta;
  assert.equal(responder(uma, 'b'), null);
  assert.equal(responder(responder(uma, 'a').pergunta, 'c'), null);
});
