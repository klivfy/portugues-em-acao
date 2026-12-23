import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { IDADES } from '../js/jogadores.js';
import { MISSOES, apagarMissoes, cumprirMissao, lerMissoes, missaoDoDia } from '../js/missoes.js';

const memoria = (inicial = {}) => {
  const dados = new Map(Object.entries(inicial));
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};

test('toda idade tem missão, e ela não se repete em seis dias seguidos', () => {
  for (const idade of IDADES) {
    const dias = Array.from({ length: 6 }, (_, i) => missaoDoDia(1000 + i, idade));
    assert.equal(new Set(dias).size, 6, `${idade} anos`);
    for (const { de, ate } of dias) assert.ok(idade >= de && idade <= ate);
  }
});

test('a missão é a mesma o dia inteiro, e serve sem idade ou depois dos 10 anos', () => {
  assert.equal(missaoDoDia(1000, 8), missaoDoDia(1000, 8));
  assert.ok(missaoDoDia(1000, null).texto);
  assert.equal(missaoDoDia(1000, 13), missaoDoDia(1000, 10));
});

test('quem ainda não lê ouve a missão', () => {
  for (const { audio, de, texto } of MISSOES) {
    if (de < 9) assert.ok(audio, texto);
    if (audio) assert.ok(existsSync(new URL(`../audio/${audio}.mp3`, import.meta.url)), audio);
  }
});

test('nenhuma missão pede fogo, faca, rua ou outra tela', () => {
  for (const { texto } of MISSOES) assert.doesNotMatch(texto, /fogão|forno|faca|tesoura|\brua\b|sozinh|celular|vídeo|internet/i);
});

test('cada dia conta uma missão feita', () => {
  const m = memoria();
  assert.deepEqual(lerMissoes(m), { feitas: 0, ultima: null });
  cumprirMissao(100, m);
  cumprirMissao(100, m);
  assert.deepEqual(lerMissoes(m), { feitas: 1, ultima: 100 });
  cumprirMissao(105, m);
  assert.deepEqual(lerMissoes(m), { feitas: 2, ultima: 105 });
  apagarMissoes(m);
  assert.deepEqual(lerMissoes(m), { feitas: 0, ultima: null });
});

test('dado estragado recomeça do zero', () => {
  for (const ruim of ['{', 'null', '{"feitas":-1,"ultima":"x"}']) {
    assert.deepEqual(lerMissoes(memoria({ 'pea-missoes': ruim })), { feitas: 0, ultima: null }, ruim);
  }
});
