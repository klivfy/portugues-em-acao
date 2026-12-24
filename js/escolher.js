// Tela de "Leia e escolha" e "Complete a frase".
import { acharPalavra } from './conteudo.js';
import { COMPLETAR, LER } from './frases.js';
import { novaPergunta, responder } from './escolha.js';
import { mostrarFim } from './fim.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { lerPalavras } from './progresso.js';
import { criarRodada, escolherItens } from './rodada.js';
import { tocarEfeito } from './sons.js';

const POR_RODADA = 5;

const JOGOS = {
  ler: {
    titulo: 'Leia e escolha',
    itens: LER,
    instrucao: 'O que é, o que é? Leia a pista e toque na figura!',
    rever: 'Vamos rever esta pista!',
    figuras: true,
  },
  completar: {
    titulo: 'Complete a frase',
    itens: COMPLETAR,
    instrucao: 'Toque na palavra que falta.',
    rever: 'Vamos rever esta palavra!',
    figuras: false,
  },
};

const tela = document.querySelector('[data-tela="escolher"]');
const el = (nome) => tela.querySelector(`[data-escolher="${nome}"]`);

let jogo;
let rodada;
let pergunta;

const nomeDe = (item) => acharPalavra(item.certa).audio;

export function iniciarEscolha(nome, fase) {
  jogo = { nome, ...JOGOS[nome] };
  const itens = fase
    ? escolherItens(fase.itens, fase.itens.length, nomeDe, {})
    : escolherItens(jogo.itens, POR_RODADA, nomeDe, jogo.figuras ? {} : lerPalavras());
  // Quem acerta a figura entendeu a pista, mas não leu a palavra: não conta para o domínio.
  rodada = criarRodada({ jogo: nome, itens, nomeDe, fase, treina: !jogo.figuras });
  tela.querySelector('.voltar').href = fase ? '#mapa' : '#jogos';
  tela.querySelector('h1').textContent = jogo.titulo;
  tela.querySelector('.capivara').dataset.falar = `instrucao-${nome}`;
  el('opcoes').className = `opcoes ${nome}`;
  abrirPergunta();
}

function abrirPergunta() {
  pergunta = novaPergunta(rodada.item);
  el('contador').textContent = `Pergunta ${rodada.posicao} de ${rodada.total}`;
  el('frase').textContent = pergunta.frase;
  el('ouvir').hidden = true; // primeiro a criança tenta ler
  el('proxima').hidden = true;
  reagir(tela, 'oi', rodada.revisao ? jogo.rever : jogo.instrucao);
  if (rodada.revisao && !jogo.figuras) falar('rever');
  el('opcoes').replaceChildren(...pergunta.opcoes.map(criarOpcao));
  const palavras = pergunta.opcoes.map((o) => acharPalavra(o).audio);
  preparar('muito-bem', 'quase', 'voce-escolheu', pergunta.audio, ...palavras);
}

function criarOpcao(opcao) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'opcao';
  botao.dataset.opcao = opcao;
  if (jogo.figuras) {
    const imagem = document.createElement('img');
    imagem.src = acharPalavra(opcao).figura;
    imagem.alt = opcao;
    botao.append(imagem);
  } else {
    botao.textContent = opcao;
  }
  botao.addEventListener('click', () => escolher(botao, opcao));
  return botao;
}

function escolher(botao, opcao) {
  const resposta = responder(pergunta, opcao);
  if (!resposta) return;
  pergunta = resposta.pergunta;
  const palavra = acharPalavra(opcao).audio;

  if (!resposta.acertou) {
    botao.classList.add('errada');
    botao.disabled = true;
    // Mostra e fala o que foi escolhido, para a criança comparar com a frase.
    const recado = jogo.figuras
      ? `Você escolheu: ${opcao}. Leia de novo.`
      : `${pergunta.frase.replace('___', opcao).replace(/\.$/, '')}? Tente de novo.`;
    // Em "Complete a frase", ouvir a frase entregaria a resposta.
    if (jogo.figuras) el('ouvir').hidden = !pergunta.audio;
    tocarEfeito('erro');
    reagir(tela, 'pensa', recado);
    falar('voce-escolheu', palavra, 'quase');
    return;
  }

  rodada.concluir(pergunta.descartadas.length === 0);
  for (const outra of el('opcoes').children) outra.disabled = outra !== botao;
  botao.classList.add('certa');
  el('frase').textContent = pergunta.frase.replace('___', opcao);
  tocarEfeito('acerto');
  reagir(tela, 'feliz', 'Muito bem!');
  falar(palavra, 'muito-bem', pergunta.audio);
  el('ouvir').hidden = !pergunta.audio;
  el('proxima').hidden = false;
  el('proxima').focus();
}

el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(pergunta.audio);
});

el('proxima').addEventListener('click', () => {
  if (!rodada.avancar()) {
    mostrarFim(rodada.terminar());
    return;
  }
  abrirPergunta();
  el('opcoes').firstElementChild.focus();
});
