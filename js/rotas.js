export const TELAS = ['inicio', 'jogos', 'montar', 'responsaveis'];

export function telaDoHash(hash) {
  const nome = hash.replace('#', '');
  return TELAS.includes(nome) ? nome : 'inicio';
}
