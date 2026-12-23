import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acharPalavra } from '../js/conteudo.js';
import { NIVEIS, novaSondagem, novoItem, responderSondagem } from '../js/sondagem.js';
import { acharFase } from '../js/trilha.js';

// Quem sabe até certo nível: acerta tudo abaixo dele e erra dali para cima.
function brincar(idade, sabeAte) {
  let s = novaSondagem(idade);
  let perguntas = 0;
  while (!s.inicio) {
    perguntas += 1;
    assert.ok(perguntas < 40, 'a sondagem precisa acabar');
    s = responderSondagem(s, s.nivel < sabeAte);
  }
  return { inicio: s.inicio, perguntas };
}

test('começa perto do que se espera para a idade', () => {
  assert.deepEqual([4, 5, 6, 7, 8, 9, 10, null].map((i) => novaSondagem(i).nivel), [0, 0, 1, 2, 2, 3, 3, 0]);
});

test('cada nível leva a uma fase que existe', () => {
  for (const { inicio } of NIVEIS) assert.ok(acharFase(inicio), inicio);
});

test('a criança começa pelo primeiro nível que ainda não sabe, qualquer que seja a idade', () => {
  for (const idade of [4, 6, 7, 10]) {
    NIVEIS.forEach(({ inicio }, nivel) => assert.equal(brincar(idade, nivel).inicio, inicio, `${idade} anos, nível ${nivel}`));
    assert.equal(brincar(idade, NIVEIS.length).inicio, 'fase-historias-1');
  }
});

test('é curta: no máximo 20 perguntas', () => {
  for (const idade of [4, 6, 7, 10]) {
    for (let nivel = 0; nivel <= NIVEIS.length; nivel++) assert.ok(brincar(idade, nivel).perguntas <= 20);
  }
});

test('três acertos passam de nível; dois erros encerram', () => {
  let s = novaSondagem(7);
  s = responderSondagem(responderSondagem(responderSondagem(s, true), false), true);
  assert.equal(s.nivel, 2);
  assert.equal(responderSondagem(s, true).nivel, 3);
  assert.equal(responderSondagem(s, false).nivel, 1);
});

test('toda pergunta tem uma resposta certa entre opções diferentes', () => {
  NIVEIS.forEach((nivel, n) => {
    const usados = [];
    for (let i = 0; i < 4; i++) {
      const item = novoItem(n, usados);
      assert.ok(item.opcoes.includes(item.certa), nivel.id);
      assert.equal(new Set(item.opcoes).size, item.opcoes.length, nivel.id);
      assert.ok(item.opcoes.length >= 3, nivel.id);
      assert.ok(!usados.includes(item.chave), `${nivel.id} repetiu ${item.chave}`);
      if (nivel.id !== 'letras') assert.ok(item.opcoes.every(acharPalavra), nivel.id);
      usados.push(item.chave);
    }
  });
});

test('no nível dos sons, só a certa começa como a palavra ouvida', () => {
  for (let i = 0; i < 30; i++) {
    const { alvo, certa, opcoes } = novoItem(0, []);
    assert.notEqual(alvo, certa);
    assert.equal(alvo[0], certa[0]);
    assert.deepEqual(opcoes.filter((o) => o[0] === alvo[0]), [certa]);
  }
});
