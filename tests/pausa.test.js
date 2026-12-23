import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAIS, PADRAO, darMais, emUso, guardarLimite, horaDaPausa, lerLimite, lerTempo, somarTempo } from '../js/pausa.js';

const memoria = () => {
  const dados = new Map();
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};

test('o jogo já vem com pausa aos 15 minutos', () => {
  const m = memoria();
  assert.equal(PADRAO, 15);
  assert.equal(lerLimite(m), 15);
  somarTempo(15 * 60 - 5, 10, m);
  assert.equal(horaDaPausa(10, m, m), false);
  somarTempo(5, 10, m);
  assert.equal(horaDaPausa(10, m, m), true);
});

test('o responsável pode tirar o limite', () => {
  const m = memoria();
  guardarLimite(0, m);
  assert.equal(lerLimite(m), 0);
  somarTempo(99999, 10, m);
  assert.equal(horaDaPausa(10, m, m), false);
});

test('a pausa chega no limite e o dia seguinte recomeça', () => {
  const m = memoria();
  guardarLimite(10, m);
  somarTempo(595, 10, m);
  assert.equal(horaDaPausa(10, m, m), false);
  somarTempo(5, 10, m);
  assert.equal(horaDaPausa(10, m, m), true);
  assert.equal(horaDaPausa(11, m, m), false);
  assert.deepEqual(lerTempo(11, m), { segundos: 0, extra: 0 });
});

test('os minutos a mais contam a partir de agora, e podem ser dados de novo', () => {
  const m = memoria();
  guardarLimite(10, m);
  somarTempo(13 * 60, 10, m);
  for (let i = 0; i < 2; i++) {
    darMais(10, m, m);
    assert.equal(horaDaPausa(10, m, m), false);
    somarTempo(MAIS * 60 - 5, 10, m);
    assert.equal(horaDaPausa(10, m, m), false);
    somarTempo(5, 10, m);
    assert.equal(horaDaPausa(10, m, m), true);
  }
});

test('sem toque há um minuto, o tempo para de contar', () => {
  assert.equal(emUso(1000, 1000), true);
  assert.equal(emUso(1000, 60_999), true);
  assert.equal(emUso(1000, 61_000), false);
});

test('limite estragado vale como o de fábrica', () => {
  const m = memoria();
  m.setItem('pea-pausa', '-3');
  m.setItem('pea-tempo', '{"dia":10,"segundos":"x"}');
  assert.equal(lerLimite(m), PADRAO);
  assert.equal(lerTempo(10, m).segundos, 0);
});
