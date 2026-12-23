import { PALAVRAS } from './conteudo.js';
import { colocar, conferir, dica, novaPartida, retirar, sortearRodada } from './palavra.js';
import { falar, preparar } from './narracao.js';
import { registrarRodada } from './progresso.js';

const POR_RODADA = 5;
const ARRASTO_MINIMO = 8; // px: abaixo disso é toque
const tela = document.querySelector('[data-tela="montar"]');
const el = (nome) => tela.querySelector(`[data-montar="${nome}"]`);

let rodada = [];
let numero = 0;
let dePrimeira = 0;
let partida;
let travado = false;
let espera;

export function iniciarRodada() {
  clearTimeout(espera);
  rodada = sortearRodada(PALAVRAS, POR_RODADA);
  numero = 0;
  dePrimeira = 0;
  el('jogo').hidden = false;
  el('fim').hidden = true;
  abrirPalavra();
}

export function pararRodada() {
  clearTimeout(espera);
}

function abrirPalavra() {
  const atual = rodada[numero];
  partida = novaPartida(atual);
  travado = false;
  el('contador').textContent = `Palavra ${numero + 1} de ${POR_RODADA}`;
  el('figura').textContent = atual.figura;
  el('proxima').hidden = true;
  el('pecas').hidden = false;
  preparar('muito-bem', 'quase', atual.audio, ...atual.silabas.map((s) => audioDaSilaba(atual, s)));
  avisar('Arraste ou toque nas sílabas.');
  el('casas').replaceChildren(...partida.casas.map((_, i) => criarCasa(i)));
  el('pecas').replaceChildren(...partida.pecas.map(criarPeca));
  desenhar();
}

function audioDaSilaba({ audio, silabas }, texto) {
  return `${audio}-${silabas.indexOf(texto) + 1}`;
}

function avisar(texto) {
  el('recado').textContent = texto;
}

function criarCasa(indice) {
  const casa = document.createElement('button');
  casa.type = 'button';
  casa.className = 'casa';
  casa.dataset.casa = indice;
  casa.addEventListener('click', () => {
    if (travado || partida.casas[indice] === null) return;
    partida = retirar(partida, indice);
    desenhar();
  });
  return casa;
}

function criarPeca({ id, texto }) {
  const peca = document.createElement('button');
  peca.type = 'button';
  peca.className = 'peca';
  peca.dataset.peca = id;
  peca.textContent = texto;
  let inicio = null;
  let arrastou = false;

  const soltar = () => {
    inicio = null;
    peca.style.translate = '';
    peca.classList.remove('arrastando');
  };
  peca.addEventListener('pointerdown', (e) => {
    if (travado || !e.isPrimary || e.button !== 0) return;
    inicio = { x: e.clientX, y: e.clientY };
    arrastou = false;
    peca.setPointerCapture(e.pointerId);
  });
  peca.addEventListener('pointermove', (e) => {
    if (!inicio) return;
    const dx = e.clientX - inicio.x;
    const dy = e.clientY - inicio.y;
    if (!arrastou && Math.hypot(dx, dy) < ARRASTO_MINIMO) return;
    arrastou = true;
    peca.classList.add('arrastando');
    peca.style.translate = `${dx}px ${dy}px`;
  });
  peca.addEventListener('pointerup', (e) => {
    if (!inicio) return;
    const casa = arrastou && casaEm(e.clientX, e.clientY);
    soltar();
    if (casa) jogar(id, texto, Number(casa.dataset.casa));
  });
  peca.addEventListener('pointercancel', soltar);
  // Toque, mouse e teclado chegam aqui; o clique que sobra de um arrasto não conta.
  peca.addEventListener('click', () => {
    if (!arrastou) jogar(id, texto);
    arrastou = false;
  });
  return peca;
}

// Aceita soltar perto da casa: dedo de criança não é preciso.
function casaEm(x, y) {
  const folga = 24;
  return [...el('casas').children].find((casa) => {
    const r = casa.getBoundingClientRect();
    return x > r.left - folga / 4 && x < r.right + folga / 4 && y > r.top - folga && y < r.bottom + folga;
  });
}

function jogar(id, texto, casa) {
  if (travado) return;
  partida = colocar(partida, id, casa);
  desenhar();
  const atual = rodada[numero];
  const { resultado, partida: depois } = conferir(partida);
  const comentario = { incompleta: [], certa: ['muito-bem', atual.audio], errada: ['quase'] }[resultado];
  falar(audioDaSilaba(atual, texto), ...comentario);
  if (resultado === 'certa') acertou();
  if (resultado === 'errada') errou(depois);
}

function acertou() {
  travado = true;
  if (partida.erros === 0) dePrimeira += 1;
  const { palavra } = rodada[numero];
  el('casas').classList.add('certa');
  avisar(`Muito bem! ${palavra}`);
  el('pecas').hidden = true;
  el('proxima').hidden = false;
  el('proxima').focus();
}

function errou(depois) {
  travado = true;
  el('casas').classList.add('errada');
  avisar('Quase! Tente de novo.');
  espera = setTimeout(() => {
    partida = depois;
    travado = false;
    desenhar();
  }, 900);
}

function desenhar() {
  const texto = (id) => partida.pecas.find((p) => p.id === id).texto;
  el('casas').classList.remove('certa', 'errada');
  [...el('casas').children].forEach((casa, i) => {
    const id = partida.casas[i];
    casa.textContent = id === null ? '' : texto(id);
    casa.classList.toggle('cheia', id !== null);
    casa.setAttribute('aria-label', id === null ? `Casa ${i + 1}, vazia` : `Casa ${i + 1}, ${texto(id)}. Tocar para retirar`);
  });
  const ajuda = dica(partida);
  for (const peca of el('pecas').children) {
    const id = Number(peca.dataset.peca);
    peca.classList.toggle('usada', partida.casas.includes(id));
    peca.classList.toggle('dica', id === ajuda);
  }
}

el('proxima').addEventListener('click', () => {
  numero += 1;
  if (numero < POR_RODADA) {
    abrirPalavra();
    el('pecas').firstElementChild.focus();
    return;
  }
  registrarRodada('montar', { acertos: dePrimeira, total: POR_RODADA });
  el('jogo').hidden = true;
  el('fim').hidden = false;
  el('palavras').textContent = rodada.map((p) => p.palavra).join(', ');
  el('fim').querySelector('h2').focus();
  falar('fim');
});
el('outra').addEventListener('click', () => {
  iniciarRodada();
  tela.querySelector('h1').focus();
});
el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(rodada[numero].audio);
});
