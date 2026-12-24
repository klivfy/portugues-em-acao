import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BNCC, FICHAS } from '../js/professor.js';
import { TELAS } from '../js/rotas.js';

test('cada ficha tem objetivo, passos e habilidades da BNCC com o texto delas', () => {
  assert.ok(FICHAS.length >= 8);
  assert.equal(new Set(FICHAS.map((f) => f.id)).size, FICHAS.length);
  for (const f of FICHAS) {
    assert.ok(f.titulo && f.anos && f.material && f.observar && f.passos.length >= 3, f.id);
    assert.ok(f.habilidades.length, f.id);
    for (const codigo of f.habilidades) assert.ok(BNCC[codigo], `${f.id}: ${codigo}`);
    assert.ok(TELAS.includes(f.tela), f.id);
  }
});

test('todo código citado é usado, e o ano dele cabe na ficha', () => {
  const usados = new Set(FICHAS.flatMap((f) => f.habilidades));
  assert.deepEqual(Object.keys(BNCC).filter((c) => !usados.has(c)), []);
  const cobre = { '01': [1], '02': [2], '03': [3], 12: [1, 2], 15: [1, 2, 3, 4, 5], 35: [3, 4, 5] };
  for (const f of FICHAS) {
    const [de, ate = de] = f.anos.match(/\d/g).map(Number);
    for (const codigo of f.habilidades) {
      const anos = cobre[codigo.slice(2, 4)];
      assert.ok(anos.some((a) => a >= de && a <= ate), `${f.id}: ${codigo}`);
    }
  }
});

test('o kit não pede cadastro nem nome de aluno', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const tela of ['professor', 'projetor']) {
    assert.doesNotMatch(html.split(`data-tela="${tela}"`)[1].split('</section>')[0], /<input/, tela);
  }
});
