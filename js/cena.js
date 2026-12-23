// Desenha uma página das historinhas: o fundo e as figuras no lugar.
const daTela = (nome) => `img/${nome}.svg`;

function criarDesenho([nome, esquerda, base, largura, efeito], endereco) {
  const imagem = document.createElement('img');
  imagem.src = endereco(nome);
  imagem.alt = '';
  imagem.className = efeito ?? '';
  imagem.style.cssText = `left:${esquerda}%;bottom:${base}%;width:${largura}%`;
  return imagem;
}

// endereco: de onde vem cada desenho; o livrinho de dobrar usa a versão para colorir.
export function pintarCena(quadro, { fundo, cena }, endereco = daTela) {
  quadro.style.backgroundImage = `url("${endereco(`fundo-${fundo}`)}")`;
  quadro.replaceChildren(...cena.map((desenho) => criarDesenho(desenho, endereco)));
}

// marca: 'span' dentro de botões, 'div' no resto.
export function criarCena(pagina, marca = 'div', endereco = daTela) {
  const quadro = document.createElement(marca);
  quadro.className = 'cena';
  pintarCena(quadro, pagina, endereco);
  return quadro;
}
