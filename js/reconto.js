// "Conta pra mim", sem tela: em que momento a criança virou cada cena enquanto contava. Ao se
// ouvir, os desenhos acompanham a voz dela.
export const LIMITE = 120000; // milissegundos: dá para contar com calma

// Cada marca é [segundo, cena].
export const marcar = (marcas, segundo, cena) => [...marcas, [segundo, cena]];

export function paginaEm(marcas, segundo) {
  return (marcas.findLast(([quando]) => quando <= segundo) ?? marcas[0])[1];
}

export function conviteDa(pagina, total) {
  if (pagina === 0) return 'Como começa a história?';
  return pagina === total - 1 ? 'E como ela termina?' : 'E depois, o que aconteceu?';
}
