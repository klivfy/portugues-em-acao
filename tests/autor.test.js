import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  FIGURAS, FUNDOS, LETRAS_POR_PAGINA, LIVROS, NA_CENA, PAGINAS, alternarFigura, apagarLivros, guardarPagina, guardarTitulo, lerLivros, livroParaDobrar, novoLivro, tirarLivro,
} from '../js/autor.js';
import { paginasDoLivrinho } from '../js/livrinho.js';

const memoria = () => {
  const dados = new Map();
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};

test('todo desenho oferecido existe e tem nome para quem não vê', () => {
  for (const { fundo, nome } of FUNDOS) {
    assert.ok(nome);
    assert.ok(existsSync(new URL(`../img/fundo-${fundo}.svg`, import.meta.url)), fundo);
  }
  const figuras = FIGURAS.flatMap((g) => g.figuras);
  assert.equal(new Set(figuras.map((f) => f.id)).size, figuras.length);
  for (const { id, nome } of figuras) {
    assert.ok(nome, id);
    assert.ok(existsSync(new URL(`../img/${id}.svg`, import.meta.url)), id);
  }
});

test('o livro novo tem cinco páginas vazias, e cada mudança fica guardada', () => {
  const m = memoria();
  const id = novoLivro(m);
  assert.equal(lerLivros(m)[0].paginas.length, PAGINAS);
  assert.ok(guardarTitulo(id, '  O sapo   voador ', m));
  assert.ok(guardarPagina(id, 1, { fundo: 'rio', figuras: ['fig-sapo'], texto: 'O sapo voou.' }, m));
  const [livro] = lerLivros(m);
  assert.equal(livro.titulo, 'O sapo voador');
  assert.deepEqual(livro.paginas[1], { fundo: 'rio', figuras: ['fig-sapo'], texto: 'O sapo voou.' });
});

test('a figura entra, sai e não passa do que cabe na cena', () => {
  let lista = [];
  for (const id of ['fig-sapo', 'fig-gato', 'fig-lua', 'fig-pato']) lista = alternarFigura(lista, id);
  assert.equal(lista.length, NA_CENA);
  assert.deepEqual(alternarFigura(['fig-sapo', 'fig-gato'], 'fig-sapo'), ['fig-gato']);
});

test('vira um livrinho de dobrar de oito páginas, com capa mesmo se a primeira página está vazia', () => {
  const m = memoria();
  const id = novoLivro(m);
  guardarPagina(id, 2, { fundo: 'noite', figuras: ['fig-lua', 'fig-sapo'], texto: '' }, m);
  const livro = livroParaDobrar(lerLivros(m)[0]);
  const paginas = paginasDoLivrinho(livro);
  assert.equal(paginas.length, 8);
  assert.equal(paginas[0].daCrianca, true);
  assert.equal(paginas[0].pagina.cena.length, 2);
  for (const [, x, base, largura] of paginas[0].pagina.cena) assert.ok(x >= 0 && x + largura <= 100 && base >= 0);
});

test('livro estragado, figura de fora e texto comprido não passam', () => {
  const m = memoria();
  for (const ruim of ['{', 'null', '{}', '[1,{"id":"x"}]']) {
    m.setItem('pea-autor', ruim);
    assert.deepEqual(lerLivros(m), []);
  }
  m.setItem('pea-autor', JSON.stringify([{ id: 1, titulo: 'T', paginas: [{ fundo: '../x', figuras: ['x"onerror', 'fig-sapo'], texto: 'a'.repeat(999) }] }]));
  const [{ paginas }] = lerLivros(m);
  assert.equal(paginas.length, PAGINAS);
  assert.equal(paginas[0].fundo, FUNDOS[0].fundo);
  assert.deepEqual(paginas[0].figuras, ['fig-sapo']);
  assert.equal(paginas[0].texto.length, LETRAS_POR_PAGINA);
});

test('a prateleira tem limite, e dá para tirar um livro ou todos', () => {
  const m = memoria();
  for (let i = 0; i < LIVROS; i++) assert.ok(novoLivro(m));
  assert.equal(novoLivro(m), null);
  tirarLivro(lerLivros(m)[0].id, m);
  assert.equal(lerLivros(m).length, LIVROS - 1);
  apagarLivros(m);
  assert.deepEqual(lerLivros(m), []);
});
