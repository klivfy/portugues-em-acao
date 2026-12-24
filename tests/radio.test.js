import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ACERVO, acharTexto } from '../js/biblioteca.js';
import { QUANTAS, lerVez, montarPrograma, passarVez, textosDoRadio } from '../js/radio.js';

const memoria = (inicial = {}) => {
  const dados = new Map(Object.entries(inicial));
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};
const nomes = (programa) => programa.flatMap((p) => p.falas ?? []);

test('só entra no rádio o texto que tem voz do começo ao fim', () => {
  const narrados = ACERVO.filter((t) => t.narrado);
  assert.deepEqual(textosDoRadio(new Set()), narrados);
  assert.deepEqual(textosDoRadio(new Set(['conto-1-1'])), narrados);
  const poema = acharTexto('poema-2');
  assert.ok(textosDoRadio(new Set(poema.trechos.map((t) => t.audio))).includes(poema));
});

test('o programa abre, conta as histórias, faz adivinhas e se despede', () => {
  const programa = montarPrograma({ quantas: 2, vez: 0, vozes: new Set() });
  const ouvidos = nomes(programa);
  assert.equal(ouvidos[0], 'radio-abre');
  assert.equal(ouvidos.at(-1), 'radio-fecha');
  assert.deepEqual(programa.filter((p) => p.tipo === 'texto').map((p) => p.titulo), ['O ovo da galinha', 'O bolo da Bianca']);
  assert.equal(programa.filter((p) => p.tipo === 'adivinha').length, 2);
});

test('quando a família gravou o texto inteiro, o rádio toca a voz dela', () => {
  const [historia] = ACERVO.filter((t) => t.narrado);
  const daFamilia = (vozes) => montarPrograma({ quantas: 1, vez: 0, vozes: new Set(vozes) }).find((p) => p.tipo === 'texto').familia;
  assert.equal(daFamilia(historia.trechos.map((t) => t.audio)), true);
  assert.equal(daFamilia([historia.trechos[0].audio]), false);
});

test('depois da adivinha há um tempo para pensar, antes da resposta', () => {
  const programa = montarPrograma({ quantas: 1, vez: 0, vozes: new Set() });
  const i = programa.findIndex((p) => p.tipo === 'adivinha');
  assert.ok(programa[i + 1].silencio >= 4);
  assert.equal(programa[i + 2].tipo, 'resposta');
});

test('tudo que o rádio toca está gravado', () => {
  for (let vez = 0; vez < 12; vez += 1) {
    for (const nome of nomes(montarPrograma({ quantas: 3, vez, vozes: new Set() }))) {
      const pasta = /^historia-\d/.test(nome) ? 'historias' : 'audio';
      assert.ok(existsSync(new URL(`../${pasta}/${nome}.mp3`, import.meta.url)), nome);
    }
  }
});

test('o próximo programa continua de onde o anterior parou, sem repetir', () => {
  const m = memoria();
  assert.equal(lerVez(m), 0);
  const titulos = (vez) => montarPrograma({ quantas: 3, vez, vozes: new Set() }).filter((p) => p.tipo === 'texto').map((p) => p.titulo);
  const primeiro = titulos(lerVez(m));
  passarVez(3, m);
  assert.equal(lerVez(m), 3);
  assert.equal(new Set([...primeiro, ...titulos(lerVez(m))]).size, 6);
});

test('mesmo com poucas histórias, nenhuma toca duas vezes no mesmo programa', () => {
  const titulos = montarPrograma({ quantas: 3, vez: 8, vozes: new Set() }).filter((p) => p.tipo === 'texto').map((p) => p.titulo);
  assert.equal(new Set(titulos).size, 3);
});

test('o programa é curto, e a criança escolhe quantas histórias', () => {
  assert.deepEqual(QUANTAS, [1, 2, 3]);
  assert.equal(lerVez(memoria({ 'pea-radio': 'x' })), 0);
});

test('o rádio não faz adivinha que ainda não tem gravação', () => {
  for (let vez = 0; vez < 30; vez += 1) {
    assert.ok(!nomes(montarPrograma({ quantas: 1, vez, vozes: new Set() })).includes(null), String(vez));
  }
});
