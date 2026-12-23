// Hora do livro: quanto tempo a criança combinou de ler no papel. O começo fica guardado,
// porque o aparelho deixado de lado pode bloquear a tela ou fechar o jogo no meio da leitura.
import { memoriaDaVez } from './jogadores.js';

const CHAVE = 'pea-hora'; // { minutos, comeco }
const MINUTO = 60000;
const ESQUECIDA = 12 * 60 * MINUTO; // depois disso, não vale mais
export const MINUTOS = [5, 10, 15];

export const sugerirMinutos = (idade) => (idade === null || (idade >= 7 && idade <= 8) ? 10 : idade < 7 ? 5 : 15);

export function comecarHora(minutos, agora = Date.now(), memoria) {
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, JSON.stringify({ minutos, comeco: agora }));
  } catch {
    // sem espaço ou navegação privada
  }
}

// A leitura em andamento, ou null.
export function lerHora(agora = Date.now(), memoria) {
  try {
    const { minutos, comeco } = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
    const passou = agora - comeco;
    if (!MINUTOS.includes(minutos) || !(passou >= 0 && passou < ESQUECIDA)) return null;
    const lidos = Math.min(Math.floor(passou / MINUTO), minutos);
    return { minutos, lidos, acabou: lidos === minutos };
  } catch {
    return null;
  }
}

export function encerrarHora(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}
