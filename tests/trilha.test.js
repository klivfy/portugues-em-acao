import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PALAVRAS } from '../js/conteudo.js';
import { JOGOS } from '../js/progresso.js';
import { ILHAS, acharFase, estrelasDaRodada, faseAberta, faseAtual } from '../js/trilha.js';

test('toda ilha tem desenho e toda fase tem o que jogar', () => {
  assert.equal(ILHAS.length, 6);
  for (const ilha of ILHAS) {
    assert.ok(existsSync(new URL(`../img/ilha-${ilha.id}.svg`, import.meta.url)), ilha.id);
    for (const fase of ilha.fases) {
      assert.equal(acharFase(fase.id), fase);
      assert.ok(JOGOS.includes(fase.jogo));
      const minimo = fase.jogo === 'historia' ? 2 : 3;
      if (fase.itens) assert.ok(fase.itens.length >= minimo && fase.itens.every(Boolean), fase.id);
    }
  }
});

test('as fases de montar usam todas as palavras, uma vez cada', () => {
  const usadas = ILHAS.flatMap((i) => i.fases).filter((f) => f.jogo === 'montar' && f.itens).flatMap((f) => f.itens);
  assert.deepEqual(usadas.map((p) => p.palavra).sort(), PALAVRAS.map((p) => p.palavra).sort());
});

test('uma fase abre a seguinte, e a primeira de cada ilha já vem aberta', () => {
  assert.ok(faseAberta(acharFase('fase-silabas-1'), {}));
  assert.ok(faseAberta(acharFase('fase-frases-1'), {}));
  assert.ok(!faseAberta(acharFase('fase-silabas-2'), {}));
  assert.ok(faseAberta(acharFase('fase-silabas-2'), { 'fase-silabas-1': 1 }));
  assert.equal(faseAtual({}).id, 'fase-letras-1');
  assert.equal(faseAtual({ 'fase-letras-1': 1 }).id, 'fase-letras-2');
});

test('fase desconhecida não abre nada', () => {
  assert.equal(acharFase('fase-historias-99'), null);
  assert.equal(acharFase('constructor'), null);
});

test('terminar sempre dá estrela; acertar tudo de primeira dá três', () => {
  assert.deepEqual([0, 2, 3, 4, 5].map((a) => estrelasDaRodada(a, 5)), [1, 1, 2, 2, 3]);
});
