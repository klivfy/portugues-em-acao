import { telaDoHash } from './rotas.js';
import { calar, falar } from './narracao.js';
import { iniciarRodada, pararRodada } from './montar.js';

const aviso = document.querySelector('#aviso-voz');

function mostrarTela({ focar = true } = {}) {
  const atual = telaDoHash(location.hash);
  for (const tela of document.querySelectorAll('[data-tela]')) {
    tela.hidden = tela.dataset.tela !== atual;
  }
  calar();
  aviso.hidden = true;
  if (atual === 'montar') iniciarRodada();
  else pararRodada();
  if (focar) document.querySelector(`[data-tela="${atual}"] h1`).focus();
}

document.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-falar]');
  if (botao) aviso.hidden = await falar(botao.dataset.falar);
});

window.addEventListener('hashchange', () => mostrarTela());
mostrarTela({ focar: false });
