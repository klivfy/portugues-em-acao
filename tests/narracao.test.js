import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escolherVoz, falar } from '../js/narracao.js';

const voz = (lang, localService = true) => ({ lang, localService });

test('escolhe a voz pt-BR que funciona no aparelho', () => {
  const local = voz('pt-BR');
  assert.equal(escolherVoz([voz('en-US'), voz('pt-BR', false), local]), local);
});

test('aceita pt_BR, como alguns Androids informam', () => {
  const v = voz('pt_BR');
  assert.equal(escolherVoz([v]), v);
});

test('não usa voz de outro idioma nem voz que depende de servidor', () => {
  assert.equal(escolherVoz([voz('en-US'), voz('pt-BR', false)]), null);
});

test('sem suporte à fala, não quebra e informa que não falou', () => {
  assert.equal(falar('oi', undefined), false);
});
