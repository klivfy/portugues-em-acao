// Livrinhos de dobrar: uma historinha em oito páginas, em uma folha A4 só, sem cola nem grampo.
// daCrianca: o livro é dela (js/autor.js), e a capa pede o nome de quem escreveu.
//
// A folha em pé, com o número da página em cada pedaço. Os textos da coluna da esquerda sobem
// virados para a linha do meio, e os da direita também. O corte é na linha do meio, só nos
// quatro pedaços do centro. Se mudar um número, dobre uma folha de verdade para conferir.
export const FOLHA = [[8, 7], [1, 6], [2, 5], [3, 4]];

export const paginasDoLivrinho = ({ titulo, paginas, capa, daCrianca = false }) => [
  { tipo: 'capa', titulo, pagina: paginas[capa], daCrianca },
  ...paginas.map((pagina) => ({ tipo: 'historia', pagina })),
  { tipo: 'desenho' },
  { tipo: 'final' },
];

const CONTORNO = '#1f3c88';
const PAPEL = /d="M0 0h300v200H0z"/; // o retângulo que cobre o fundo inteiro
const GROSSO = 10; // traço grosso é pintura, como o braço da Bianca, e não contorno

// Troca as cores de um desenho do jogo por branco e deixa só o contorno. Nos fundos, os morros
// e as nuvens não têm contorno na tela e ganham um aqui.
export function paraColorir(svg, { fundo = false } = {}) {
  return svg.replace(/<(?:path|circle|ellipse|rect|polygon|polyline|line)\b[^>]*>/g, (forma) => {
    const grosso = Number(/stroke-width="([\d.]+)"/.exec(forma)?.[1] ?? 0) >= GROSSO;
    const ganhaContorno = fundo && !PAPEL.test(forma) && !forma.includes(`fill="${CONTORNO}"`);
    return forma
      .replace(/fill="([^"]+)"/, (tudo, cor) => (cor === 'none' || cor === CONTORNO ? tudo : 'fill="#fff"'))
      .replace(/stroke="([^"]+)"/, (tudo, cor) => {
        if (cor === 'none') return ganhaContorno ? `stroke="${CONTORNO}"` : tudo;
        return cor === CONTORNO || !grosso ? `stroke="${CONTORNO}"` : 'stroke="#fff"';
      });
  });
}
