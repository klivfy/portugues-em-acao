// Tela dos livrinhos de dobrar: monta a folha A4 com as oito páginas da historinha.
import { imprimir } from './aparelho.js';
import { criarCena } from './cena.js';
import { CONTOS } from './contos.js';
import { FOLHA, paginasDoLivrinho, paraColorir } from './livrinho.js';

const tela = document.querySelector('[data-tela="livrinho"]');
const el = (nome) => tela.querySelector(`[data-livrinho="${nome}"]`);
const escolha = el('escolha');
const prontos = new Map(); // desenho -> endereço da versão para colorir

escolha.append(...CONTOS.map(({ id, titulo }) => new Option(titulo, id)));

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
  capa: ({ titulo, pagina }) => [criar('h2', '', titulo), cenaDe(pagina), criar('p', 'dono', 'Este livro é de', ...linhas(1))],
  historia: ({ pagina }) => [cenaDe(pagina), criar('p', '', pagina.texto)],
  desenho: () => [criar('p', '', 'Desenhe a parte de que você mais gostou:'), criar('div', 'quadro-vazio')],
  final: () => [criar('p', '', 'Eu li este livro para:'), ...linhas(4), criar('small', '', 'Português em Ação')],
};

async function mostrarFolha() {
  const conto = CONTOS.find((c) => c.id === escolha.value);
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

// Quem acabou de ler já encontra a historinha escolhida.
export function escolherLivrinho(id) {
  escolha.value = id;
}

// veioDe: de onde a pessoa abriu a tela, para o "Voltar" levar ao mesmo lugar.
export function mostrarLivrinho(veioDe) {
  tela.querySelector('.voltar').href = veioDe === 'responsaveis' ? '#responsaveis' : '#estante';
  mostrarFolha();
}

escolha.addEventListener('change', mostrarFolha);
el('imprimir').addEventListener('click', imprimir);
