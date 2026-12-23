// As 26 letras, maiúsculas e minúsculas: o caminho de cada traço, na ordem de escrever, em um quadro de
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

// As minúsculas apoiam na mesma linha (86) e têm o corpo da mesma altura (42). O que passa
// disso é haste: b, d, f, h, k, l e t sobem; g, j, p, q e y descem.
const DESENHOS_MINUSCULAS = {
  a: ['M72 52 C64 36 28 36 28 64 C28 92 64 92 72 76', 'M72 42 L72 86'],
  b: ['M30 10 L30 86', 'M30 54 C38 34 74 36 74 64 C74 92 38 94 30 74'],
  c: ['M70 50 C60 34 28 38 28 64 C28 90 60 94 70 78'],
  d: ['M72 52 C64 36 28 36 28 64 C28 92 64 92 72 76', 'M72 10 L72 86'],
  e: ['M29 62 L72 62 C72 34 28 34 28 64 C28 92 62 92 71 78'],
  f: ['M68 16 C54 6 44 14 44 32 L44 86', 'M28 42 L62 42'],
  g: ['M72 52 C64 36 28 36 28 64 C28 92 64 92 72 76', 'M72 42 L72 92 C72 116 40 116 30 104'],
  h: ['M30 10 L30 86', 'M30 56 C38 38 70 36 70 60 L70 86'],
  i: ['M50 42 L50 86', 'M50 20 L50 24'],
  j: ['M58 42 L58 92 C58 114 38 116 30 106', 'M58 20 L58 24'],
  k: ['M32 10 L32 86', 'M68 42 L34 66', 'M46 58 L70 86'],
  l: ['M46 10 L46 72 C46 88 56 88 62 84'],
  m: ['M16 42 L16 86', 'M16 56 C22 38 50 36 50 58 L50 86', 'M50 58 C56 38 84 36 84 58 L84 86'],
  n: ['M30 42 L30 86', 'M30 56 C38 38 70 36 70 60 L70 86'],
  o: ['M50 42 C20 42 20 86 50 86 C80 86 80 42 50 42'],
  p: ['M30 42 L30 114', 'M30 54 C38 34 74 36 74 64 C74 92 38 94 30 74'],
  q: ['M72 52 C64 36 28 36 28 64 C28 92 64 92 72 76', 'M72 42 L72 114'],
  r: ['M38 42 L38 86', 'M38 60 C42 42 56 38 68 46'],
  s: ['M67 50 C60 38 34 38 34 52 C34 66 68 60 68 75 C68 90 38 90 31 78'],
  t: ['M46 20 L46 72 C46 88 60 90 68 82', 'M30 42 L64 42'],
  u: ['M30 42 L30 68 C30 92 62 92 70 72', 'M70 42 L70 86'],
  v: ['M28 42 L50 86 L72 42'],
  w: ['M14 42 L32 86 L50 46 L68 86 L86 42'],
  x: ['M30 42 L70 86', 'M70 42 L30 86'],
  y: ['M28 42 L51 86', 'M74 42 L40 114'],
  z: ['M30 42 L70 42 L30 86 L70 86'],
};

// A palavra que lembra a letra. K, W, X e Y não começam nenhuma palavra do jogo.
const EXEMPLOS = {
  A: 'abacaxi', B: 'bola', C: 'casa', D: 'dado', E: 'estrela', F: 'foca', G: 'gato', H: 'horta', I: 'ilha',
  J: 'jacaré', L: 'lua', M: 'macaco', N: 'navio', O: 'ovo', P: 'pato', Q: 'queijo', R: 'rato',
  S: 'sapo', T: 'tatu', U: 'uva', V: 'vaca', Z: 'zebra',
};

const COM_SINAL = {
  Á: 'a-agudo', É: 'e-agudo', Í: 'i-agudo', Ó: 'o-agudo', Ú: 'u-agudo', Â: 'a-circunflexo', Ê: 'e-circunflexo',
  Ô: 'o-circunflexo', Ã: 'a-til', Õ: 'o-til', Ç: 'c-cedilha',
};
export const audioDaLetra = (letra) => `letra-${COM_SINAL[letra] ?? letra.toLowerCase()}`;

export const LETRAS = Object.entries(DESENHOS).map(([letra, tracos]) => ({
  letra,
  tracos,
  audio: audioDaLetra(letra),
  exemplo: EXEMPLOS[letra] ?? null,
}));
// O nome falado e a palavra são os mesmos da maiúscula.
export const MINUSCULAS = LETRAS.map((maiuscula) => {
  const letra = maiuscula.letra.toLowerCase();
  return { ...maiuscula, letra, tracos: DESENHOS_MINUSCULAS[letra], minuscula: true };
});

const porLetra = new Map([...LETRAS, ...MINUSCULAS].map((l) => [l.letra, l]));
export const acharLetra = (letra) => porLetra.get(letra);

// "A a" ou "a A": a que está sendo traçada vem primeiro.
export const asDuasFormas = ({ letra, minuscula }) => `${letra} ${minuscula ? letra.toUpperCase() : letra.toLowerCase()}`;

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
