// Tela da Biblioteca da Bianca: escolher um texto pela capa, ler página por página e terminar com
// um convite para conversar ou pegar um livro de papel. Sem pergunta, estrela nem tempo.
import { PRATELEIRAS, TIPOS, lerLidos, marcarLido, prateleiraPara, textosDa } from './biblioteca.js';
import { criarCena, pintarCena } from './cena.js';
import { criarPerguntas } from './conversar.js';
import { idadeDe, lerJogadores } from './jogadores.js';
import { escreverTexto, lerParaMim } from './leitor.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { ouvirFamilia } from './ouvir.js';
import { tocarEfeito } from './sons.js';
import { vozesGuardadas } from './vozes.js';

// A partir daqui a letra e o desenho encolhem um pouco, para a página caber.
const LONGO = { letras: 110, linhas: 4 };
const tela = document.querySelector('[data-tela="biblioteca"]');
const el = (nome) => tela.querySelector(`[data-biblioteca="${nome}"]`);

let aberta = null; // a prateleira, que continua a mesma até trocar de criança
let texto;
let pagina;
let vozes = new Set(); // os trechos que a família gravou

document.addEventListener('trocou-jogador', () => { aberta = null; });

function mostrarParte(qual) {
  for (const parte of ['escolha', 'leitura', 'fim']) el(parte).hidden = parte !== qual;
}

export function mostrarBiblioteca() {
  aberta ??= prateleiraPara(idadeDe(lerJogadores().atual));
  texto = null;
  tela.querySelector('h1').textContent = 'Biblioteca da Bianca';
  tela.querySelector('.capivara').dataset.falar = 'instrucao-biblioteca';
  mostrarParte('escolha');
  abrirPrateleira(aberta);
  reagir(tela, 'oi', 'Escolha um texto para ler!');
  vozesGuardadas().then((guardadas) => { vozes = guardadas; });
}

// ---- as prateleiras

// Quanto mais linhas, mais longo o texto. Sem número, para ninguém achar que é nível de jogo.
function criarSinal(linhas) {
  if (!linhas) {
    const bau = document.createElement('img');
    bau.src = 'img/fig-bau.svg';
    bau.alt = '';
    return bau;
  }
  const sinal = document.createElement('span');
  sinal.className = 'linhas';
  sinal.append(...Array.from({ length: linhas }, () => document.createElement('i')));
  return sinal;
}

function abrirPrateleira(id) {
  aberta = id;
  el('prateleiras').replaceChildren(
    ...PRATELEIRAS.map((prateleira, i) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.setAttribute('aria-label', prateleira.nome);
      botao.setAttribute('aria-pressed', prateleira.id === id);
      botao.append(criarSinal(prateleira.id === 'bau' ? 0 : i + 1));
      botao.addEventListener('click', () => {
        abrirPrateleira(prateleira.id);
        el('prateleiras').querySelector('[aria-pressed="true"]').focus();
      });
      return botao;
    }),
  );
  el('nome').textContent = PRATELEIRAS.find((p) => p.id === id).nome;
  const lidos = lerLidos();
  el('textos').replaceChildren(...textosDa(id).map((t) => criarCapa(t, lidos.includes(t.id))));
}

function criarCapa(escolhido, lido) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'opcao';
  const titulo = document.createElement('span');
  titulo.textContent = escolhido.titulo;
  const tipo = document.createElement('small');
  tipo.textContent = TIPOS[escolhido.tipo].nome;
  botao.append(criarCena(escolhido.trechos[escolhido.capa], 'span'), titulo, tipo);
  if (lido) {
    const marca = document.createElement('b');
    marca.setAttribute('role', 'img');
    marca.setAttribute('aria-label', 'Já li');
    marca.textContent = '✓';
    botao.append(marca);
  }
  botao.addEventListener('click', () => abrirTexto(escolhido));
  return botao;
}

// ---- a leitura

function abrirTexto(escolhido) {
  texto = escolhido;
  tela.querySelector('h1').textContent = texto.titulo;
  falar(); // cala a instrução
  if (texto.narrado) preparar(...texto.trechos.map((t) => t.audio));
  for (const { fundo, cena } of texto.trechos) {
    for (const nome of [`fundo-${fundo}`, ...cena.map(([figura]) => figura)]) new Image().src = `img/${nome}.svg`;
  }
  mostrarParte('leitura');
  abrirPagina(0);
  reagir(tela, 'oi', TIPOS[texto.tipo].dica);
  scrollTo(0, 0); // a capa podia estar lá embaixo
  el('texto').focus({ preventScroll: true });
}

function abrirPagina(numero) {
  pagina = numero;
  const trecho = texto.trechos[pagina];
  const ultima = pagina === texto.trechos.length - 1;
  el('contador').textContent = `Página ${pagina + 1} de ${texto.trechos.length}`;
  pintarCena(el('cena'), trecho);
  const lugar = el('texto');
  lugar.classList.toggle('longo', trecho.texto.length > LONGO.letras || trecho.texto.split('\n').length > LONGO.linhas);
  lugar.classList.toggle('fala', Boolean(trecho.quem));
  escreverTexto(lugar, trecho.texto);
  if (trecho.quem) {
    const quem = document.createElement('b');
    quem.textContent = `${trecho.quem[0].toUpperCase()}${trecho.quem.slice(1)}: `;
    lugar.prepend(quem);
  }
  el('origem').textContent = texto.origem ?? '';
  el('origem').hidden = !texto.origem || pagina > 0;
  el('bianca').hidden = !texto.narrado;
  el('familia').hidden = !vozes.has(trecho.audio);
  el('ouvir').hidden = el('bianca').hidden && el('familia').hidden;
  el('anterior').disabled = pagina === 0;
  el('seguinte').textContent = ultima ? 'Terminei' : 'Próxima';
}

function virar(numero) {
  falar(); // cala a página anterior
  abrirPagina(numero);
  if (el('leitura').getBoundingClientRect().top < 0) el('leitura').scrollIntoView(); // página nova se lê do alto
  el('texto').focus({ preventScroll: true });
}

el('bianca').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await lerParaMim(el('texto'), texto.trechos[pagina].audio);
});
el('familia').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await ouvirFamilia([texto.trechos[pagina].audio]);
});
el('anterior').addEventListener('click', () => virar(pagina - 1));
el('seguinte').addEventListener('click', () => {
  if (pagina < texto.trechos.length - 1) virar(pagina + 1);
  else terminar();
});

function terminar() {
  falar();
  marcarLido(texto.id);
  mostrarParte('fim');
  el('conversa').textContent = texto.conversa;
  el('junto').open = false;
  el('perguntas').replaceChildren(...criarPerguntas(texto.id));
  tocarEfeito('acerto');
  reagir(tela, 'feliz', 'Você leu até o fim!');
  el('conversa').focus();
}

function voltarParaEstante() {
  falar();
  mostrarBiblioteca();
  tela.querySelector('h1').focus();
}

el('outro').addEventListener('click', voltarParaEstante);
// No meio de um texto, "Voltar" leva aos outros textos, e não ao mapa.
tela.querySelector('.voltar').addEventListener('click', (evento) => {
  if (!texto) return;
  evento.preventDefault();
  voltarParaEstante();
});
