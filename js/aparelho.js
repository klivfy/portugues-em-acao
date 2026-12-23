// Imprimir, guardar ou abrir arquivos e manter a tela acesa. O navegador embutido do Android não faz isso, então o
// app empresta o objeto "aparelho" (android/.../JogoActivity.kt). Nos outros lugares, vale o
// que o navegador já tem.
const doApp = () => globalThis.aparelho;

export function imprimir() {
  if (doApp()) doApp().imprimir();
  else window.print();
}

export function guardarArquivo(nome, texto) {
  if (doApp()) {
    doApp().guardar(nome, texto);
    return;
  }
  const endereco = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = endereco;
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(endereco), 10000);
}

// Chama aoAbrir com o texto do arquivo que o adulto escolher. Se ele desistir, não chama.
export function abrirArquivo(aoAbrir) {
  if (doApp()) {
    window.addEventListener('arquivo-aberto', (evento) => aoAbrir(evento.detail), { once: true });
    doApp().abrir();
    return;
  }
  const campo = document.createElement('input');
  campo.type = 'file';
  campo.accept = '.json,application/json';
  campo.addEventListener('change', async () => aoAbrir(await campo.files[0].text()));
  campo.click();
}

// A Hora do livro e a Rádio da Bianca precisam da tela acesa para a Bianca poder falar.
let acesa = false;
let trava = null;

export async function manterAcesa() {
  acesa = true;
  doApp()?.manterTela(true);
  try {
    const nova = await navigator.wakeLock.request('screen');
    if (acesa && (!trava || trava.released)) trava = nova;
    else nova.release();
  } catch {
    // o navegador não deixa ou não sabe: o resto funciona do mesmo jeito
  }
}

export function soltarTela() {
  if (acesa) doApp()?.manterTela(false);
  acesa = false;
  trava?.release().catch(() => {});
  trava = null;
}

// O sistema solta a trava quando a criança sai do jogo; na volta, prende de novo.
globalThis.document?.addEventListener('visibilitychange', () => {
  if (!document.hidden && acesa) manterAcesa();
});
