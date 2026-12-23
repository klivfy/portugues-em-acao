// Tela de "Leia e escolha" e "Complete a frase".
import { COMPLETAR, LER } from './frases.js';
import { novaPergunta, responder } from './escolha.js';
import { sortearRodada } from './palavra.js';
import { falar, preparar } from './narracao.js';
import { registrarRodada } from './progresso.js';

const POR_RODADA = 5;
const semAcento = (t) => t.normalize('NFD').replace(/\p{M}/gu, '');

const JOGOS = {
  ler: {
    titulo: 'Leia e escolha',
    itens: LER,
    instrucao: 'Leia a frase e toque na figura.',
    ouvirAntes: true,
  },
  completar: {
    titulo: 'Complete a frase',
    itens: COMPLETAR,
    instrucao: 'Toque na palavra que falta.',
    ouvirAntes: false, // ouvir a frase entregaria a resposta
  },
};

const tela = document.querySelector('[data-tela="escolher"]');
const el = (nome) => tela.querySelector(`[data-escolher="${nome}"]`);

let jogo;
let rodada = [];
let numero = 0;
let pergunta;
let dePrimeira = 0;

export function iniciarEscolha(nome) {
  jogo = { nome, ...JOGOS[nome] };
  rodada = sortearRodada(jogo.itens, POR_RODADA);
  numero = 0;
  dePrimeira = 0;
  tela.querySelector('h1').textContent = jogo.titulo;
  el('opcoes').className = `opcoes ${nome}`;
  el('jogo').hidden = false;
  el('fim').hidden = true;
  abrirPergunta();
}

function abrirPergunta() {
  pergunta = novaPergunta(rodada[numero]);
  el('contador').textContent = `Pergunta ${numero + 1} de ${POR_RODADA}`;
  el('frase').textContent = pergunta.frase;
  el('ouvir').hidden = !jogo.ouvirAntes;
  el('proxima').hidden = true;
  el('recado').textContent = jogo.instrucao;
  el('opcoes').replaceChildren(...pergunta.opcoes.map(criarOpcao));
  preparar('muito-bem', 'quase', pergunta.audio);
}

function criarOpcao(opcao) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'opcao';
  botao.dataset.opcao = opcao;
  botao.textContent = opcao;
  botao.addEventListener('click', () => escolher(botao, opcao));
  return botao;
}

function escolher(botao, opcao) {
  const resposta = responder(pergunta, opcao);
  if (!resposta) return;
  pergunta = resposta.pergunta;
  // Em "Complete a frase", a criança ouve a palavra que tocou.
  const palavra = jogo.nome === 'completar' ? [semAcento(opcao)] : [];

  if (!resposta.acertou) {
    botao.classList.add('errada');
    botao.disabled = true;
    el('recado').textContent = 'Quase! Tente de novo.';
    falar(...palavra, 'quase');
    return;
  }

  if (pergunta.descartadas.length === 0) dePrimeira += 1;
  for (const outra of el('opcoes').children) outra.disabled = outra !== botao;
  botao.classList.add('certa');
  el('frase').textContent = pergunta.frase.replace('___', opcao);
  el('recado').textContent = 'Muito bem!';
  falar(...palavra, 'muito-bem', pergunta.audio);
  el('ouvir').hidden = false;
  el('proxima').hidden = false;
  el('proxima').focus();
}

el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(pergunta.audio);
});

el('proxima').addEventListener('click', () => {
  numero += 1;
  if (numero < POR_RODADA) {
    abrirPergunta();
    el('opcoes').firstElementChild.focus();
    return;
  }
  registrarRodada(jogo.nome, { acertos: dePrimeira, total: POR_RODADA });
  el('jogo').hidden = true;
  el('fim').hidden = false;
  el('fim').querySelector('h2').focus();
  falar(`fim-${jogo.nome}`);
});

el('outra').addEventListener('click', () => {
  iniciarEscolha(jogo.nome);
  tela.querySelector('h1').focus();
});
