import { test } from 'node:test';
import assert from 'node:assert/strict';
import { telaDoHash } from '../js/rotas.js';

test('cada endereço abre a sua tela', () => {
  assert.equal(telaDoHash('#jogos'), 'jogos');
  for (const jogo of ['montar', 'ler', 'completar']) assert.equal(telaDoHash(`#${jogo}`), jogo);
  assert.equal(telaDoHash('#responsaveis'), 'responsaveis');
});

test('endereço vazio ou desconhecido abre o início', () => {
  assert.equal(telaDoHash(''), 'inicio');
  assert.equal(telaDoHash('#nao-existe'), 'inicio');
  assert.equal(telaDoHash('#constructor'), 'inicio');
});
