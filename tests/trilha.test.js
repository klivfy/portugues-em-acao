import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PALAVRAS } from '../js/conteudo.js';
import { LETRAS, MINUSCULAS } from '../js/letras.js';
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

test('o caminho pode abrir fases fora de ordem, e fase jogada não tranca', () => {
  const fase = acharFase('fase-silabas-9');
  assert.ok(!faseAberta(fase, {}));
  assert.ok(!faseAberta(acharFase('fase-silabas-4'), {}, [fase.id]));
  assert.ok(faseAberta(fase, {}, [fase.id]));
  assert.ok(faseAberta(fase, { [fase.id]: 1 }));
});

test('as fases antigas continuam no mesmo número, para ninguém perder estrelas', () => {
  const jogos = Object.fromEntries(ILHAS.map((i) => [i.id, i.fases.map((f) => f.jogo[0]).join('')]));
  assert.deepEqual(jogos, {
    letras: 'ccccttttttttttc', silabas: 'mmmmmddhhhmmtd', palavras: 'mmmmdmmmmmd', desafios: 'tmmmtmmmtmmmddmmmmmmtmtd', frases: 'lclcplclc', historias: 'hhhhhh',
  });
});

test('a Ilha das Letras traça todas as maiúsculas e todas as minúsculas', () => {
  const tracadas = ILHAS[0].fases.filter((f) => f.jogo === 'tracar').flatMap((f) => f.itens);
  assert.deepEqual(new Set(tracadas), new Set([...LETRAS, ...MINUSCULAS]));
  assert.equal(tracadas.length, 52);
});

test('a Bianca espera depois da última fase feita, sem puxar a criança para trás', () => {
  assert.equal(faseAtual({ 'fase-silabas-1': 2, 'fase-silabas-2': 1 }).id, 'fase-silabas-3');
  const historias = ILHAS.at(-1).fases.map((f) => [f.id, 3]);
  assert.equal(faseAtual(Object.fromEntries(historias)).id, 'fase-letras-1');
  assert.equal(faseAtual(Object.fromEntries(ILHAS.flatMap((i) => i.fases).map((f) => [f.id, 1]))), null);
});

test('sem nenhuma fase feita, o ponto de partida vem da idade', () => {
  const ilhas = [4, 5, 6, 7, 8, 9, 10, null].map((idade) => faseAtual({}, idade).id);
  assert.deepEqual(ilhas, [
    'fase-letras-1', 'fase-letras-1', 'fase-letras-1', 'fase-silabas-1', 'fase-palavras-1', 'fase-frases-1', 'fase-historias-1',
    'fase-letras-1',
  ]);
  assert.equal(faseAtual({ 'fase-letras-1': 1 }, 10).id, 'fase-letras-2');
});

test('fase desconhecida não abre nada', () => {
  assert.equal(acharFase('fase-historias-99'), null);
  assert.equal(acharFase('constructor'), null);
});

test('terminar sempre dá estrela; acertar tudo de primeira dá três', () => {
  assert.deepEqual([0, 2, 3, 4, 5].map((a) => estrelasDaRodada(a, 5)), [1, 1, 2, 2, 3]);
});
