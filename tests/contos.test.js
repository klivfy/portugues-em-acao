import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { acharPalavra } from '../js/conteudo.js';
import { CONTOS, palavraEm, palavrasDe, perguntasDaVez } from '../js/contos.js';
import { ehSimples, familiasDe } from '../js/familias.js';
import { TEMPOS } from '../js/tempos.js';

const existe = (arquivo) => existsSync(new URL(`../${arquivo}`, import.meta.url));

test('são nove historinhas de cinco páginas, com desenhos que existem', () => {
  assert.equal(CONTOS.length, 9);
  for (const { titulo, paginas } of CONTOS) {
    assert.equal(paginas.length, 5, titulo);
    for (const { fundo, cena } of paginas) {
      for (const nome of [`fundo-${fundo}`, ...cena.map(([n]) => n)]) assert.ok(existe(`img/${nome}.svg`), nome);
    }
  }
});

test('cada pergunta tem três figuras diferentes, e a resposta certa está no texto', () => {
  for (const { titulo, paginas, perguntas } of CONTOS) {
    const texto = paginas.map((p) => p.texto).join(' ').toLowerCase();
    assert.equal(perguntas.length, 2, titulo);
    for (const { frase, certa, erradas } of perguntas) {
      assert.ok([certa, ...erradas].every(acharPalavra), frase);
      assert.equal(new Set([certa, ...erradas]).size, 3, frase);
      assert.ok(texto.includes(certa), frase);
    }
  }
});

test('toda historinha pergunta também o porquê e a ordem dos fatos', () => {
  for (const { titulo, paginas, porque, ordem } of CONTOS) {
    assert.match(porque.frase, /^(Por que|Como) .+\?$/, titulo);
    assert.equal(new Set([porque.certa, ...porque.erradas]).size, 3, titulo);
    assert.equal(ordem.length, 3, titulo);
    assert.deepEqual(ordem, [...new Set(ordem)].sort((a, b) => a - b), titulo);
    assert.ok(ordem.every((n) => paginas[n]), titulo);
  }
});

test('as primeiras histórias usam só consoante com vogal, para a criança ler sozinha', () => {
  const faceis = CONTOS.filter((c) => c.facil);
  assert.equal(faceis.length, 3);
  for (const { titulo, paginas } of faceis) {
    const dificeis = [...familiasDe([titulo, ...paginas.map((p) => p.texto)].join(' '))].filter((id) => !ehSimples(id));
    assert.deepEqual(dificeis, [], titulo);
  }
});

test('no meio da história, a criança imagina o que vem depois, sem resposta errada', () => {
  for (const { titulo, paginas, previsao } of CONTOS) {
    assert.ok(paginas[previsao.depois + 1], titulo);
    assert.match(previsao.frase, /\?$/, titulo);
    assert.equal(new Set(previsao.opcoes).size, 3, titulo);
    assert.ok(previsao.opcoes.every(acharPalavra), titulo);
    // o que aconteceu de verdade está entre as opções, e ainda não foi contado
    const texto = (de, ate) => paginas.slice(de, ate).map((p) => p.texto).join(' ').toLowerCase();
    const contadas = previsao.opcoes.filter((o) => texto(0, previsao.depois + 1).includes(o));
    assert.deepEqual(contadas, [], titulo);
    assert.ok(previsao.opcoes.some((o) => texto(previsao.depois + 1).includes(o)), titulo);
  }
});

test('o porquê tem pista em alguma página, mas não em todas', () => {
  for (const { titulo, paginas, porque } of CONTOS) {
    assert.ok(porque.pistas.length >= 1 && porque.pistas.length <= 2, titulo);
    assert.ok(porque.pistas.every((n) => paginas[n]), titulo);
    assert.equal(new Set(paginas.map((p) => p.texto)).size, paginas.length, titulo);
  }
});

test('cada leitura traz um fato, um porquê, a pista dele e a ordem', () => {
  const [conto] = CONTOS;
  const vez = (sorte) => perguntasDaVez(conto, () => sorte);
  assert.deepEqual(vez(0).map((p) => p.tipo), ['figura', 'texto', 'pista', 'ordem']);
  assert.equal(vez(0)[0].frase, conto.perguntas[0].frase);
  assert.equal(vez(0.99)[0].frase, conto.perguntas[1].frase);
  const pista = vez(0)[2];
  assert.deepEqual(pista.certas, conto.porque.pistas.map((n) => conto.paginas[n].texto));
  assert.ok(pista.frase.includes(conto.porque.frase) && pista.frase.includes(conto.porque.certa));
});

test('tudo tem narração, e cada palavra da página tem seu tempo', () => {
  for (const { id, paginas, perguntas, porque, previsao } of CONTOS) {
    for (const nome of [id, ...paginas.map((p) => p.audio), ...perguntas.map((p) => p.audio), porque.audio, previsao.audio]) {
      assert.ok(existe(`historias/${nome}.mp3`), nome);
    }
    for (const { audio, texto } of paginas) {
      const tempos = TEMPOS[audio];
      assert.equal(tempos.length, palavrasDe(texto).length, audio);
      assert.deepEqual(tempos, [...tempos].sort((a, b) => a - b), audio);
    }
  }
});

test('o destaque acompanha a fala', () => {
  assert.equal(palavraEm([0.1, 0.5, 0.9], 0), -1);
  assert.equal(palavraEm([0.1, 0.5, 0.9], 0.5), 1);
  assert.equal(palavraEm([0.1, 0.5, 0.9], 7), 2);
});
