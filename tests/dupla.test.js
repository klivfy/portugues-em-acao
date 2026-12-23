import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIMITE, apagarDuplas, guardarDupla, lerDuplas, medir } from '../js/dupla.js';

const memoria = (inicial = {}) => {
  const dados = new Map(Object.entries(inicial));
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};

test('conta as palavras lidas sem tropeço e quantas por minuto', () => {
  assert.deepEqual(medir({ palavras: 40, tropecos: 4, segundos: 60 }), { certas: 36, porMinuto: 36 });
  assert.deepEqual(medir({ palavras: 40, tropecos: 0, segundos: 80 }), { certas: 40, porMinuto: 30 });
});

test('tempo impossível não vira medida', () => {
  assert.equal(medir({ palavras: 40, tropecos: 0, segundos: 3 }).porMinuto, null); // só tocou em Começar e Terminou
  assert.equal(medir({ palavras: 40, tropecos: 0, segundos: 1200 }).porMinuto, null); // parou para o lanche
});

test('guarda as leituras da mais antiga à mais nova, até o limite', () => {
  const m = memoria();
  assert.deepEqual(lerDuplas(m), []);
  for (let i = 0; i < LIMITE + 3; i++) guardarDupla({ conto: 'historia-1', palavras: 30, tropecos: ['ninho'], segundos: 60 }, 100 + i, m);
  const duplas = lerDuplas(m);
  assert.equal(duplas.length, LIMITE);
  assert.deepEqual(duplas.at(-1), { dia: 102 + LIMITE, conto: 'historia-1', palavras: 30, tropecos: ['ninho'], segundos: 60 });
  apagarDuplas(m);
  assert.deepEqual(lerDuplas(m), []);
});

test('dado estragado é ignorado', () => {
  assert.deepEqual(lerDuplas(memoria({ 'pea-dupla': '{' })), []);
  assert.deepEqual(lerDuplas(memoria({ 'pea-dupla': '[null, {"dia":1}, {"dia":1,"conto":"historia-99","palavras":3,"tropecos":[],"segundos":9}]' })), []);
});
