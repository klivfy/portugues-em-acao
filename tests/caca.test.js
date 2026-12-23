import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SONS, faltam, novaCaca, tocarFigura } from '../js/caca.js';

test('cada som tem ao menos três palavras, e nenhuma palavra está em dois sons', () => {
  for (const { letra, palavras } of SONS) {
    assert.ok(palavras.length >= 3 && palavras.every(Boolean), letra);
    for (const { palavra } of palavras) assert.ok(palavra.startsWith(letra), palavra);
  }
  // Escrita igual com som diferente: "chave" não pode estar no grupo do C.
  assert.ok(SONS.find((s) => s.letra === 'C').palavras.every((p) => !p.palavra.startsWith('CH')));
  const todas = SONS.flatMap((s) => s.palavras);
  assert.equal(new Set(todas).size, todas.length);
});

test('a pergunta tem seis figuras diferentes, com duas ou três certas e sem a palavra ouvida', () => {
  for (const som of SONS) {
    for (let i = 0; i < 30; i++) {
      const { alvo, certas, figuras } = novaCaca(som);
      assert.equal(new Set(figuras).size, 6);
      assert.ok(!figuras.includes(alvo));
      assert.ok(certas.length === 2 || certas.length === 3);
      assert.deepEqual(figuras.filter((f) => som.palavras.includes(f)).length, certas.length);
    }
  }
});

test('achar todas resolve; a errada conta como erro e a repetida não conta', () => {
  let caca = novaCaca(SONS[0]);
  const errada = caca.figuras.find((f) => !caca.certas.includes(f));
  const erro = tocarFigura(caca, errada);
  assert.equal(erro.acertou, false);
  assert.equal(erro.caca.erros, 1);
  for (const certa of caca.certas) caca = tocarFigura(caca, certa).caca;
  assert.equal(faltam(caca), 0);
  assert.equal(caca.erros, 0);
  assert.equal(tocarFigura(caca, caca.certas[0]), null);
});
