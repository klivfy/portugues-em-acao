import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { TELAS } from '../js/rotas.js';

const raiz = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', raiz), 'utf8');

test('todo arquivo citado na página existe', () => {
  const arquivos = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]);
  assert.ok(arquivos.length > 0);
  for (const a of arquivos) assert.ok(existsSync(new URL(a, raiz)), a);
});

test('a página não carrega nada de fora (privacidade e uso offline)', () => {
  const css = readFileSync(new URL('css/estilo.css', raiz), 'utf8');
  assert.doesNotMatch(html + css, /https?:\/\/(?!www\.w3\.org)/);
});

test('a política de privacidade só cita arquivos que existem', () => {
  const politica = readFileSync(new URL('privacidade.html', raiz), 'utf8');
  for (const [, a] of politica.matchAll(/(?:src|href)="(?!https:|mailto:|\.\/)([^"#]+)"/g)) assert.ok(existsSync(new URL(a, raiz)), a);
});

test('sem script embutido, como as extensões de navegador exigem', () => {
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/);
  assert.doesNotMatch(html, /\son\w+="/);
});

test('nenhuma tela mostra quantas vezes a criança jogou', () => {
  assert.doesNotMatch(html, /data-estrelas/);
});

test('cada tela do jogo tem um endereço conhecido', () => {
  const telas = [...html.matchAll(/data-tela="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(telas.filter((t) => !TELAS.includes(t) && !['escolher', 'fim', 'perfil'].includes(t)), []);
  assert.ok(telas.includes('perfil'));
});

test('a pausa leva ao livro, e não a outra tela do jogo', () => {
  const pausa = html.split('data-tela="pausa"')[1].split('</section>')[0];
  const [primeiro, ...outros] = [...pausa.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  assert.equal(primeiro, 'livro');
  assert.deepEqual(outros, ['missao', 'estante', 'radio', 'responsaveis']); // o rádio é só de ouvir
});

test('do mapa se chega aos livros', () => {
  const mapa = html.split('data-tela="mapa"')[1].split('</section>')[0];
  for (const lugar of ['livro', 'missao', 'estante', 'biblioteca', 'radio', 'palavras', 'autor', 'bilhetes']) assert.ok(mapa.includes(`href="#${lugar}"`), lugar);
});

test('todo endereço do jogo abre uma tela da página', () => {
  const telas = [...html.matchAll(/data-tela="([^"]+)"/g)].map((m) => m[1]);
  // Dois jogos dividem a tela "escolher", o treino e a revisão abrem a tela do jogo sorteado, e "lendo" é a Hora do livro.
  const semTela = TELAS.filter((t) => !telas.includes(t) && !['ler', 'completar', 'treino', 'rever'].includes(t));
  assert.deepEqual(semTela, []);
});

test('a sugestão da Bianca vem antes das ilhas no mapa', () => {
  const mapa = html.split('data-tela="mapa"')[1].split('</section>')[0];
  assert.ok(mapa.includes('data-sugestao'));
  assert.ok(mapa.indexOf('data-sugestao') < mapa.indexOf('data-ilhas'));
});

test('os jogos novos estão na lista do jogo livre', () => {
  const jogos = html.split('data-tela="jogos"')[1].split('</section>')[0];
  for (const lugar of ['ponto', 'dupla', 'recontar']) assert.ok(jogos.includes(`href="#${lugar}"`), lugar);
});

test('a política de privacidade conta o que a sondagem e a leitura em dupla guardam', () => {
  const politica = readFileSync(new URL('privacidade.html', raiz), 'utf8');
  for (const nome of ['Leitura em dupla', 'por onde a criança começa']) assert.ok(politica.includes(nome), nome);
});

test('a política de privacidade conta quem usa o microfone e onde fica a voz da família', () => {
  const politica = readFileSync(new URL('privacidade.html', raiz), 'utf8');
  for (const nome of ['Fale comigo', 'Conta pra mim', 'Voz da família', 'textos que a criança terminou']) assert.ok(politica.includes(nome), nome);
  assert.doesNotMatch(politica, /Só o jogo "Fale comigo" usa o microfone/);
});

test('quem grava a voz da família é o adulto, pela área dele', () => {
  const doAdulto = html.split('data-tela="responsaveis"')[1].split('</section>')[0];
  assert.ok(doAdulto.includes('href="#familia"'));
  assert.equal(html.split('href="#familia"').length, 2);
});

test('o adulto chega às perguntas, ao kit do professor e à formatura', () => {
  const doAdulto = html.split('data-tela="responsaveis"')[1].split('</section>')[0];
  for (const lugar of ['junto', 'professor']) assert.ok(doAdulto.includes(`href="#${lugar}"`), lugar);
  assert.ok(doAdulto.includes('data-adulto="formar"'));
});

test('a política de privacidade conta o que a criança escreve e o diploma', () => {
  const politica = readFileSync(new URL('privacidade.html', raiz), 'utf8');
  for (const nome of ['Autor mirim', 'Bilhetes da Bianca', 'Formatura do leitor', 'Kit do professor']) assert.ok(politica.includes(nome), nome);
});

test('o mapa junta em "Mais lugares" o que pode esperar, e a leitura no papel fica à vista', () => {
  const mapa = html.split('data-tela="mapa"')[1].split('</section>')[0];
  const [antes, resto] = mapa.split('data-mais-lugares');
  for (const lugar of ['livro', 'missao', 'radio']) assert.ok(antes.includes(`href="#${lugar}"`), lugar);
  for (const lugar of ['biblioteca', 'estante', 'palavras', 'autor', 'bilhetes']) assert.ok(resto.includes(`href="#${lugar}"`), lugar);
});
