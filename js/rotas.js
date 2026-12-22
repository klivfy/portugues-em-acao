export const TELAS = ['inicio', 'jogos', 'responsaveis'];

export function telaDoHash(hash) {
  const nome = hash.replace('#', '');
  return TELAS.includes(nome) ? nome : 'inicio';
}
