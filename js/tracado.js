// Regras de "Trace a letra", sem tela. A criança segue os pontos de cada traço, na ordem.
import { pontosDe } from './letras.js';

const FOLGA = 13; // quanto o dedo pode se afastar da linha e ainda avançar
const LONGE = 24; // daqui em diante, saiu do caminho
const ADIANTE = 8; // quantos pontos à frente valem: impede pular um pedaço

export function novoTracado({ tracos }) {
  return { tracos: tracos.map(pontosDe), traco: 0, ponto: 0, desvios: 0, pronto: false };
}

const distancia = ([a, b], x, y) => Math.hypot(a - x, b - y);
export const lugar = ({ tracos, traco, ponto }) => tracos[traco][ponto];

// A criança pode soltar o dedo e recomeçar de onde parou.
export const podeComecar = (tracado, x, y) => !tracado.pronto && distancia(lugar(tracado), x, y) <= LONGE;

// situacao: 'segue', 'traco' (terminou um traço), 'pronta' (terminou a letra) ou 'fora'.
export function seguir(tracado, x, y) {
  const { tracos, traco, ponto } = tracado;
  const pontos = tracos[traco];
  const ultimo = pontos.length - 1;
  // O ponto mais perto do dedo, e não o mais adiantado: em um bico, como no M, o mais
  // adiantado já estaria descendo enquanto o dedo ainda sobe.
  let novo = ponto;
  for (let i = ponto + 1; i <= Math.min(ponto + ADIANTE, ultimo); i++) {
    if (distancia(pontos[i], x, y) < distancia(pontos[novo], x, y)) novo = i;
  }
  if (distancia(pontos[novo], x, y) > FOLGA) novo = ponto;
  if (ultimo - novo <= ADIANTE && distancia(pontos[ultimo], x, y) <= FOLGA) {
    if (traco === tracos.length - 1) return { situacao: 'pronta', tracado: { ...tracado, ponto: ultimo, pronto: true } };
    return { situacao: 'traco', tracado: { ...tracado, traco: traco + 1, ponto: 0 } };
  }
  if (novo === ponto && distancia(pontos[ponto], x, y) > LONGE) {
    return { situacao: 'fora', tracado: { ...tracado, desvios: tracado.desvios + 1 } };
  }
  return { situacao: 'segue', tracado: { ...tracado, ponto: novo } };
}
