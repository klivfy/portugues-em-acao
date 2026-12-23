import { test } from 'node:test';
import assert from 'node:assert/strict';
import { telaDoHash } from '../js/rotas.js';

test('cada endereço abre a sua tela', () => {
  for (const lugar of ['mapa', 'album', 'jogos']) assert.equal(telaDoHash(`#${lugar}`), lugar);
  for (const jogo of ['montar', 'ler', 'completar']) assert.equal(telaDoHash(`#${jogo}`), jogo);
  for (const papel of ['livro', 'missao', 'estante', 'livrinho']) assert.equal(telaDoHash(`#${papel}`), papel);
  for (const lugar of ['biblioteca', 'palavras', 'recontar', 'radio', 'familia']) assert.equal(telaDoHash(`#${lugar}`), lugar);
  assert.equal(telaDoHash('#responsaveis'), 'responsaveis');
});

test('endereço vazio ou desconhecido abre o início', () => {
  assert.equal(telaDoHash(''), 'inicio');
  assert.equal(telaDoHash('#nao-existe'), 'inicio');
  assert.equal(telaDoHash('#constructor'), 'inicio');
});
