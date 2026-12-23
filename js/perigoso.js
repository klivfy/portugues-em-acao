// Um botão para apagar que pede dois toques, para ninguém apagar sem querer.
export function criarPerigoso(texto, confirmar, acao) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = texto;
  botao.addEventListener('click', () => {
    if (botao.textContent === texto) botao.textContent = confirmar;
    else acao();
  });
  return botao;
}
