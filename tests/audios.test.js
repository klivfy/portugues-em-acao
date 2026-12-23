import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PALAVRAS } from '../js/conteudo.js';
import { COMPLETAR, LER } from '../js/frases.js';

const raiz = new URL('../', import.meta.url);
const falta = (nome) => !existsSync(new URL(`audio/${nome}.mp3`, raiz));

test('toda palavra e toda sílaba têm narração', () => {
  const nomes = PALAVRAS.flatMap((p) => [p.audio, ...p.silabas.map((_, i) => `${p.audio}-${i + 1}`)]);
  assert.deepEqual(nomes.filter(falta), []);
});

test('toda fala citada na página e no jogo tem narração', () => {
  const html = readFileSync(new URL('index.html', raiz), 'utf8');
  const nomes = [...html.matchAll(/data-falar="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(nomes.length > 0);
  const doJogo = ['muito-bem', 'quase', 'fim', 'fim-ler', 'fim-completar', 'voce-montou', 'voce-escolheu', 'dica'];
  doJogo.push('instrucao-montar', 'instrucao-ler', 'instrucao-completar');
  assert.deepEqual([...nomes, ...doJogo].filter(falta), []);
});

test('toda frase tem narração', () => {
  assert.deepEqual([...LER, ...COMPLETAR].map((i) => i.audio).filter(falta), []);
});
