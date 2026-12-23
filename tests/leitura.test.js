import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PREFERENCIAS, guardarLeitura, lerLeitura, naCaixa } from '../js/leitura.js';

const memoria = (inicial = {}) => {
  const dados = new Map(Object.entries(inicial));
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};

test('sem escolha, vale a primeira opção de cada preferência', () => {
  const padrao = Object.fromEntries(PREFERENCIAS.map((p) => [p.id, p.opcoes[0].valor]));
  assert.deepEqual(padrao, { caixa: 'as-duas', tamanho: 'normal', espaco: 'normal', contraste: 'normal', fala: 'normal' });
  assert.deepEqual(lerLeitura(memoria()), padrao);
});

test('guarda uma preferência sem mexer nas outras', () => {
  const m = memoria();
  guardarLeitura('tamanho', 'grande', m);
  guardarLeitura('caixa', 'minuscula', m);
  assert.deepEqual(lerLeitura(m), { caixa: 'minuscula', tamanho: 'grande', espaco: 'normal', contraste: 'normal', fala: 'normal' });
});

test('valor desconhecido ou estragado volta ao padrão', () => {
  for (const ruim of ['{', 'null', '[]', '{"caixa":"torta","tamanho":3}']) {
    assert.deepEqual(lerLeitura(memoria({ 'pea-leitura': ruim })), lerLeitura(memoria()), ruim);
  }
});

test('com as duas letras, a palavra passa para a minúscula depois do primeiro dia de acerto', () => {
  assert.equal(naCaixa('MAÇÃ', 'as-duas', 0), 'MAÇÃ');
  assert.equal(naCaixa('MAÇÃ', 'as-duas', 1), 'maçã');
  assert.equal(naCaixa('BO', 'maiuscula', 5), 'BO');
  assert.equal(naCaixa('BO', 'minuscula', 0), 'bo');
});
