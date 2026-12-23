// "Leitura em dupla", sem tela: a criança lê em voz alta e um adulto toca nas palavras em que
// ela tropeçou. O jogo não ouve nem grava. Só o adulto vê os números, para comparar a criança
// com ela mesma.
import { CONTOS } from './contos.js';
import { diaDeHoje } from './dia.js';
import { memoriaDaVez } from './jogadores.js';

const CHAVE = 'pea-dupla'; // [{ dia, conto, palavras, tropecos, segundos }], da mais antiga à mais nova
export const LIMITE = 30;
const MUITO_RAPIDO = 250; // palavras por minuto: ninguém lê assim em voz alta
const MUITO_TEMPO = 900; // segundos: a leitura parou no meio

// porMinuto é null quando o tempo não serve de medida.
export function medir({ palavras, tropecos, segundos }) {
  const certas = Math.max(palavras - tropecos, 0);
  const vale = segundos <= MUITO_TEMPO && palavras * 60 <= segundos * MUITO_RAPIDO;
  return { certas, porMinuto: vale ? Math.round((certas * 60) / segundos) : null };
}

const inteiro = (x) => Number.isInteger(x) && x > 0;
const vale = (d) =>
  inteiro(d?.dia) && inteiro(d.palavras) && inteiro(d.segundos) && Array.isArray(d.tropecos) &&
  d.tropecos.every((t) => typeof t === 'string') && CONTOS.some((c) => c.id === d.conto);

export function lerDuplas(memoria) {
  try {
    const salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
    return Array.isArray(salvo) ? salvo.filter(vale) : [];
  } catch {
    return [];
  }
}

export function guardarDupla({ conto, palavras, tropecos, segundos }, hoje = diaDeHoje(), memoria) {
  const duplas = [...lerDuplas(memoria), { dia: hoje, conto, palavras, tropecos, segundos }].slice(-LIMITE);
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, JSON.stringify(duplas));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function apagarDuplas(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}
