// Regras dos jogos de múltipla escolha, sem tela.
import { sortearRodada } from './palavra.js';

export function novaPergunta(item, sortear = Math.random) {
  const opcoes = [item.certa, ...item.erradas];
  return { ...item, opcoes: sortearRodada(opcoes, opcoes.length, sortear), descartadas: [], resolvida: false };
}

// Devolve null quando o toque não vale mais.
export function responder(pergunta, opcao) {
  if (pergunta.resolvida || pergunta.descartadas.includes(opcao)) return null;
  const acertou = opcao === pergunta.certa;
  return {
    acertou,
    pergunta: acertou
      ? { ...pergunta, resolvida: true }
      : { ...pergunta, descartadas: [...pergunta.descartadas, opcao] },
  };
}
