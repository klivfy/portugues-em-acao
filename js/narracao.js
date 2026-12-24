// Narração com áudios gravados, em audio/ e historias/. Nada é enviado para fora do jogo.
import { velocidadeDaFala } from './leitura.js';
import { TEXTOS } from './textos.js';

const RAIZ = new URL('../', import.meta.url);
// Historinhas e textos da Biblioteca ficam em historias/, que só baixa quando a criança abre.
const DA_BIBLIOTECA = new Set(TEXTOS.flatMap((t) => [t.id, ...t.trechos.map((x) => x.audio)]));
export const pastaDe = (nome) => (/^historia-\d/.test(nome) || DA_BIBLIOTECA.has(nome) ? 'historias' : 'audio');
// As vozes gravadas em casa já chegam como endereço: blob:...
const deCasa = (nome) => nome.startsWith('blob:');
const endereco = (nome) => (deCasa(nome) ? nome : new URL(`${pastaDe(nome)}/${nome}.mp3`, RAIZ).href);
let tocador;
let vez = 0;
let encerrar = null;

// Baixa antes, para a fala sair na hora do toque.
export function preparar(...nomes) {
  for (const nome of nomes.filter(Boolean)) fetch(endereco(nome)).catch(() => {});
}

export function calar() {
  vez += 1;
  encerrar?.();
}

function tocar(nome) {
  // Um só elemento: o Safari só libera o som no elemento que tocou após um toque.
  tocador ??= new Audio();
  return new Promise((resolver, rejeitar) => {
    encerrar = () => {
      tocador.pause();
      resolver();
    };
    tocador.onended = resolver;
    // Vale a partir do próximo arquivo. A escolha do responsável é só para a voz da Bianca.
    tocador.defaultPlaybackRate = deCasa(nome) ? 1 : velocidadeDaFala();
    tocador.src = endereco(nome);
    tocador.play().catch(rejeitar);
  });
}

// Toca um áudio depois do outro. Devolve false se algum não pôde tocar. O nome pode ser uma
// promessa, quando o som ainda está saindo do depósito, ou null, quando falta gravar.
export async function falar(...nomes) {
  calar();
  const minha = vez;
  try {
    for (const nome of nomes.filter(Boolean)) {
      const pronto = typeof nome === 'string' ? nome : await nome;
      if (vez !== minha) break;
      await tocar(pronto);
    }
    return true;
  } catch {
    return vez !== minha; // interrompida de propósito não é falha
  }
}

// Toca um áudio e avisa, a cada quadro, em que segundo ele está.
export async function acompanhar(nome, aoAndar) {
  const tocando = falar(nome);
  let quadro;
  const passo = () => {
    aoAndar(tocador.currentTime);
    quadro = requestAnimationFrame(passo);
  };
  quadro = requestAnimationFrame(passo);
  const deuCerto = await tocando;
  cancelAnimationFrame(quadro);
  return deuCerto;
}
