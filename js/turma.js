// Quem está jogando: a escolha do bichinho na tela inicial.
import { acharPalavraPorAudio } from './conteudo.js';
import { escolherJogador, lerJogadores } from './jogadores.js';
import { aplicarLeitura } from './leitura.js';
import { falar } from './narracao.js';
import { reagir } from './mascote.js';

const inicio = document.querySelector('[data-tela="inicio"]');
const lugar = inicio.querySelector('[data-turma]');
const CONVITE = 'Oi! Eu sou a Bianca. Toque nos blocos para ouvir. Depois, vamos brincar!';

export const nomeDoBicho = (bicho) => acharPalavraPorAudio(bicho).palavra.toLowerCase();

export function criarBicho(bicho, marcado) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'bicho';
  botao.setAttribute('aria-label', nomeDoBicho(bicho));
  if (marcado !== undefined) botao.setAttribute('aria-pressed', marcado);
  const imagem = document.createElement('img');
  imagem.src = `img/fig-${bicho}.svg`;
  imagem.alt = '';
  botao.append(imagem);
  return botao;
}

export function mostrarTurma() {
  const { lista, atual } = lerJogadores();
  const varios = lista.length > 1;
  lugar.hidden = !varios;
  inicio.classList.toggle('com-turma', varios);
  inicio.querySelector('.capivara').dataset.falar = varios ? 'quem-joga' : 'instrucao-inicio';
  inicio.querySelector('.balao').textContent = varios ? 'Quem vai jogar? Toque no seu bichinho!' : CONVITE;
  if (!varios) return;
  lugar.replaceChildren(
    ...lista.map(({ vaga, bicho }) => {
      const botao = criarBicho(bicho, vaga === atual);
      botao.addEventListener('click', () => {
        escolherJogador(vaga);
        aplicarLeitura();
        document.dispatchEvent(new Event('trocou-jogador'));
        for (const outro of lugar.children) outro.setAttribute('aria-pressed', outro === botao);
        reagir(inicio, 'feliz', `Agora é a vez do ${nomeDoBicho(bicho)}!`);
        falar(bicho);
      });
      return botao;
    }),
  );
}
