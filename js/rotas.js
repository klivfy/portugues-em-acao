export const TELAS = ['inicio', 'mapa', 'album', 'jogos', 'cacar', 'tracar', 'montar', 'trocar', 'ditar', 'ler', 'completar', 'historia', 'voz', 'livro', 'missao', 'estante', 'livrinho', 'pausa', 'responsaveis', 'folhas'];

export function telaDoHash(hash) {
  const nome = hash.replace('#', '');
  return TELAS.includes(nome) ? nome : 'inicio';
}
