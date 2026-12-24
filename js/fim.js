// A tela do fim da rodada, igual para todos os jogos.
import { acharPalavraPorAudio } from './conteudo.js';
import { criarLetra } from './desenho.js';
import { escolherLivrinho } from './dobrar.js';
import { acharLetra, asDuasFormas } from './letras.js';
import { festejar, reagir } from './mascote.js';
import { falar } from './narracao.js';
import { tocarEfeito } from './sons.js';

const JOGO_LIVRE = {
  montar: ['Você montou 5 palavras!', 'fim'],
  cacar: ['Você achou os sons!', 'fim-cacar'],
  tracar: ['Você traçou 5 letras!', 'fim-tracar'],
  ditar: ['Você escreveu 5 palavras!', 'fim-ditar'],
  trocar: ['Você trocou 5 palavras!', 'fim-trocar'],
  historia: ['Você leu uma historinha!', 'fim-historia'],
  ponto: ['Você ouviu os pontos cantarem!', 'fim-ponto'],
  voz: ['Você leu em voz alta!', 'fim-voz'],
  ler: ['Você respondeu 5 perguntas!', 'fim-ler'],
  completar: ['Você completou 5 frases!', 'fim-completar'],
};
const tela = document.querySelector('[data-tela="fim"]');
const el = (nome) => tela.querySelector(`[data-fim="${nome}"]`);

export function criarEstrelas(quantas) {
  return [1, 2, 3].map((n) => {
    const imagem = document.createElement('img');
    imagem.src = 'img/estrela.svg';
    imagem.alt = '';
    imagem.classList.toggle('apagada', n > quantas);
    return imagem;
  });
}

function criarFeita(nome, nova) {
  const item = document.createElement('li');
  const letra = acharLetra(nome);
  if (letra) {
    item.append(criarLetra(letra), asDuasFormas(letra));
    return item;
  }
  const { palavra, figura } = acharPalavraPorAudio(nome);
  const imagem = document.createElement('img');
  imagem.src = figura;
  imagem.alt = '';
  // As duas formas da letra: maiúscula e minúscula.
  const minuscula = document.createElement('small');
  minuscula.textContent = palavra.toLowerCase();
  item.append(imagem, palavra, minuscula);
  if (nova) {
    const selo = document.createElement('b');
    selo.textContent = 'Nova!';
    item.append(selo);
  }
  return item;
}

function tituloDe(jogo, fase) {
  if (fase?.treino) return ['Treino feito!', 'muito-bem'];
  if (fase?.revisao) return ['Você lembrou das palavras!', 'muito-bem'];
  return fase ? [`Você terminou a fase ${fase.numero}!`, 'fim-fase'] : JOGO_LIVRE[jogo];
}

// conto: a historinha que acabou de ser lida, que também existe em papel.
export function mostrarFim({ jogo, fase, estrelas, novas, nomes }, conto = null) {
  for (const outra of document.querySelectorAll('[data-tela]')) outra.hidden = outra !== tela;
  document.documentElement.dataset.lugar = 'fim';

  const [titulo, som] = tituloDe(jogo, fase);
  const falas = [som, ...(novas.length ? ['figurinha-nova'] : [])];
  el('titulo').textContent = titulo;
  el('estrelas').replaceChildren(...criarEstrelas(estrelas));
  el('estrelas').setAttribute('aria-label', `${estrelas} de 3 estrelas`);
  el('palavras').replaceChildren(...nomes.map((n) => criarFeita(n, novas.includes(n))));
  el('continuar').href = fase ? '#mapa' : '#jogos';
  el('outra').hidden = Boolean(fase?.treino || fase?.revisao); // o mapa diz se ainda há o que treinar
  el('album').hidden = novas.length === 0;
  el('livrinho').hidden = !conto;
  if (conto) escolherLivrinho(conto.id);
  tela.querySelector('.capivara').dataset.falar = falas.join(' ');

  const recado = novas.length === 1 ? 'Você ganhou uma figurinha!' : `Você ganhou ${novas.length} figurinhas!`;
  reagir(tela, 'feliz', novas.length ? recado : titulo);
  tocarEfeito('fim');
  festejar();
  tela.querySelector('h1').focus();
  falar(...falas);
}

// O endereço não mudou: reabrir a mesma tela começa outra rodada.
el('outra').addEventListener('click', () => window.dispatchEvent(new Event('hashchange')));
