// A Rádio da Bianca, sem tela: monta um programa curto, só de ouvir, com histórias e adivinhas. O
// programa acaba sozinho, e outro só começa se a criança pedir.
import { ACERVO } from './biblioteca.js';
import { acharPalavra } from './conteudo.js';
import { LER } from './frases.js';
import { memoriaDaVez } from './jogadores.js';
import { situacaoDaVoz } from './vozes.js';

const CHAVE = 'pea-radio'; // quantas histórias já tocaram, para a próxima ser outra
export const QUANTAS = [1, 2, 3];
const ADIVINHAS = 2;
const PENSAR = 5; // segundos para adivinhar
const RESPIRO = 1.2; // segundos entre uma parte e outra

// Os textos que têm voz do começo ao fim, da Bianca ou da família.
export const textosDoRadio = (vozes) => ACERVO.filter((t) => t.narrado || situacaoDaVoz(t, vozes) === 'inteiro');

const pegar = (lista, desde, quantos) =>
  Array.from({ length: Math.min(quantos, lista.length) }, (_, i) => lista[(desde + i) % lista.length]);

// O programa é uma lista de partes: { tipo, falas } para tocar ou { silencio } em segundos.
// familia: as falas têm a voz gravada em casa.
export function montarPrograma({ quantas, vez, vozes }) {
  const respiro = { silencio: RESPIRO };
  const textos = pegar(textosDoRadio(vozes), vez, quantas).flatMap((texto) => [
    {
      tipo: 'texto',
      titulo: texto.titulo,
      falas: [...(texto.narrado ? [texto.id] : []), ...texto.trechos.map((t) => t.audio)],
      familia: situacaoDaVoz(texto, vozes) === 'inteiro', // sem misturar as duas vozes
    },
    respiro,
  ]);
  const adivinhas = pegar(LER.filter((i) => i.audio), vez * ADIVINHAS, ADIVINHAS).flatMap(({ audio, certa }) => [
    { tipo: 'adivinha', titulo: 'O que é, o que é?', falas: ['radio-adivinha', audio] },
    { silencio: PENSAR },
    { tipo: 'resposta', titulo: 'O que é, o que é?', falas: [acharPalavra(certa).audio] },
    respiro,
  ]);
  return [{ tipo: 'abertura', falas: ['radio-abre'] }, respiro, ...textos, ...adivinhas, { tipo: 'fim', falas: ['radio-fecha'] }];
}

export function lerVez(memoria) {
  try {
    const vez = Number((memoria ?? memoriaDaVez()).getItem(CHAVE));
    return Number.isInteger(vez) && vez > 0 ? vez : 0;
  } catch {
    return 0;
  }
}

export function passarVez(quantas, memoria) {
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, String(lerVez(memoria) + quantas));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function apagarVez(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}
