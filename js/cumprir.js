// Tela da missão de papel: um convite por dia, para fazer longe da tela.
import { diaDeHoje } from './dia.js';
import { idadeDe, lerJogadores } from './jogadores.js';
import { reagir } from './mascote.js';
import { cumprirMissao, lerMissoes, missaoDoDia } from './missoes.js';
import { falar } from './narracao.js';
import { tocarEfeito } from './sons.js';

const tela = document.querySelector('[data-tela="missao"]');
const el = (nome) => tela.querySelector(`[data-missao="${nome}"]`);
let missao;

export function mostrarMissao() {
  missao = missaoDoDia(diaDeHoje(), idadeDe(lerJogadores().atual));
  const feita = lerMissoes().ultima === diaDeHoje();
  el('texto').textContent = missao.texto;
  el('ouvir').hidden = !missao.audio;
  el('fiz').hidden = feita;
  tela.querySelector('.capivara').dataset.falar = feita ? 'missao-feita' : ['instrucao-missao', missao.audio].filter(Boolean).join(' ');
  reagir(tela, 'oi', feita ? 'Que legal! Conte para alguém como foi.' : 'Faça longe da tela, e depois me conte.');
}

el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(missao.audio);
});

el('fiz').addEventListener('click', () => {
  cumprirMissao();
  mostrarMissao();
  reagir(tela, 'feliz', 'Que legal! Conte para alguém como foi.');
  tocarEfeito('acerto');
  falar('missao-feita');
  tela.querySelector('h1').focus();
});
