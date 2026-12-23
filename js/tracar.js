// Tela de "Trace a letra": dedo, caneta ou mouse seguindo os traços, na ordem.
import { acharPalavra } from './conteudo.js';
import { criarInicio, criarLetra, criarSvg } from './desenho.js';
import { mostrarFim } from './fim.js';
import { lerLeitura } from './leitura.js';
import { LETRAS, MINUSCULAS, asDuasFormas } from './letras.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { sortearRodada } from './palavra.js';
import { criarRodada } from './rodada.js';
import { tocarEfeito } from './sons.js';
import { novoTracado, podeComecar, seguir } from './tracado.js';

const POR_RODADA = 5;
const DESVIOS_ACEITOS = 2; // mão de criança treme: até aqui ainda vale como acerto
const PULO_MAXIMO = 4; // dedo rápido: confere também os pontos no meio do caminho
const PONTOS_POR_TECLA = 6;
// No jogo livre, as letras seguem a escolha do responsável.
const LIVRES = { 'as-duas': [...LETRAS, ...MINUSCULAS], maiuscula: LETRAS, minuscula: MINUSCULAS };
const tela = document.querySelector('[data-tela="tracar"]');
const el = (nome) => tela.querySelector(`[data-tracar="${nome}"]`);
const quadro = el('quadro');

let rodada;
let tracado;
let desenho;
let riscos;
let ultimo = null; // onde o dedo estava; null = não está traçando
let exemplo = null;

export function iniciarTracado(fase) {
  const itens = fase ? sortearRodada(fase.itens, fase.itens.length) : sortearRodada(LIVRES[lerLeitura().caixa], POR_RODADA);
  rodada = criarRodada({ jogo: 'tracar', itens, nomeDe: (item) => item.letra, fase, treina: false });
  tela.querySelector('.voltar').href = fase ? '#mapa' : '#jogos';
  abrirLetra();
}

export function pararTracado() {
  cancelAnimationFrame(exemplo);
  ultimo = null;
}

function abrirLetra() {
  pararTracado();
  const { item } = rodada;
  tracado = novoTracado(item);
  desenho = criarLetra(item);
  riscos = criarSvg('g', { class: 'riscos' });
  desenho.append(riscos);
  quadro.replaceChildren(desenho);
  quadro.classList.remove('certa');
  quadro.setAttribute('aria-label', `Letra ${item.letra} ${item.minuscula ? 'minúscula' : 'maiúscula'}. Trace com o dedo ou aperte a barra de espaço.`);
  el('contador').textContent = `Letra ${rodada.posicao} de ${rodada.total}`;
  el('modelo').textContent = asDuasFormas(item);
  el('exemplo').hidden = true;
  el('ver').hidden = false;
  el('proxima').hidden = true;
  preparar(item.audio, 'muito-bem', 'volte-bolinha', ...(item.exemplo ? [acharPalavra(item.exemplo).audio] : []));
  tela.querySelector('.capivara').dataset.falar = `instrucao-tracar ${item.audio}`;
  reagir(tela, 'oi', `${rodada.revisao ? 'Vamos rever! ' : ''}Comece na bolinha e siga a seta.`);
  desenhar();
}

const linha = (pontos) => criarSvg('polyline', { points: pontos.map((p) => p.join(',')).join(' ') });

function desenhar() {
  const { tracos, traco, ponto, pronto } = tracado;
  riscos.replaceChildren(
    ...tracos.slice(0, traco).map(linha),
    linha(tracos[traco].slice(0, ponto + 1)),
    ...(pronto ? [] : [criarInicio(tracos[traco], traco + 1, ponto)]),
  );
}

function ondeToca(evento) {
  const ponto = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(desenho.getScreenCTM().inverse());
  return [ponto.x, ponto.y];
}

function tentar(x, y) {
  const passo = seguir(tracado, x, y);
  tracado = passo.tracado;
  if (passo.situacao === 'segue') return;
  ultimo = null;
  if (passo.situacao === 'fora') chamarDeVolta();
  if (passo.situacao === 'traco') {
    tocarEfeito('encaixe');
    reagir(tela, 'feliz', `Agora o traço ${tracado.traco + 1}. Comece na bolinha.`);
  }
  if (passo.situacao === 'pronta') terminarLetra();
}

function chamarDeVolta() {
  reagir(tela, 'pensa', 'Volte para a bolinha e siga a seta.');
  falar('volte-bolinha');
}

quadro.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0 || tracado.pronto) return;
  pararTracado();
  desenhar();
  const [x, y] = ondeToca(e);
  if (!podeComecar(tracado, x, y)) {
    chamarDeVolta();
    return;
  }
  quadro.setPointerCapture(e.pointerId);
  ultimo = [x, y];
  tentar(x, y); // o pingo do i é só um toque
  desenhar();
});

quadro.addEventListener('pointermove', (e) => {
  if (!ultimo || !e.isPrimary) return;
  const [x, y] = ondeToca(e);
  const [a, b] = ultimo;
  const passos = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / PULO_MAXIMO));
  for (let i = 1; i <= passos && ultimo; i++) {
    ultimo = [a + ((x - a) * i) / passos, b + ((y - b) * i) / passos];
    tentar(...ultimo);
  }
  desenhar();
});

for (const fim of ['pointerup', 'pointercancel']) {
  quadro.addEventListener(fim, () => {
    ultimo = null;
  });
}

// Quem usa teclado avança pelo traço com a barra de espaço ou Enter.
quadro.addEventListener('keydown', (e) => {
  if ((e.key !== ' ' && e.key !== 'Enter') || tracado.pronto) return;
  e.preventDefault();
  pararTracado();
  const { traco } = tracado;
  for (let i = 0; i < PONTOS_POR_TECLA && !tracado.pronto && tracado.traco === traco; i++) {
    const pontos = tracado.tracos[traco];
    tentar(...pontos[Math.min(tracado.ponto + 1, pontos.length - 1)]);
  }
  desenhar();
});

function terminarLetra() {
  const { item } = rodada;
  rodada.concluir(tracado.desvios <= DESVIOS_ACEITOS);
  quadro.classList.add('certa');
  tocarEfeito('acerto');
  const palavra = item.exemplo && acharPalavra(item.exemplo);
  const escrita = palavra && (item.minuscula ? palavra.palavra.toLowerCase() : palavra.palavra);
  if (palavra) {
    el('exemplo').src = palavra.figura;
    el('exemplo').hidden = false;
  }
  reagir(tela, 'feliz', palavra ? `Muito bem! ${item.letra} de ${escrita}!` : `Muito bem! Esta é a letra ${item.letra}!`);
  falar('muito-bem', item.audio, ...(palavra ? [palavra.audio] : []));
  el('ver').hidden = true;
  el('proxima').hidden = false;
  el('proxima').focus();
}

// Mostra a letra sendo escrita. Depois, a criança continua de onde estava.
el('ver').addEventListener('click', () => {
  pararTracado();
  falar(rodada.item.audio);
  const { tracos } = tracado;
  const total = tracos.reduce((soma, t) => soma + t.length, 0);
  const comeco = performance.now();
  const quadroDoExemplo = (agora) => {
    let andar = ((agora - comeco) / 1000) * 60;
    if (andar >= total + 25) {
      desenhar();
      return;
    }
    riscos.replaceChildren(
      ...tracos.map((pontos) => {
        const parte = linha(pontos.slice(0, Math.max(0, Math.ceil(andar))));
        andar -= pontos.length;
        return parte;
      }),
    );
    exemplo = requestAnimationFrame(quadroDoExemplo);
  };
  exemplo = requestAnimationFrame(quadroDoExemplo);
});

el('proxima').addEventListener('click', () => {
  if (!rodada.avancar()) {
    mostrarFim(rodada.terminar());
    return;
  }
  abrirLetra();
  falar(...(rodada.revisao ? ['rever'] : []), rodada.item.audio);
  quadro.focus();
});
