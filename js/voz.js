// Tela de "Fale comigo": ler a frase em voz alta, gravar e se ouvir. O jogo não dá nota: a
// criança compara a própria leitura com a da Bianca.
import { conhecidas } from './conteudo.js';
import { mostrarFim } from './fim.js';
import { fraseDe } from './frases.js';
import { descartarGravacao, gravar, pararGravacao, vozLigada } from './gravador.js';
import { reagir } from './mascote.js';
import { calar, falar, preparar } from './narracao.js';
import { sortearRodada } from './palavra.js';
import { lerPalavras } from './progresso.js';
import { criarRodada } from './rodada.js';
import { tocarEfeito } from './sons.js';

const POR_RODADA = 3;
const tela = document.querySelector('[data-tela="voz"]');
const el = (nome) => tela.querySelector(`[data-voz="${nome}"]`);
const tocador = new Audio();

let rodada;
let gravando = false;

export function iniciarVoz() {
  const ligada = vozLigada();
  el('jogo').hidden = !ligada;
  el('desligada').hidden = ligada;
  tela.querySelector('.capivara').dataset.falar = ligada ? 'instrucao-voz' : 'voz-adulto';
  if (!ligada) {
    reagir(tela, 'oi', 'Este jogo usa o microfone. Chame um adulto para ligar!');
    return;
  }
  // Só frases que a Bianca também lê, para a criança comparar.
  const itens = sortearRodada(conhecidas(lerPalavras()).filter((p) => fraseDe(p).audio), POR_RODADA);
  rodada = criarRodada({ jogo: 'voz', itens, nomeDe: (p) => p.audio, treina: false });
  abrirFrase();
}

function esquecer() {
  descartarGravacao();
  tocador.pause();
  if (tocador.src) URL.revokeObjectURL(tocador.src);
  tocador.removeAttribute('src');
  mostrarGravando(false);
}

export function pararVoz() {
  if (tocador.src || gravando) esquecer();
  else descartarGravacao();
}

function abrirFrase() {
  esquecer();
  const { item } = rodada;
  const { audio, frase } = fraseDe(item);
  el('contador').textContent = `Frase ${rodada.posicao} de ${rodada.total}`;
  el('figura').src = item.figura;
  el('frase').textContent = frase;
  el('depois').hidden = true;
  el('proxima').hidden = true;
  preparar(audio);
  reagir(tela, 'oi', 'Toque em Gravar e leia a frase em voz alta!');
}

function mostrarGravando(sim) {
  gravando = sim;
  el('gravar').classList.toggle('gravando', sim);
  el('gravar').textContent = sim ? 'Parar' : tocador.src ? 'Gravar de novo' : 'Gravar';
}

el('gravar').addEventListener('click', async () => {
  if (gravando) {
    pararGravacao();
    return;
  }
  calar(); // a voz da Bianca não entra na gravação
  esquecer();
  el('depois').hidden = true;
  el('proxima').hidden = true;
  el('gravar').disabled = true; // enquanto o aparelho pede a permissão
  try {
    const som = await gravar(() => {
      el('gravar').disabled = false;
      mostrarGravando(true);
      reagir(tela, 'oi', 'Estou ouvindo! Leia e depois toque em Parar.');
    });
    if (!som) return;
    tocador.src = URL.createObjectURL(som);
    mostrarGravando(false);
    el('depois').hidden = false;
    el('proxima').hidden = false;
    tocarEfeito('acerto');
    reagir(tela, 'feliz', 'Você leu! Agora ouça a sua voz e a minha.');
    el('minha').focus();
  } catch {
    mostrarGravando(false);
    reagir(tela, 'pensa', 'Não consegui usar o microfone. Chame um adulto!');
    falar('voz-falhou');
  } finally {
    el('gravar').disabled = false;
  }
});

el('minha').addEventListener('click', () => {
  calar();
  tocador.currentTime = 0;
  tocador.play().catch(() => {});
});

el('bianca').addEventListener('click', async () => {
  tocador.pause();
  document.querySelector('#aviso-voz').hidden = await falar(fraseDe(rodada.item).audio);
});

el('proxima').addEventListener('click', () => {
  calar();
  rodada.concluir(true);
  if (rodada.avancar()) {
    abrirFrase();
    el('gravar').focus();
    return;
  }
  esquecer();
  mostrarFim(rodada.terminar());
});

// Ninguém grava com o jogo fora da vista.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pararGravacao();
});
