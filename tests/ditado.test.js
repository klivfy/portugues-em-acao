import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PALAVRAS, acharPalavra } from '../js/conteudo.js';
import { ajuda, escrever, novoDitado, terminou } from '../js/ditado.js';
import { audioDaLetra } from '../js/letras.js';

const peca = (d, letra) => d.pecas.find((p) => p.letra === letra && !d.usadas.includes(p.id)).id;

test('toda palavra pode ser escrita, com letras a mais que não são dela e nome de letra gravado', () => {
  for (const palavra of PALAVRAS) {
    let d = novoDitado(palavra);
    const sobras = d.pecas.map((p) => p.letra).filter((l) => !palavra.palavra.includes(l));
    assert.ok(sobras.length >= 2 && sobras.length <= 3, palavra.palavra);
    assert.equal(d.pecas.length, palavra.palavra.length + sobras.length);
    for (const { letra } of d.pecas) {
      assert.ok(existsSync(new URL(`../audio/${audioDaLetra(letra)}.mp3`, import.meta.url)), letra);
    }
    for (const letra of palavra.palavra) d = escrever(d, peca(d, letra)).ditado;
    assert.ok(terminou(d), palavra.palavra);
    assert.equal(d.erros, 0);
  }
});

test('a letra errada não entra, e depois de dois erros o jogo aponta a certa', () => {
  let d = novoDitado(acharPalavra('gato'));
  const errada = peca(d, 'T');
  d = escrever(d, errada).ditado;
  assert.deepEqual(d.usadas, []);
  assert.equal(ajuda(d), null);
  d = escrever(d, errada).ditado;
  assert.equal(d.pecas[ajuda(d)].letra, 'G');
  d = escrever(d, ajuda(d)).ditado;
  assert.equal(ajuda(d), null);
  assert.equal(d.erros, 2);
  assert.equal(escrever(d, d.usadas[0]), null);
});
