// O álbum: uma figurinha para cada palavra que a criança acertou em três dias diferentes.
import { PALAVRAS } from './conteudo.js';
import { fraseDe } from './frases.js';
import { reagir } from './mascote.js';
import { PARA_FIGURINHA, lerPalavras } from './progresso.js';

const tela = document.querySelector('[data-tela="album"]');

function criarFigurinha(item, progresso) {
  const ganhou = progresso?.figurinha ?? false;
  const acertos = Math.min(progresso?.acertos ?? 0, PARA_FIGURINHA - 1);
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = ganhou ? 'figurinha' : 'figurinha falta';
  const imagem = document.createElement('img');
  imagem.src = item.figura;
  imagem.alt = '';
  const texto = document.createElement('span');
  const nota = document.createElement('small');

  if (ganhou) {
    const { audio, frase } = fraseDe(item);
    texto.textContent = item.palavra;
    texto.classList.toggle('longa', item.palavra.length > 7);
    nota.textContent = item.palavra.toLowerCase();
    botao.dataset.falar = [item.audio, audio].filter(Boolean).join(' ');
    botao.dataset.recado = frase;
    botao.dataset.humor = 'feliz';
  } else {
    texto.textContent = '?';
    nota.textContent = `${acertos} de ${PARA_FIGURINHA}`;
    botao.setAttribute('aria-label', `Figurinha escondida, ${nota.textContent} dias`);
    botao.dataset.falar = 'figurinha-falta';
    botao.dataset.recado = 'Acerte esta palavra em três dias diferentes, e a figurinha é sua!';
    botao.dataset.humor = 'pensa';
  }
  botao.append(imagem, texto, nota);
  const lugar = document.createElement('li');
  lugar.append(botao);
  return lugar;
}

export function mostrarAlbum() {
  const palavras = lerPalavras();
  tela.querySelector('[data-album]').replaceChildren(...PALAVRAS.map((p) => criarFigurinha(p, palavras[p.audio])));
  reagir(tela, 'oi', 'Toque em uma figurinha para ouvir.');
}
