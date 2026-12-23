// Na área dos responsáveis: como a criança lê melhor e a cópia do progresso.
import { abrirArquivo, guardarArquivo } from './aparelho.js';
import { abrirCopia, fazerCopia, usarCopia } from './copia.js';
import { memoriaDe } from './jogadores.js';
import { PREFERENCIAS, aplicarLeitura, guardarLeitura, lerLeitura } from './leitura.js';

const tela = document.querySelector('[data-tela="responsaveis"]');
const el = (nome) => tela.querySelector(`[data-adulto="${nome}"]`);

export function mostrarLeitura(vaga) {
  const memoria = memoriaDe(vaga);
  const escolhas = lerLeitura(memoria);
  el('leitura').replaceChildren(
    ...PREFERENCIAS.map(({ id, nome, opcoes }) => {
      const titulo = document.createElement('p');
      titulo.id = `leitura-${id}`;
      titulo.textContent = nome;
      const grupo = document.createElement('div');
      grupo.className = 'limites';
      grupo.setAttribute('role', 'group');
      grupo.setAttribute('aria-labelledby', titulo.id);
      grupo.append(
        ...opcoes.map(({ valor, nome: texto }) => {
          const botao = document.createElement('button');
          botao.type = 'button';
          botao.textContent = texto;
          botao.setAttribute('aria-pressed', valor === escolhas[id]);
          botao.addEventListener('click', () => {
            guardarLeitura(id, valor, memoria);
            aplicarLeitura();
            for (const outro of grupo.children) outro.setAttribute('aria-pressed', outro === botao);
          });
          return botao;
        }),
      );
      return [titulo, grupo];
    }).flat(),
  );
}

// ---- levar o progresso para outro aparelho

let aberta = null; // a cópia lida, à espera da confirmação

function avisar(recado, podeUsar = false) {
  el('copia-recado').textContent = recado;
  el('copia-usar').hidden = !podeUsar;
}

export function mostrarCopia() {
  aberta = null;
  avisar('');
}

el('copia-guardar').addEventListener('click', () => {
  // Pede ao navegador para não limpar o progresso quando faltar espaço.
  navigator.storage?.persist?.().catch(() => {});
  guardarArquivo('progresso-portugues-em-acao.json', fazerCopia());
  avisar('Escolha onde guardar. Depois, leve o arquivo para o outro aparelho.');
});

el('copia-abrir').addEventListener('click', () => {
  mostrarCopia();
  abrirArquivo((texto) => {
    aberta = abrirCopia(texto);
    if (aberta) avisar('Cópia encontrada. Ela vai ocupar o lugar de todo o progresso deste aparelho.', true);
    else avisar('Este arquivo não é uma cópia do progresso do jogo.');
  });
});

el('copia-usar').addEventListener('click', () => {
  const deuCerto = usarCopia(aberta);
  aplicarLeitura();
  tela.dispatchEvent(new Event('copia-usada')); // o painel mostra os jogadores da cópia
  avisar(deuCerto ? 'Pronto! O progresso da cópia já está aqui.' : 'Não coube neste aparelho. Nada mudou.');
});
