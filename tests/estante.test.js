import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIMITE, apagarEstante, carimbar, guardarLivro, lerEstante, somarLeitura, tirarLivro } from '../js/estante.js';

const memoria = (inicial = {}) => {
  const dados = new Map(Object.entries(inicial));
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};
const desenho = [{ cor: 1, pontos: '10,10 20,20' }];

test('o livro fica na estante com desenho e companhia, o mais novo primeiro', () => {
  const m = memoria();
  assert.equal(guardarLivro({ titulo: '  O  menino azul ', com: 'familia', desenho }, 100, m), true);
  guardarLivro({ titulo: 'A lagoa', com: 'so', desenho: [] }, 101, m);
  assert.deepEqual(lerEstante(m).livros, [
    { id: 2, titulo: 'A lagoa', com: 'so', desenho: [], dia: 101 },
    { id: 1, titulo: 'O menino azul', com: 'familia', desenho, dia: 100 },
  ]);
});

test('quem ainda não escreve pode guardar só o desenho, mas não um livro vazio', () => {
  const m = memoria();
  assert.equal(guardarLivro({ titulo: '', com: 'familia', desenho }, 100, m), true);
  assert.equal(guardarLivro({ titulo: '   ', com: 'familia', desenho: [] }, 100, m), false);
  assert.equal(lerEstante(m).livros.length, 1);
});

test('tirar um livro não mexe nos outros nem repete o número dele', () => {
  const m = memoria();
  for (const titulo of ['A', 'B', 'C']) guardarLivro({ titulo, com: 'so', desenho: [] }, 100, m);
  tirarLivro(2, m);
  guardarLivro({ titulo: 'D', com: 'so', desenho: [] }, 100, m);
  assert.deepEqual(lerEstante(m).livros.map((l) => [l.id, l.titulo]), [[4, 'D'], [3, 'C'], [1, 'A']]);
});

test('um carimbo da biblioteca por dia', () => {
  const m = memoria();
  assert.equal(carimbar(100, m), true);
  assert.equal(carimbar(100, m), false);
  assert.equal(carimbar(107, m), true);
  assert.deepEqual(lerEstante(m).visitas, [100, 107]);
});

test('as horas do livro somam vezes e minutos', () => {
  const m = memoria();
  somarLeitura(10, m);
  somarLeitura(4, m);
  assert.deepEqual(lerEstante(m).leituras, { vezes: 2, minutos: 14 });
});

test('estante cheia recusa o livro novo e guarda os antigos', () => {
  const m = memoria();
  const grande = [{ cor: 0, pontos: Array(4000).fill('100,100').join(' ') }];
  let livros = 0;
  while (guardarLivro({ titulo: 'Grande', com: 'so', desenho: grande }, 100, m)) livros += 1;
  assert.ok(livros > 10);
  assert.equal(lerEstante(m).livros.length, livros);
  assert.ok(m.getItem('pea-estante').length <= LIMITE);
});

test('sem espaço no aparelho, avisa que não guardou', () => {
  const m = memoria();
  m.setItem = () => { throw new Error('sem espaço'); };
  assert.equal(guardarLivro({ titulo: 'A', com: 'so', desenho: [] }, 100, m), false);
  assert.equal(carimbar(100, m), false);
});

test('dado estragado não derruba a estante', () => {
  for (const ruim of ['{', 'null', '[]', '{"livros":5}', '{"livros":[null,{"id":"x"},{"id":1}],"visitas":["a"],"leituras":null}']) {
    assert.deepEqual(lerEstante(memoria({ 'pea-estante': ruim })), { livros: [], visitas: [], leituras: { vezes: 0, minutos: 0 } }, ruim);
  }
  const { livros } = lerEstante(memoria({ 'pea-estante': '{"livros":[{"id":1,"titulo":"A","com":"marte","desenho":[{"cor":99,"pontos":"<b>"}],"dia":3}]}' }));
  assert.deepEqual(livros, [{ id: 1, titulo: 'A', com: 'so', desenho: [], dia: 3 }]);
});

test('apagar a estante limpa tudo', () => {
  const m = memoria();
  guardarLivro({ titulo: 'A', com: 'so', desenho: [] }, 100, m);
  apagarEstante(m);
  assert.deepEqual(lerEstante(m).livros, []);
});
