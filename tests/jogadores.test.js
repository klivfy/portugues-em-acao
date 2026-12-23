import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acharPalavraPorAudio } from '../js/conteudo.js';
import {
  BICHOS, IDADES, VAGAS, acrescentarJogador, escolherJogador, guardarIdade, idadeDe, lerJogadores, memoriaDe, tirarJogador,
  trocarBicho,
} from '../js/jogadores.js';
import { apagar, ler, registrarRodada } from '../js/progresso.js';

const memoria = (inicial = {}) => {
  const dados = new Map(Object.entries(inicial));
  return {
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => dados.set(k, v),
    removeItem: (k) => dados.delete(k),
  };
};

test('começa com um jogador, e o progresso antigo é dele', () => {
  const m = memoria({ 'pea-progresso': '{"ler":{"rodadas":2,"acertos":9,"total":10}}' });
  const { lista, atual } = lerJogadores(m);
  assert.deepEqual([lista.length, atual], [1, 1]);
  assert.equal(ler(memoriaDe(atual, m)).ler.rodadas, 2);
});

test('cabem quatro, sem bichinho repetido', () => {
  const m = memoria();
  assert.equal(acrescentarJogador('gato', m), null);
  assert.deepEqual(['sapo', 'pato', 'tatu', 'leao'].map((b) => acrescentarJogador(b, m)), [2, 3, 4, null]);
  assert.equal(lerJogadores(m).lista.length, VAGAS);
});

test('cada jogador tem o próprio progresso', () => {
  const m = memoria();
  acrescentarJogador('sapo', m);
  registrarRodada('ler', { acertos: 5, total: 5 }, memoriaDe(2, m));
  assert.equal(ler(memoriaDe(1, m)).ler.rodadas, 0);
  assert.equal(ler(memoriaDe(2, m)).ler.rodadas, 1);
  apagar(memoriaDe(1, m));
  assert.equal(ler(memoriaDe(2, m)).ler.rodadas, 1);
});

test('tirar libera a vaga, muda a vez se preciso e nunca tira o último', () => {
  const m = memoria();
  acrescentarJogador('sapo', m);
  escolherJogador(1, m);
  tirarJogador(1, m);
  assert.deepEqual(lerJogadores(m), { lista: [{ vaga: 2, bicho: 'sapo' }], atual: 2 });
  tirarJogador(2, m);
  assert.equal(lerJogadores(m).lista.length, 1);
  assert.equal(acrescentarJogador('gato', m), 1);
});

test('trocar o bichinho mantém a vaga', () => {
  const m = memoria();
  trocarBicho(1, 'leao', m);
  assert.deepEqual(lerJogadores(m).lista, [{ vaga: 1, bicho: 'leao' }]);
});

test('a idade fica no perfil de cada jogador, de 4 a 10 anos', () => {
  const m = memoria();
  acrescentarJogador('sapo', m);
  assert.deepEqual(IDADES, [4, 5, 6, 7, 8, 9, 10]);
  assert.equal(idadeDe(1, 100, m), null);
  guardarIdade(1, 6, 100, m);
  guardarIdade(2, 9, 100, m);
  trocarBicho(1, 'leao', m);
  escolherJogador(2, m);
  assert.deepEqual([idadeDe(1, 100, m), idadeDe(2, 100, m)], [6, 9]);
  tirarJogador(2, m);
  acrescentarJogador('pato', m);
  assert.equal(idadeDe(2, 100, m), null);
});

test('a criança faz um ano a mais a cada ano depois da resposta', () => {
  const m = memoria();
  guardarIdade(1, 6, 100, m);
  assert.deepEqual([464, 465, 830].map((dia) => idadeDe(1, dia, m)), [6, 7, 8]);
});

test('idade fora do combinado não é guardada', () => {
  const m = memoria();
  for (const ruim of [3, 11, '6', null]) guardarIdade(1, ruim, 100, m);
  assert.equal(idadeDe(1, 100, m), null);
  m.setItem('pea-jogadores', '{"lista":[{"vaga":1,"bicho":"gato","idade":40,"desde":1}],"atual":1}');
  assert.deepEqual(lerJogadores(m).lista, [{ vaga: 1, bicho: 'gato' }]);
});

test('lista estragada não quebra o jogo', () => {
  for (const ruim of ['{', 'null', '{"lista":3}', '{"lista":[{"vaga":9,"bicho":"gato"},null]}', '{"lista":[{"vaga":1,"bicho":"dragao"}],"atual":7}']) {
    assert.deepEqual(lerJogadores(memoria({ 'pea-jogadores': ruim })), { lista: [{ vaga: 1, bicho: 'gato' }], atual: 1 }, ruim);
  }
});

test('todo bichinho tem desenho e nome', () => {
  for (const b of BICHOS) assert.ok(acharPalavraPorAudio(b), b);
});
