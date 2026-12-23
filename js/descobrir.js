// Tela "Palavras do Brasil": como a mesma coisa muda de nome de um lugar para outro e de onde vêm
// algumas palavras. Não há resposta certa: todo jeito de falar aqui é português do Brasil.
import { JEITOS, LINGUAS, ORIGENS } from './brasil.js';
import { reagir } from './mascote.js';

const tela = document.querySelector('[data-tela="palavras"]');
const el = (nome) => tela.querySelector(`[data-palavras="${nome}"]`);
const PARTES = {
  jeitos: { nome: 'Jeitos de falar', recado: 'Como se fala na sua casa?', montar: montarJeitos },
  origens: { nome: 'De onde vem?', recado: 'Toda palavra tem uma história!', montar: montarOrigens },
};

export function mostrarPalavras() {
  abrirParte('jeitos');
}

function abrirParte(qual) {
  el('partes').replaceChildren(
    ...Object.entries(PARTES).map(([id, { nome }]) => {
      const botao = criar('button', '', nome);
      botao.type = 'button';
      botao.setAttribute('aria-pressed', id === qual);
      botao.addEventListener('click', () => {
        abrirParte(id);
        el('partes').querySelector('[aria-pressed="true"]').focus();
      });
      return botao;
    }),
  );
  el('lista').replaceChildren(...PARTES[qual].montar());
  reagir(tela, 'oi', PARTES[qual].recado);
}

function criar(marca, classe, ...filhos) {
  const novo = document.createElement(marca);
  novo.className = classe;
  novo.append(...filhos);
  return novo;
}

function criarFigura(endereco) {
  const imagem = criar('img', '');
  imagem.src = endereco;
  imagem.alt = '';
  return imagem;
}

// Uma figurinha que abre no lugar. Só uma fica aberta por vez.
function criarDescoberta(figura, nome, segredo) {
  const botao = criar('button', 'figurinha', criarFigura(figura), criar('span', '', nome));
  botao.type = 'button';
  botao.setAttribute('aria-expanded', false);
  const lugar = criar('li', '', botao, segredo);
  segredo.hidden = true;
  botao.addEventListener('click', () => {
    const abrir = segredo.hidden;
    for (const outro of el('lista').querySelectorAll('li.aberta')) mostrarSegredo(outro, false);
    mostrarSegredo(lugar, abrir);
    if (abrir) lugar.scrollIntoView({ block: lugar.offsetHeight < innerHeight / 2 ? 'nearest' : 'start' });
  });
  return lugar;
}

function mostrarSegredo(lugar, abrir) {
  lugar.classList.toggle('aberta', abrir);
  lugar.firstElementChild.setAttribute('aria-expanded', abrir);
  lugar.lastElementChild.hidden = !abrir;
}

function montarJeitos() {
  return [
    criar('ul', 'album descobertas', ...JEITOS.map(({ figura, coisa, nomes }) => criarDescoberta(figura, coisa, criarNomes(nomes)))),
  ];
}

function criarNomes(nomes) {
  return criar(
    'div',
    'segredo',
    criar('p', '', 'Que nome você usa? Toque nele!'),
    ...nomes.map(({ nome, onde }) => {
      const botao = criar('button', 'jeito', criar('strong', '', nome), criar('small', '', onde));
      botao.type = 'button';
      botao.setAttribute('aria-pressed', false);
      botao.addEventListener('click', () => {
        for (const outro of botao.parentElement.querySelectorAll('.jeito')) outro.setAttribute('aria-pressed', outro === botao);
        const [outro] = nomes.filter((n) => n.nome !== nome);
        reagir(tela, 'feliz', `Você fala ${nome}, e tem gente que fala ${outro.nome}. Os dois nomes valem!`);
      });
      return botao;
    }),
  );
}

function montarOrigens() {
  return LINGUAS.flatMap(({ id, nome, nota }) => [
    criar('h2', '', nome),
    criar('p', '', nota),
    criar(
      'ul',
      'album descobertas',
      ...ORIGENS.filter((o) => o.lingua === id).map(({ palavra, figura, antes, frase }) =>
        criarDescoberta(
          figura,
          palavra,
          criar('div', 'segredo', criar('p', '', 'Antes, era ', criar('strong', '', antes), '.'), criar('p', '', frase)),
        ),
      ),
    ),
  ]);
}
