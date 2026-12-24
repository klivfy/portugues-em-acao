import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirCopia, fazerCopia, usarCopia } from '../js/copia.js';
import { acrescentarJogador, lerJogadores, memoriaDe } from '../js/jogadores.js';
import { guardarLivro, lerEstante } from '../js/estante.js';
import { cumprirMissao, lerMissoes } from '../js/missoes.js';
import { guardarLimite, lerLimite } from '../js/pausa.js';
import { guardarInicio, lerCaminho } from '../js/caminho.js';
import { guardarDupla, lerDuplas } from '../js/dupla.js';
import { lerLidos, marcarLido } from '../js/biblioteca.js';
import { guardarTitulo, lerLivros, novoLivro } from '../js/autor.js';
import { guardarResposta, lerRespostas } from '../js/bilhetes.js';
import { formar, lerFormatura } from '../js/formatura.js';
import { lerVez, passarVez } from '../js/radio.js';
import { lerPalavras, lerSons, registrarPalavra, registrarSom } from '../js/progresso.js';

const memoria = (inicial = {}) => {
  const dados = new Map(Object.entries(inicial));
  return {
    dados,
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => dados.set(k, v),
    removeItem: (k) => dados.delete(k),
  };
};

test('o progresso de todos os jogadores vai para outro aparelho', () => {
  const antigo = memoria();
  acrescentarJogador('sapo', antigo);
  registrarPalavra('bola', true, 100, memoriaDe(1, antigo));
  registrarPalavra('uva', true, 100, memoriaDe(2, antigo));
  guardarLimite(20, antigo);

  const novo = memoria();
  registrarPalavra('lua', true, 90, novo);
  usarCopia(abrirCopia(fazerCopia(antigo)), novo);

  assert.deepEqual(lerJogadores(novo), lerJogadores(antigo));
  assert.deepEqual(Object.keys(lerPalavras(memoriaDe(1, novo))), ['bola']);
  assert.deepEqual(Object.keys(lerPalavras(memoriaDe(2, novo))), ['uva']);
  assert.equal(lerLimite(novo), 20);
});

test('a estante e as missões vão junto', () => {
  const antigo = memoria();
  const desenho = [{ cor: 1, pontos: '10,10 20,20' }];
  guardarLivro({ titulo: 'A lagoa', com: 'familia', desenho }, 100, memoriaDe(2, antigo));
  cumprirMissao(100, memoriaDe(2, antigo));
  const novo = memoria();
  usarCopia(abrirCopia(fazerCopia(antigo)), novo);
  assert.equal(lerEstante(memoriaDe(2, novo)).livros[0].titulo, 'A lagoa');
  assert.equal(lerMissoes(memoriaDe(2, novo)).feitas, 1);
});

test('o caminho, os sons e as leituras em dupla vão junto', () => {
  const antigo = memoria();
  guardarInicio('fase-silabas-1', 100, memoriaDe(3, antigo));
  registrarSom('M', false, memoriaDe(3, antigo));
  guardarDupla({ conto: 'historia-1', palavras: 30, tropecos: [], segundos: 60 }, 100, memoriaDe(3, antigo));
  const novo = memoria();
  usarCopia(abrirCopia(fazerCopia(antigo)), novo);
  assert.equal(lerCaminho(memoriaDe(3, novo)).inicio, 'fase-silabas-1');
  assert.deepEqual(lerSons(memoriaDe(3, novo)), { M: [false] });
  assert.equal(lerDuplas(memoriaDe(3, novo)).length, 1);
});

test('os textos lidos e a vez do rádio vão junto', () => {
  const antigo = memoria();
  marcarLido('poema-1', memoriaDe(2, antigo));
  passarVez(3, memoriaDe(2, antigo));
  const novo = memoria();
  usarCopia(abrirCopia(fazerCopia(antigo)), novo);
  assert.deepEqual(lerLidos(memoriaDe(2, novo)), ['poema-1']);
  assert.equal(lerVez(memoriaDe(2, novo)), 3);
});

test('os livros, as respostas e o diploma vão junto', () => {
  const antigo = memoria();
  guardarTitulo(novoLivro(memoriaDe(2, antigo)), 'O sapo voador', memoriaDe(2, antigo));
  guardarResposta('bilhete-1', 'Oi, Bianca!', memoriaDe(2, antigo));
  formar(20000, memoriaDe(2, antigo));
  const novo = memoria();
  usarCopia(abrirCopia(fazerCopia(antigo)), novo);
  assert.equal(lerLivros(memoriaDe(2, novo))[0].titulo, 'O sapo voador');
  assert.deepEqual(lerRespostas(memoriaDe(2, novo)), { 'bilhete-1': 'Oi, Bianca!' });
  assert.equal(lerFormatura(memoriaDe(2, novo)), 20000);
});

test('o microfone e o tempo de hoje não vão na cópia', () => {
  const m = memoria({ 'pea-voz': 'sim', 'pea-tempo': '{"dia":1}', 'pea-tempo-2': '{"dia":1}', 'pea-hora': '{}', 'outro-site': 'x', 'pea-fases': '{}' });
  assert.deepEqual(Object.keys(abrirCopia(fazerCopia(m))), ['pea-fases']);
});

test('arquivo que não é uma cópia do jogo é recusado', () => {
  for (const ruim of ['', '{', 'null', '[]', '{"dados":{}}', '{"jogo":"portugues-em-acao"}', '{"jogo":"outro","dados":{"pea-fases":"{}"}}']) {
    assert.equal(abrirCopia(ruim), null, ruim);
  }
});

test('da cópia só entram as chaves do jogo, com texto', () => {
  const texto = JSON.stringify({
    jogo: 'portugues-em-acao',
    versao: 1,
    dados: { 'pea-fases-3': '{}', 'pea-fases-9': '{}', 'pea-voz': 'sim', qualquer: '{}', 'pea-palavras': { bola: 1 } },
  });
  assert.deepEqual(abrirCopia(texto), { 'pea-fases-3': '{}' });
});

test('se não couber, o progresso de antes volta', () => {
  const m = memoria({ 'pea-fases': '{"fase-letras-1":3}' });
  const guardar = m.setItem;
  m.setItem = (k, v) => {
    if (k === 'pea-palavras') throw new Error('sem espaço');
    guardar(k, v);
  };
  assert.equal(usarCopia({ 'pea-fases': '{}', 'pea-palavras': '{}' }, m), false);
  assert.equal(m.getItem('pea-fases'), '{"fase-letras-1":3}');
});
