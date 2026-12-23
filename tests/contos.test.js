import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { acharPalavra } from '../js/conteudo.js';
import { CONTOS, palavraEm, palavrasDe } from '../js/contos.js';
import { TEMPOS } from '../js/tempos.js';

const existe = (arquivo) => existsSync(new URL(`../${arquivo}`, import.meta.url));

test('são seis historinhas de cinco páginas, com desenhos que existem', () => {
  assert.equal(CONTOS.length, 6);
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

test('tudo tem narração, e cada palavra da página tem seu tempo', () => {
  for (const { id, paginas, perguntas } of CONTOS) {
    for (const nome of [id, ...paginas.map((p) => p.audio), ...perguntas.map((p) => p.audio)]) {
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
