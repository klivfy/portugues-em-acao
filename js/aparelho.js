// Imprimir e guardar ou abrir arquivos. O navegador embutido do Android não faz isso, então o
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
