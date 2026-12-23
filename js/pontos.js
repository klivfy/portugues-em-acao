// "Ponto que canta", sem tela: a mesma frase com três melodias. Uma linha por frase:
// [palavra, frase sem o ponto]. A gravação com ponto final é a do álbum (js/frases.js); as
// outras duas saem de ferramentas/gerar_audios.py.
import { sortearRodada } from './palavra.js';

export const SINAIS = {
  '.': { nome: 'ponto final', recado: 'É uma afirmação. No fim, a voz desce.' },
  '?': { nome: 'interrogação', recado: 'É uma pergunta! No fim, a voz sobe.' },
  '!': { nome: 'exclamação', recado: 'É uma exclamação! A voz mostra emoção.' },
};

export const PONTOS = [
  ['bala', 'A bala é doce'],
  ['uva', 'A uva é roxa'],
  ['limao', 'O limão é azedo'],
  ['leao', 'O leão tem juba'],
  ['vela', 'A vela está acesa'],
  ['urubu', 'O urubu voa alto'],
].map(([palavra, frase]) => ({
  palavra,
  frase,
  sons: { '.': `frase-${palavra}`, '?': `ponto-${palavra}-pergunta`, '!': `ponto-${palavra}-exclamacao` },
}));

// Os três pontos aparecem na rodada, em ordem sorteada.
export function perguntasDePontos(lista, quantas, sortear = Math.random) {
  const sinais = Object.keys(SINAIS);
  const certas = sortearRodada(Array.from({ length: quantas }, (_, i) => sinais[i % sinais.length]), quantas, sortear);
  return sortearRodada(lista, quantas, sortear).map((item, i) => ({ ...item, certa: certas[i], audio: item.sons[certas[i]] }));
}
