import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BILHETES, RESPOSTA_MAXIMA, apagarRespostas, guardarResposta, lerRespostas } from '../js/bilhetes.js';
import { ehSimples, familiasDe } from '../js/familias.js';

const memoria = () => {
  const dados = new Map();
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};

test('há bilhete, convite, lista, receita e carta, cada um com pedido e uso na vida', () => {
  const tipos = BILHETES.map((b) => b.tipo);
  for (const tipo of ['Bilhete', 'Convite', 'Lista', 'Receita', 'Carta']) assert.ok(tipos.includes(tipo), tipo);
  assert.equal(new Set(BILHETES.map((b) => b.id)).size, BILHETES.length);
  for (const { id, titulo, texto, pedido, deVerdade, comeco } of BILHETES) {
    assert.ok(titulo && texto && typeof comeco === 'string', id);
    assert.match(pedido, /[.!?]$/, id);
    assert.match(deVerdade, /[.!?]$/, id);
  }
});

test('o primeiro é o mais fácil: só consoante com vogal', () => {
  assert.deepEqual([...familiasDe(BILHETES[0].texto)].filter((f) => !ehSimples(f)), []);
});

test('a Bianca não cobra resposta nem pede dado da criança', () => {
  for (const { id, texto, pedido } of BILHETES) {
    assert.doesNotMatch(`${texto} ${pedido}`, /saudade|triste|endereço|telefone|sobrenome|sua escola|onde você mora/i, id);
  }
});

test('a resposta fica guardada, pode mudar e some se ficar vazia', () => {
  const m = memoria();
  const { id } = BILHETES[0];
  assert.ok(guardarResposta(id, 'Oi, Bianca!', m));
  assert.ok(guardarResposta(id, 'Oi!'.padEnd(5000, 'a'), m));
  assert.equal(lerRespostas(m)[id].length, RESPOSTA_MAXIMA);
  guardarResposta(id, '   ', m);
  assert.deepEqual(lerRespostas(m), {});
  guardarResposta('nao-existe', 'x', m);
  assert.deepEqual(lerRespostas(m), {});
  guardarResposta(id, 'x', m);
  apagarRespostas(m);
  assert.deepEqual(lerRespostas(m), {});
});

test('resposta estragada não derruba a tela', () => {
  const m = memoria();
  for (const ruim of ['{', 'null', '[]', '{"bilhete-1":3,"x":"y"}']) {
    m.setItem('pea-bilhetes', ruim);
    assert.deepEqual(lerRespostas(m), {});
  }
});
