// Regras de "Ditado mágico", sem tela: escrever a palavra letra por letra.
import { sortearRodada } from './palavra.js';

// Letras que as crianças costumam trocar, pelo som ou pelo desenho.
const PARECIDAS = {
  A: 'OE', Á: 'AE', Ã: 'AO', B: 'PD', C: 'GQS', Ç: 'SC', D: 'TB', E: 'IA', É: 'EI', F: 'V', G: 'CJ', H: 'N',
  I: 'EL', J: 'GX', L: 'RU', M: 'N', N: 'M', O: 'UA', P: 'BQ', Q: 'CP', R: 'L', S: 'ZC', T: 'D',
  U: 'OL', V: 'FU', X: 'SZ', Z: 'SX', Â: 'AÃ', Ê: 'EÉ', Í: 'IE', Ó: 'OÔ', Ô: 'OÓ', Õ: 'OÃ', Ú: 'UO',
};
const SOBRAS = 3;
const ERROS_PARA_AJUDA = 2;

export function novoDitado({ palavra }, sortear = Math.random) {
  const letras = [...palavra];
  const parecidas = new Set(letras.flatMap((l) => [...(PARECIDAS[l] ?? '')]).filter((l) => !letras.includes(l)));
  const sobras = sortearRodada([...parecidas], SOBRAS, sortear);
  const pecas = sortearRodada([...letras, ...sobras], letras.length + sobras.length, sortear);
  return { letras, pecas: pecas.map((letra, id) => ({ id, letra })), usadas: [], errosAqui: 0, erros: 0 };
}

// Confere na hora: só entra a letra que vem agora. Devolve null se a peça já foi usada.
export function escrever(ditado, id) {
  const { letras, pecas, usadas } = ditado;
  if (usadas.includes(id) || usadas.length === letras.length) return null;
  if (pecas[id].letra !== letras[usadas.length]) {
    return { acertou: false, ditado: { ...ditado, errosAqui: ditado.errosAqui + 1, erros: ditado.erros + 1 } };
  }
  return { acertou: true, ditado: { ...ditado, usadas: [...usadas, id], errosAqui: 0 } };
}

export const terminou = ({ letras, usadas }) => usadas.length === letras.length;

// Depois de dois erros no mesmo lugar, aponta a letra certa.
export function ajuda({ letras, pecas, usadas, errosAqui }) {
  if (errosAqui < ERROS_PARA_AJUDA) return null;
  return pecas.find((p) => !usadas.includes(p.id) && p.letra === letras[usadas.length]).id;
}
