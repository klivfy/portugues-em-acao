// Tela de "Ponto que canta": ouvir a frase, achar o ponto dela e comparar as três melodias.
import { mostrarFim } from './fim.js';
import { novaPergunta, responder } from './escolha.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { PONTOS, SINAIS, perguntasDePontos } from './pontos.js';
import { criarRodada } from './rodada.js';
import { tocarEfeito } from './sons.js';

const POR_RODADA = 5;
const tela = document.querySelector('[data-tela="ponto"]');
const el = (nome) => tela.querySelector(`[data-ponto="${nome}"]`);

let rodada;
let pergunta;

export function iniciarPonto(fase) {
  rodada = criarRodada({ jogo: 'ponto', itens: perguntasDePontos(PONTOS, POR_RODADA), nomeDe: () => null, fase, treina: false });
  tela.querySelector('.voltar').href = fase ? '#mapa' : '#jogos';
  abrirFrase();
}

function escrever(sinal) {
  const lugar = document.createElement('span');
  lugar.className = sinal ? 'sinal' : 'sinal vazio';
  lugar.textContent = sinal ?? '';
  el('frase').replaceChildren(pergunta.frase, lugar);
}

function abrirFrase() {
  pergunta = { ...novaPergunta({ ...rodada.item, erradas: [] }), opcoes: Object.keys(SINAIS) };
  el('contador').textContent = `Frase ${rodada.posicao} de ${rodada.total}`;
  escrever(null);
  el('opcoes').hidden = false;
  el('ouvir').hidden = false;
  el('opcoes').replaceChildren(...pergunta.opcoes.map(criarOpcao));
  el('comparar').hidden = true;
  el('proxima').hidden = true;
  preparar('muito-bem', 'quase', ...Object.values(pergunta.sons));
  tela.querySelector('.capivara').dataset.falar = `instrucao-ponto ${pergunta.audio}`;
  reagir(tela, 'oi', rodada.revisao ? 'Vamos ouvir esta de novo!' : 'Qual ponto você ouviu no fim?');
}

function criarOpcao(sinal) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'opcao';
  botao.dataset.opcao = sinal;
  const nome = document.createElement('small');
  nome.textContent = SINAIS[sinal].nome;
  botao.append(sinal, nome);
  botao.addEventListener('click', () => escolher(botao, sinal));
  return botao;
}

function escolher(botao, sinal) {
  const resposta = responder(pergunta, sinal);
  if (!resposta) return;
  pergunta = resposta.pergunta;
  if (!resposta.acertou) {
    botao.classList.add('errada');
    botao.disabled = true;
    tocarEfeito('erro');
    // Com ponto trocado, a frase soa diferente: a criança ouve as duas.
    reagir(tela, 'pensa', 'Com esse ponto, ela soa assim. Agora ouça a frase de novo.');
    falar(pergunta.sons[sinal], pergunta.audio);
    return;
  }
  rodada.concluir(pergunta.descartadas.length === 0);
  escrever(sinal);
  tocarEfeito('acerto');
  reagir(tela, 'feliz', SINAIS[sinal].recado);
  falar('muito-bem', pergunta.audio);
  el('opcoes').hidden = true;
  el('ouvir').hidden = true; // agora são três para ouvir
  el('melodias').replaceChildren(...Object.keys(SINAIS).map(criarMelodia));
  el('comparar').hidden = false;
  el('proxima').hidden = false;
  el('proxima').focus();
}

function criarMelodia(sinal) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = `${pergunta.frase}${sinal}`;
  botao.dataset.falar = pergunta.sons[sinal];
  return botao;
}

el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(pergunta.audio);
});

el('proxima').addEventListener('click', () => {
  if (!rodada.avancar()) {
    mostrarFim(rodada.terminar());
    return;
  }
  abrirFrase();
  falar(pergunta.audio);
  el('opcoes').firstElementChild.focus();
});
