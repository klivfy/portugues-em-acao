import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novaOrdem, porEmOrdem } from '../js/ordem.js';

test('as cenas nunca aparecem já na ordem certa', () => {
  for (let i = 0; i < 20; i++) {
    const { mostradas } = novaOrdem([0, 2, 4], () => i / 20);
    assert.deepEqual([...mostradas].sort(), [0, 2, 4]);
    assert.notDeepEqual(mostradas, [0, 2, 4]);
  }
});

test('a criança toca as cenas da primeira à última', () => {
  let ordem = novaOrdem([0, 2, 4]);
  for (const [cena, pronta] of [[0, false], [2, false], [4, true]]) {
    const jogada = porEmOrdem(ordem, cena);
    assert.equal(jogada.acertou, true);
    ordem = jogada.ordem;
    assert.equal(ordem.pronta, pronta);
  }
  assert.equal(ordem.erros, 0);
});

test('tocar fora de ordem conta um erro e não perde o que já está certo', () => {
  let { ordem } = porEmOrdem(novaOrdem([0, 2, 4]), 0);
  const errada = porEmOrdem(ordem, 4);
  assert.equal(errada.acertou, false);
  assert.deepEqual([errada.ordem.feitas, errada.ordem.erros], [[0], 1]);
});

test('cena já posta não vale de novo', () => {
  const { ordem } = porEmOrdem(novaOrdem([0, 2, 4]), 0);
  assert.equal(porEmOrdem(ordem, 0), null);
});
