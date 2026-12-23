// A trilha: ilhas e fases, sem tela. Fase sem lista de itens usa as palavras que a criança
// menos domina.
import { acharPalavra } from './conteudo.js';
import { COMPLETAR, LER } from './frases.js';

const palavras = (nomes) => nomes.split(' ').map(acharPalavra);

export const ILHAS = [
  { id: 'letras', nome: 'Ilha das Letras', fases: [] },
  {
    id: 'silabas',
    nome: 'Ilha das Sílabas',
    fases: [
      { jogo: 'montar', itens: palavras('bola gato pato casa sapo') },
      { jogo: 'montar', itens: palavras('bolo vaca lua uva ovo') },
      { jogo: 'montar', itens: palavras('dado sino fogo lobo cama') },
    ],
  },
  {
    id: 'palavras',
    nome: 'Ilha das Palavras',
    fases: [
      { jogo: 'montar', itens: palavras('macaco banana tomate cavalo') },
      { jogo: 'montar', itens: palavras('jacaré pipoca sapato') },
      { jogo: 'montar', itens: null },
    ],
  },
  { id: 'desafios', nome: 'Ilha dos Desafios', fases: [] },
  {
    id: 'frases',
    nome: 'Ilha das Frases',
    fases: [
      { jogo: 'ler', itens: LER.slice(0, 6) },
      { jogo: 'completar', itens: COMPLETAR.slice(0, 6) },
      { jogo: 'ler', itens: LER.slice(6) },
      { jogo: 'completar', itens: COMPLETAR.slice(6) },
    ],
  },
  { id: 'historias', nome: 'Ilha das Histórias', fases: [] },
].map((ilha) => ({
  ...ilha,
  fases: ilha.fases.map((fase, i) => ({ ...fase, id: `fase-${ilha.id}-${i + 1}`, numero: i + 1, ilha: ilha.nome })),
}));

const FASES = new Map(ILHAS.flatMap((ilha) => ilha.fases).map((fase) => [fase.id, fase]));
export const acharFase = (id) => FASES.get(id) ?? null;

// Cada ilha abre livre; dentro dela, uma fase abre a seguinte.
export function faseAberta(fase, estrelas) {
  const anterior = fase.id.replace(/\d+$/, fase.numero - 1);
  return fase.numero === 1 || estrelas[anterior] > 0;
}

// Onde a Bianca espera: a primeira fase ainda não terminada.
export function faseAtual(estrelas) {
  return [...FASES.values()].find((f) => !estrelas[f.id]) ?? null;
}

export function estrelasDaRodada(acertos, total) {
  if (acertos === total) return 3;
  return acertos / total >= 0.6 ? 2 : 1;
}
