import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diaDeHoje } from '../js/dia.js';
import { apagar, ler, lerFases, lerPalavras, lerSons, registrarFase, registrarPalavra, registrarRodada, registrarSom } from '../js/progresso.js';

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
  assert.deepEqual(ler(memoria()), { cacar: zero, tracar: zero, montar: zero, trocar: zero, ditar: zero, ler: zero, completar: zero, historia: zero, ponto: zero, voz: zero });
});

test('soma as rodadas de cada jogo', () => {
  const m = memoria();
  registrarRodada('ler', { acertos: 4, total: 5 }, m);
  registrarRodada('ler', { acertos: 5, total: 5 }, m);
  assert.deepEqual(ler(m).ler, { rodadas: 2, acertos: 9, total: 10 });
  assert.deepEqual(ler(m).montar, zero);
});

test('guarda as três últimas vezes de cada som, e apaga junto com o progresso', () => {
  const m = memoria();
  assert.deepEqual(lerSons(m), {});
  for (const certo of [true, false, true, false]) registrarSom('M', certo, m);
  registrarSom('CH', true, m);
  assert.deepEqual(lerSons(m), { M: [false, true, false], CH: [true] });
  m.setItem('pea-ouvido', '{"M":[1,true],"F":"x","V":[]}');
  assert.deepEqual(lerSons(m), { M: [true] });
  apagar(m);
  assert.deepEqual(lerSons(m), {});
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

test('a figurinha vem com acertos em três dias diferentes e não se perde', () => {
  const m = memoria();
  assert.equal(registrarPalavra('bola', true, 100, m), false);
  assert.equal(registrarPalavra('bola', true, 100, m), false);
  assert.equal(registrarPalavra('bola', true, 100, m), false);
  assert.equal(registrarPalavra('bola', true, 101, m), false);
  assert.equal(registrarPalavra('bola', true, 104, m), true);
  assert.equal(registrarPalavra('bola', true, 111, m), false);
  registrarPalavra('bola', false, 112, m);
  assert.deepEqual(lerPalavras(m).bola, { acertos: 0, proxima: 112, figurinha: true, dia: 0 });
});

test('repetir no mesmo dia não aumenta os acertos nem adia a revisão', () => {
  const m = memoria();
  for (let i = 0; i < 4; i++) registrarPalavra('gato', true, 100, m);
  assert.deepEqual(lerPalavras(m).gato, { acertos: 1, proxima: 101, figurinha: false, dia: 100 });
});

test('quanto mais dias de acerto, mais tempo até rever: 1, 3, 7, 15, 30 e 60 dias', () => {
  const m = memoria();
  let hoje = 100;
  const esperas = Array.from({ length: 7 }, () => {
    registrarPalavra('gato', true, hoje, m);
    const { proxima } = lerPalavras(m).gato;
    const espera = proxima - hoje;
    hoje = proxima;
    return espera;
  });
  assert.deepEqual(esperas, [1, 3, 7, 15, 30, 60, 60]);
});

test('acertos guardados sem o dia valem um dia só, e a figurinha continua', () => {
  const m = memoria();
  m.setItem('pea-palavras', '{"bola":{"acertos":4,"proxima":107,"figurinha":true}}');
  assert.deepEqual(lerPalavras(m).bola, { acertos: 1, proxima: 107, figurinha: true, dia: 0 });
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
