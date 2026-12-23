// Tela da Rádio da Bianca: a criança escolhe quantas histórias, a tela escurece e ela só ouve. O
// programa acaba sozinho e não emenda em outro.
import { manterAcesa, soltarTela } from './aparelho.js';
import { reagir } from './mascote.js';
import { calar, falar, preparar } from './narracao.js';
import { ouvirFamilia } from './ouvir.js';
import { QUANTAS, lerVez, montarPrograma, passarVez } from './radio.js';
import { vozesGuardadas } from './vozes.js';

const tela = document.querySelector('[data-tela="radio"]');
const el = (nome) => tela.querySelector(`[data-radio="${nome}"]`);
const raiz = document.documentElement;

let quantas = QUANTAS[0];
let vozes = new Set(); // o que a família gravou
let programa = 0; // muda quando o programa para, e o que estava tocando percebe
let tocando = false;
let relogio;

function mostrarParte(nome) {
  for (const parte of ['escolha', 'tocando', 'fim']) el(parte).hidden = parte !== nome;
  const escura = nome === 'tocando';
  raiz.dataset.lugar = escura ? 'lendo' : 'radio';
  for (const e of [tela.querySelector('.voltar'), tela.querySelector('h1'), el('mascote')]) e.hidden = escura;
}

export function mostrarRadio() {
  vozesGuardadas().then((guardadas) => { vozes = guardadas; });
  el('quantas').replaceChildren(
    ...QUANTAS.map((n) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'opcao';
      const unidade = document.createElement('small');
      unidade.textContent = n === 1 ? 'história' : 'histórias';
      botao.append(n, ' ', unidade);
      botao.setAttribute('aria-pressed', n === quantas);
      botao.addEventListener('click', () => {
        quantas = n;
        for (const outro of el('quantas').children) outro.setAttribute('aria-pressed', outro === botao);
      });
      return botao;
    }),
  );
  mostrarParte('escolha');
  tela.querySelector('.capivara').dataset.falar = 'instrucao-radio';
  reagir(tela, 'oi', 'Quantas histórias você quer ouvir?');
}

export function pararRadio() {
  if (!tocando) return;
  tocando = false;
  programa += 1;
  clearTimeout(relogio);
  calar();
  soltarTela();
}

el('comecar').addEventListener('click', async () => {
  tocando = true;
  const este = (programa += 1);
  mostrarParte('tocando');
  el('agora').textContent = 'No ar!';
  el('parar').focus();
  manterAcesa();
  // Sem esperar nada antes de tocar: o navegador só libera o som no próprio toque.
  const partes = montarPrograma({ quantas, vez: lerVez(), vozes });
  preparar(...partes.filter((p) => !p.familia).flatMap((p) => p.falas ?? []));
  const deuCerto = await tocar(partes, este);
  if (este !== programa) return;
  pararRadio();
  if (deuCerto) despedir();
  else {
    mostrarRadio();
    document.querySelector('#aviso-voz').hidden = false;
    el('comecar').focus();
  }
});

const esperar = (segundos) => new Promise((resolver) => { relogio = setTimeout(resolver, segundos * 1000); });

// Devolve false se algum som não pôde tocar.
async function tocar(partes, este) {
  for (const { tipo, titulo, falas, familia, silencio } of partes) {
    if (silencio) await esperar(silencio);
    else {
      if (titulo) el('agora').textContent = titulo;
      const deuCerto = await (familia ? ouvirFamilia(falas) : falar(...falas));
      if (este !== programa) return true;
      if (!deuCerto) return false;
      if (tipo === 'texto') passarVez(1); // a próxima vez começa pela história seguinte
    }
    if (este !== programa) return true;
  }
  return true;
}

function despedir() {
  mostrarParte('fim');
  tela.querySelector('.capivara').dataset.falar = 'radio-fecha';
  reagir(tela, 'feliz', 'Acabou o programa! Conte uma história para alguém.');
  el('convite').focus();
}

el('parar').addEventListener('click', () => {
  pararRadio();
  mostrarRadio();
  el('comecar').focus();
});
el('outro').addEventListener('click', () => {
  mostrarRadio();
  el('comecar').focus();
});
