// "Voz da família": um adulto lê um texto da biblioteca, e a criança ouve quando quiser. A
// gravação fica só neste aparelho, vale para todos os jogadores e não entra na cópia do progresso.
import { DEPOSITO } from './deposito.js';

// Devolve false se não couber. Guarda os bytes, e não o Blob, que alguns navegadores perdem.
export async function guardarVoz(nome, som, deposito = DEPOSITO) {
  if (!som.size) return false;
  try {
    await deposito.guardar(nome, { tipo: som.type, bytes: await som.arrayBuffer() });
    return true;
  } catch {
    return false;
  }
}

// O som, ou null se ninguém gravou.
export async function acharVoz(nome, deposito = DEPOSITO) {
  try {
    const salvo = await deposito.achar(nome);
    return salvo ? new Blob([salvo.bytes], { type: salvo.tipo }) : null;
  } catch {
    return null;
  }
}

export async function vozesGuardadas(deposito = DEPOSITO) {
  try {
    return new Set(await deposito.nomes());
  } catch {
    return new Set(); // navegação privada, ou o aparelho não deixa guardar
  }
}

// Sem nomes, apaga todas.
export async function apagarVozes(nomes, deposito = DEPOSITO) {
  for (const nome of nomes ?? (await vozesGuardadas(deposito))) await deposito.apagar(nome);
}

// 'nada', 'parte' ou 'inteiro'.
export function situacaoDaVoz({ trechos }, vozes) {
  const gravados = trechos.filter(({ audio }) => vozes.has(audio)).length;
  if (!gravados) return 'nada';
  return gravados === trechos.length ? 'inteiro' : 'parte';
}
