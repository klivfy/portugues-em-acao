// Tela dos livrinhos de dobrar: monta a folha A4 com as oito páginas da historinha ou do livro que a
// criança escreveu.
import { imprimir } from './aparelho.js';
import { lerLivros, livroParaDobrar } from './autor.js';
import { criarCena } from './cena.js';
import { CONTOS } from './contos.js';
import { FOLHA, paginasDoLivrinho, paraColorir } from './livrinho.js';

const tela = document.querySelector('[data-tela="livrinho"]');
const el = (nome) => tela.querySelector(`[data-livrinho="${nome}"]`);
const escolha = el('escolha');
const prontos = new Map(); // desenho -> endereço da versão para colorir

let escolhido = CONTOS[0].id;
let daCrianca = [];

function encherEscolha() {
  daCrianca = lerLivros().map(livroParaDobrar);
  const grupo = (nome, livros) => {
    const novo = document.createElement('optgroup');
    novo.label = nome;
    novo.append(...livros.map(({ id, titulo }) => new Option(titulo || 'Livro sem nome', id)));
    return novo;
  };
  escolha.replaceChildren(...(daCrianca.length ? [grupo('Escritos por você', daCrianca)] : []), grupo('Historinhas da Bianca', CONTOS));
  if (![...daCrianca, ...CONTOS].some((l) => l.id === escolhido)) escolhido = CONTOS[0].id; // tiraram o livro
  escolha.value = escolhido;
}

async function prepararDesenho(nome) {
  if (prontos.has(nome)) return;
  const svg = await (await fetch(`img/${nome}.svg`)).text();
  prontos.set(nome, `data:image/svg+xml,${encodeURIComponent(paraColorir(svg, { fundo: nome.startsWith('fundo-') }))}`);
}

function criar(marca, classe, ...filhos) {
  const novo = document.createElement(marca);
  novo.className = classe;
  novo.append(...filhos);
  return novo;
}

const cenaDe = (pagina) => criarCena(pagina, 'div', (nome) => prontos.get(nome));
const linhas = (quantas) => Array.from({ length: quantas }, () => criar('span', 'linha'));

const PAGINAS = {
  capa: ({ titulo, pagina, daCrianca: dela }) => [
    ...(titulo ? [criar('h2', '', titulo)] : linhas(1)),
    cenaDe(pagina),
    criar('p', 'dono', dela ? 'Escrito e colorido por' : 'Este livro é de', ...linhas(1)),
  ],
  // Página sem texto ganha linhas, para a criança escrever à mão.
  historia: ({ pagina }) => [cenaDe(pagina), ...(pagina.texto.trim() ? [criar('p', '', pagina.texto)] : linhas(3))],
  desenho: () => [criar('p', '', 'Desenhe a parte de que você mais gostou:'), criar('div', 'quadro-vazio')],
  final: () => [criar('p', '', 'Eu li este livro para:'), ...linhas(4), criar('small', '', 'Português em Ação')],
};

async function mostrarFolha() {
  const conto = [...daCrianca, ...CONTOS].find((c) => c.id === escolha.value);
  const nomes = conto.paginas.flatMap((p) => [`fundo-${p.fundo}`, ...p.cena.map(([nome]) => nome)]);
  try {
    await Promise.all(nomes.map(prepararDesenho));
  } catch {
    el('folha').replaceChildren(criar('p', '', 'Não foi possível abrir os desenhos. Verifique a internet e tente de novo.'));
    return;
  }
  if (conto.id !== escolha.value) return; // já escolheram outra
  const paginas = paginasDoLivrinho(conto);
  el('folha').replaceChildren(
    ...FOLHA.flat().map((numero) => {
      const pagina = paginas[numero - 1];
      const conteudo = criar('div', `pagina-do-livrinho ${pagina.tipo}`, ...PAGINAS[pagina.tipo](pagina));
      if (pagina.tipo === 'historia') conteudo.append(criar('small', '', numero));
      return criar('div', 'pedaco', conteudo);
    }),
    criar('span', 'corte-aqui', '✂'),
  );
}

// Quem acabou de ler ou de escrever já encontra o livro escolhido.
export function escolherLivrinho(id) {
  escolhido = id;
}

// veioDe: de onde a pessoa abriu a tela, para o "Voltar" levar ao mesmo lugar.
export function mostrarLivrinho(veioDe) {
  tela.querySelector('.voltar').href = ['responsaveis', 'professor', 'autor'].includes(veioDe) ? `#${veioDe}` : '#estante';
  encherEscolha();
  mostrarFolha();
}

escolha.addEventListener('change', () => {
  escolhido = escolha.value;
  mostrarFolha();
});
el('imprimir').addEventListener('click', imprimir);
