// Tela de "Troca-sílaba": mudar uma sílaba para a palavra combinar com a figura.
import { mostrarFim } from './fim.js';
import { escritaDe } from './leitura.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { sortearRodada } from './palavra.js';
import { lerPalavras } from './progresso.js';
import { criarRodada, escolherItens } from './rodada.js';
import { tocarEfeito } from './sons.js';
import { ILHAS } from './trilha.js';
import { novaTroca, trocar } from './troca.js';

const POR_RODADA = 5;
const tela = document.querySelector('[data-tela="trocar"]');
const el = (nome) => tela.querySelector(`[data-trocar="${nome}"]`);
const TODAS = ILHAS.flatMap((ilha) => ilha.fases).filter((f) => f.jogo === 'trocar').flatMap((f) => f.itens);

let rodada;
let troca;
let naLetra; // escreve em maiúscula ou minúscula, conforme a vez

const nomeDe = (item) => item.para.audio;

export function iniciarTroca(fase) {
  const itens = fase
    ? sortearRodada(fase.itens, fase.itens.length)
    : escolherItens(TODAS, POR_RODADA, nomeDe, lerPalavras());
  rodada = criarRodada({ jogo: 'trocar', itens, nomeDe, fase });
  tela.querySelector('.voltar').href = fase ? '#mapa' : '#jogos';
  abrirTroca();
}

function abrirTroca() {
  troca = novaTroca(rodada.item);
  const { de, para, casa, opcoes } = troca;
  naLetra = escritaDe(para);
  el('contador').textContent = `Palavra ${rodada.posicao} de ${rodada.total}`;
  el('figura').src = para.figura;
  el('proxima').hidden = true;
  el('pecas').hidden = false;
  el('jogo').classList.toggle('longas', [...de.silabas, ...opcoes.map((o) => o.texto)].some((s) => s.length > 2));
  el('casas').classList.remove('certa', 'errada');
  escrever(de.silabas);
  el('casas').children[casa].classList.add('trocar-aqui');
  el('pecas').replaceChildren(...opcoes.map(criarPeca));
  preparar('muito-bem', 'quase', 'virou', de.audio, para.audio, ...opcoes.map((o) => o.audio));
  tela.querySelector('.capivara').dataset.falar = `instrucao-trocar ${de.audio}`;
  reagir(tela, 'oi', `${rodada.revisao ? 'Vamos rever! ' : ''}Aqui está ${naLetra(de.palavra)}. Troque um pedaço!`);
}

function escrever(silabas) {
  el('casas').replaceChildren(
    ...silabas.map((texto) => {
      const casa = document.createElement('span');
      casa.className = 'casa cheia letreiro';
      casa.textContent = naLetra(texto);
      return casa;
    }),
  );
}

function criarPeca({ texto, audio }) {
  const peca = document.createElement('button');
  peca.type = 'button';
  peca.className = 'peca';
  peca.dataset.peca = texto;
  peca.textContent = naLetra(texto);
  peca.addEventListener('click', () => jogar(peca, texto, audio));
  return peca;
}

function jogar(peca, texto, audio) {
  const jogada = trocar(troca, texto);
  troca = jogada.troca;
  escrever(jogada.silabas);
  el('casas').classList.remove('errada');
  const { para, casa } = troca;
  if (!jogada.acertou) {
    peca.disabled = true;
    peca.classList.add('gasta');
    void el('casas').offsetWidth; // recomeça o tremor quando ela erra duas vezes
    el('casas').classList.add('errada');
    el('casas').children[casa].classList.add('trocar');
    tocarEfeito('erro');
    // Às vezes a troca errada também forma uma palavra; vale ouvi-la.
    const formada = naLetra(jogada.silabas.join(''));
    reagir(tela, 'pensa', `Virou ${formada}. Olhe a figura e tente outro pedaço.`);
    const som = jogada.palavra
      ? [jogada.palavra.audio]
      : para.silabas.map((_, i) => (i === casa ? audio : `${para.audio}-${i + 1}`));
    falar('virou', ...som, 'quase');
    return;
  }
  rodada.concluir(troca.erros === 0);
  el('casas').classList.add('certa');
  tocarEfeito('acerto');
  reagir(tela, 'feliz', `Muito bem! ${naLetra(troca.de.palavra)} virou ${naLetra(para.palavra)}!`);
  falar('virou', para.audio, 'muito-bem');
  el('pecas').hidden = true;
  el('proxima').hidden = false;
  el('proxima').focus();
}

el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(troca.para.audio);
});

el('proxima').addEventListener('click', () => {
  if (!rodada.avancar()) {
    mostrarFim(rodada.terminar());
    return;
  }
  abrirTroca();
  falar(...(rodada.revisao ? ['rever'] : []), troca.de.audio);
  el('pecas').firstElementChild.focus();
});
