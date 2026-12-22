// Narração com áudios gravados, em audio/. Nada é enviado para fora do jogo.
const PASTA = new URL('../audio/', import.meta.url);
const endereco = (nome) => new URL(`${nome}.mp3`, PASTA).href;
let tocador;
let vez = 0;
let encerrar = null;

// Baixa antes, para a fala sair na hora do toque.
export function preparar(...nomes) {
  for (const nome of nomes) fetch(endereco(nome)).catch(() => {});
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
    tocador.src = endereco(nome);
    tocador.play().catch(rejeitar);
  });
}

// Toca um áudio depois do outro. Devolve false se algum não pôde tocar.
export async function falar(...nomes) {
  calar();
  const minha = vez;
  try {
    for (const nome of nomes) {
      if (vez !== minha) break;
      await tocar(nome);
    }
    return true;
  } catch {
    return vez !== minha; // interrompida de propósito não é falha
  }
}
