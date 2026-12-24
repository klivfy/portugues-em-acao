// Ler junto: as três perguntas de cada texto, na área do adulto e no fim da leitura da criança.
import { acharTexto } from './biblioteca.js';
import { perguntasPara } from './junto.js';
import { encherLista } from './lista.js';

const tela = document.querySelector('[data-tela="junto"]');
const el = (nome) => tela.querySelector(`[data-junto="${nome}"]`);

export function criarPerguntas(id) {
  return perguntasPara(id).map(({ momento, pergunta }) => {
    const item = document.createElement('li');
    const quando = document.createElement('strong');
    quando.textContent = `${momento}: `;
    item.append(quando, pergunta);
    return item;
  });
}

function mostrarTexto() {
  const texto = acharTexto(el('escolha').value);
  el('titulo').textContent = texto.titulo;
  el('perguntas').replaceChildren(...criarPerguntas(texto.id));
  el('texto').textContent = texto.trechos.map(({ texto: escrito, quem }) => (quem ? `${quem}: ${escrito}` : escrito)).join('\n\n');
}

export function mostrarJunto() {
  if (!el('escolha').options.length) encherLista(el('escolha'));
  mostrarTexto();
}

el('escolha').addEventListener('change', mostrarTexto);
