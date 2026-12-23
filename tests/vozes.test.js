import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acharTexto } from '../js/biblioteca.js';
import { acharVoz, apagarVozes, guardarVoz, situacaoDaVoz, vozesGuardadas } from '../js/vozes.js';

const deposito = (falha) => {
  const dados = new Map();
  return {
    guardar: async (nome, valor) => {
      if (falha) throw new Error('sem espaço');
      dados.set(nome, valor);
    },
    achar: async (nome) => dados.get(nome),
    nomes: async () => [...dados.keys()],
    apagar: async (nome) => void dados.delete(nome),
  };
};
const som = (letras) => new Blob([letras], { type: 'audio/webm' });

test('a voz gravada volta igual', async () => {
  const d = deposito();
  assert.equal(await guardarVoz('poema-1-1', som('oi'), d), true);
  const voz = await acharVoz('poema-1-1', d);
  assert.equal(voz.type, 'audio/webm');
  assert.equal(await voz.text(), 'oi');
  assert.equal(await acharVoz('poema-1-2', d), null);
});

test('gravação vazia ou sem espaço não conta como guardada', async () => {
  assert.equal(await guardarVoz('poema-1-1', som(''), deposito()), false);
  assert.equal(await guardarVoz('poema-1-1', som('oi'), deposito(true)), false);
});

test('o adulto apaga um texto, e os outros ficam', async () => {
  const d = deposito();
  for (const nome of ['poema-1-1', 'poema-1-2', 'historia-1-1']) await guardarVoz(nome, som('oi'), d);
  await apagarVozes(['poema-1-1', 'poema-1-2'], d);
  assert.deepEqual(await vozesGuardadas(d), new Set(['historia-1-1']));
});

test('e apaga todas de uma vez', async () => {
  const d = deposito();
  for (const nome of ['poema-1-1', 'historia-1-1']) await guardarVoz(nome, som('oi'), d);
  await apagarVozes(undefined, d);
  assert.deepEqual(await vozesGuardadas(d), new Set());
});

test('sem depósito no aparelho, o jogo segue sem as vozes', async () => {
  const quebrado = { nomes: async () => { throw new Error('bloqueado'); }, achar: async () => { throw new Error('bloqueado'); } };
  assert.deepEqual(await vozesGuardadas(quebrado), new Set());
  assert.equal(await acharVoz('poema-1-1', quebrado), null);
});

test('o adulto vê quanto falta gravar de cada texto', () => {
  const texto = acharTexto('historia-1');
  assert.equal(situacaoDaVoz(texto, new Set()), 'nada');
  assert.equal(situacaoDaVoz(texto, new Set(['historia-1-1'])), 'parte');
  assert.equal(situacaoDaVoz(texto, new Set(texto.trechos.map((t) => t.audio))), 'inteiro');
});
