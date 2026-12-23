// Bianca, a capivara: mostra o recado no balão e reage ao que a criança faz.
const PULO = [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }];
const BALANCO = [{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '0deg' }];
const CORES = ['var(--amarelo)', 'var(--coral)', 'var(--verde)', 'var(--tinta)'];

const menosMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function encerrarFesta() {
  document.querySelector('.festa')?.remove();
}

// humor: 'oi', 'feliz' ou 'pensa'
export function reagir(tela, humor, recado) {
  const imagem = tela.querySelector('.capivara img');
  imagem.src = `img/capivara-${humor}.svg`;
  tela.querySelector('.balao').textContent = recado;
  if (humor === 'oi') encerrarFesta(); // começou outra rodada
  if (humor === 'oi' || menosMovimento()) return;
  imagem.animate(humor === 'feliz' ? PULO : BALANCO, { duration: 420, easing: 'ease-out' });
}

// Blocos coloridos caindo, no fim da rodada.
export function festejar() {
  if (menosMovimento()) return;
  const festa = document.createElement('div');
  festa.className = 'festa';
  festa.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 28; i++) {
    const bloco = document.createElement('i');
    bloco.style.left = `${Math.random() * 100}%`;
    bloco.style.background = CORES[i % CORES.length];
    bloco.style.animationDelay = `${Math.random() * 0.8}s`;
    festa.append(bloco);
  }
  document.body.append(festa);
  setTimeout(() => festa.remove(), 3200);
}
