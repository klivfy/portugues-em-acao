import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PALAVRAS } from '../js/conteudo.js';
import { BILHETES } from '../js/bilhetes.js';
import { BICHOS } from '../js/jogadores.js';
import { COMPLETAR, LER, fraseDe } from '../js/frases.js';

const raiz = new URL('../', import.meta.url);
const falta = (nome) => !existsSync(new URL(`audio/${nome}.mp3`, raiz));

test('toda palavra e toda sílaba têm narração', () => {
  const nomes = PALAVRAS.flatMap((p) => [p.audio, ...p.silabas.map((_, i) => `${p.audio}-${i + 1}`)]);
  assert.deepEqual(nomes.filter(falta), []);
});

test('toda fala citada na página e no jogo tem narração', () => {
  const html = readFileSync(new URL('index.html', raiz), 'utf8');
  const nomes = [...html.matchAll(/data-falar="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(nomes.length > 0);
  const doJogo = ['muito-bem', 'quase', 'fim', 'fim-ler', 'fim-completar', 'voce-montou', 'voce-escolheu', 'dica'];
  doJogo.push('rever', 'fim-fase', 'figurinha-nova', 'figurinha-falta', 'fase-trancada');
  doJogo.push('fim-cacar', 'fim-trocar', 'outro-som', 'mesmo-som', 'virou', 'instrucao-cacar', 'instrucao-trocar');
  doJogo.push('fim-tracar', 'fim-ditar', 'volte-bolinha', 'instrucao-tracar', 'instrucao-ditar');
  doJogo.push('fim-historia', 'reler', 'quem-joga', 'instrucao-historia');
  doJogo.push('instrucao-livro', 'fim-livro', 'instrucao-missao', 'missao-feita', 'instrucao-estante');
  doJogo.push('sondagem-som', 'sondagem-letra', 'sondagem-palavra', 'fim-sondagem');
  doJogo.push('detetive-pista', 'boa-ideia', 'fim-ponto', 'fim-dupla', 'instrucao-dupla', 'instrucao-ponto');
  doJogo.push('instrucao-voz', 'voz-adulto', 'voz-falhou', 'fim-voz');
  doJogo.push('radio-abre', 'radio-adivinha', 'radio-fecha');
  doJogo.push('instrucao-montar', 'instrucao-ler', 'instrucao-completar');
  assert.deepEqual([...nomes, ...doJogo, ...BICHOS].filter(falta), []);
});

test('toda frase tem narração ou diz que ainda não tem (null)', () => {
  const audios = [...LER, ...COMPLETAR].map((i) => i.audio);
  assert.ok(!audios.includes(undefined));
  assert.deepEqual(audios.filter((a) => a !== null && falta(a)), []);
});

test('toda palavra tem frase no álbum, com som ou marcada sem som (null)', () => {
  for (const palavra of PALAVRAS) {
    const { audio, frase } = fraseDe(palavra);
    assert.ok(frase.toLowerCase().includes(palavra.palavra.toLowerCase()), palavra.palavra);
    assert.ok(audio === null || !falta(audio), audio);
  }
});

test('todo bilhete da Bianca tem narração', () => {
  assert.deepEqual(BILHETES.map((b) => b.id).filter(falta), []);
});

test('quem prefere ouvir entende cada grupo da área dos responsáveis', () => {
  const html = readFileSync(new URL('index.html', raiz), 'utf8');
  const area = html.slice(html.indexOf('data-tela="responsaveis"'), html.indexOf('data-tela="folhas"'));
  const grupos = [...area.matchAll(/data-grupo="(\w+)"/g)].map((m) => m[1]);
  assert.equal(grupos.length, 5);
  for (const nome of ['portao', ...grupos]) assert.ok(area.includes(`data-falar="adulto-${nome}"`), nome);
});
