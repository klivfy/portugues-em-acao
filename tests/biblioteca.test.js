import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ACERVO, PRATELEIRAS, TIPOS, acharTexto, apagarLidos, lerLidos, marcarLido, prateleiraPara, textosDa } from '../js/biblioteca.js';
import { CONTOS } from '../js/contos.js';
import { ehSimples, familiasDe } from '../js/familias.js';

const existe = (arquivo) => existsSync(new URL(`../${arquivo}`, import.meta.url));
const memoria = () => {
  const dados = new Map();
  return { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v), removeItem: (k) => dados.delete(k) };
};
const tudo = (texto) => [texto.titulo, ...texto.trechos.map((t) => t.texto)].join(' ');
const palavras = (texto) => texto.trechos.map((t) => t.texto).join(' ').split(/\s+/).length;

test('são mais de quarenta textos, e as historinhas estão entre eles', () => {
  assert.ok(ACERVO.length >= 40, String(ACERVO.length));
  assert.equal(new Set(ACERVO.map((t) => t.id)).size, ACERVO.length);
  for (const conto of CONTOS) assert.equal(acharTexto(conto.id).titulo, conto.titulo);
});

test('todo texto tem título, tipo, conversa e desenhos que existem', () => {
  for (const { id, titulo, tipo, trechos, capa, conversa } of ACERVO) {
    assert.ok(titulo && TIPOS[tipo], id);
    assert.match(conversa, /[?!.]$/, id);
    assert.ok(trechos[capa], id);
    for (const { texto, fundo, cena, audio } of trechos) {
      assert.ok(texto.trim(), id);
      assert.match(audio, /^[a-z]+-\d+-\d+$/, id);
      for (const nome of [`fundo-${fundo}`, ...cena.map(([n]) => n)]) assert.ok(existe(`img/${nome}.svg`), `${id}: ${nome}`);
    }
  }
});

test('cada trecho tem um nome só dele, para a narração e a voz da família', () => {
  const nomes = ACERVO.flatMap((t) => t.trechos.map((x) => x.audio));
  assert.equal(new Set(nomes).size, nomes.length);
});

test('só se anuncia a voz da Bianca onde ela foi gravada', () => {
  for (const { id, narrado, trechos } of ACERVO) {
    for (const { audio } of trechos) assert.equal(existe(`historias/${audio}.mp3`), Boolean(narrado), `${id}: ${audio}`);
  }
});

test('cada texto está em uma prateleira, e nenhuma fica vazia', () => {
  const postos = PRATELEIRAS.flatMap(({ id }) => textosDa(id));
  assert.deepEqual(new Set(postos), new Set(ACERVO));
  assert.equal(postos.length, ACERVO.length);
  for (const { id } of PRATELEIRAS) assert.ok(textosDa(id).length >= 5, id);
});

test('a primeira prateleira usa só consoante com vogal', () => {
  for (const texto of textosDa('nivel-1')) {
    assert.deepEqual([...familiasDe(tudo(texto))].filter((f) => !ehSimples(f)), [], texto.titulo);
  }
});

test('os textos crescem de uma prateleira para a outra', () => {
  const medias = [1, 2, 3, 4, 5].map((n) => {
    const lista = textosDa(`nivel-${n}`).map(palavras);
    return lista.reduce((a, b) => a + b) / lista.length;
  });
  assert.deepEqual(medias, [...medias].sort((a, b) => a - b));
});

test('a Bianca abre a prateleira da idade, e todas continuam livres', () => {
  assert.equal(prateleiraPara(4), 'nivel-1');
  assert.equal(prateleiraPara(null), 'nivel-1');
  assert.equal(prateleiraPara(7), 'nivel-2');
  assert.equal(prateleiraPara(8), 'nivel-3');
  assert.equal(prateleiraPara(9), 'nivel-4');
  assert.equal(prateleiraPara(12), 'nivel-5');
});

test('nada de religião, de política nem de perigo na cozinha', () => {
  for (const texto of ACERVO) {
    assert.doesNotMatch(tudo(texto), /\b(deus|santo|santa|padre|frade|igreja|diabo|inferno|pecado|presidente|partido|eleição|faca|forno|fogão|cachimbo|veneno)\b/i, texto.titulo);
  }
});

test('a adivinha pergunta em um trecho e responde no outro', () => {
  const adivinhas = ACERVO.filter((t) => t.tipo === 'adivinha');
  assert.ok(adivinhas.length);
  for (const { titulo, trechos } of adivinhas) {
    assert.equal(trechos.length % 2, 0, titulo);
    trechos.forEach(({ texto }, i) => (i % 2 ? assert.match(texto, /!$/) : assert.match(texto, /^O que é, o que é\?/)));
  }
});

test('nos quadrinhos se sabe quem fala', () => {
  const quadrinhos = ACERVO.filter((t) => t.tipo === 'quadrinho');
  assert.ok(quadrinhos.length);
  for (const { trechos } of quadrinhos) for (const { quem, texto } of trechos) assert.ok(quem, texto);
});

test('o texto lido fica marcado uma vez, e dá para apagar', () => {
  const m = memoria();
  assert.deepEqual(lerLidos(m), []);
  marcarLido('poema-1', m);
  marcarLido('poema-1', m);
  marcarLido('nao-existe', m);
  assert.deepEqual(lerLidos(m), ['poema-1']);
  apagarLidos(m);
  assert.deepEqual(lerLidos(m), []);
});

test('marca estragada não derruba a biblioteca', () => {
  const m = memoria();
  for (const ruim of ['{', 'null', '{}', '[1,"x"]']) {
    m.setItem('pea-biblioteca', ruim);
    assert.deepEqual(lerLidos(m), []);
  }
});
