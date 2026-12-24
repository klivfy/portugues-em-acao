import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PALAVRAS } from '../js/conteudo.js';
import { FAMILIAS, familiaFraca, familiasDe, palavrasDaFamilia, situacaoDasFamilias, somFraco } from '../js/familias.js';

const familias = (texto) => [...familiasDe(texto)].sort();
const certa = { acertos: 1 };
const errada = { acertos: 0 };

test('cada palavra pede as suas letras e os seus sons', () => {
  assert.deepEqual(familias('BOLA'), ['B', 'L']);
  assert.deepEqual(familias('galinha'), ['G', 'L', 'NH']);
  assert.deepEqual(familias('CHAPÉU'), ['CH', 'P', 'acento']);
  assert.deepEqual(familias('QUEIJO'), ['J', 'QU']);
  assert.deepEqual(familias('FOGUETE'), ['F', 'QU', 'T']);
  assert.deepEqual(familias('ESTRELA'), ['L', 'encontros', 'finais']);
  assert.deepEqual(familias('CARRO'), ['C', 'dobradas']);
  assert.deepEqual(familias('BALÕES'), ['B', 'L', 'finais', 'til']);
  assert.deepEqual(familias('AÇAÍ'), ['acento', 'Ç']);
  assert.deepEqual(familias('HORTA'), ['H', 'T', 'finais']);
  assert.deepEqual(familias('OVO'), ['V']);
});

test('um texto pede tudo o que as palavras dele pedem', () => {
  assert.deepEqual(familias('O pato viu a uva. A bola é dele!'), ['B', 'D', 'L', 'P', 'T', 'V', 'acento']);
});

test('toda família conhecida tem nome e pelo menos uma palavra', () => {
  const usadas = new Set(PALAVRAS.flatMap((p) => [...familiasDe(p.palavra)]));
  assert.deepEqual(FAMILIAS.map((f) => f.id).filter((id) => !usadas.has(id)), []);
  assert.deepEqual([...usadas].filter((id) => !FAMILIAS.some((f) => f.id === id)), []);
  assert.ok(FAMILIAS.every((f) => f.nome));
});

test('a família fica firme com acertos em duas palavras, e fraca com dois erros', () => {
  const de = (vistas) => situacaoDasFamilias(vistas).NH;
  assert.equal(de({}), 'nova');
  assert.equal(de({ ninho: certa }), 'aprendendo');
  assert.equal(de({ ninho: certa, aranha: certa }), 'firme');
  assert.equal(de({ ninho: errada }), 'aprendendo');
  assert.equal(de({ ninho: errada, aranha: errada }), 'fraca');
  assert.equal(de({ ninho: errada, aranha: errada, galinha: certa }), 'fraca');
  assert.equal(de({ ninho: certa, aranha: certa, galinha: errada }), 'firme');
});

test('volta primeiro à família com mais erros, e no empate à mais difícil', () => {
  assert.equal(familiaFraca({ ninho: errada }), null);
  assert.equal(familiaFraca({ ninho: errada, galinha: errada, bola: certa }).id, 'NH');
  // pato e prato: os dois pedem P e T, só um pede PR
  assert.equal(familiaFraca({ prato: errada, livro: errada, zebra: errada, pato: errada }).id, 'encontros');
});

test('o treino traz primeiro as palavras erradas da família', () => {
  const palavras = palavrasDaFamilia('NH', { galinha: errada, aranha: errada, ninho: certa });
  assert.deepEqual(palavras.map((p) => p.audio).slice(0, 2), ['galinha', 'aranha']);
  assert.ok(palavras.some((p) => p.audio === 'ninho'));
  assert.ok(palavrasDaFamilia('L', {}).length <= 5);
});

test('som errado duas vezes seguidas pede treino', () => {
  assert.equal(somFraco({}), null);
  assert.equal(somFraco({ M: [true, false] }), null);
  assert.equal(somFraco({ M: [false, true] }), null);
  assert.equal(somFraco({ F: [true, false, false], M: [true] }), 'F');
});
