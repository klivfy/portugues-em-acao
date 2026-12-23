// Folhas para imprimir: traçado de uma letra ou escrita de cinco palavras.
import { imprimir } from './aparelho.js';
import { acharPalavra } from './conteudo.js';
import { criarLetra } from './desenho.js';
import { LETRAS, MINUSCULAS, acharLetra, asDuasFormas } from './letras.js';
import { ILHAS } from './trilha.js';

const FILEIRAS = 4;
const POR_FILEIRA = 6;
const tela = document.querySelector('[data-tela="folhas"]');
const escolha = tela.querySelector('[data-folhas="escolha"]');
const folha = tela.querySelector('[data-folhas="folha"]');

const LISTAS = ILHAS.flatMap((ilha) => ilha.fases)
  .filter((f) => f.jogo === 'montar' && f.itens)
  .map((f) => ({ id: f.id, nome: f.itens.map((p) => p.palavra.toLowerCase()).join(', '), palavras: f.itens }));

function criar(marca, classe, ...filhos) {
  const novo = document.createElement(marca);
  novo.className = classe;
  novo.append(...filhos);
  return novo;
}

function figura(palavra) {
  const imagem = criar('img', '');
  imagem.src = palavra.figura;
  imagem.alt = '';
  return imagem;
}

function folhaDaLetra(letra) {
  const { exemplo } = letra;
  const palavra = exemplo && acharPalavra(exemplo);
  const topo = criar('div', 'folha-topo', criarLetra(letra, { inicios: true }), criar('p', 'folha-modelo', asDuasFormas(letra)));
  if (palavra) topo.append(criar('div', 'folha-exemplo', figura(palavra), letra.minuscula ? palavra.palavra.toLowerCase() : palavra.palavra));
  const fileiras = Array.from({ length: FILEIRAS }, (_, i) =>
    criar('div', 'folha-fileira', ...Array.from({ length: POR_FILEIRA }, (_, j) => {
      // A ajuda diminui: na última fileira, só a primeira letra vem desenhada.
      const vazia = i === FILEIRAS - 1 && j > 0;
      return vazia ? criar('span', 'folha-vazia') : criarLetra(letra);
    })),
  );
  return [criar('h2', '', `Trace a letra ${letra.letra}`), topo, ...fileiras];
}

function folhaDePalavras(palavras) {
  return [
    criar('h2', '', 'Cubra a palavra e escreva de novo'),
    ...palavras.map((p) =>
      criar('div', 'folha-palavra', figura(p), criar('div', '', criar('p', 'folha-cobrir', p.palavra), criar('p', 'folha-linha'))),
    ),
  ];
}

function mostrarFolha() {
  const [tipo, valor] = escolha.value.split(':');
  const conteudo = tipo === 'letra' ? folhaDaLetra(acharLetra(valor)) : folhaDePalavras(LISTAS.find((l) => l.id === valor).palavras);
  folha.replaceChildren(criar('p', 'folha-nome', 'Nome: ', criar('span', ''), ' Data: ', criar('span', 'curta')), ...conteudo);
}

function grupo(nome, opcoes) {
  const novo = document.createElement('optgroup');
  novo.label = nome;
  novo.append(...opcoes.map(([valor, texto]) => new Option(texto, valor)));
  return novo;
}

export function mostrarFolhas() {
  if (!escolha.options.length) {
    escolha.append(
      grupo('Traçar uma letra maiúscula', LETRAS.map(({ letra }) => [`letra:${letra}`, `Letra ${letra}`])),
      grupo('Traçar uma letra minúscula', MINUSCULAS.map(({ letra }) => [`letra:${letra}`, `Letra ${letra}`])),
      grupo('Escrever palavras', LISTAS.map(({ id, nome }) => [`palavras:${id}`, nome])),
    );
  }
  mostrarFolha();
}

escolha.addEventListener('change', mostrarFolha);
tela.querySelector('[data-folhas="imprimir"]').addEventListener('click', imprimir);
