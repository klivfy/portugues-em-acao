// Missões de papel: um convite por dia, feito longe da tela. Não vale ponto, e quem não faz
// não perde nada.
//
// Cada missão: [áudio, texto, idade mínima, idade máxima]. Depois de mudar um texto, grave a
// narração com ferramentas/gerar_audios.py. Missão ainda sem gravação leva áudio null.
// Nada de fogo, faca, sair de casa ou outra tela.
import { diaDeHoje } from './dia.js';
import { IDADES, memoriaDaVez } from './jogadores.js';

const CHAVE = 'pea-missoes'; // { feitas, ultima }
const SEM_IDADE = 7;

export const MISSOES = [
  ['missao-01', 'Ache em casa três coisas que começam com a letra do seu nome.', 4, 6],
  ['missao-02', 'Procure a letra A em uma caixa ou embalagem.', 4, 6],
  ['missao-03', 'Bata uma palma para cada pedaço do seu nome.', 4, 6],
  ['missao-04', 'Escreva seu nome em um papel e enfeite.', 4, 6],
  ['missao-05', 'Escolha um livro e peça para alguém ler com você.', 4, 7],
  ['missao-06', 'Conte uma história para um brinquedo seu.', 4, 7],
  ['missao-07', 'Ache em casa três palavras com NH.', 7, 10],
  ['missao-08', 'Ajude a escrever a lista de compras.', 7, 10],
  ['missao-09', 'Escreva um bilhete e esconda para alguém achar.', 7, 10],
  ['missao-10', 'Leia uma página em voz alta para alguém.', 7, 10],
  ['missao-11', 'Aprenda uma cantiga com alguém mais velho.', 7, 10],
  ['missao-12', 'Faça uma lista das suas brincadeiras favoritas.', 7, 10],
  ['missao-13', 'Leia uma receita inteira e conte para alguém como se faz.', 9, 10],
  ['missao-14', 'Escreva uma carta de verdade para alguém da família.', 9, 10],
  ['missao-15', 'Peça um causo a alguém mais velho e escreva no papel.', 9, 10],
  ['missao-16', 'Invente outro final para um livro que você já leu.', 9, 10],
  ['missao-17', 'Descubra uma palavra nova em um livro e use hoje.', 9, 10],
  ['missao-18', 'Escreva as regras de um jogo que você conhece e ensine a alguém.', 9, 10],
].map(([audio, texto, de, ate]) => ({ audio, texto, de, ate }));

export function missaoDoDia(dia, idade) {
  const anos = Math.min(idade ?? SEM_IDADE, IDADES.at(-1));
  const servem = MISSOES.filter(({ de, ate }) => anos >= de && anos <= ate);
  return servem[dia % servem.length];
}

export function lerMissoes(memoria) {
  try {
    const { feitas, ultima } = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
    if (Number.isInteger(feitas) && feitas > 0 && Number.isInteger(ultima)) return { feitas, ultima };
  } catch {
    // começa do zero
  }
  return { feitas: 0, ultima: null };
}

export function cumprirMissao(hoje = diaDeHoje(), memoria) {
  const { feitas, ultima } = lerMissoes(memoria);
  if (ultima === hoje) return;
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, JSON.stringify({ feitas: feitas + 1, ultima: hoje }));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function apagarMissoes(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}
