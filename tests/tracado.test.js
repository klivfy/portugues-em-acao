import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { acharPalavra } from '../js/conteudo.js';
import { LETRAS, MINUSCULAS, acharLetra, pontosDe } from '../js/letras.js';
import { lugar, novoTracado, podeComecar, seguir } from '../js/tracado.js';

test('o alfabeto está completo, com nome gravado e palavra que começa pela letra', () => {
  assert.equal(LETRAS.map((l) => l.letra).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  for (const { letra, audio, exemplo } of LETRAS) {
    assert.ok(existsSync(new URL(`../audio/${audio}.mp3`, import.meta.url)), audio);
    if (exemplo) assert.ok(acharPalavra(exemplo).palavra.startsWith(letra), exemplo);
  }
});

test('toda letra tem a forma minúscula, com o mesmo nome e a mesma palavra', () => {
  assert.equal(MINUSCULAS.length, 26);
  LETRAS.forEach((maiuscula, i) => {
    const { letra, audio, exemplo } = MINUSCULAS[i];
    assert.deepEqual([letra, audio, exemplo], [maiuscula.letra.toLowerCase(), maiuscula.audio, maiuscula.exemplo]);
    assert.equal(acharLetra(letra), MINUSCULAS[i]);
    assert.equal(acharLetra(maiuscula.letra), maiuscula);
  });
});

test('os traços ficam dentro do quadro e têm pontos próximos', () => {
  for (const { letra, tracos } of [...LETRAS, ...MINUSCULAS]) {
    for (const pontos of tracos.map(pontosDe)) {
      pontos.forEach(([x, y], i) => {
        assert.ok(x >= 5 && x <= 95 && y >= 5 && y <= 115, `${letra} ${x} ${y}`);
        if (i) assert.ok(Math.hypot(x - pontos[i - 1][0], y - pontos[i - 1][1]) < 4, letra);
      });
    }
  }
});

test('seguir o caminho, mesmo tremendo, termina a letra sem desvio', () => {
  for (const letra of [...LETRAS, ...MINUSCULAS]) {
    let t = novoTracado(letra);
    for (const pontos of t.tracos) {
      const vez = t.traco;
      assert.ok(podeComecar(t, ...pontos[0]), letra.letra);
      pontos.forEach(([x, y], i) => {
        if (!t.pronto && t.traco === vez) t = seguir(t, x + (i % 2 ? 4 : -4), y + (i % 3 ? 3 : -3)).tracado;
      });
    }
    assert.ok(t.pronto, letra.letra);
    assert.equal(t.desvios, 0, letra.letra);
  }
});

test('não dá para pular pedaço, e sair do caminho conta um desvio sem perder o que foi feito', () => {
  let t = novoTracado(LETRAS.find((l) => l.letra === 'L'));
  assert.equal(podeComecar(t, 78, 108), false);
  for (let y = 12; y <= 60; y += 2) t = seguir(t, 28, y).tracado;
  const antes = lugar(t);
  const fora = seguir(t, 78, 108);
  assert.equal(fora.situacao, 'fora');
  assert.equal(fora.tracado.desvios, 1);
  assert.deepEqual(lugar(fora.tracado), antes);
});
