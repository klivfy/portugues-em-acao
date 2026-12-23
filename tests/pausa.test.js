import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAIS, darMais, guardarLimite, horaDaPausa, lerLimite, lerTempo, somarTempo } from '../js/pausa.js';

const memoria = () => {
  const dados = new Map();
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};

test('sem limite escolhido, a pausa nunca chega', () => {
  const m = memoria();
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

test('limite estragado vale como sem limite', () => {
  const m = memoria();
  m.setItem('pea-pausa', '-3');
  m.setItem('pea-tempo', '{"dia":10,"segundos":"x"}');
  assert.equal(lerLimite(m), 0);
  assert.equal(lerTempo(10, m).segundos, 0);
});
