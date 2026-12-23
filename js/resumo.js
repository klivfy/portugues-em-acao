// Mostra o progresso: estrelas para a criança e um resumo para os responsáveis.
import { JOGOS, apagar, ler } from './progresso.js';

const NOMES = { montar: 'Monte a palavra', ler: 'Leia e escolha', completar: 'Complete a frase' };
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
