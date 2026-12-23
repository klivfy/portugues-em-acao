import { telaDoHash } from './rotas.js';
import { calar, falar } from './narracao.js';
import { iniciarRodada, pararRodada } from './montar.js';
import { iniciarEscolha } from './escolher.js';
import { mostrarEstrelas, mostrarResumo } from './resumo.js';

const aviso = document.querySelector('#aviso-voz');

function mostrarTela({ focar = true } = {}) {
  const atual = telaDoHash(location.hash);
  // Os dois jogos de escolha usam a mesma tela.
  const escolha = atual === 'ler' || atual === 'completar';
  const visivel = escolha ? 'escolher' : atual;
  for (const tela of document.querySelectorAll('[data-tela]')) {
    tela.hidden = tela.dataset.tela !== visivel;
  }
  calar();
  aviso.hidden = true;
  if (atual === 'montar') iniciarRodada();
  else pararRodada();
  if (escolha) iniciarEscolha(atual);
  if (atual === 'jogos') mostrarEstrelas();
  if (atual === 'responsaveis') mostrarResumo();
  if (focar) document.querySelector(`[data-tela="${visivel}"] h1`).focus();
}

document.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-falar]');
  if (botao) aviso.hidden = await falar(botao.dataset.falar);
});

window.addEventListener('hashchange', () => mostrarTela());
mostrarTela({ focar: false });

// Uso sem internet, só no site: extensões e apps já levam o jogo inteiro.
const site =
  location.protocol.startsWith('http') &&
  !['appassets.androidplatform.net', 'jogo.local'].includes(location.hostname);
if (site) navigator.serviceWorker?.register('sw.js').catch(() => {});
else for (const e of document.querySelectorAll('[data-so-web]')) e.hidden = true;
