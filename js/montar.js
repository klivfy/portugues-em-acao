import { PALAVRAS, conhecidas, simples } from './conteudo.js';
import { mostrarFim } from './fim.js';
import { escritaDe } from './leitura.js';
import { reagir } from './mascote.js';
import { colocar, conferir, dica, novaPartida, retirar, sortearIntrusas } from './palavra.js';
import { falar, preparar } from './narracao.js';
import { lerPalavras } from './progresso.js';
import { criarRodada, escolherItens } from './rodada.js';
import { tocarEfeito } from './sons.js';

const POR_RODADA = 5;
const SOBRAS = [1, 2, 3]; // sílabas a mais, por dias de acerto da palavra
const MAXIMO_DE_PECAS = 5;
const ARRASTO_MINIMO = 8; // px: abaixo disso é toque
const tela = document.querySelector('[data-tela="montar"]');
const el = (nome) => tela.querySelector(`[data-montar="${nome}"]`);

let rodada;
let partida;
let escrever; // na letra maiúscula ou minúscula da vez
let travado = false;
let espera;

const nomeDe = (palavra) => palavra.audio;

export function iniciarRodada(fase) {
  clearTimeout(espera);
  const vistas = lerPalavras();
  const itens = fase?.itens
    ? escolherItens(fase.itens, fase.itens.length, nomeDe, {})
    : escolherItens(conhecidas(vistas), POR_RODADA, nomeDe, vistas);
  rodada = criarRodada({ jogo: 'montar', itens, nomeDe, fase });
  tela.querySelector('.voltar').href = fase ? '#mapa' : '#jogos';
  abrirPalavra();
}

export function pararRodada() {
  clearTimeout(espera);
}

function abrirPalavra() {
  const atual = rodada.item;
  escrever = escritaDe(atual);
  const sobras = SOBRAS[Math.min(lerPalavras()[atual.audio]?.acertos ?? 0, SOBRAS.length - 1)];
  const quantas = Math.min(sobras, MAXIMO_DE_PECAS - atual.silabas.length);
  const fonte = simples(atual) ? PALAVRAS.filter(simples) : PALAVRAS;
  partida = novaPartida(atual, sortearIntrusas(atual, fonte, quantas));
  el('jogo').classList.toggle('longas', partida.pecas.some((p) => p.texto.length > 2));
  travado = false;
  el('contador').textContent = `Palavra ${rodada.posicao} de ${rodada.total}`;
  el('figura').src = atual.figura;
  el('proxima').hidden = true;
  el('pecas').hidden = false;
  preparar('muito-bem', 'quase', 'voce-montou', atual.audio, ...partida.pecas.map((p) => p.audio));
  reagir(tela, 'oi', rodada.revisao ? 'Vamos rever esta palavra!' : quantas > 0 ? 'Monte a palavra. Tem sílaba sobrando!' : 'Monte a palavra. Todas as sílabas entram!');
  if (rodada.revisao) falar('rever');
  el('casas').replaceChildren(...partida.casas.map((_, i) => criarCasa(i)));
  el('pecas').replaceChildren(...partida.pecas.map(criarPeca));
  desenhar();
}

const pecaDe = (id) => partida.pecas.find((p) => p.id === id);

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
  peca.textContent = escrever(texto);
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
    if (casa) jogar(id, Number(casa.dataset.casa));
  });
  peca.addEventListener('pointercancel', soltar);
  // Toque, mouse e teclado chegam aqui; o clique que sobra de um arrasto não conta.
  peca.addEventListener('click', () => {
    if (!arrastou) jogar(id);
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

function jogar(id, casa) {
  if (travado) return;
  partida = colocar(partida, id, casa);
  desenhar();
  const { audio } = pecaDe(id);
  const { resultado, certas, partida: depois } = conferir(partida);
  if (resultado === 'incompleta') {
    tocarEfeito('encaixe');
    falar(audio);
  }
  if (resultado === 'certa') {
    falar(audio, 'muito-bem', rodada.item.audio);
    acertou();
  }
  if (resultado === 'errada') errou(depois, certas);
}

function acertou() {
  travado = true;
  rodada.concluir(partida.erros === 0);
  const { palavra } = rodada.item;
  el('casas').classList.add('certa');
  tocarEfeito('acerto');
  reagir(tela, 'feliz', `Muito bem! ${escrever(palavra)}!`);
  el('pecas').hidden = true;
  el('proxima').hidden = false;
  el('proxima').focus();
}

// Mostra e fala o que foi montado, para a criança comparar com a figura.
function errou(depois, certas) {
  travado = true;
  const montadas = partida.casas.map(pecaDe);
  el('casas').classList.add('errada');
  [...el('casas').children].forEach((casa, i) => casa.classList.add(certas[i] ? 'acertou' : 'trocar'));
  tocarEfeito('erro');
  reagir(tela, 'pensa', `Você montou ${montadas.map((p) => escrever(p.texto)).join('')}. Troque o que está marcado.`);
  falar('voce-montou', ...montadas.map((p) => p.audio), dica(depois) === null ? 'quase' : 'dica');
  espera = setTimeout(() => {
    partida = depois;
    travado = false;
    desenhar();
    if (dica(partida) !== null) reagir(tela, 'pensa', 'Olhe a sílaba verde!');
  }, 2600);
}

function desenhar() {
  const texto = (id) => escrever(pecaDe(id).texto);
  el('casas').classList.remove('certa', 'errada');
  [...el('casas').children].forEach((casa, i) => {
    const id = partida.casas[i];
    casa.textContent = id === null ? '' : texto(id);
    casa.classList.remove('acertou', 'trocar');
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
  if (!rodada.avancar()) {
    mostrarFim(rodada.terminar());
    return;
  }
  abrirPalavra();
  el('pecas').firstElementChild.focus();
});
el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(rodada.item.audio);
});
