// Regras de pôr as cenas da historinha em ordem, sem tela. Cada cena é o número da página.
import { sortearRodada } from './palavra.js';

export function novaOrdem(certa, sortear = Math.random) {
  let mostradas = sortearRodada(certa, certa.length, sortear);
  // Já na ordem certa, bastaria tocar da esquerda para a direita.
  if (mostradas.every((cena, i) => cena === certa[i])) mostradas = [...mostradas.slice(1), mostradas[0]];
  return { certa, mostradas, feitas: [], erros: 0, pronta: false };
}

// Devolve null quando o toque não vale mais.
export function porEmOrdem(ordem, cena) {
  const { certa, feitas, erros, pronta } = ordem;
  if (pronta || feitas.includes(cena)) return null;
  if (cena !== certa[feitas.length]) return { acertou: false, ordem: { ...ordem, erros: erros + 1 } };
  const postas = [...feitas, cena];
  return { acertou: true, ordem: { ...ordem, feitas: postas, pronta: postas.length === certa.length } };
}
