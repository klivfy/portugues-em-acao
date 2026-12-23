// Progresso guardado só no aparelho. Se o armazenamento falhar, o jogo segue sem ele.
const CHAVE = 'pea-progresso';
export const JOGOS = ['cacar', 'tracar', 'montar', 'trocar', 'ditar', 'ler', 'completar'];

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

// Palavras: { bola: { acertos, proxima, figurinha } }.
// acertos = vezes seguidas certas de primeira; proxima = dia em que vale rever.
const CHAVE_PALAVRAS = 'pea-palavras';
const CHAVE_FASES = 'pea-fases'; // { 'fase-silabas-1': estrelas }
const ESPERA = [0, 0, 1, 3, 7]; // dias até rever, por número de acertos
export const PARA_FIGURINHA = 2;

export const diaDeHoje = (data = new Date()) =>
  Math.floor((data.getTime() - data.getTimezoneOffset() * 60000) / 86400000);

function abrir(chave, memoria) {
  try {
    const salvo = JSON.parse((memoria ?? localStorage).getItem(chave));
    return salvo && typeof salvo === 'object' ? salvo : {};
  } catch {
    return {};
  }
}

function guardar(chave, valor, memoria) {
  try {
    (memoria ?? localStorage).setItem(chave, JSON.stringify(valor));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function lerPalavras(memoria) {
  return Object.fromEntries(
    Object.entries(abrir(CHAVE_PALAVRAS, memoria)).map(([nome, p]) => [
      nome,
      { acertos: numero(p?.acertos), proxima: numero(p?.proxima), figurinha: p?.figurinha === true },
    ]),
  );
}

// Devolve true quando a criança acaba de ganhar a figurinha. Quem ganhou não perde.
export function registrarPalavra(nome, semErro, hoje = diaDeHoje(), memoria) {
  const palavras = lerPalavras(memoria);
  const antes = palavras[nome] ?? { acertos: 0, figurinha: false };
  const acertos = semErro ? Math.min(antes.acertos + 1, ESPERA.length - 1) : 0;
  const figurinha = antes.figurinha || acertos >= PARA_FIGURINHA;
  palavras[nome] = { acertos, proxima: hoje + ESPERA[acertos], figurinha };
  guardar(CHAVE_PALAVRAS, palavras, memoria);
  return figurinha && !antes.figurinha;
}

export function lerFases(memoria) {
  return Object.fromEntries(
    Object.entries(abrir(CHAVE_FASES, memoria)).map(([id, estrelas]) => [id, Math.min(numero(estrelas), 3)]),
  );
}

// Fica o melhor resultado.
export function registrarFase(id, estrelas, memoria) {
  const fases = lerFases(memoria);
  fases[id] = Math.max(fases[id] ?? 0, estrelas);
  guardar(CHAVE_FASES, fases, memoria);
}

export function apagar(memoria) {
  try {
    for (const chave of [CHAVE, CHAVE_PALAVRAS, CHAVE_FASES]) (memoria ?? localStorage).removeItem(chave);
  } catch {
    // nada a apagar
  }
}
