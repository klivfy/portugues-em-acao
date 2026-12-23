import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONTOS } from '../js/contos.js';
import { FOLHA, paginasDoLivrinho, paraColorir } from '../js/livrinho.js';

const lugar = (n) => {
  const linha = FOLHA.findIndex((l) => l.includes(n));
  return { linha, coluna: FOLHA[linha].indexOf(n) };
};

test('a folha tem as oito páginas, uma vez cada', () => {
  assert.deepEqual(FOLHA.flat().toSorted(), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('dobrada, a frente e o verso de cada folhinha são vizinhas', () => {
  // As pontas da folha dobram na linha do meio; as do centro, que é cortado, na dobra de cima a baixo.
  for (const [frente, verso] of [[7, 8], [3, 4]]) {
    assert.equal(lugar(frente).linha, lugar(verso).linha);
    assert.ok([0, 3].includes(lugar(frente).linha));
  }
  for (const [frente, verso] of [[1, 2], [5, 6]]) {
    assert.equal(lugar(frente).coluna, lugar(verso).coluna);
    assert.deepEqual([lugar(frente).linha, lugar(verso).linha].toSorted(), [1, 2]);
  }
});

test('cada historinha vira capa, cinco páginas, desenho e final', () => {
  for (const conto of CONTOS) {
    const paginas = paginasDoLivrinho(conto);
    assert.deepEqual(paginas.map((p) => p.tipo), ['capa', ...Array(5).fill('historia'), 'desenho', 'final']);
    assert.equal(paginas[0].titulo, conto.titulo);
    assert.ok(paginas[0].pagina.cena.length);
    assert.deepEqual(paginas.slice(1, 6).map((p) => p.pagina), conto.paginas);
  }
});

test('para colorir: o desenho fica branco, com o contorno', () => {
  const svg = '<svg stroke="#1f3c88"><path d="M0 0h300v200H0z" fill="#cfeaff" stroke="none"/><path d="M1 1" fill="#a5e0b4" stroke="none"/><circle r="3" fill="#1f3c88" stroke="none"/><path d="M2 2" fill="none" stroke="#b97a4a" stroke-width="14"/><path d="M3 3" fill="none" stroke="#fff"/></svg>';
  const limpo = paraColorir(svg, { fundo: true });
  assert.doesNotMatch(limpo, /#cfeaff|#a5e0b4|#b97a4a/);
  assert.match(limpo, /<path d="M0 0h300v200H0z" fill="#fff" stroke="none"\/>/, 'o papel não ganha moldura');
  assert.match(limpo, /<path d="M1 1" fill="#fff" stroke="#1f3c88"\/>/, 'o morro ganha contorno');
  assert.match(limpo, /<circle r="3" fill="#1f3c88" stroke="none"\/>/, 'o olho continua escuro');
  assert.match(limpo, /<path d="M2 2" fill="none" stroke="#fff" stroke-width="14"\/>/, 'o braço fica branco por dentro');
  assert.match(limpo, /<path d="M3 3" fill="none" stroke="#1f3c88"\/>/, 'a onda aparece');
});

test('nenhum desenho das historinhas fica com cor na folha de colorir', () => {
  const nomes = new Set(CONTOS.flatMap((c) => c.paginas.flatMap((p) => [`fundo-${p.fundo}`, ...p.cena.map(([n]) => n)])));
  for (const nome of nomes) {
    const svg = readFileSync(new URL(`../img/${nome}.svg`, import.meta.url), 'utf8');
    const cores = new Set([...paraColorir(svg, { fundo: nome.startsWith('fundo-') }).matchAll(/#[0-9a-f]{3,6}\b/gi)].map((c) => c[0]));
    assert.deepEqual([...cores].filter((c) => !['#fff', '#1f3c88'].includes(c)), [], nome);
  }
});
