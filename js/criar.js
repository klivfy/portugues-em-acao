// Tela do Autor mirim: a criança monta as cinco páginas do livro dela, com lugar, figuras e texto, e
// depois o imprime como livrinho de dobrar. Cada mudança fica guardada na hora.
import {
  FIGURAS, FUNDOS, LETRAS_NO_TITULO, LETRAS_POR_PAGINA, NA_CENA, PAGINAS, alternarFigura, guardarPagina, guardarTitulo, lerLivros, livroParaDobrar, novoLivro, tirarLivro,
} from './autor.js';
import { criarCena, pintarCena } from './cena.js';
import { escolherLivrinho } from './dobrar.js';
import { reagir } from './mascote.js';
import { falar } from './narracao.js';
import { criarPerigoso } from './perigoso.js';
import { tocarEfeito } from './sons.js';

const LUGAR = 'Lugar'; // a primeira aba; as outras são os grupos de figuras
const tela = document.querySelector('[data-tela="autor"]');
const el = (nome) => tela.querySelector(`[data-autor="${nome}"]`);

let id = null; // o livro aberto
let numero = 0;
let aba = LUGAR;

el('titulo').maxLength = LETRAS_NO_TITULO;
el('texto').maxLength = LETRAS_POR_PAGINA;

const livroAberto = () => lerLivros().find((l) => l.id === id);

function mostrarParte(qual) {
  for (const parte of ['livros', 'edicao', 'fim']) el(parte).hidden = parte !== qual;
}

function criarBotao(classe, texto, aoTocar) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = classe;
  botao.append(texto);
  botao.addEventListener('click', aoTocar);
  return botao;
}

// ---- os livros

export function mostrarAutor() {
  id = null;
  mostrarParte('livros');
  const livros = lerLivros();
  el('recado').textContent = '';
  el('lista').replaceChildren(...livros.map(criarLivro));
  reagir(tela, 'oi', livros.length ? 'Que história vem agora?' : 'Escolha os desenhos e escreva a sua história!');
}

function criarLivro(livro) {
  const { paginas, capa } = livroParaDobrar(livro);
  const nome = livro.titulo || 'Livro sem nome';
  const item = document.createElement('li');
  item.className = 'livro';
  const titulo = document.createElement('strong');
  titulo.textContent = nome;
  const abrir = criarBotao('', 'Abrir', () => abrirLivro(livro.id));
  abrir.setAttribute('aria-label', `Abrir ${nome}`);
  const tirar = criarPerigoso('Tirar', 'Tirar mesmo?', () => {
    tirarLivro(livro.id);
    mostrarAutor();
    el('novo').focus();
  });
  tirar.className = 'tirar';
  tirar.setAttribute('aria-description', nome);
  item.append(criarCena(paginas[capa]), titulo, abrir, tirar);
  return item;
}

el('novo').addEventListener('click', () => {
  const novo = novoLivro();
  if (novo) abrirLivro(novo);
  else el('recado').textContent = 'A sua prateleira está cheia. Imprima e tire um livro para escrever outro.';
});

// ---- a edição

function abrirLivro(qual) {
  id = qual;
  falar(); // cala a instrução
  mostrarParte('edicao');
  el('titulo').value = livroAberto().titulo;
  abrirPagina(0);
  reagir(tela, 'oi', 'Escolha um lugar e quem aparece nele. O que acontece?');
  tela.querySelector('h1').focus();
}

function abrirPagina(qual) {
  numero = qual;
  aba = LUGAR;
  el('contador').textContent = `Página ${numero + 1} de ${PAGINAS}`;
  el('texto').value = livroAberto().paginas[numero].texto;
  el('aviso').textContent = '';
  el('anterior').disabled = numero === 0;
  el('seguinte').textContent = numero === PAGINAS - 1 ? 'Terminei' : 'Próxima';
  mostrarCena();
  mostrarAbas();
}

const mostrarCena = () => pintarCena(el('cena'), livroParaDobrar(livroAberto()).paginas[numero]);

function mudarPagina(mudanca) {
  const coube = guardarPagina(id, numero, { ...livroAberto().paginas[numero], ...mudanca });
  el('aviso').textContent = coube ? '' : 'Não coube no aparelho. Tire um livro antigo e tente de novo.';
}

function mostrarAbas() {
  const nomes = [LUGAR, ...FIGURAS.map((g) => g.nome)];
  el('abas').replaceChildren(
    ...nomes.map((nome) => {
      const botao = criarBotao('', nome, () => {
        aba = nome;
        mostrarAbas();
        el('abas').children[nomes.indexOf(nome)].focus();
      });
      botao.setAttribute('aria-pressed', nome === aba);
      return botao;
    }),
  );
  mostrarOpcoes();
}

function criarOpcao(desenho, nome, escolhida, aoTocar) {
  const imagem = document.createElement('img');
  imagem.src = `img/${desenho}.svg`;
  imagem.alt = '';
  const botao = criarBotao('', imagem, aoTocar);
  botao.setAttribute('aria-label', nome);
  botao.setAttribute('aria-pressed', escolhida);
  return botao;
}

function mostrarOpcoes() {
  const { fundo, figuras } = livroAberto().paginas[numero];
  const opcoes =
    aba === LUGAR
      ? FUNDOS.map((f, i) => criarOpcao(`fundo-${f.fundo}`, f.nome, f.fundo === fundo, () => escolher({ fundo: f.fundo }, i)))
      : FIGURAS.find((g) => g.nome === aba).figuras.map((f, i) =>
          criarOpcao(f.id, f.nome, figuras.includes(f.id), () => {
            const novas = alternarFigura(figuras, f.id);
            if (novas === figuras) reagir(tela, 'pensa', `Cabem ${NA_CENA} figuras. Toque em uma da página para tirar.`);
            else escolher({ figuras: novas }, i);
          }),
        );
  el('opcoes').classList.toggle('lugares', aba === LUGAR);
  el('opcoes').replaceChildren(...opcoes);
}

function escolher(mudanca, i) {
  mudarPagina(mudanca);
  tocarEfeito('encaixe');
  mostrarCena();
  mostrarOpcoes();
  el('opcoes').children[i].focus({ preventScroll: true });
}

el('titulo').addEventListener('input', () => guardarTitulo(id, el('titulo').value));
el('texto').addEventListener('input', () => mudarPagina({ texto: el('texto').value.replace(/\s*\n\s*/g, ' ') }));

function virar(qual) {
  abrirPagina(qual);
  el('edicao').scrollIntoView();
  el('contador').focus({ preventScroll: true });
}

el('anterior').addEventListener('click', () => virar(numero - 1));
el('seguinte').addEventListener('click', () => {
  if (numero < PAGINAS - 1) {
    virar(numero + 1);
    return;
  }
  escolherLivrinho(livroParaDobrar(livroAberto()).id);
  mostrarParte('fim');
  tocarEfeito('acerto');
  reagir(tela, 'feliz', 'Você escreveu um livro!');
  el('convite').focus();
});

function voltarAosLivros() {
  mostrarAutor();
  tela.querySelector('h1').focus();
}

el('outro').addEventListener('click', voltarAosLivros);
// No meio de um livro, "Voltar" leva aos outros livros. Nada se perde: já está guardado.
tela.querySelector('.voltar').addEventListener('click', (evento) => {
  if (id === null) return;
  evento.preventDefault();
  voltarAosLivros();
});
