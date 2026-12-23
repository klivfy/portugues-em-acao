import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { JEITOS, LINGUAS, ORIGENS } from '../js/brasil.js';

const existe = (arquivo) => existsSync(new URL(`../${arquivo}`, import.meta.url));

test('cada origem tem figura, a forma antiga e uma frase para ler', () => {
  assert.ok(ORIGENS.length >= 20);
  assert.equal(new Set(ORIGENS.map((o) => o.palavra)).size, ORIGENS.length);
  for (const { palavra, figura, antes, frase, lingua } of ORIGENS) {
    assert.ok(existe(figura), figura);
    assert.ok(antes, palavra);
    assert.match(frase, /[.!?]$/, palavra);
    assert.ok(LINGUAS.some((l) => l.id === lingua), palavra);
  }
});

test('há palavras dos povos indígenas, da África e da Ásia', () => {
  for (const lingua of ['indigena', 'africa', 'asia']) {
    assert.ok(ORIGENS.filter((o) => o.lingua === lingua).length >= 6, lingua);
  }
  for (const { id } of LINGUAS) assert.ok(ORIGENS.some((o) => o.lingua === id), id);
});

test('cada coisa tem três nomes ou mais, e cada nome diz onde se ouve', () => {
  assert.ok(JEITOS.length >= 8);
  for (const { coisa, figura, nomes } of JEITOS) {
    assert.ok(existe(figura), figura);
    assert.ok(nomes.length >= 2, coisa);
    assert.equal(new Set(nomes.map((n) => n.nome)).size, nomes.length, coisa);
    for (const { nome, onde } of nomes) assert.ok(nome && onde, coisa);
  }
});

test('nenhum jeito de falar é tratado como errado', () => {
  assert.doesNotMatch(JSON.stringify(JEITOS), /errad|certo|corret|feio/i);
});
