export const TELAS = ['inicio', 'mapa', 'album', 'jogos', 'cacar', 'tracar', 'montar', 'trocar', 'ditar', 'ler', 'completar', 'historia', 'ponto', 'dupla', 'recontar', 'voz', 'biblioteca', 'palavras', 'radio', 'sondagem', 'treino', 'rever', 'livro', 'missao', 'estante', 'livrinho', 'pausa', 'responsaveis', 'folhas', 'familia', 'autor', 'bilhetes', 'formatura', 'junto', 'professor', 'projetor'];

export function telaDoHash(hash) {
  const nome = hash.replace('#', '');
  return TELAS.includes(nome) ? nome : 'inicio';
}
