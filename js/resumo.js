// Mostra o progresso: estrelas para a criança e um resumo para os responsáveis.
import { PALAVRAS } from './conteudo.js';
import { JOGOS, apagar, ler, lerPalavras } from './progresso.js';

const NOMES = {
  cacar: 'Caça ao som',
  tracar: 'Trace a letra',
  montar: 'Monte a palavra',
  trocar: 'Troca-sílaba',
  ditar: 'Ditado mágico',
  ler: 'Leia e escolha',
  completar: 'Complete a frase',
};
const lista = document.querySelector('[data-progresso]');
const botao = document.querySelector('[data-apagar]');

export function mostrarEstrelas() {
  const tudo = ler();
  for (const jogo of JOGOS) {
    const { rodadas } = tudo[jogo];
    const lugar = document.querySelector(`[data-estrelas="${jogo}"]`);
    // Uma estrela por rodada terminada; depois de cinco, um número.
    lugar.textContent = rodadas > 5 ? `⭐ × ${rodadas}` : '⭐'.repeat(rodadas);
    lugar.setAttribute('aria-label', rodadas === 1 ? '1 estrela' : `${rodadas} estrelas`);
  }
}

function figurinhas() {
  const item = document.createElement('li');
  const ganhas = Object.values(lerPalavras()).filter((p) => p.figurinha).length;
  item.textContent = `Figurinhas no álbum: ${ganhas} de ${PALAVRAS.length}.`;
  return item;
}

export function mostrarResumo() {
  const tudo = ler();
  lista.replaceChildren(
    ...JOGOS.map((jogo) => {
      const { rodadas, acertos, total } = tudo[jogo];
      const item = document.createElement('li');
      item.textContent = rodadas
        ? `${NOMES[jogo]}: ${rodadas} ${rodadas === 1 ? 'rodada' : 'rodadas'}, ${acertos} de ${total} certas de primeira.`
        : `${NOMES[jogo]}: ainda não jogado.`;
      return item;
    }),
    figurinhas(),
  );
  botao.textContent = 'Apagar progresso';
}

// Dois toques, para não apagar sem querer.
botao.addEventListener('click', () => {
  if (botao.textContent === 'Apagar progresso') {
    botao.textContent = 'Tocar de novo para apagar';
    return;
  }
  apagar();
  mostrarResumo();
});
