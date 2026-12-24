import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PALAVRAS } from '../js/conteudo.js';
import { IMPROPRIAS, colocar, conferir, dica, novaPartida, retirar, sortearIntrusas, sortearRodada } from '../js/palavra.js';

const banana = { palavra: 'BANANA', silabas: ['BA', 'NA', 'NA'] };
const texto = (p, id) => p.pecas.find((x) => x.id === id).texto;
const pecas = (p, ...textos) => {
  const livres = [...p.pecas];
  return textos.map((t) => livres.splice(livres.findIndex((x) => x.texto === t), 1)[0].id);
};
const montar = (p, ...textos) => pecas(p, ...textos).reduce((q, id) => colocar(q, id), p);

test('toda palavra tem sílabas sobrando, com som e sem repetir as da palavra', () => {
  const sons = new Set(PALAVRAS.flatMap((p) => p.silabas.map((_, i) => `${p.audio}-${i + 1}`)));
  for (const palavra of PALAVRAS) {
    const quantas = Math.max(4 - palavra.silabas.length, 0); // jabuticaba já enche a mesa
    const intrusas = sortearIntrusas(palavra, PALAVRAS, quantas);
    assert.equal(new Set(intrusas.map((i) => i.texto)).size, quantas, palavra.palavra);
    for (const { texto: t } of intrusas) assert.ok(!palavra.silabas.includes(t), `${palavra.palavra}: ${t}`);
    const { pecas: todas } = novaPartida(palavra, intrusas);
    assert.equal(todas.length, palavra.silabas.length + quantas);
    for (const { audio } of todas) assert.ok(sons.has(audio), audio);
  }
});

test('a ordem das peças não entrega a resposta', () => {
  const bola = PALAVRAS.find((p) => p.palavra === 'BOLA');
  const ordens = new Set();
  for (let i = 0; i < 200; i++) {
    const p = novaPartida(bola, sortearIntrusas(bola, PALAVRAS, 2));
    ordens.add(p.pecas.map((x) => x.texto).indexOf('BO') < p.pecas.map((x) => x.texto).indexOf('LA'));
  }
  assert.equal(ordens.size, 2);
});

test('a peça vai para a primeira casa vazia ou para a casa escolhida', () => {
  const p = novaPartida(banana);
  const [ba, na] = pecas(p, 'BA', 'NA');
  assert.deepEqual(colocar(p, ba).casas, [ba, null, null]);
  assert.deepEqual(colocar(p, na, 2).casas, [null, null, na]);
});

test('mover uma peça já colocada não a duplica', () => {
  const p = novaPartida(banana);
  const [ba] = pecas(p, 'BA');
  assert.deepEqual(colocar(colocar(p, ba, 0), ba, 2).casas, [null, null, ba]);
});

test('retirar esvazia a casa', () => {
  const p = montar(novaPartida(banana), 'BA');
  assert.deepEqual(retirar(p, 0).casas, [null, null, null]);
});

test('incompleta não conta como erro', () => {
  const r = conferir(montar(novaPartida(banana), 'BA'));
  assert.equal(r.resultado, 'incompleta');
  assert.equal(r.partida.erros, 0);
});

test('sílabas iguais podem trocar de lugar entre si', () => {
  const p = novaPartida(banana);
  const [ba, na1, na2] = pecas(p, 'BA', 'NA', 'NA');
  assert.equal(conferir([ba, na2, na1].reduce((q, id) => colocar(q, id), p)).resultado, 'certa');
});

test('na resposta errada, só ficam as peças que estão no lugar certo', () => {
  const r = conferir(montar(novaPartida(banana), 'NA', 'NA', 'BA'));
  assert.equal(r.resultado, 'errada');
  assert.equal(r.partida.erros, 1);
  assert.deepEqual(r.certas, [false, true, false]);
  assert.equal(r.partida.casas[0], null);
  assert.equal(texto(r.partida, r.partida.casas[1]), 'NA');
  assert.equal(r.partida.casas[2], null);
});

test('a dica aparece depois de dois erros e aponta a próxima sílaba', () => {
  let p = novaPartida(banana);
  assert.equal(dica(p), null);
  for (let i = 0; i < 2; i++) p = conferir(montar(p, ...(i ? ['NA', 'BA'] : ['NA', 'NA', 'BA']))).partida;
  assert.equal(texto(p, dica(p)), 'BA');
});

test('a rodada sorteia palavras sem repetir', () => {
  const lista = ['a', 'b', 'c', 'd', 'e', 'f'];
  const rodada = sortearRodada(lista, 5);
  assert.equal(new Set(rodada).size, 5);
  assert.ok(rodada.every((x) => lista.includes(x)));
});

test('as sílabas a mais nunca completam uma palavra imprópria', () => {
  const nasPecas = (textos) =>
    IMPROPRIAS.find((p) => p.every((s) => textos.includes(s)) && !p.every((s) => alvo.silabas.includes(s)));
  let alvo;
  for (alvo of PALAVRAS) {
    for (let i = 0; i < 200; i++) {
      const pecas = [...alvo.silabas, ...sortearIntrusas(alvo, PALAVRAS, 3).map((s) => s.texto)];
      assert.equal(nasPecas(pecas), undefined, pecas.join(' '));
    }
  }
});
