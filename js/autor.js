// Autor mirim, sem tela: os livros que a criança inventa. Ela escolhe o lugar e as figuras de cada
// página e escreve a frase, aqui ou à mão, no livrinho impresso. Fica só neste aparelho.
import { memoriaDaVez } from './jogadores.js';

const CHAVE = 'pea-autor'; // [{ id, titulo, paginas: [{ fundo, figuras, texto }] }], do mais novo ao mais antigo
export const PAGINAS = 5; // as do livrinho de dobrar
export const NA_CENA = 3;
export const LIVROS = 12;
export const LETRAS_POR_PAGINA = 90; // o que cabe no papel
export const LETRAS_NO_TITULO = 40;

export const FUNDOS = [
  ['campo', 'Campo'], ['rio', 'Rio'], ['sala', 'Sala'], ['quarto', 'Quarto'], ['castelo', 'Castelo'],
  ['noite', 'Noite'], ['chuva', 'Chuva'], ['lua', 'Lua'], ['espaco', 'Espaço'],
].map(([fundo, nome]) => ({ fundo, nome }));

const figuras = (...lista) => lista.map(([id, nome]) => ({ id, nome }));
export const FIGURAS = [
  {
    nome: 'Bichos',
    figuras: figuras(
      ['capivara-feliz', 'Bianca'], ['fig-gato', 'Gato'], ['fig-sapo', 'Sapo'], ['fig-pato', 'Pato'], ['fig-rato', 'Rato'],
      ['fig-macaco', 'Macaco'], ['fig-leao', 'Leão'], ['fig-tatu', 'Tatu'], ['fig-coelho', 'Coelho'], ['fig-vaca', 'Vaca'],
      ['fig-galinha', 'Galinha'], ['fig-jacare', 'Jacaré'], ['fig-peixe', 'Peixe'], ['fig-cobra', 'Cobra'],
      ['fig-urso', 'Urso'], ['fig-lobo', 'Lobo'], ['fig-zebra', 'Zebra'], ['fig-cavalo', 'Cavalo'],
      ['fig-raposa', 'Raposa'], ['fig-coruja', 'Coruja'], ['fig-jabuti', 'Jabuti'], ['fig-ovelha', 'Ovelha'], ['fig-porco', 'Porco'],
      ['fig-camelo', 'Camelo'],
    ),
  },
  {
    nome: 'Gente e coisas',
    figuras: figuras(
      ['fig-menino', 'Menino'], ['fig-vovo', 'Vovô'], ['fig-bebe', 'Bebê'], ['fig-robo', 'Robô'], ['fig-casa', 'Casa'],
      ['fig-bola', 'Bola'], ['fig-livro', 'Livro'], ['fig-chapeu', 'Chapéu'], ['fig-chave', 'Chave'], ['fig-bau', 'Baú'],
      ['fig-barco', 'Barco'], ['fig-carro', 'Carro'], ['fig-violao', 'Violão'], ['fig-tambor', 'Tambor'],
      ['fig-bolo', 'Bolo'], ['fig-banana', 'Banana'], ['fig-pipoca', 'Pipoca'], ['fig-planta', 'Planta'],
      ['fig-pirata', 'Pirata'], ['fig-boneca', 'Boneca'], ['fig-palhaco', 'Palhaço'], ['fig-escola', 'Escola'], ['fig-coroa', 'Coroa'],
      ['fig-canoa', 'Canoa'],
    ),
  },
  {
    nome: 'No alto',
    alto: true,
    figuras: figuras(
      ['fig-sol', 'Sol'], ['fig-lua', 'Lua'], ['fig-estrela', 'Estrela'], ['fig-nuvem', 'Nuvem'], ['fig-aviao', 'Avião'],
      ['fig-foguete', 'Foguete'], ['fig-pipa', 'Pipa'], ['fig-baloes', 'Balões'], ['fig-tucano', 'Tucano'],
      ['fig-abelha', 'Abelha'], ['fig-aranha', 'Aranha'], ['fig-borboleta', 'Borboleta'], ['fig-vagalume', 'Vagalume'],
    ),
  },
];

const ALTAS = new Set(FIGURAS.filter((g) => g.alto).flatMap((g) => g.figuras.map((f) => f.id)));
const CONHECIDAS = new Set(FIGURAS.flatMap((g) => g.figuras.map((f) => f.id)));

// Onde fica cada figura, conforme quantas são: [esquerda, largura], em porcentagem do quadro.
const LUGARES = { 1: [[30, 40]], 2: [[8, 36], [56, 36]], 3: [[3, 30], [35, 30], [67, 30]] };

const cenaDa = ({ fundo, figuras: nomes, texto }) => ({
  texto,
  fundo,
  cena: nomes.map((nome, i) => {
    const [esquerda, largura] = LUGARES[nomes.length][i];
    return ALTAS.has(nome) ? [nome, esquerda + 3, 50, largura - 6] : [nome, esquerda, 5, largura];
  }),
});

export function alternarFigura(lista, id) {
  if (lista.includes(id)) return lista.filter((f) => f !== id);
  return lista.length < NA_CENA ? [...lista, id] : lista;
}

const texto = (valor, limite) => (typeof valor === 'string' ? valor.slice(0, limite) : '');
const arrumarPagina = (pagina) => ({
  fundo: FUNDOS.some((f) => f.fundo === pagina?.fundo) ? pagina.fundo : FUNDOS[0].fundo,
  figuras: [...new Set(Array.isArray(pagina?.figuras) ? pagina.figuras : [])].filter((f) => CONHECIDAS.has(f)).slice(0, NA_CENA),
  texto: texto(pagina?.texto, LETRAS_POR_PAGINA),
});
const arrumarTitulo = (titulo) => texto(titulo, 999).replace(/\s+/g, ' ').trim().slice(0, LETRAS_NO_TITULO);

export function lerLivros(memoria) {
  try {
    const salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
    if (!Array.isArray(salvo)) return [];
    return salvo
      .filter((l) => Number.isInteger(l?.id) && Array.isArray(l.paginas))
      .slice(0, LIVROS)
      .map(({ id, titulo, paginas }) => ({
        id,
        titulo: arrumarTitulo(titulo),
        paginas: Array.from({ length: PAGINAS }, (_, i) => arrumarPagina(paginas[i])),
      }));
  } catch {
    return [];
  }
}

// Devolve false se não couber.
function guardar(livros, memoria) {
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, JSON.stringify(livros));
    return true;
  } catch {
    return false;
  }
}

// Devolve o número do livro, ou null se a prateleira está cheia.
export function novoLivro(memoria) {
  const livros = lerLivros(memoria);
  if (livros.length >= LIVROS) return null;
  const id = Math.max(0, ...livros.map((l) => l.id)) + 1;
  const paginas = Array.from({ length: PAGINAS }, () => arrumarPagina());
  return guardar([{ id, titulo: '', paginas }, ...livros], memoria) ? id : null;
}

const mudar = (id, troca, memoria) => guardar(lerLivros(memoria).map((l) => (l.id === id ? troca(l) : l)), memoria);

export const guardarTitulo = (id, titulo, memoria) => mudar(id, (l) => ({ ...l, titulo: arrumarTitulo(titulo) }), memoria);

export const guardarPagina = (id, numero, pagina, memoria) =>
  mudar(id, (l) => ({ ...l, paginas: l.paginas.map((p, i) => (i === numero ? arrumarPagina(pagina) : p)) }), memoria);

export const tirarLivro = (id, memoria) => guardar(lerLivros(memoria).filter((l) => l.id !== id), memoria);

export function apagarLivros(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}

// No mesmo formato das historinhas, para a tela dos livrinhos. A capa é a primeira página com figura.
export function livroParaDobrar({ id, titulo, paginas }) {
  return {
    id: `meu-${id}`,
    titulo,
    paginas: paginas.map(cenaDa),
    capa: Math.max(paginas.findIndex((p) => p.figuras.length), 0),
    daCrianca: true,
  };
}
