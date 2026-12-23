// Tela de "Ditado mágico": ouvir a palavra e escrever letra por letra.
import { conhecidas } from './conteudo.js';
import { ajuda, escrever, novoDitado, terminou } from './ditado.js';
import { mostrarFim } from './fim.js';
import { escritaDe } from './leitura.js';
import { audioDaLetra } from './letras.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { sortearRodada } from './palavra.js';
import { lerPalavras } from './progresso.js';
import { criarRodada, escolherItens } from './rodada.js';
import { tocarEfeito } from './sons.js';

const POR_RODADA = 5;
const tela = document.querySelector('[data-tela="ditar"]');
const el = (nome) => tela.querySelector(`[data-ditar="${nome}"]`);

let rodada;
let ditado;
let naLetra; // escreve em maiúscula ou minúscula, conforme a vez

const nomeDe = (palavra) => palavra.audio;

export function iniciarDitado(fase) {
  const vistas = lerPalavras();
  const itens = fase
    ? sortearRodada(fase.itens, fase.itens.length)
    : escolherItens(conhecidas(vistas), POR_RODADA, nomeDe, vistas);
  rodada = criarRodada({ jogo: 'ditar', itens, nomeDe, fase });
  tela.querySelector('.voltar').href = fase ? '#mapa' : '#jogos';
  abrirPalavra();
}

function abrirPalavra() {
  const { item } = rodada;
  naLetra = escritaDe(item);
  ditado = novoDitado(item);
  el('contador').textContent = `Palavra ${rodada.posicao} de ${rodada.total}`;
  el('figura').src = item.figura;
  el('proxima').hidden = true;
  el('pecas').hidden = false;
  el('casas').classList.remove('certa');
  el('pecas').replaceChildren(...ditado.pecas.map(criarPeca));
  preparar('muito-bem', item.audio, ...new Set(ditado.pecas.map((p) => audioDaLetra(p.letra))));
  tela.querySelector('.capivara').dataset.falar = `instrucao-ditar ${item.audio}`;
  reagir(tela, 'oi', `${rodada.revisao ? 'Vamos rever! ' : ''}Qual é a primeira letra?`);
  desenhar();
}

function criarPeca({ id, letra }) {
  const peca = document.createElement('button');
  peca.type = 'button';
  peca.className = 'peca';
  peca.dataset.peca = id;
  peca.textContent = naLetra(letra);
  peca.addEventListener('click', () => jogar(peca, id, letra));
  return peca;
}

function desenhar() {
  const { letras, usadas, pecas } = ditado;
  el('casas').replaceChildren(
    ...letras.map((letra, i) => {
      const casa = document.createElement('span');
      casa.className = 'casa letreiro';
      casa.classList.toggle('cheia', i < usadas.length);
      casa.classList.toggle('agora', i === usadas.length);
      casa.textContent = i < usadas.length ? naLetra(letra) : '';
      return casa;
    }),
  );
  el('casas').setAttribute('aria-label', `Palavra: ${letras.slice(0, usadas.length).map(naLetra).join(' ') || 'vazia'}, ${usadas.length} de ${letras.length} letras`);
  const certa = ajuda(ditado);
  for (const { id } of pecas) {
    const peca = el('pecas').children[id];
    peca.classList.toggle('usada', usadas.includes(id));
    peca.classList.toggle('dica', id === certa);
  }
}

function jogar(peca, id, letra) {
  const jogada = escrever(ditado, id);
  if (!jogada) return;
  ditado = jogada.ditado;
  desenhar();
  if (!jogada.acertou) {
    peca.classList.remove('tremeu');
    void peca.offsetWidth; // recomeça o tremor
    peca.classList.add('tremeu');
    tocarEfeito('erro');
    reagir(tela, 'pensa', ajuda(ditado) === null ? `Essa é a letra ${naLetra(letra)}. Ouça a palavra de novo.` : 'Olhe a letra verde!');
    falar(audioDaLetra(letra), rodada.item.audio);
    return;
  }
  if (!terminou(ditado)) {
    tocarEfeito('encaixe');
    reagir(tela, 'oi', 'Isso! E agora, qual vem?');
    falar(audioDaLetra(letra));
    return;
  }
  const { item } = rodada;
  rodada.concluir(ditado.erros === 0);
  el('casas').classList.add('certa');
  tocarEfeito('acerto');
  reagir(tela, 'feliz', `Muito bem! Você escreveu ${naLetra(item.palavra)}!`);
  falar(audioDaLetra(letra), 'muito-bem', item.audio);
  el('pecas').hidden = true;
  el('proxima').hidden = false;
  el('proxima').focus();
}

el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(rodada.item.audio);
});

el('proxima').addEventListener('click', () => {
  if (!rodada.avancar()) {
    mostrarFim(rodada.terminar());
    return;
  }
  abrirPalavra();
  falar(...(rodada.revisao ? ['rever'] : []), rodada.item.audio);
  el('pecas').firstElementChild.focus();
});
