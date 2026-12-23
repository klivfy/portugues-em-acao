import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apagar, diaDeHoje, ler, lerFases, lerPalavras, registrarFase, registrarPalavra, registrarRodada } from '../js/progresso.js';

const memoria = (inicial) => {
  const dados = new Map(inicial ? [['pea-progresso', inicial]] : []);
  return {
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => dados.set(k, v),
    removeItem: (k) => dados.delete(k),
  };
};
const zero = { rodadas: 0, acertos: 0, total: 0 };

test('começa zerado', () => {
  assert.deepEqual(ler(memoria()), { cacar: zero, tracar: zero, montar: zero, trocar: zero, ditar: zero, ler: zero, completar: zero, historia: zero, voz: zero });
});

test('soma as rodadas de cada jogo', () => {
  const m = memoria();
  registrarRodada('ler', { acertos: 4, total: 5 }, m);
  registrarRodada('ler', { acertos: 5, total: 5 }, m);
  assert.deepEqual(ler(m).ler, { rodadas: 2, acertos: 9, total: 10 });
  assert.deepEqual(ler(m).montar, zero);
});

test('dado estragado no aparelho não quebra o jogo', () => {
  for (const ruim of ['{', 'null', '[]', '{"ler":{"rodadas":"x"}}']) {
    assert.deepEqual(ler(memoria(ruim)).ler, zero, ruim);
  }
});

test('sem armazenamento, o jogo continua', () => {
  const bloqueada = { getItem() { throw new Error(); }, setItem() { throw new Error(); }, removeItem() { throw new Error(); } };
  registrarRodada('ler', { acertos: 1, total: 5 }, bloqueada);
  apagar(bloqueada);
  assert.deepEqual(ler(bloqueada).ler, zero);
});

test('apagar zera tudo', () => {
  const m = memoria();
  registrarRodada('montar', { acertos: 5, total: 5 }, m);
  apagar(m);
  assert.deepEqual(ler(m).montar, zero);
});

test('a figurinha vem com dois acertos de primeira seguidos e não se perde', () => {
  const m = memoria();
  assert.equal(registrarPalavra('bola', true, 100, m), false);
  assert.equal(registrarPalavra('bola', false, 100, m), false);
  assert.equal(registrarPalavra('bola', true, 100, m), false);
  assert.equal(registrarPalavra('bola', true, 100, m), true);
  assert.equal(registrarPalavra('bola', true, 100, m), false);
  registrarPalavra('bola', false, 100, m);
  assert.deepEqual(lerPalavras(m).bola, { acertos: 0, proxima: 100, figurinha: true });
});

test('quanto mais acertos, mais tempo até rever', () => {
  const m = memoria();
  const datas = [1, 2, 3, 4, 5].map(() => {
    registrarPalavra('gato', true, 100, m);
    return lerPalavras(m).gato.proxima;
  });
  assert.deepEqual(datas, [100, 101, 103, 107, 107]);
});

test('a fase guarda o melhor resultado', () => {
  const m = memoria();
  registrarFase('fase-silabas-1', 3, m);
  registrarFase('fase-silabas-1', 1, m);
  assert.deepEqual(lerFases(m), { 'fase-silabas-1': 3 });
});

test('o progresso antigo continua valendo e apagar limpa também palavras e fases', () => {
  const m = memoria('{"montar":{"rodadas":3,"acertos":12,"total":15}}');
  registrarPalavra('bola', true, 100, m);
  registrarFase('fase-silabas-1', 2, m);
  assert.equal(ler(m).montar.rodadas, 3);
  apagar(m);
  assert.deepEqual([ler(m).montar, lerPalavras(m), lerFases(m)], [zero, {}, {}]);
});

test('o dia muda à meia-noite do aparelho', () => {
  assert.equal(diaDeHoje(new Date(2026, 0, 2, 0, 1)) - diaDeHoje(new Date(2026, 0, 1, 23, 59)), 1);
});
