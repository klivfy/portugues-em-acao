// As 26 letras maiúsculas: o caminho de cada traço, na ordem de escrever, em um quadro de
// 100 por 120. Os caminhos usam só M, L e C, com coordenadas absolutas.
const DESENHOS = {
  A: ['M50 12 L18 108', 'M50 12 L82 108', 'M30 74 L70 74'],
  B: ['M26 12 L26 108', 'M26 12 C80 10 80 58 26 58', 'M26 58 C90 58 90 108 26 108'],
  C: ['M80 30 C64 2 20 6 20 60 C20 114 64 118 80 90'],
  D: ['M24 12 L24 108', 'M24 12 C98 12 98 108 24 108'],
  E: ['M26 12 L26 108', 'M26 12 L76 12', 'M26 60 L68 60', 'M26 108 L76 108'],
  F: ['M28 12 L28 108', 'M28 12 L78 12', 'M28 60 L68 60'],
  G: ['M80 30 C64 2 20 6 20 60 C20 114 64 118 80 92 L80 66 L54 66'],
  H: ['M22 12 L22 108', 'M78 12 L78 108', 'M22 60 L78 60'],
  I: ['M50 12 L50 108'],
  J: ['M66 12 L66 80 C66 116 26 116 24 84'],
  K: ['M26 12 L26 108', 'M76 12 L28 64', 'M42 50 L78 108'],
  L: ['M28 12 L28 108 L78 108'],
  M: ['M16 12 L16 108', 'M16 12 L50 70 L84 12 L84 108'],
  N: ['M22 12 L22 108', 'M22 12 L78 108 L78 12'],
  O: ['M50 11 C4 11 4 109 50 109 C96 109 96 11 50 11'],
  P: ['M26 12 L26 108', 'M26 12 C88 10 88 64 26 64'],
  Q: ['M50 11 C4 11 4 109 50 109 C96 109 96 11 50 11', 'M58 80 L84 112'],
  R: ['M26 12 L26 108', 'M26 12 C86 10 86 62 26 62', 'M44 62 L80 108'],
  S: ['M76 30 C68 4 24 4 24 34 C24 64 78 54 78 86 C78 116 28 118 20 90'],
  T: ['M50 12 L50 108', 'M16 12 L84 12'],
  U: ['M22 12 L22 74 C22 120 78 120 78 74 L78 12'],
  V: ['M18 12 L50 108 L82 12'],
  W: ['M8 12 L29 108 L50 40 L71 108 L92 12'],
  X: ['M20 12 L80 108', 'M80 12 L20 108'],
  Y: ['M20 12 L50 58', 'M80 12 L50 58 L50 108'],
  Z: ['M22 12 L78 12 L22 108 L78 108'],
};

// A palavra que lembra a letra. H, K, W, X e Y não começam nenhuma palavra do jogo.
const EXEMPLOS = {
  A: 'abacaxi', B: 'bola', C: 'casa', D: 'dado', E: 'estrela', F: 'foca', G: 'gato', I: 'ilha',
  J: 'jacaré', L: 'lua', M: 'macaco', N: 'navio', O: 'ovo', P: 'pato', Q: 'queijo', R: 'rato',
  S: 'sapo', T: 'tatu', U: 'uva', V: 'vaca', Z: 'zebra',
};

const COM_SINAL = { Á: 'a-agudo', É: 'e-agudo', Ã: 'a-til', Ç: 'c-cedilha' };
export const audioDaLetra = (letra) => `letra-${COM_SINAL[letra] ?? letra.toLowerCase()}`;

export const LETRAS = Object.entries(DESENHOS).map(([letra, tracos]) => ({
  letra,
  tracos,
  audio: audioDaLetra(letra),
  exemplo: EXEMPLOS[letra] ?? null,
}));
const porLetra = new Map(LETRAS.map((l) => [l.letra, l]));
export const acharLetra = (letra) => porLetra.get(letra);
export const acharLetraPorAudio = (audio) => LETRAS.find((l) => l.audio === audio);

const PASSO = 2; // distância entre os pontos de um traço

const entre = (a, b, t) => a + (b - a) * t;
function naCurva([p, q, r, s], t) {
  const u = 1 - t;
  return [0, 1].map((e) => u ** 3 * p[e] + 3 * u * u * t * q[e] + 3 * u * t * t * r[e] + t ** 3 * s[e]);
}

// Transforma um caminho em pontos igualmente espaçados.
export function pontosDe(caminho) {
  const comandos = caminho.match(/[MLC][^MLC]*/g).map((c) => {
    const n = c.slice(1).trim().split(/\s+/).map(Number);
    return [c[0], n.flatMap((x, i) => (i % 2 ? [] : [[x, n[i + 1]]]))];
  });
  const finos = [];
  for (const [tipo, pares] of comandos) {
    const antes = finos.at(-1);
    if (tipo === 'M') finos.push(pares[0]);
    for (let i = 1; tipo !== 'M' && i <= 200; i++) {
      const t = i / 200;
      finos.push(tipo === 'L' ? [entre(antes[0], pares[0][0], t), entre(antes[1], pares[0][1], t)] : naCurva([antes, ...pares], t));
    }
  }
  const pontos = [finos[0]];
  let andado = 0;
  for (let i = 1; i < finos.length; i++) {
    andado += Math.hypot(finos[i][0] - finos[i - 1][0], finos[i][1] - finos[i - 1][1]);
    if (andado >= PASSO) {
      pontos.push(finos[i]);
      andado = 0;
    }
  }
  pontos.push(finos.at(-1));
  return pontos;
}
