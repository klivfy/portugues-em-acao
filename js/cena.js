// Desenha uma página das historinhas: o fundo e as figuras no lugar.
function criarDesenho([nome, esquerda, base, largura, efeito]) {
  const imagem = document.createElement('img');
  imagem.src = `img/${nome}.svg`;
  imagem.alt = '';
  imagem.className = efeito ?? '';
  imagem.style.cssText = `left:${esquerda}%;bottom:${base}%;width:${largura}%`;
  return imagem;
}

export function pintarCena(quadro, { fundo, cena }) {
  quadro.style.backgroundImage = `url("img/fundo-${fundo}.svg")`;
  quadro.replaceChildren(...cena.map(criarDesenho));
}

// marca: 'span' dentro de botões, 'div' no resto.
export function criarCena(pagina, marca = 'div') {
  const quadro = document.createElement(marca);
  quadro.className = 'cena';
  pintarCena(quadro, pagina);
  return quadro;
}
