export const TELAS = ['inicio', 'mapa', 'album', 'jogos', 'cacar', 'montar', 'trocar', 'ler', 'completar', 'responsaveis'];

export function telaDoHash(hash) {
  const nome = hash.replace('#', '');
  return TELAS.includes(nome) ? nome : 'inicio';
}
