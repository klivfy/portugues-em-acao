// Tela da Formatura do leitor: o diploma e a despedida da Bianca, que aponta para os livros.
import { imprimir } from './aparelho.js';
import { dataDoDia } from './dia.js';
import { lerFormatura } from './formatura.js';
import { festejar, reagir } from './mascote.js';

const tela = document.querySelector('[data-tela="formatura"]');

export function mostrarFormatura() {
  tela.querySelector('[data-formatura="dia"]').textContent = dataDoDia(lerFormatura());
  reagir(tela, 'feliz', 'Agora o caminho é nos livros. Boa viagem!');
  festejar();
}

tela.querySelector('[data-formatura="imprimir"]').addEventListener('click', imprimir);
