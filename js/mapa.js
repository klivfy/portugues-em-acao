// O mapa das ilhas: a trilha que a criança segue.
import { PALAVRAS } from './conteudo.js';
import { criarEstrelas } from './fim.js';
import { reagir } from './mascote.js';
import { lerFases, lerPalavras } from './progresso.js';
import { ILHAS, faseAberta, faseAtual } from './trilha.js';

const tela = document.querySelector('[data-tela="mapa"]');

function criar(marca, classe, atributos = {}) {
  const novo = document.createElement(marca);
  novo.className = classe;
  for (const [nome, valor] of Object.entries(atributos)) novo.setAttribute(nome, valor);
  return novo;
}

function criarFase(fase, estrelas, atual) {
  const feitas = estrelas[fase.id] ?? 0;
  const nome = `${fase.ilha}, fase ${fase.numero}`;
  const aberta = faseAberta(fase, estrelas);
  const lugar = aberta
    ? criar('a', 'fase', { href: `#${fase.id}`, 'aria-label': `${nome}, ${feitas} de 3 estrelas` })
    : criar('button', 'fase trancada', {
        type: 'button',
        'aria-label': `${nome}, trancada`,
        'data-falar': 'fase-trancada',
        'data-recado': 'Termine a fase anterior primeiro!',
        'data-humor': 'pensa',
      });
  lugar.classList.toggle('atual', fase === atual);
  const numero = criar('span', 'numero');
  numero.textContent = fase.numero;
  const fileira = criar('span', 'estrelas');
  if (aberta) fileira.append(...criarEstrelas(feitas));
  lugar.append(numero, fileira);
  return lugar;
}

function criarIlha(ilha, estrelas, atual) {
  const item = criar('li', 'ilha');
  const titulo = criar('h2', '');
  titulo.textContent = ilha.nome;
  const pronta = ilha.fases.length > 0;
  const desenho = pronta
    ? criar('div', 'desenho')
    : criar('button', 'desenho', {
        type: 'button',
        'aria-label': `${ilha.nome}, em breve`,
        'data-falar': 'em-breve',
        'data-recado': 'Esta ilha ainda está sendo construída. Volte depois!',
        'data-humor': 'pensa',
      });
  desenho.append(criar('img', 'terra', { src: `img/ilha-${ilha.id}.svg`, alt: '' }));
  if (!pronta) {
    item.classList.add('em-breve');
    desenho.append(criar('img', 'nuvem', { src: 'img/nuvem.svg', alt: '' }));
    const aviso = criar('p', '');
    aviso.textContent = 'Em breve';
    item.append(desenho, titulo, aviso);
    return item;
  }
  if (ilha.fases.includes(atual)) desenho.append(criar('img', 'aqui', { src: 'img/capivara-feliz.svg', alt: '' }));
  const fases = criar('div', 'fases');
  fases.append(...ilha.fases.map((f) => criarFase(f, estrelas, atual)));
  item.append(desenho, titulo, fases);
  return item;
}

export function mostrarMapa() {
  const estrelas = lerFases();
  const atual = faseAtual(estrelas);
  tela.querySelector('[data-ilhas]').replaceChildren(...ILHAS.map((i) => criarIlha(i, estrelas, atual)));
  const ganhas = Object.values(lerPalavras()).filter((p) => p.figurinha).length;
  tela.querySelector('[data-figurinhas]').textContent = `${ganhas}/${PALAVRAS.length}`;
  reagir(tela, 'oi', 'Para onde vamos hoje? Toque em um número!');
}
