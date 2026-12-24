// Tela da estante: os livros de papel que a criança leu, com o desenho dela, e os carimbos
// das visitas à biblioteca.
import { criarSvg } from './desenho.js';
import { diaDeHoje } from './dia.js';
import { COMPANHIAS, carimbar, guardarLivro, lerEstante, tirarLivro } from './estante.js';
import { lerFormatura } from './formatura.js';
import { reagir } from './mascote.js';
import { falar } from './narracao.js';
import { ALTURA, CORES, LARGURA, MAXIMO, comecarTraco, contarPontos, desfazer, seguirTraco } from './rabisco.js';
import { tocarEfeito } from './sons.js';

const tela = document.querySelector('[data-tela="estante"]');
const el = (nome) => tela.querySelector(`[data-estante="${nome}"]`);
const papel = el('papel');

let com;
let cor;
let rabisco;
let riscando = false;

// O dia é o número guardado; volta a ser data só para mostrar.
const data = (dia) => new Date(dia * 86400000).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function criar(marca, classe, ...filhos) {
  const novo = document.createElement(marca);
  novo.className = classe;
  novo.append(...filhos);
  return novo;
}

function criarBotao(classe, texto, aoTocar) {
  const botao = criar('button', classe, texto);
  botao.type = 'button';
  botao.addEventListener('click', () => aoTocar(botao));
  return botao;
}

const criarTraco = ({ cor: qual, pontos }) => criarSvg('polyline', { points: pontos, stroke: CORES[qual].cor });

function criarDesenho(tracos) {
  const svg = criarSvg('svg', { viewBox: `0 0 ${LARGURA} ${ALTURA}`, class: 'rabisco', 'aria-hidden': 'true' });
  svg.append(...tracos.map(criarTraco));
  return svg;
}

// ---- a estante

export function mostrarEstante() {
  const { livros, visitas } = lerEstante();
  el('formulario').hidden = true;
  el('vista').hidden = false;
  el('livros').replaceChildren(...livros.map(criarLivro));
  el('visitas').replaceChildren(...visitas.map((dia) => criar('span', 'carimbo', data(dia))));
  el('carimbar').hidden = visitas.includes(diaDeHoje());
  el('diploma').hidden = !lerFormatura();
  reagir(tela, 'oi', livros.length ? 'Que estante bonita! Que livro você leu?' : 'Guarde aqui os livros que você leu.');
}

function criarLivro({ id, titulo, com: quem, desenho, dia }) {
  const nome = titulo || 'Meu livro';
  const tirar = criarBotao('tirar', 'Tirar', () => {
    if (tirar.textContent === 'Tirar') {
      tirar.textContent = 'Tirar mesmo?';
      tirar.setAttribute('aria-label', `Tirar mesmo? ${nome}`);
      return;
    }
    tirarLivro(id);
    mostrarEstante();
    el('novo').focus();
  });
  tirar.setAttribute('aria-label', `Tirar da estante: ${nome}`);
  const capa = desenho.length ? criarDesenho(desenho) : criar('img', 'rabisco');
  if (!desenho.length) {
    capa.src = 'img/fig-livro.svg';
    capa.alt = '';
  }
  const companhia = COMPANHIAS.find((c) => c.id === quem).nome;
  return criar('li', 'livro', capa, criar('strong', '', nome), criar('small', '', `${companhia}, ${data(dia)}`), tirar);
}

el('carimbar').addEventListener('click', () => {
  if (!carimbar()) return;
  mostrarEstante();
  tocarEfeito('encaixe');
  reagir(tela, 'feliz', 'Carimbado! Que livro você trouxe?');
  el('novo').focus();
});

// ---- guardar um livro

el('novo').addEventListener('click', () => {
  com = COMPANHIAS[0].id;
  cor = 0;
  el('titulo').value = '';
  el('recado').textContent = '';
  mostrarCompanhias();
  mostrarCores();
  desenhar([]);
  el('vista').hidden = true;
  el('formulario').hidden = false;
  reagir(tela, 'oi', 'Escreva ou desenhe. Se quiser, chame alguém para ajudar!');
  falar();
  tela.querySelector('h1').focus();
});

function mostrarCompanhias() {
  el('companhias').replaceChildren(
    ...COMPANHIAS.map(({ id, nome }) => {
      const botao = criarBotao('', nome, () => {
        com = id;
        for (const outro of el('companhias').children) outro.setAttribute('aria-pressed', outro === botao);
      });
      botao.setAttribute('aria-pressed', id === com);
      return botao;
    }),
  );
}

function mostrarCores() {
  const lapis = CORES.map(({ nome, cor: tinta }, i) => {
    const botao = criarBotao('lapis', '', () => {
      cor = i;
      for (const outro of lapis) outro.setAttribute('aria-pressed', outro === botao);
    });
    botao.setAttribute('aria-label', nome);
    botao.setAttribute('aria-pressed', i === cor);
    botao.style.setProperty('--lapis', tinta);
    return botao;
  });
  el('cores').replaceChildren(...lapis, criarBotao('', 'Desfazer', () => desenhar(desfazer(rabisco))));
}

function desenhar(novo) {
  rabisco = novo;
  papel.replaceChildren(criarDesenho(rabisco));
}

function lugarDoDedo(evento) {
  const caixa = papel.firstElementChild.getBoundingClientRect();
  return [((evento.clientX - caixa.left) / caixa.width) * LARGURA, ((evento.clientY - caixa.top) / caixa.height) * ALTURA];
}

papel.addEventListener('pointerdown', (evento) => {
  if (!evento.isPrimary || evento.button !== 0) return;
  evento.preventDefault();
  papel.setPointerCapture(evento.pointerId);
  riscando = true;
  const antes = rabisco;
  rabisco = comecarTraco(rabisco, cor, ...lugarDoDedo(evento));
  if (rabisco !== antes) papel.firstElementChild.append(criarTraco(rabisco.at(-1)));
});

papel.addEventListener('pointermove', (evento) => {
  if (!riscando) return;
  const antes = rabisco;
  for (const passo of evento.getCoalescedEvents?.() ?? [evento]) rabisco = seguirTraco(rabisco, ...lugarDoDedo(passo));
  if (rabisco !== antes) papel.firstElementChild.lastElementChild.setAttribute('points', rabisco.at(-1).pontos);
  if (contarPontos(rabisco) >= MAXIMO) el('recado').textContent = 'O papel encheu! Guarde o desenho ou toque em Desfazer.';
});

for (const fim of ['pointerup', 'pointercancel']) papel.addEventListener(fim, () => { riscando = false; });

el('desistir').addEventListener('click', () => {
  mostrarEstante();
  el('novo').focus();
});

el('formulario').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const titulo = el('titulo').value;
  if (!titulo.trim() && !rabisco.length) {
    el('recado').textContent = 'Escreva o nome do livro ou faça um desenho.';
    return;
  }
  if (!guardarLivro({ titulo, com, desenho: rabisco })) {
    el('recado').textContent = 'A estante está cheia. Tire um livro para guardar este.';
    return;
  }
  mostrarEstante();
  tocarEfeito('acerto');
  reagir(tela, 'feliz', 'Guardado! Conte para alguém a parte de que você mais gostou.');
  tela.querySelector('h1').focus();
});
