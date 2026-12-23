// O painel dos responsáveis, sem tela: o que cada jogo treina e como a criança está indo.
import { PALAVRAS } from './conteudo.js';
import { PARA_FIGURINHA, ler, lerPalavras, lerUltimas } from './progresso.js';

export const HABILIDADES = [
  { nome: 'Perceber os sons', jogos: ['cacar'], casa: 'Digam juntos o nome de três coisas da casa que começam com o mesmo som.' },
  { nome: 'Traçar as letras', jogos: ['tracar'], casa: 'Peça para a criança traçar com o dedo a primeira letra do nome dela.' },
  { nome: 'Juntar sílabas', jogos: ['montar', 'trocar'], casa: 'Falem uma palavra batendo uma palma para cada pedaço: ca-va-lo.' },
  { nome: 'Escrever o que ouve', jogos: ['ditar'], casa: 'Dite três palavras curtas da lista de compras para a criança escrever.' },
  { nome: 'Ler frases', jogos: ['ler', 'completar', 'ponto'], casa: 'Escreva um bilhete curto para a criança ler sozinha.' },
  { nome: 'Entender histórias', jogos: ['historia'], casa: 'Leiam um livro e pergunte quem apareceu e o que aconteceu.' },
];

const MINIMO = 5; // respostas para poder dizer algo
export const SITUACOES = { nova: 'Ainda não jogou', pouco: 'Começando', praticar: 'Vale praticar', aprendendo: 'Aprendendo', domina: 'Vai bem' };

function situacaoDe(acertos, total) {
  if (total === 0) return 'nova';
  if (total < MINIMO) return 'pouco';
  if (acertos / total >= 0.8) return 'domina';
  return acertos / total >= 0.6 ? 'aprendendo' : 'praticar';
}

// Valem as últimas rodadas, para o painel mostrar como a criança está agora. Quem jogou
// antes de o jogo guardar as últimas rodadas é avaliado pelo total.
export function avaliar(memoria) {
  const tudo = ler(memoria);
  const ultimas = lerUltimas(memoria);
  return HABILIDADES.map((habilidade) => {
    let acertos = 0;
    let total = 0;
    for (const jogo of habilidade.jogos) {
      const rodadas = ultimas[jogo].length ? ultimas[jogo] : [[tudo[jogo].acertos, tudo[jogo].total]];
      for (const [a, t] of rodadas) {
        acertos += a;
        total += t;
      }
    }
    return { ...habilidade, acertos, total, situacao: situacaoDe(acertos, total) };
  });
}

// O que praticar primeiro: a habilidade em que a criança mais erra, se houver alguma.
export function paraPraticar(habilidades) {
  return habilidades
    .filter((h) => h.situacao === 'praticar' || h.situacao === 'aprendendo')
    .sort((a, b) => a.acertos / a.total - b.acertos / b.total)[0] ?? null;
}

// O que a criança vê no jogo livre: o que ela aprendeu, e não quantas vezes jogou.
export function aprendidas(memoria) {
  const vistas = lerPalavras(memoria);
  return PALAVRAS.filter((p) => vistas[p.audio]?.figurinha).sort((a, b) => vistas[b.audio].dia - vistas[a.audio].dia);
}

export function separarPalavras(memoria) {
  const vistas = lerPalavras(memoria);
  const jogadas = PALAVRAS.filter((p) => vistas[p.audio]);
  return {
    domina: jogadas.filter((p) => vistas[p.audio].acertos >= PARA_FIGURINHA),
    aprendendo: jogadas.filter((p) => vistas[p.audio].acertos > 0 && vistas[p.audio].acertos < PARA_FIGURINHA),
    praticar: jogadas.filter((p) => vistas[p.audio].acertos === 0), // errou na última vez
  };
}
