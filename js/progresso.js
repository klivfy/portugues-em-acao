// Progresso guardado só no aparelho, separado por jogador. Se o armazenamento falhar, o
// jogo segue sem ele.
import { diaDeHoje } from './dia.js';
import { memoriaDaVez } from './jogadores.js';

const CHAVE = 'pea-progresso';
export const JOGOS = ['cacar', 'tracar', 'montar', 'trocar', 'ditar', 'ler', 'completar', 'historia', 'ponto', 'voz'];

const numero = (x) => (Number.isInteger(x) && x >= 0 ? x : 0);

export function ler(memoria) {
  let salvo;
  try {
    salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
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
    (memoria ?? memoriaDaVez()).setItem(CHAVE, JSON.stringify(tudo));
  } catch {
    // sem espaço ou navegação privada
  }
  const ultimas = lerUltimas(memoria);
  ultimas[jogo] = [...ultimas[jogo], [acertos, total]].slice(-ULTIMAS);
  guardar(CHAVE_ULTIMAS, ultimas, memoria);
}

// As últimas rodadas de cada jogo: { ler: [[acertos, total], ...] }.
const CHAVE_ULTIMAS = 'pea-ultimas';
const ULTIMAS = 4;

export function lerUltimas(memoria) {
  const salvo = abrir(CHAVE_ULTIMAS, memoria);
  const vale = (r) => Array.isArray(r) && numero(r[1]) > 0 && numero(r[0]) <= r[1];
  return Object.fromEntries(
    JOGOS.map((jogo) => [
      jogo,
      (Array.isArray(salvo[jogo]) ? salvo[jogo] : []).filter(vale).map(([a, total]) => [numero(a), total]),
    ]),
  );
}

// As últimas vezes de cada som na Caça ao som: { M: [true, false] }, da mais antiga à mais nova.
const CHAVE_SONS = 'pea-ouvido';
const VEZES_DO_SOM = 3;

export function lerSons(memoria) {
  return Object.fromEntries(
    Object.entries(abrir(CHAVE_SONS, memoria))
      .map(([letra, vezes]) => [letra, Array.isArray(vezes) ? vezes.filter((v) => typeof v === 'boolean') : []])
      .filter(([, vezes]) => vezes.length),
  );
}

export function registrarSom(letra, certo, memoria) {
  const sons = lerSons(memoria);
  sons[letra] = [...(sons[letra] ?? []), certo].slice(-VEZES_DO_SOM);
  guardar(CHAVE_SONS, sons, memoria);
}

// Palavras: { bola: { acertos, proxima, figurinha, dia } }.
// acertos = dias diferentes, sem erro no meio, em que a criança acertou de primeira;
// proxima = dia em que vale rever; dia = quando foi o último acerto contado.
const CHAVE_PALAVRAS = 'pea-palavras';
const CHAVE_FASES = 'pea-fases'; // { 'fase-silabas-1': estrelas }
const ESPERA = [0, 1, 3, 7, 15, 30, 60]; // dias até rever, por número de acertos
export const PARA_FIGURINHA = 3; // acertar três vezes na mesma tarde ainda não é saber

function abrir(chave, memoria) {
  try {
    const salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(chave));
    return salvo && typeof salvo === 'object' ? salvo : {};
  } catch {
    return {};
  }
}

function guardar(chave, valor, memoria) {
  try {
    (memoria ?? memoriaDaVez()).setItem(chave, JSON.stringify(valor));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function lerPalavras(memoria) {
  return Object.fromEntries(
    Object.entries(abrir(CHAVE_PALAVRAS, memoria)).map(([nome, p]) => {
      const dia = numero(p?.dia);
      // Antes o jogo contava acertos do mesmo dia: sem o dia guardado, só um está provado.
      const acertos = Math.min(numero(p?.acertos), dia ? ESPERA.length - 1 : 1);
      return [nome, { acertos, proxima: numero(p?.proxima), figurinha: p?.figurinha === true, dia }];
    }),
  );
}

// Devolve true quando a criança acaba de ganhar a figurinha. Quem ganhou não perde.
export function registrarPalavra(nome, semErro, hoje = diaDeHoje(), memoria) {
  const palavras = lerPalavras(memoria);
  const antes = palavras[nome] ?? { acertos: 0, figurinha: false, dia: 0 };
  if (semErro && antes.dia === hoje) return false; // hoje já contou
  const acertos = semErro ? Math.min(antes.acertos + 1, ESPERA.length - 1) : 0;
  const figurinha = antes.figurinha || acertos >= PARA_FIGURINHA;
  palavras[nome] = { acertos, proxima: hoje + ESPERA[acertos], figurinha, dia: semErro ? hoje : 0 };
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
    for (const chave of [CHAVE, CHAVE_ULTIMAS, CHAVE_SONS, CHAVE_PALAVRAS, CHAVE_FASES]) (memoria ?? memoriaDaVez()).removeItem(chave);
  } catch {
    // nada a apagar
  }
}
