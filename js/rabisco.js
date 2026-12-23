// O desenho livre da estante, sem tela: traços coloridos em um papel de 300 por 200. Cada
// traço é uma lista de pontos no formato do SVG, que ocupa pouco espaço no aparelho.
export const LARGURA = 300;
export const ALTURA = 200;
export const CORES = [
  { nome: 'Azul', cor: '#1f3c88' },
  { nome: 'Vermelho', cor: '#f2503f' },
  { nome: 'Amarelo', cor: '#ffc933' },
  { nome: 'Verde', cor: '#4fb873' },
  { nome: 'Marrom', cor: '#8a5533' },
  { nome: 'Roxo', cor: '#9b5fd0' },
];
export const MAXIMO = 2500; // pontos por desenho
const PASSO = 3; // menos que isso é a mão tremendo

const PONTOS = /^\d{1,3},\d{1,3}( \d{1,3},\d{1,3})*$/;
const dentro = (valor, limite) => Math.round(Math.min(Math.max(valor, 0), limite));
const quantos = ({ pontos }) => pontos.split(' ').length;

export const contarPontos = (rabisco) => rabisco.reduce((soma, traco) => soma + quantos(traco), 0);

export function comecarTraco(rabisco, cor, x, y) {
  if (contarPontos(rabisco) + 2 > MAXIMO) return rabisco;
  const ponto = `${dentro(x, LARGURA)},${dentro(y, ALTURA)}`;
  // Repetido, para um toque só também aparecer.
  return [...rabisco, { cor, pontos: `${ponto} ${ponto}` }];
}

export function seguirTraco(rabisco, x, y) {
  const ultimo = rabisco.at(-1);
  if (!ultimo || contarPontos(rabisco) >= MAXIMO) return rabisco;
  const [antesX, antesY] = ultimo.pontos.slice(ultimo.pontos.lastIndexOf(' ') + 1).split(',').map(Number);
  const [novoX, novoY] = [dentro(x, LARGURA), dentro(y, ALTURA)];
  if (Math.hypot(novoX - antesX, novoY - antesY) < PASSO) return rabisco;
  return [...rabisco.slice(0, -1), { ...ultimo, pontos: `${ultimo.pontos} ${novoX},${novoY}` }];
}

export const desfazer = (rabisco) => rabisco.slice(0, -1);

// O que vem do aparelho ou de uma cópia: só passa o que este jogo sabe desenhar.
export const sanear = (valor) =>
  (Array.isArray(valor) ? valor : [])
    .filter((t) => CORES[t?.cor] && typeof t.pontos === 'string' && PONTOS.test(t.pontos))
    .map(({ cor, pontos }) => ({ cor, pontos }));
