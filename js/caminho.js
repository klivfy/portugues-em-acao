// O caminho sob medida, sem tela: o que a Bianca sugere agora. É sugestão, e o mapa continua
// todo aberto como antes.
import { SONS } from './caca.js';
import { PALAVRAS, simples } from './conteudo.js';
import { CONTOS } from './contos.js';
import { diaDeHoje } from './dia.js';
import { ehSimples, familiaFraca, familiasDe, palavrasDaFamilia, situacaoDasFamilias, somFraco } from './familias.js';
import { idadeDe, lerJogadores, memoriaDaVez } from './jogadores.js';
import { lerFases, lerPalavras, lerSons } from './progresso.js';
import { ILHAS, acharFase, faseAtual } from './trilha.js';

const CHAVE = 'pea-caminho'; // { inicio, dia, treino }: a fase e o dia da sondagem, e o dia do último treino
const PALAVRAS_SIMPLES = 8; // quantas a criança já acertou quando as primeiras histórias aparecem
const SONS_NO_TREINO = 3;

const numero = (x) => (Number.isInteger(x) && x >= 0 ? x : 0);

export function lerCaminho(memoria) {
  let salvo;
  try {
    salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
  } catch {
    salvo = null;
  }
  return {
    inicio: typeof salvo?.inicio === 'string' && acharFase(salvo.inicio) ? salvo.inicio : null,
    dia: numero(salvo?.dia),
    treino: numero(salvo?.treino),
  };
}

function guardar(novidade, memoria) {
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, JSON.stringify({ ...lerCaminho(memoria), ...novidade }));
  } catch {
    // sem espaço ou navegação privada
  }
}

export const guardarInicio = (inicio, dia = diaDeHoje(), memoria) => guardar({ inicio, dia }, memoria);
export const marcarTreino = (treino = diaDeHoje(), memoria) => guardar({ treino }, memoria);

export function apagarCaminho(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}

const PEDE = new Map(
  CONTOS.map((conto) => [conto, [...familiasDe(conto.paginas.map((p) => p.texto).join(' '))].filter((id) => !ehSimples(id))]),
);

// As histórias em que a criança já conhece todas as letras e os sons.
export function historiasProntas(vistas) {
  const acertou = PALAVRAS.filter((p) => simples(p) && vistas[p.audio]?.acertos > 0).length;
  if (acertou < PALAVRAS_SIMPLES) return [];
  const situacao = situacaoDasFamilias(vistas);
  return CONTOS.filter((conto) => PEDE.get(conto).every((id) => situacao[id] === 'firme'));
}

const HISTORIAS = ILHAS.flatMap((ilha) => ilha.fases).filter((f) => f.jogo === 'historia');

// As fases que abrem fora de ordem: as histórias prontas e, na ilha em que a sondagem apontou,
// tudo até ali.
export function fasesLiberadas(vistas, inicio) {
  const prontas = historiasProntas(vistas);
  const partida = inicio && acharFase(inicio);
  const antes = partida ? ILHAS.find((i) => i.fases.includes(partida)).fases.slice(0, partida.numero) : [];
  return [...antes, ...HISTORIAS.filter((f) => prontas.includes(f.conto))].map((f) => f.id);
}

// O que ficou fraco, em forma de fase: { jogo, itens, treino, nome }.
function novoTreino(palavras, sons) {
  const familia = familiaFraca(palavras);
  if (familia) return { jogo: 'montar', itens: palavrasDaFamilia(familia.id, palavras), treino: familia.id, nome: familia.nome };
  const letra = somFraco(sons);
  if (!letra) return null;
  const alvo = SONS.find((s) => s.letra === letra);
  const outros = SONS.filter((s) => s.letra[0] !== letra[0]).slice(0, SONS_NO_TREINO - 1);
  return { jogo: 'cacar', itens: [alvo, ...outros], treino: letra, nome: letra };
}

// tipo: 'sondagem', 'treino', 'historia', 'fase' ou 'livre' (já fez tudo). O treino vem no
// máximo uma vez por dia: insistir no que é difícil cansa.
export function proximoPasso({ estrelas, palavras, sons, idade, caminho, hoje = diaDeHoje() }) {
  if (!caminho.inicio && !Object.values(estrelas).some(Boolean)) return { tipo: 'sondagem' };
  const treino = caminho.treino === hoje ? null : novoTreino(palavras, sons);
  if (treino) return { tipo: 'treino', fase: treino };
  const prontas = historiasProntas(palavras);
  const historia = HISTORIAS.find((f) => prontas.includes(f.conto) && !estrelas[f.id]);
  if (historia) return { tipo: 'historia', fase: historia };
  const fase = faseAtual(estrelas, idade, caminho.inicio);
  return fase ? { tipo: 'fase', fase } : { tipo: 'livre' };
}

// As duas perguntas acima, com o que está guardado de quem joga agora.
export const passoDaVez = () =>
  proximoPasso({ estrelas: lerFases(), palavras: lerPalavras(), sons: lerSons(), idade: idadeDe(lerJogadores().atual), caminho: lerCaminho() });
export const liberadasDaVez = () => fasesLiberadas(lerPalavras(), lerCaminho().inicio);
