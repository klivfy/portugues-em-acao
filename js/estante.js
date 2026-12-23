// Minha estante: os livros de papel que a criança leu, as visitas à biblioteca e as horas do
// livro. Fica só neste aparelho. Não há meta, sequência de dias nem comparação.
import { diaDeHoje } from './dia.js';
import { memoriaDaVez } from './jogadores.js';
import { sanear } from './rabisco.js';

const CHAVE = 'pea-estante'; // { livros, visitas, leituras }
export const LIMITE = 900000; // letras por jogador: quatro estantes cheias ainda cabem no aparelho
export const TITULO_MAXIMO = 60;
export const COMPANHIAS = [
  { id: 'so', nome: 'Eu li' },
  { id: 'familia', nome: 'Com a família' },
  { id: 'escola', nome: 'Na escola' },
  { id: 'amigos', nome: 'Com amigos' },
];

const inteiro = (x) => (Number.isInteger(x) && x >= 0 ? x : 0);
const arrumar = (titulo) => String(titulo).replace(/\s+/g, ' ').trim().slice(0, TITULO_MAXIMO);

export function lerEstante(memoria) {
  let salvo;
  try {
    salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
  } catch {
    salvo = null;
  }
  const lista = (x) => (Array.isArray(x) ? x : []);
  const livros = lista(salvo?.livros)
    .filter((l) => Number.isInteger(l?.id) && typeof l.titulo === 'string' && Number.isInteger(l.dia))
    .map(({ id, titulo, com, desenho, dia }) => ({
      id,
      titulo: arrumar(titulo),
      com: COMPANHIAS.some((c) => c.id === com) ? com : COMPANHIAS[0].id,
      desenho: sanear(desenho),
      dia,
    }));
  return {
    livros,
    visitas: lista(salvo?.visitas).filter(Number.isInteger),
    leituras: { vezes: inteiro(salvo?.leituras?.vezes), minutos: inteiro(salvo?.leituras?.minutos) },
  };
}

// Devolve false se não couber.
function guardar(estante, memoria) {
  const texto = JSON.stringify(estante);
  if (texto.length > LIMITE) return false;
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, texto);
    return true;
  } catch {
    return false;
  }
}

// Basta o título ou o desenho: quem ainda não escreve também tem estante.
export function guardarLivro({ titulo, com, desenho }, hoje = diaDeHoje(), memoria) {
  const estante = lerEstante(memoria);
  const nome = arrumar(titulo);
  if (!nome && !desenho.length) return false;
  const id = Math.max(0, ...estante.livros.map((l) => l.id)) + 1;
  return guardar({ ...estante, livros: [{ id, titulo: nome, com, desenho, dia: hoje }, ...estante.livros] }, memoria);
}

export function tirarLivro(id, memoria) {
  const estante = lerEstante(memoria);
  guardar({ ...estante, livros: estante.livros.filter((l) => l.id !== id) }, memoria);
}

// Um carimbo por dia. Devolve false se o de hoje já está lá.
export function carimbar(hoje = diaDeHoje(), memoria) {
  const estante = lerEstante(memoria);
  if (estante.visitas.includes(hoje)) return false;
  return guardar({ ...estante, visitas: [...estante.visitas, hoje] }, memoria);
}

export function somarLeitura(minutos, memoria) {
  const estante = lerEstante(memoria);
  const { vezes, minutos: antes } = estante.leituras;
  guardar({ ...estante, leituras: { vezes: vezes + 1, minutos: antes + minutos } }, memoria);
}

export function apagarEstante(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}
