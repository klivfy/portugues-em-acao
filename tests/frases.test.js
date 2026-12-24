import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PALAVRAS } from '../js/conteudo.js';
import { COMPLETAR, LER } from '../js/frases.js';

test('há pelo menos 24 frases por jogo, sem repetição de texto nem de gravação', () => {
  for (const lista of [LER, COMPLETAR]) {
    assert.ok(lista.length >= 24);
    const gravadas = lista.map((i) => i.audio).filter(Boolean);
    assert.equal(new Set(gravadas).size, gravadas.length);
    assert.equal(new Set(lista.map((i) => i.frase)).size, lista.length);
  }
});

test('cada pergunta tem três opções diferentes', () => {
  for (const { certa, erradas, frase } of [...LER, ...COMPLETAR]) {
    assert.equal(new Set([certa, ...erradas]).size, 3, frase);
  }
});

test('em "Complete a frase" há uma lacuna, e toda opção é uma palavra com som e figura', () => {
  const conhecidas = new Set(PALAVRAS.map((p) => p.palavra.toLowerCase()));
  for (const { frase } of COMPLETAR) assert.equal(frase.split('___').length, 2, frase);
  for (const { certa, erradas } of [...LER, ...COMPLETAR]) {
    for (const opcao of [certa, ...erradas]) assert.ok(conhecidas.has(opcao), opcao);
  }
});

test('a pista de "Leia e escolha" não traz nenhuma das respostas escrita', () => {
  for (const { frase, certa, erradas } of LER) {
    const escritas = frase.toLowerCase().match(/\p{L}+/gu);
    for (const opcao of [certa, ...erradas]) assert.ok(!escritas.includes(opcao), `${frase} ${opcao}`);
  }
});
