import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apagarCaminho, fasesLiberadas, guardarInicio, historiasProntas, lerCaminho, marcarTreino, proximoPasso } from '../js/caminho.js';
import { PALAVRAS, simples } from '../js/conteudo.js';
import { CONTOS } from '../js/contos.js';

const memoria = () => {
  const dados = new Map();
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};
const HOJE = 100;
const nada = { inicio: null, dia: 0, treino: 0 };
const passo = (dados) => proximoPasso({ estrelas: {}, palavras: {}, sons: {}, idade: 7, caminho: nada, hoje: HOJE, ...dados });
const sabe = (lista) => Object.fromEntries(lista.map((p) => [p.audio, { acertos: 1 }]));

test('quem nunca jogou é convidado para a brincadeira de sondagem', () => {
  assert.equal(passo({}).tipo, 'sondagem');
  assert.equal(passo({ estrelas: { 'fase-letras-1': 1 } }).tipo, 'fase');
});

test('depois da sondagem, o caminho começa onde ela apontou', () => {
  const caminho = { ...nada, inicio: 'fase-palavras-1' };
  assert.equal(passo({ caminho }).fase.id, 'fase-palavras-1');
  assert.equal(passo({ caminho, estrelas: { 'fase-palavras-1': 2 } }).fase.id, 'fase-palavras-2');
  // jogar outra ilha por curiosidade não tira a criança do caminho
  assert.equal(passo({ caminho, estrelas: { 'fase-palavras-1': 2, 'fase-historias-1': 1 } }).fase.id, 'fase-palavras-2');
});

test('o que ficou fraco volta, uma vez por dia', () => {
  const palavras = { ninho: { acertos: 0 }, galinha: { acertos: 0 } };
  const estrelas = { 'fase-letras-1': 1 };
  const { tipo, fase } = passo({ palavras, estrelas });
  assert.equal(tipo, 'treino');
  assert.equal(fase.jogo, 'montar');
  assert.equal(fase.treino, 'NH');
  assert.deepEqual(fase.itens.slice(0, 2).map((p) => p.audio).sort(), ['galinha', 'ninho']);
  assert.equal(passo({ palavras, estrelas, caminho: { ...nada, treino: HOJE } }).tipo, 'fase');
  assert.equal(passo({ palavras, estrelas, caminho: { ...nada, treino: HOJE - 1 } }).tipo, 'treino');
});

test('som que a criança errou duas vezes volta na Caça ao som, com outros dois', () => {
  const { tipo, fase } = passo({ sons: { F: [false, false] }, estrelas: { 'fase-letras-1': 1 } });
  assert.equal(tipo, 'treino');
  assert.equal(fase.jogo, 'cacar');
  assert.equal(fase.treino, 'F');
  assert.equal(fase.itens.length, 3);
  assert.ok(fase.itens.some((s) => s.letra === 'F'));
});

test('as primeiras histórias ficam prontas com as sílabas simples', () => {
  const faceis = CONTOS.filter((c) => c.facil);
  assert.deepEqual(historiasProntas({}), []);
  const palavras = sabe(PALAVRAS.filter(simples).slice(0, 8));
  assert.deepEqual(historiasProntas(palavras), faceis);
  const { tipo, fase } = passo({ palavras, estrelas: { 'fase-silabas-1': 3 } });
  assert.equal(tipo, 'historia');
  assert.equal(fase.conto, faceis[0]);
});

test('abrem fora de ordem as histórias prontas e a ilha até onde a sondagem apontou', () => {
  const palavras = sabe(PALAVRAS.filter(simples).slice(0, 8));
  assert.deepEqual(fasesLiberadas({}, null), []);
  assert.deepEqual(fasesLiberadas(palavras, null), ['fase-silabas-8', 'fase-silabas-9', 'fase-silabas-10']);
  assert.deepEqual(fasesLiberadas({}, 'fase-letras-5'), [1, 2, 3, 4, 5].map((n) => `fase-letras-${n}`));
});

test('história pronta e já lida não é indicada de novo', () => {
  const palavras = sabe(PALAVRAS.filter(simples).slice(0, 8));
  const estrelas = { 'fase-silabas-8': 1, 'fase-silabas-9': 1, 'fase-silabas-10': 1 };
  assert.equal(passo({ palavras, estrelas }).tipo, 'fase');
});

test('as outras histórias pedem as letras e os sons do texto delas', () => {
  assert.equal(historiasProntas(sabe(PALAVRAS)).length, CONTOS.length);
  const semNH = sabe(PALAVRAS.filter((p) => !p.palavra.includes('NH')));
  assert.ok(!historiasProntas(semNH).some((c) => c.titulo === 'O ovo da galinha'));
});

test('com tudo feito, resta o jogo livre', async () => {
  const { ILHAS } = await import('../js/trilha.js');
  const estrelas = Object.fromEntries(ILHAS.flatMap((i) => i.fases).map((f) => [f.id, 3]));
  assert.equal(passo({ estrelas, palavras: sabe(PALAVRAS) }).tipo, 'livre');
});

test('o caminho guarda o começo e o treino, e aguenta dado estragado', () => {
  const m = memoria();
  assert.deepEqual(lerCaminho(m), nada);
  guardarInicio('fase-silabas-1', 90, m);
  marcarTreino(95, m);
  assert.deepEqual(lerCaminho(m), { inicio: 'fase-silabas-1', dia: 90, treino: 95 });
  guardarInicio('fase-inventada-1', 91, m);
  assert.equal(lerCaminho(m).inicio, null);
  m.setItem('pea-caminho', '[1');
  assert.deepEqual(lerCaminho(m), nada);
  apagarCaminho(m);
  assert.equal(m.getItem('pea-caminho'), null);
});
