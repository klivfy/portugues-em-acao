// O primeiro uso: o responsável informa a idade da criança. Ela fica no perfil do jogador, só
// neste aparelho, e serve para sugerir por onde começar.
import { IDADES, guardarIdade, idadeDe, lerJogadores } from './jogadores.js';
import { reagir } from './mascote.js';
import { criarPortao } from './portao.js';

const tela = document.querySelector('[data-tela="perfil"]');
const el = (nome) => tela.querySelector(`[data-perfil="${nome}"]`);
const portao = criarPortao({ pergunta: el('conta'), resposta: el('resposta'), recado: el('recado') });
let escolhida;

export const faltaIdade = () => idadeDe(lerJogadores().atual) === null;

export function mostrarPerfil() {
  escolhida = null;
  el('idades').replaceChildren(
    ...IDADES.map((idade) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.textContent = idade;
      botao.setAttribute('aria-label', `${idade} anos`);
      botao.setAttribute('aria-pressed', false);
      botao.addEventListener('click', () => {
        escolhida = idade;
        for (const outro of el('idades').children) outro.setAttribute('aria-pressed', outro === botao);
        el('recado').textContent = '';
      });
      return botao;
    }),
  );
  portao.trocar();
  reagir(tela, 'oi', 'Chame um adulto para começar!');
}

el('formulario').addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!escolhida) {
    el('recado').textContent = 'Toque na idade da criança.';
    return;
  }
  if (!portao.conferir()) return;
  guardarIdade(lerJogadores().atual, escolhida);
  // O endereço não mudou: abre a tela que a criança tinha pedido.
  window.dispatchEvent(new Event('hashchange'));
});
