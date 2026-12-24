// "Levar o progresso": um arquivo com tudo o que o jogo guarda, para abrir em outro aparelho.
// Quem guarda e quem abre é o responsável; o jogo não envia o arquivo a ninguém.
import { VAGAS } from './jogadores.js';

const JOGO = 'portugues-em-acao';
const GERAIS = ['pea-jogadores', 'pea-pausa'];
const DE_CADA_UM = [
  'pea-progresso', 'pea-ultimas', 'pea-palavras', 'pea-fases', 'pea-ouvido', 'pea-caminho', 'pea-dupla',
  'pea-leitura', 'pea-estante', 'pea-missoes', 'pea-biblioteca', 'pea-radio',
  'pea-autor', 'pea-bilhetes', 'pea-formatura',
];
// Ficam de fora o microfone, que um adulto liga em cada aparelho, o tempo jogado hoje, a leitura
// em andamento e a voz da família, grande demais para este arquivo.
const CHAVES = [
  ...GERAIS,
  ...DE_CADA_UM.flatMap((chave) =>
    Array.from({ length: VAGAS }, (_, i) => (i === 0 ? chave : `${chave}-${i + 1}`)),
  ),
];

const escolher = (ler) =>
  Object.fromEntries(CHAVES.map((chave) => [chave, ler(chave)]).filter(([, valor]) => typeof valor === 'string'));

export function fazerCopia(memoria = localStorage) {
  return JSON.stringify({ jogo: JOGO, versao: 1, dados: escolher((chave) => memoria.getItem(chave)) });
}

// Devolve os dados do arquivo, ou null se ele não é uma cópia deste jogo.
export function abrirCopia(texto) {
  try {
    const { jogo, dados } = JSON.parse(texto);
    if (jogo !== JOGO || !dados) return null;
    return escolher((chave) => dados[chave]);
  } catch {
    return null;
  }
}

function trocar(dados, memoria) {
  for (const chave of CHAVES) memoria.removeItem(chave);
  for (const [chave, valor] of Object.entries(dados)) memoria.setItem(chave, valor);
}

// Põe a cópia no lugar do que está no aparelho. Se não couber, devolve false e nada muda.
export function usarCopia(dados, memoria = localStorage) {
  const antes = escolher((chave) => memoria.getItem(chave));
  try {
    trocar(dados, memoria);
    return true;
  } catch {
    trocar(antes, memoria);
    return false;
  }
}
