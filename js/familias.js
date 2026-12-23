// As famílias de letras e sons, sem tela: o que cada palavra pede para ser lida, e o que está
// firme ou fraco. Tudo sai das palavras já jogadas (js/progresso.js); nada mais é guardado.
import { PALAVRAS } from './conteudo.js';

// Da mais fácil à mais difícil. simples: consoante e vogal, a base das primeiras histórias.
export const FAMILIAS = [
  ...[...'BCDFGJLMNPRSTVXZ'].map((letra) => ({ id: letra, nome: letra, simples: true })),
  { id: 'acento', nome: 'vogal com acento', simples: true },
  { id: 'H', nome: 'H no começo' },
  { id: 'dobradas', nome: 'RR e SS' },
  { id: 'Ç', nome: 'Ç' },
  { id: 'CH', nome: 'CH' },
  { id: 'NH', nome: 'NH' },
  { id: 'LH', nome: 'LH' },
  { id: 'QU', nome: 'QU e GU' },
  { id: 'til', nome: 'Ã, ÃO e ÕE' },
  { id: 'finais', nome: 'consoante no fim da sílaba' },
  { id: 'encontros', nome: 'duas consoantes juntas' },
];
const SIMPLES = new Set(FAMILIAS.filter((f) => f.simples).map((f) => f.id));
export const ehSimples = (id) => SIMPLES.has(id);

// O que vale por um som só. Cada um dá lugar a um ponto, para a letra que sobrou antes dele
// ser vista como fim de sílaba.
const JUNTAS = [
  ['CH', /CH/g],
  ['LH', /LH/g],
  ['NH', /NH/g],
  ['QU', /[QG]U(?=[EÉÊIÍ])/g],
  ['dobradas', /RR|SS/g],
  ['encontros', /[BCDFGPTV][RL]/g],
  ['Ç', /Ç/g],
];

export function familiasDe(texto) {
  const pede = new Set();
  for (const palavra of texto.toUpperCase().match(/[A-ZÀ-Ú]+/g) ?? []) {
    if (palavra[0] === 'H') pede.add('H');
    if (/[ÁÂÉÊÍÓÔÚ]/.test(palavra)) pede.add('acento');
    if (/[ÃÕ]/.test(palavra)) pede.add('til');
    let resto = palavra.replace(/^H/, '');
    for (const [id, juntas] of JUNTAS) {
      const trocado = resto.replace(juntas, '·');
      if (trocado !== resto) pede.add(id);
      resto = trocado;
    }
    const letras = [...resto.normalize('NFD').replace(/\p{M}/gu, '')];
    letras.forEach((letra, i) => {
      if (/[AEIOU·]/.test(letra)) return;
      pede.add(/[AEIOU]/.test(letras[i + 1] ?? '') ? letra : 'finais');
    });
  }
  return pede;
}

const DA_FAMILIA = new Map(
  FAMILIAS.map(({ id }) => [id, PALAVRAS.filter((p) => familiasDe(p.palavra).has(id))]),
);

function contar(id, vistas) {
  const palavras = DA_FAMILIA.get(id);
  const jogadas = palavras.filter((p) => vistas[p.audio]);
  const erradas = jogadas.filter((p) => vistas[p.audio].acertos === 0).length; // na última vez
  return { existem: palavras.length, erradas, certas: jogadas.length - erradas };
}

// 'nova', 'aprendendo', 'firme' ou 'fraca'. Um erro sozinho não diz nada sobre a família.
export function situacaoDasFamilias(vistas) {
  return Object.fromEntries(
    FAMILIAS.map(({ id }) => {
      const { existem, erradas, certas } = contar(id, vistas);
      if (erradas + certas === 0) return [id, 'nova'];
      if (erradas >= 2 && erradas >= certas) return [id, 'fraca'];
      return [id, certas >= Math.min(2, existem) && erradas < certas ? 'firme' : 'aprendendo'];
    }),
  );
}

// A família com mais erros. No empate, a mais difícil, que é a causa mais provável.
export function familiaFraca(vistas) {
  const situacao = situacaoDasFamilias(vistas);
  return FAMILIAS.filter((f) => situacao[f.id] === 'fraca').reduce(
    (pior, f) => (pior && contar(pior.id, vistas).erradas > contar(f.id, vistas).erradas ? pior : f),
    null,
  );
}

const POR_TREINO = 5;

export function palavrasDaFamilia(id, vistas) {
  const errada = (p) => vistas[p.audio]?.acertos === 0;
  return [...DA_FAMILIA.get(id)].sort((a, b) => errada(b) - errada(a)).slice(0, POR_TREINO);
}

// sons: { M: [true, false] }, as últimas vezes de cada som na Caça ao som. Devolve a letra.
export function somFraco(sons) {
  return Object.keys(sons).find((letra) => sons[letra].length >= 2 && sons[letra].slice(-2).every((certo) => !certo)) ?? null;
}
