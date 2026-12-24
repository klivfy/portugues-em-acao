import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerCaminho } from '../js/caminho.js';
import { diaDeHoje } from '../js/dia.js';
import { ler, lerFases, lerPalavras } from '../js/progresso.js';
import { criarRodada, escolherItens } from '../js/rodada.js';

const memoria = () => {
  const dados = new Map();
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v) };
};
const nomeDe = (x) => x;

test('o item errado volta no fim da rodada, uma vez, e não muda a nota', () => {
  const m = memoria();
  const r = criarRodada({ jogo: 'montar', itens: ['a', 'b', 'c'], nomeDe, fase: { id: 'fase-x-1' } }, m);
  const vistos = [];
  do {
    vistos.push(r.item + (r.revisao ? '*' : ''));
    r.concluir(r.item !== 'b');
  } while (r.avancar());
  assert.deepEqual(vistos, ['a', 'b', 'c', 'b*']);
  assert.equal(r.terminar().estrelas, 2);
  assert.deepEqual(ler(m).montar, { rodadas: 1, acertos: 2, total: 3 });
  assert.deepEqual(lerFases(m), { 'fase-x-1': 2 });
  assert.equal(lerPalavras(m).b.acertos, 0);
});

test('o treino marca o dia e não vira fase com estrelas', () => {
  const m = memoria();
  const r = criarRodada({ jogo: 'montar', itens: ['ninho'], nomeDe, fase: { jogo: 'montar', treino: 'NH' } }, m);
  r.concluir(true);
  r.avancar();
  r.terminar();
  assert.deepEqual(lerFases(m), {});
  assert.equal(lerCaminho(m).treino, diaDeHoje());
  assert.equal(ler(m).montar.rodadas, 1);
});

test('no máximo dois itens voltam', () => {
  const r = criarRodada({ jogo: 'ler', itens: ['a', 'b', 'c', 'd'], nomeDe }, memoria());
  do r.concluir(false); while (r.avancar());
  assert.equal(r.total, 6);
});

test('a rodada conta a figurinha ganha', () => {
  const m = memoria();
  const acertosAntes = (n) => m.setItem('pea-palavras', JSON.stringify({ a: { acertos: n, proxima: 5, dia: 4 } }));
  const jogar = () => {
    const r = criarRodada({ jogo: 'ler', itens: ['a'], nomeDe }, m);
    r.concluir(true);
    return r.terminar().novas;
  };
  acertosAntes(1);
  assert.deepEqual(jogar(), []);
  acertosAntes(2);
  assert.deepEqual([jogar(), jogar()], [['a'], []]);
});

test('escolhe primeiro o que foi errado, depois o que nunca foi visto, por fim o que já sabe', () => {
  const palavras = {
    errada: { acertos: 0, proxima: 100 },
    paraRever: { acertos: 3, proxima: 99 },
    sabe: { acertos: 4, proxima: 107 },
  };
  const lista = ['sabe', 'nova1', 'errada', 'nova2', 'paraRever'];
  assert.deepEqual(escolherItens(lista, 2, nomeDe, palavras, 100).sort(), ['errada', 'paraRever']);
  assert.ok(!escolherItens(lista, 4, nomeDe, palavras, 100).includes('sabe'));
});

test('jogo que não treina leitura conta a rodada, mas não dá figurinha', () => {
  const dados = new Map();
  const m = { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v) };
  const rodada = criarRodada({ jogo: 'cacar', itens: ['bola'], nomeDe: (x) => x, treina: false }, m);
  rodada.concluir(true);
  assert.equal(rodada.avancar(), false);
  assert.equal(rodada.terminar().estrelas, 3);
  assert.equal(dados.has('pea-palavras'), false);
  assert.equal(JSON.parse(dados.get('pea-progresso')).cacar.rodadas, 1);
});

test('item que não treina palavra nenhuma não aparece no fim', () => {
  const r = criarRodada({ jogo: 'historia', itens: ['a', 'b'], nomeDe: (x) => (x === 'a' ? 'a' : null), treina: false }, memoria());
  do r.concluir(true); while (r.avancar());
  assert.deepEqual(r.terminar().nomes, ['a']);
});

test('a revisão marca o dia e não vira fase com estrelas', () => {
  const m = memoria();
  const r = criarRodada({ jogo: 'montar', itens: ['bola'], nomeDe, fase: { jogo: 'montar', revisao: true } }, m);
  r.concluir(true);
  r.terminar();
  assert.deepEqual(lerFases(m), {});
  assert.equal(lerCaminho(m).revisao, diaDeHoje());
});
