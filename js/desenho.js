// Desenha a letra para traçar, na tela e no papel.
import { pontosDe } from './letras.js';

export function criarSvg(marca, atributos = {}) {
  const novo = document.createElementNS('http://www.w3.org/2000/svg', marca);
  for (const [nome, valor] of Object.entries(atributos)) novo.setAttribute(nome, valor);
  return novo;
}

// Bolinha com o número do traço e uma seta para o lado em que ele anda.
export function criarInicio(pontos, numero, comeco = 0) {
  const [x, y] = pontos[comeco];
  const [a, b] = pontos[Math.min(comeco + 9, pontos.length - 1)];
  const angulo = (Math.atan2(b - y, a - x) * 180) / Math.PI;
  const grupo = criarSvg('g', { class: 'inicio-do-traco', transform: `translate(${x} ${y})` });
  grupo.append(
    criarSvg('path', { d: 'M8 -5 L17 0 L8 5 Z', transform: `rotate(${angulo})` }),
    criarSvg('circle', { r: 6.5 }),
  );
  const texto = criarSvg('text', { 'text-anchor': 'middle', y: 3 });
  texto.textContent = numero;
  grupo.append(texto);
  return grupo;
}

// inicios: mostra onde cada traço começa.
export function criarLetra({ tracos, minuscula }, { inicios = false } = {}) {
  const svg = criarSvg('svg', { viewBox: '-4 0 108 122', class: 'letra' });
  // Sem as linhas do caderno, não dá para ver que o p desce e o b sobe.
  if (minuscula) svg.append(...[42, 86].map((y) => criarSvg('path', { d: `M0 ${y} L100 ${y}`, class: 'pauta' })));
  svg.append(
    ...tracos.map((d) => criarSvg('path', { d, class: 'trilho' })),
    ...tracos.map((d) => criarSvg('path', { d, class: 'pontilhado' })),
  );
  if (inicios) {
    // Traços que saem do mesmo lugar: a bolinha do segundo desce um pouco pelo caminho.
    const usados = [];
    tracos.forEach((d, i) => {
      const pontos = pontosDe(d);
      let onde = 0;
      while (onde < pontos.length - 10 && usados.some(([x, y]) => Math.hypot(pontos[onde][0] - x, pontos[onde][1] - y) < 15)) onde += 1;
      usados.push(pontos[onde]);
      svg.append(criarInicio(pontos, i + 1, onde));
    });
  }
  return svg;
}
