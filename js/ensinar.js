// Tela do Kit do professor: escolher uma ficha, ver as habilidades da BNCC e imprimir.
import { imprimir } from './aparelho.js';
import { BNCC, FICHAS } from './professor.js';

const tela = document.querySelector('[data-tela="professor"]');
const el = (nome) => tela.querySelector(`[data-professor="${nome}"]`);

el('escolha').append(...FICHAS.map(({ id, titulo, anos }) => new Option(`${titulo} (${anos})`, id)));

function criar(marca, ...filhos) {
  const novo = document.createElement(marca);
  novo.append(...filhos);
  return novo;
}

const lista = (marca, itens) => criar(marca, ...itens.map((item) => criar('li', ...[item].flat())));

function mostrarFicha() {
  const { titulo, anos, habilidades, material, passos, observar, tela: lugar } = FICHAS.find((f) => f.id === el('escolha').value);
  el('abrir').href = `#${lugar}`;
  el('ficha').replaceChildren(
    criar('h2', titulo),
    criar('p', criar('strong', 'Para: '), `${anos} do Ensino Fundamental`),
    criar('p', criar('strong', 'Material: '), material),
    criar('h3', 'Passo a passo'),
    lista('ol', passos),
    criar('p', criar('strong', 'O que observar: '), observar),
    criar('h3', 'Habilidades da BNCC'),
    lista('ul', habilidades.map((codigo) => [criar('strong', `${codigo}: `), BNCC[codigo]])),
    criar('p', criar('small', 'Português em Ação, Kit do professor')),
  );
}

export function mostrarProfessor() {
  mostrarFicha();
}

el('escolha').addEventListener('change', mostrarFicha);
el('imprimir').addEventListener('click', imprimir);
