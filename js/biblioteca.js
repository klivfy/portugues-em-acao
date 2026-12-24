// A Biblioteca da Bianca, sem tela: as historinhas e os outros textos, em prateleiras. A criança
// lê o que quiser, em qualquer ordem. Não há meta, nota nem comparação.
import { CONTOS } from './contos.js';
import { memoriaDaVez } from './jogadores.js';
import { TEXTOS } from './textos.js';

const CHAVE = 'pea-biblioteca'; // os textos que a criança terminou

// dica: o que a Bianca diz quando o texto abre.
export const TIPOS = {
  conto: { nome: 'Conto', dica: 'Leia no seu tempo.' },
  poema: { nome: 'Poema', dica: 'Poema gosta de voz: leia em voz alta!' },
  quadrinho: { nome: 'Quadrinho', dica: 'Faça uma voz para cada bicho!' },
  receita: { nome: 'Receita', dica: 'Leia tudo antes de começar.' },
  curiosidade: { nome: 'Curiosidade', dica: 'Será que você já sabia?' },
  noticia: { nome: 'Notícia de mentirinha', dica: 'Leia como quem fala no jornal!' },
  parlenda: { nome: 'Parlenda', dica: 'Leia batendo palmas!' },
  travalingua: { nome: 'Trava-língua', dica: 'Primeiro, bem devagar.' },
  adivinha: { nome: 'Adivinha', dica: 'Pense antes de virar a página!' },
  cantiga: { nome: 'Cantiga', dica: 'Quem conhece a música pode cantar!' },
};

export const PRATELEIRAS = [
  { id: 'nivel-1', nome: 'Bem curtinhos' },
  { id: 'nivel-2', nome: 'Curtos' },
  { id: 'nivel-3', nome: 'Médios' },
  { id: 'nivel-4', nome: 'Longos' },
  { id: 'nivel-5', nome: 'Bem longos' },
  { id: 'bau', nome: 'Baú da tradição' },
];

// As historinhas do jogo, da mais fácil à mais longa.
const nivelDoConto = ({ facil }, i) => (facil ? 1 : i < 3 ? 2 : 3);
const doJogo = CONTOS.map((conto, i) => ({
  id: conto.id,
  tipo: 'conto',
  nivel: nivelDoConto(conto, i),
  titulo: conto.titulo,
  capa: conto.capa,
  trechos: conto.paginas,
  narrado: true, // tem a voz da Bianca
  conversa: 'De qual parte você mais gostou?',
}));

export const ACERVO = [...doJogo, ...TEXTOS.map((texto) => ({ ...texto, narrado: true }))];

const porId = new Map(ACERVO.map((texto) => [texto.id, texto]));
export const acharTexto = (id) => porId.get(id);

export const textosDa = (prateleira) => ACERVO.filter(({ nivel }) => (nivel ? `nivel-${nivel}` : 'bau') === prateleira);

// Só a prateleira que abre primeiro: as outras ficam a um toque.
export function prateleiraPara(idade) {
  return `nivel-${Math.min(Math.max((idade ?? 0) - 5, 1), 5)}`;
}

export function lerLidos(memoria) {
  try {
    const salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
    return Array.isArray(salvo) ? salvo.filter((id) => porId.has(id)) : [];
  } catch {
    return [];
  }
}

export function marcarLido(id, memoria) {
  const lidos = lerLidos(memoria);
  if (!porId.has(id) || lidos.includes(id)) return;
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, JSON.stringify([...lidos, id]));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function apagarLidos(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}
