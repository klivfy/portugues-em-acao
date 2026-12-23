// Tela da Hora do livro: a criança escolhe o tempo, larga o aparelho e lê no papel. A tela
// escurece e não mostra quanto falta, para ninguém ficar olhando.
import { somarLeitura } from './estante.js';
import { MINUTOS, comecarHora, encerrarHora, lerHora, sugerirMinutos } from './hora.js';
import { idadeDe, lerJogadores } from './jogadores.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { tocarEfeito } from './sons.js';

const tela = document.querySelector('[data-tela="livro"]');
const el = (nome) => tela.querySelector(`[data-livro="${nome}"]`);
const raiz = document.documentElement;
// Não gostar também é resposta de leitor.
const RESPOSTAS = [
  { nome: 'Gostei muito!', humor: 'feliz', recado: 'Que bom! Guarde na sua estante.' },
  { nome: 'Gostei', humor: 'feliz', recado: 'Que bom! Guarde na sua estante.' },
  { nome: 'Não gostei', humor: 'oi', recado: 'Tudo bem! Na próxima vez, escolha outro livro.' },
];

let minutos;
let relogio = null;
let trava = null; // mantém a tela acesa, para a Bianca poder avisar

// Uma leitura que ficou no meio, se o jogo foi fechado.
export const horaAberta = () => lerHora() !== null;

function mostrarParte(nome) {
  for (const parte of ['escolha', 'lendo', 'fim']) el(parte).hidden = parte !== nome;
  const lendo = nome === 'lendo';
  raiz.dataset.lugar = lendo ? 'lendo' : 'livro';
  for (const e of [tela.querySelector('.voltar'), tela.querySelector('h1'), el('mascote')]) e.hidden = lendo;
}

export function iniciarLivro() {
  pararLivro();
  const hora = lerHora();
  if (hora) {
    if (hora.acabou) terminar();
    else ler();
    return;
  }
  minutos = sugerirMinutos(idadeDe(lerJogadores().atual));
  el('minutos').replaceChildren(
    ...MINUTOS.map((quantos) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'opcao';
      const unidade = document.createElement('small');
      unidade.textContent = 'minutos';
      botao.append(quantos, ' ', unidade);
      botao.setAttribute('aria-pressed', quantos === minutos);
      botao.addEventListener('click', () => {
        minutos = quantos;
        for (const outro of el('minutos').children) outro.setAttribute('aria-pressed', outro === botao);
      });
      return botao;
    }),
  );
  mostrarParte('escolha');
  tela.querySelector('.capivara').dataset.falar = 'instrucao-livro';
  reagir(tela, 'oi', 'Pegue um livro de verdade! Eu leio o meu, e você lê o seu.');
}

export function pararLivro() {
  clearInterval(relogio);
  relogio = null;
  trava?.release().catch(() => {});
  trava = null;
}

el('comecar').addEventListener('click', () => {
  comecarHora(minutos);
  falar(); // cala a instrução
  ler();
});

function ler() {
  mostrarParte('lendo');
  el('recado').focus();
  preparar('fim-livro');
  acenderTela();
  relogio = setInterval(conferir, 1000);
}

async function acenderTela() {
  try {
    const nova = await navigator.wakeLock.request('screen');
    if (relogio) trava = nova;
    else nova.release();
  } catch {
    // o aparelho não deixa ou não sabe: a leitura vale do mesmo jeito
  }
}

function conferir() {
  const hora = lerHora();
  if (!hora || hora.acabou) terminar();
}

// O sistema solta a trava quando a criança sai do jogo; na volta, prende de novo.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !relogio) return;
  conferir();
  if (relogio) acenderTela();
});

el('parar').addEventListener('click', () => {
  // Menos de um minuto foi engano: volta para a escolha.
  if (lerHora()?.lidos) {
    terminar();
    return;
  }
  encerrarHora();
  iniciarLivro();
  el('comecar').focus();
});

function terminar() {
  const lidos = lerHora()?.lidos ?? 0;
  pararLivro();
  encerrarHora();
  if (lidos) somarLeitura(lidos);
  mostrarParte('fim');
  el('depois').hidden = true;
  el('respostas').hidden = false;
  el('respostas').replaceChildren(
    ...RESPOSTAS.map(({ nome, humor, recado }) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'opcao';
      botao.textContent = nome;
      botao.addEventListener('click', () => {
        el('respostas').hidden = true;
        el('depois').hidden = false;
        reagir(tela, humor, recado);
        el('depois').querySelector('a').focus();
      });
      return botao;
    }),
  );
  tela.querySelector('.capivara').dataset.falar = 'fim-livro';
  reagir(tela, 'feliz', 'Que leitura boa!');
  tocarEfeito('fim');
  falar('fim-livro');
  el('pergunta').focus();
}
