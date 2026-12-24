// Formatura do leitor, sem tela: quando a criança já lê por conta própria, a Bianca entrega um
// diploma e aponta para os livros. Quem decide é o adulto; os sinais só ajudam. Nada fecha depois.
import { acharTexto, lerLidos } from './biblioteca.js';
import { CONTOS } from './contos.js';
import { diaDeHoje } from './dia.js';
import { lerDuplas } from './dupla.js';
import { avaliar } from './habilidades.js';
import { memoriaDaVez } from './jogadores.js';

const CHAVE = 'pea-formatura'; // o dia em que o adulto entregou o diploma
const FLUENTE = 0.95; // palavras sem tropeço
const HISTORIAS = 2;
const TEXTOS = 3;
const NIVEL = 3; // da prateleira "Médios" em diante

const FACEIS = new Set(CONTOS.filter((c) => c.facil).map((c) => c.id));

// Histórias diferentes, porque a criança decora a que repete. Vale a leitura mais nova de cada uma.
function leComFluencia(memoria) {
  const ultima = new Map();
  for (const d of lerDuplas(memoria).filter(({ conto }) => !FACEIS.has(conto))) {
    ultima.delete(d.conto);
    ultima.set(d.conto, d);
  }
  const novas = [...ultima.values()].slice(-HISTORIAS);
  return novas.length === HISTORIAS && novas.every(({ palavras, tropecos }) => 1 - tropecos.length / palavras >= FLUENTE);
}

export function sinais(memoria) {
  const compridos = lerLidos(memoria).filter((id) => acharTexto(id).nivel >= NIVEL).length;
  const entende = avaliar(memoria).find((h) => h.jogos.includes('historia')).situacao === 'domina';
  return [
    { nome: 'Lê duas histórias diferentes em voz alta para você, quase sem tropeçar (Leitura em dupla).', feito: leComFluencia(memoria) },
    { nome: 'Leu até o fim três textos das prateleiras Médios, Longos ou Bem longos (Biblioteca da Bianca).', feito: compridos >= TEXTOS },
    { nome: 'Entende o que lê: vai bem nas perguntas das historinhas.', feito: entende },
  ];
}

export const prontoParaFormar = (memoria) => sinais(memoria).every((s) => s.feito);

export function lerFormatura(memoria) {
  try {
    const dia = Number((memoria ?? memoriaDaVez()).getItem(CHAVE));
    return Number.isInteger(dia) && dia > 0 ? dia : null;
  } catch {
    return null;
  }
}

export function formar(hoje = diaDeHoje(), memoria) {
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, String(hoje));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function apagarFormatura(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}
