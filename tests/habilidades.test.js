import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HABILIDADES, aprendidas, avaliar, paraPraticar, separarPalavras } from '../js/habilidades.js';
import { JOGOS, registrarPalavra, registrarRodada } from '../js/progresso.js';

const memoria = (inicial = {}) => {
  const dados = new Map(Object.entries(inicial));
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};
const de = (m, nome) => avaliar(m).find((h) => h.nome === nome);

// Em "Fale comigo" ninguém dá nota, então ele não entra no painel.
test('todo jogo com resposta certa treina uma habilidade, e só uma', () => {
  assert.deepEqual(HABILIDADES.flatMap((h) => h.jogos).sort(), JOGOS.filter((j) => j !== 'voz').sort());
});

test('a situação vem dos acertos de primeira', () => {
  const m = memoria();
  assert.equal(de(m, 'Ler frases').situacao, 'nova');
  registrarRodada('historia', { acertos: 2, total: 2 }, m);
  registrarRodada('ditar', { acertos: 1, total: 5 }, m);
  registrarRodada('ler', { acertos: 3, total: 5 }, m);
  registrarRodada('cacar', { acertos: 5, total: 5 }, m);
  assert.equal(de(m, 'Entender histórias').situacao, 'pouco');
  assert.equal(de(m, 'Escrever o que ouve').situacao, 'praticar');
  assert.equal(de(m, 'Ler frases').situacao, 'aprendendo');
  assert.equal(de(m, 'Perceber os sons').situacao, 'domina');
  assert.equal(paraPraticar(avaliar(m)).nome, 'Escrever o que ouve');
});

test('quem melhorou deixa de aparecer como dificuldade', () => {
  const m = memoria();
  for (let i = 0; i < 6; i++) registrarRodada('ditar', { acertos: 0, total: 5 }, m);
  for (let i = 0; i < 4; i++) registrarRodada('ditar', { acertos: 5, total: 5 }, m);
  assert.equal(de(m, 'Escrever o que ouve').situacao, 'domina');
  assert.equal(paraPraticar(avaliar(m)), null);
});

test('o progresso antigo, sem as últimas rodadas, é avaliado pelo total', () => {
  const m = memoria({ 'pea-progresso': '{"montar":{"rodadas":3,"acertos":14,"total":15}}' });
  assert.equal(de(m, 'Juntar sílabas').situacao, 'domina');
});

test('as palavras são separadas por domínio', () => {
  const m = memoria();
  for (const dia of [1, 2, 5]) registrarPalavra('bola', true, dia, m);
  registrarPalavra('gato', true, 1, m);
  registrarPalavra('pato', false, 1, m);
  const nomes = Object.fromEntries(Object.entries(separarPalavras(m)).map(([k, v]) => [k, v.map((p) => p.audio)]));
  assert.deepEqual(nomes, { domina: ['bola'], aprendendo: ['gato'], praticar: ['pato'] });
});

test('a criança vê as palavras que aprendeu, das mais recentes às mais antigas', () => {
  const m = memoria();
  assert.deepEqual(aprendidas(m), []);
  for (const dia of [1, 2, 5]) registrarPalavra('bola', true, dia, m);
  for (const dia of [3, 4, 7]) registrarPalavra('gato', true, dia, m);
  registrarPalavra('pato', true, 8, m);
  assert.deepEqual(aprendidas(m).map((p) => p.audio), ['gato', 'bola']);
  registrarPalavra('gato', false, 9, m); // errar não tira do lugar o que ela já ganhou
  assert.deepEqual(aprendidas(m).map((p) => p.audio), ['bola', 'gato']);
});
