// Pausa combinada: já vem ligada, e o responsável escolhe quantos minutos por dia. O jogo
// nunca interrompe uma rodada: a Bianca se despede quando ela termina.
import { memoriaDaVez } from './jogadores.js';
import { diaDeHoje } from './progresso.js';

const CHAVE_LIMITE = 'pea-pausa'; // minutos, igual para todos os jogadores
const CHAVE_TEMPO = 'pea-tempo'; // { dia, segundos, extra } de cada jogador
export const LIMITES = [0, 10, 15, 20, 30]; // 0 = sem limite
export const PADRAO = 15; // enquanto ninguém escolheu
export const MAIS = 10; // minutos a mais que o responsável pode dar no dia

export function lerLimite(memoria) {
  try {
    const salvo = (memoria ?? localStorage).getItem(CHAVE_LIMITE);
    // Number(null) é 0, que quer dizer "sem limite": quem não escolheu fica com o de fábrica.
    return salvo !== null && LIMITES.includes(Number(salvo)) ? Number(salvo) : PADRAO;
  } catch {
    return PADRAO;
  }
}

export function guardarLimite(minutos, memoria) {
  try {
    (memoria ?? localStorage).setItem(CHAVE_LIMITE, String(minutos));
  } catch {
    // sem espaço ou navegação privada
  }
}

// Aparelho largado na mesa não conta como tempo de jogo.
const PARADO = 60000; // milissegundos sem toque
export const emUso = (ultimoToque, agora) => agora - ultimoToque < PARADO;

const numero = (x) => (Number.isFinite(x) && x >= 0 ? x : 0);

// O dia virou: a conta recomeça.
export function lerTempo(hoje = diaDeHoje(), memoria) {
  try {
    const salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE_TEMPO));
    if (salvo?.dia === hoje) return { segundos: numero(salvo.segundos), extra: numero(salvo.extra) };
  } catch {
    // começa do zero
  }
  return { segundos: 0, extra: 0 };
}

function guardarTempo(tempo, hoje, memoria) {
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE_TEMPO, JSON.stringify({ dia: hoje, ...tempo }));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function somarTempo(segundos, hoje = diaDeHoje(), memoria) {
  const tempo = lerTempo(hoje, memoria);
  guardarTempo({ ...tempo, segundos: tempo.segundos + segundos }, hoje, memoria);
}

// Conta a partir de agora, mesmo se a criança já passou do limite.
export function darMais(hoje = diaDeHoje(), memoria, geral) {
  const { segundos } = lerTempo(hoje, memoria);
  const passou = Math.max(segundos / 60 - lerLimite(geral), 0);
  guardarTempo({ segundos, extra: passou + MAIS }, hoje, memoria);
}

export function horaDaPausa(hoje = diaDeHoje(), memoria, geral) {
  const limite = lerLimite(geral);
  if (!limite) return false;
  const { segundos, extra } = lerTempo(hoje, memoria);
  return segundos >= (limite + extra) * 60;
}

export function apagarTempo(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE_TEMPO);
  } catch {
    // nada a apagar
  }
}
