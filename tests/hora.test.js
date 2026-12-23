import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINUTOS, comecarHora, encerrarHora, lerHora, sugerirMinutos } from '../js/hora.js';

const memoria = () => {
  const dados = new Map();
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};
const MINUTO = 60000;

test('a leitura acaba no tempo combinado, mesmo com o aparelho bloqueado', () => {
  const m = memoria();
  comecarHora(10, 1000, m);
  assert.deepEqual(lerHora(1000 + 10 * MINUTO - 1, m), { minutos: 10, lidos: 9, acabou: false });
  assert.deepEqual(lerHora(1000 + 10 * MINUTO, m), { minutos: 10, lidos: 10, acabou: true });
  // Ninguém tocou no aparelho por uma hora: vale o que foi combinado.
  assert.deepEqual(lerHora(1000 + 60 * MINUTO, m), { minutos: 10, lidos: 10, acabou: true });
});

test('leitura esquecida de um dia para o outro não volta', () => {
  const m = memoria();
  comecarHora(5, 0, m);
  assert.equal(lerHora(13 * 60 * MINUTO, m), null);
});

test('depois de encerrada, não há leitura em andamento', () => {
  const m = memoria();
  assert.equal(lerHora(0, m), null);
  comecarHora(5, 0, m);
  encerrarHora(m);
  assert.equal(lerHora(MINUTO, m), null);
});

test('só valem os tempos oferecidos, e o relógio atrasado não trava a leitura', () => {
  const m = memoria();
  comecarHora(600, 0, m);
  assert.equal(lerHora(MINUTO, m), null);
  m.setItem('pea-hora', '{"minutos":5,"comeco":"ontem"}');
  assert.equal(lerHora(MINUTO, m), null);
  comecarHora(5, 10 * MINUTO, m);
  assert.equal(lerHora(MINUTO, m), null);
});

test('o tempo sugerido cresce com a idade', () => {
  assert.deepEqual([4, 6, 7, 8, 9, 12].map(sugerirMinutos), [5, 5, 10, 10, 15, 15]);
  assert.ok(MINUTOS.includes(sugerirMinutos(null)));
});
