// Modo projetor: um texto da biblioteca em letra bem grande, para a turma ler junto. As setas do
// teclado viram a página, e um toque na palavra a destaca, como o dedo no quadro.
import { acharTexto } from './biblioteca.js';
import { pintarCena } from './cena.js';
import { escreverTexto, lerParaMim } from './leitor.js';
import { encherLista } from './lista.js';
import { falar } from './narracao.js';

const tela = document.querySelector('[data-tela="projetor"]');
const el = (nome) => tela.querySelector(`[data-projetor="${nome}"]`);
let texto;
let pagina = 0;

export function mostrarProjetor() {
  if (!el('escolha').options.length) encherLista(el('escolha'));
  el('cheia').hidden = !document.fullscreenEnabled;
  abrirTexto();
}

function abrirTexto() {
  texto = acharTexto(el('escolha').value);
  virar(0);
}

function virar(qual) {
  if (qual < 0 || qual >= texto.trechos.length) return;
  falar(); // cala a página anterior
  pagina = qual;
  const trecho = texto.trechos[pagina];
  el('contador').textContent = `${texto.titulo}, página ${pagina + 1} de ${texto.trechos.length}`;
  pintarCena(el('cena'), trecho);
  escreverTexto(el('texto'), trecho.texto);
  el('texto').classList.toggle('longo', trecho.texto.length > 110);
  if (trecho.quem) {
    const quem = document.createElement('b');
    quem.textContent = `${trecho.quem[0].toUpperCase()}${trecho.quem.slice(1)}: `;
    el('texto').prepend(quem);
  }
  el('ouvir').hidden = !texto.narrado;
  el('anterior').disabled = pagina === 0;
  el('seguinte').disabled = pagina === texto.trechos.length - 1;
}

el('escolha').addEventListener('change', abrirTexto);
el('anterior').addEventListener('click', () => virar(pagina - 1));
el('seguinte').addEventListener('click', () => virar(pagina + 1));
el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await lerParaMim(el('texto'), texto.trechos[pagina].audio);
});
el('texto').addEventListener('click', (evento) => {
  const palavra = evento.target.closest('span');
  if (!palavra) return;
  const estava = palavra.classList.contains('falando');
  for (const outra of el('texto').querySelectorAll('.falando')) outra.classList.remove('falando');
  palavra.classList.toggle('falando', !estava);
});
el('cheia').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
});
document.addEventListener('fullscreenchange', () => {
  el('cheia').textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';
});
document.addEventListener('keydown', (evento) => {
  if (tela.hidden || evento.target.closest('select')) return;
  if (evento.key === 'ArrowRight' || evento.key === 'PageDown') virar(pagina + 1);
  if (evento.key === 'ArrowLeft' || evento.key === 'PageUp') virar(pagina - 1);
});

// Quem sai da tela sai também da tela cheia.
export function pararProjetor() {
  if (document.fullscreenElement) document.exitFullscreen();
}
