export const TELAS = ['inicio', 'mapa', 'album', 'jogos', 'cacar', 'tracar', 'montar', 'trocar', 'ditar', 'ler', 'completar', 'historia', 'ponto', 'dupla', 'recontar', 'voz', 'biblioteca', 'palavras', 'radio', 'sondagem', 'treino', 'livro', 'missao', 'estante', 'livrinho', 'pausa', 'responsaveis', 'folhas', 'familia'];

export function telaDoHash(hash) {
  const nome = hash.replace('#', '');
  return TELAS.includes(nome) ? nome : 'inicio';
}
