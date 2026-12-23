import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PALAVRAS } from '../js/conteudo.js';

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
  assert.deepEqual([...nomes, 'muito-bem', 'quase', 'fim'].filter(falta), []);
});
