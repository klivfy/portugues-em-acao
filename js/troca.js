// Regras de "Troca-sílaba", sem tela: uma palavra vira outra quando se troca uma sílaba.
import { PALAVRAS, acharPalavra, simples } from './conteudo.js';
import { sortearIntrusas, sortearRodada } from './palavra.js';

const SOBRAS = 2;

// 'gato-pato' vira { de, para, casa }. casa = posição da sílaba que muda.
export function trocas(pares) {
  return pares.split(' ').map((par) => {
    const [de, para] = par.split('-').map(acharPalavra);
    return { de, para, casa: para.silabas.findIndex((s, i) => s !== de.silabas[i]) };
  });
}

export function novaTroca({ de, para, casa }, sortear = Math.random) {
  const certa = { texto: para.silabas[casa], audio: `${para.audio}-${casa + 1}` };
  const fonte = simples(para) ? PALAVRAS.filter(simples) : PALAVRAS;
  // As sílabas das duas palavras ficam de fora das sobras.
  const intrusas = sortearIntrusas({ silabas: [certa.texto, ...de.silabas] }, fonte, SOBRAS, sortear);
  return { de, para, casa, certa: certa.texto, opcoes: sortearRodada([certa, ...intrusas], SOBRAS + 1, sortear), erros: 0 };
}

// O que se forma com a sílaba escolhida. palavra existe quando o jogo conhece o resultado.
export function trocar(troca, texto) {
  const silabas = troca.para.silabas.map((s, i) => (i === troca.casa ? texto : s));
  const acertou = texto === troca.certa;
  return {
    acertou,
    silabas,
    palavra: acharPalavra(silabas.join('')),
    troca: acertou ? troca : { ...troca, erros: troca.erros + 1 },
  };
}
