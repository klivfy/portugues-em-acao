import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apagarFormatura, formar, lerFormatura, prontoParaFormar, sinais } from '../js/formatura.js';
import { marcarLido } from '../js/biblioteca.js';
import { guardarDupla } from '../js/dupla.js';

const memoria = () => {
  const dados = new Map();
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};
const feitos = (m) => sinais(m).map((s) => s.feito);
const dupla = (conto, tropecos, m) =>
  guardarDupla({ conto, palavras: 40, tropecos: Array(tropecos).fill('bola'), segundos: 60 }, 100, m);

test('quem começa agora não tem nenhum sinal', () => {
  const m = memoria();
  assert.deepEqual(feitos(m), [false, false, false]);
  assert.equal(prontoParaFormar(m), false);
});

test('ler para um adulto vale com as duas últimas leituras quase sem tropeço, fora as histórias fáceis', () => {
  const m = memoria();
  dupla('historia-7', 0, m); // só sílabas simples
  dupla('historia-1', 1, m);
  assert.equal(feitos(m)[0], false);
  dupla('historia-2', 2, m);
  assert.equal(feitos(m)[0], true);
  dupla('historia-3', 10, m);
  assert.equal(feitos(m)[0], false);
});

test('repetir a mesma história decorada não conta como duas', () => {
  const m = memoria();
  dupla('historia-1', 0, m);
  dupla('historia-1', 0, m);
  assert.equal(feitos(m)[0], false);
});

test('três textos das prateleiras do meio para cima mostram fôlego', () => {
  const m = memoria();
  for (const id of ['poema-1', 'poema-2', 'poema-3', 'conto-1']) marcarLido(id, m);
  assert.equal(feitos(m)[1], false);
  marcarLido('conto-2', m);
  assert.equal(feitos(m)[1], true);
});

test('com os três sinais, a área do adulto sugere a formatura', () => {
  const m = memoria();
  dupla('historia-1', 0, m);
  dupla('historia-2', 0, m);
  for (const id of ['poema-3', 'conto-1', 'conto-2']) marcarLido(id, m);
  m.setItem('pea-ultimas', JSON.stringify({ historia: [[4, 4], [4, 4]] }));
  assert.deepEqual(feitos(m), [true, true, true]);
  assert.equal(prontoParaFormar(m), true);
});

test('quem entrega o diploma é o adulto, e ele pode desfazer', () => {
  const m = memoria();
  assert.equal(lerFormatura(m), null);
  formar(20000, m);
  assert.equal(lerFormatura(m), 20000);
  apagarFormatura(m);
  assert.equal(lerFormatura(m), null);
  m.setItem('pea-formatura', 'x');
  assert.equal(lerFormatura(m), null);
});
