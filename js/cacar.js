// Tela de "Caça ao som": ouvir uma palavra e achar as figuras que começam igual.
import { SONS, faltam, novaCaca, tocarFigura } from './caca.js';
import { mostrarFim } from './fim.js';
import { escritaDe } from './leitura.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { sortearRodada } from './palavra.js';
import { registrarSom } from './progresso.js';
import { criarRodada } from './rodada.js';
import { tocarEfeito } from './sons.js';

const POR_RODADA = 5;
const tela = document.querySelector('[data-tela="cacar"]');
const el = (nome) => tela.querySelector(`[data-cacar="${nome}"]`);

let rodada;
let caca;

export function iniciarCaca(fase) {
  const grupos = fase ? sortearRodada(fase.itens, fase.itens.length) : sortearRodada(SONS, POR_RODADA);
  rodada = criarRodada({
    jogo: 'cacar',
    itens: grupos.map((grupo) => novaCaca(grupo)),
    nomeDe: (item) => item.alvo.audio,
    fase,
    treina: false,
  });
  tela.querySelector('.voltar').href = fase ? '#mapa' : '#jogos';
  abrirSom();
}

const pedido = () => `Ache ${faltam(caca)} ${faltam(caca) === 1 ? 'figura' : 'figuras'} com o mesmo som no começo.`;

function abrirSom() {
  caca = rodada.item;
  el('contador').textContent = `Som ${rodada.posicao} de ${rodada.total}`;
  el('figura').src = caca.alvo.figura;
  el('proxima').hidden = true;
  el('opcoes').replaceChildren(...caca.figuras.map(criarFigura));
  preparar('mesmo-som', 'outro-som', caca.alvo.audio, ...caca.figuras.map((p) => p.audio));
  tela.querySelector('.capivara').dataset.falar = `instrucao-cacar ${caca.alvo.audio}`;
  reagir(tela, 'oi', `${rodada.revisao ? 'Vamos rever! ' : ''}${pedido()}`);
}

function criarFigura(palavra) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'opcao';
  botao.dataset.opcao = palavra.audio;
  const imagem = document.createElement('img');
  imagem.src = palavra.figura;
  imagem.alt = palavra.palavra.toLowerCase();
  botao.append(imagem);
  botao.addEventListener('click', () => escolher(botao, palavra));
  return botao;
}

// Mostra a letra do som só depois do acerto: antes, o jogo é de ouvido.
function escrever(botao, item) {
  const palavra = escritaDe(item)(item.palavra);
  const nome = document.createElement('span');
  nome.className = 'nome-do-som';
  const letra = document.createElement('b');
  letra.textContent = palavra.slice(0, caca.letra.length);
  nome.append(letra, palavra.slice(caca.letra.length));
  botao.append(nome);
}

function escolher(botao, palavra) {
  const jogada = tocarFigura(caca, palavra);
  if (!jogada) {
    falar(palavra.audio);
    return;
  }
  caca = jogada.caca;
  if (!jogada.acertou) {
    botao.classList.add('errada');
    botao.disabled = true;
    tocarEfeito('erro');
    reagir(tela, 'pensa', 'Esta começa com outro som. Ouça de novo!');
    falar(palavra.audio, 'outro-som', caca.alvo.audio);
    return;
  }
  botao.classList.add('certa');
  escrever(botao, palavra);
  if (faltam(caca) > 0) {
    tocarEfeito('encaixe');
    reagir(tela, 'feliz', pedido());
    falar(palavra.audio);
    return;
  }
  if (!rodada.revisao) registrarSom(caca.letra, caca.erros === 0);
  rodada.concluir(caca.erros === 0);
  for (const outra of el('opcoes').children) outra.disabled = !outra.classList.contains('certa');
  tocarEfeito('acerto');
  reagir(tela, 'feliz', `Muito bem! Todas começam como ${escritaDe(caca.alvo)(caca.alvo.palavra)}.`);
  falar(palavra.audio, 'mesmo-som');
  el('proxima').hidden = false;
  el('proxima').focus();
}

el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(caca.alvo.audio);
});

el('proxima').addEventListener('click', () => {
  if (!rodada.avancar()) {
    mostrarFim(rodada.terminar());
    return;
  }
  abrirSom();
  falar(...(rodada.revisao ? ['rever'] : []), caca.alvo.audio);
  el('opcoes').firstElementChild.focus();
});
