import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novaTroca, trocar, trocas } from '../js/troca.js';
import { IMPROPRIAS } from '../js/palavra.js';
import { ILHAS } from '../js/trilha.js';

const todas = ILHAS.flatMap((i) => i.fases).filter((f) => f.jogo === 'trocar').flatMap((f) => f.itens);

test('em cada par muda uma sílaba só', () => {
  assert.ok(todas.length >= 15);
  for (const { de, para, casa } of todas) {
    assert.equal(de.silabas.length, para.silabas.length, para.palavra);
    assert.equal(de.silabas.filter((s, i) => s !== para.silabas[i]).length, 1, para.palavra);
    assert.notEqual(de.silabas[casa], para.silabas[casa]);
  }
});

test('há três sílabas para escolher, uma certa, e a que já está na palavra não aparece', () => {
  for (const item of todas) {
    for (let i = 0; i < 20; i++) {
      const troca = novaTroca(item);
      const textos = troca.opcoes.map((o) => o.texto);
      assert.equal(new Set(textos).size, 3);
      assert.equal(textos.filter((t) => t === troca.certa).length, 1);
      assert.ok(!textos.includes(item.de.silabas[item.casa]));
    }
  }
});

test('a certa forma a palavra; a errada conta erro e diz se formou outra palavra', () => {
  const troca = novaTroca(trocas('gato-pato')[0]);
  assert.deepEqual(trocar(troca, 'PA'), { acertou: true, silabas: ['PA', 'TO'], palavra: troca.para, troca });
  const rato = trocar(troca, 'RA');
  assert.equal(rato.acertou, false);
  assert.equal(rato.palavra.palavra, 'RATO');
  assert.equal(rato.troca.erros, 1);
  assert.equal(trocar(troca, 'LU').palavra, undefined);
});

test('nenhuma troca forma palavra imprópria', () => {
  const ruins = new Set([...IMPROPRIAS.map((p) => p.join('')), 'CACA', 'COCO']);
  for (const item of todas) {
    for (let i = 0; i < 200; i++) {
      const troca = novaTroca(item);
      for (const { texto } of troca.opcoes) {
        const formada = trocar(troca, texto).silabas.join('');
        assert.ok(!ruins.has(formada), formada);
      }
    }
  }
});
