// Progresso guardado só no aparelho. Se o armazenamento falhar, o jogo segue sem ele.
const CHAVE = 'pea-progresso';
export const JOGOS = ['montar', 'ler', 'completar'];

const numero = (x) => (Number.isInteger(x) && x >= 0 ? x : 0);

export function ler(memoria) {
  let salvo;
  try {
    salvo = JSON.parse((memoria ?? localStorage).getItem(CHAVE));
  } catch {
    salvo = null;
  }
  return Object.fromEntries(
    JOGOS.map((jogo) => {
      const d = salvo?.[jogo];
      return [jogo, { rodadas: numero(d?.rodadas), acertos: numero(d?.acertos), total: numero(d?.total) }];
    }),
  );
}

// acertos = respostas certas de primeira.
export function registrarRodada(jogo, { acertos, total }, memoria) {
  const tudo = ler(memoria);
  const antes = tudo[jogo];
  tudo[jogo] = { rodadas: antes.rodadas + 1, acertos: antes.acertos + acertos, total: antes.total + total };
  try {
    (memoria ?? localStorage).setItem(CHAVE, JSON.stringify(tudo));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function apagar(memoria) {
  try {
    (memoria ?? localStorage).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}
