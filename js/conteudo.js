// Conteúdo de "Monte a palavra". Para acrescentar uma palavra, basta uma linha.
export const PALAVRAS = [
  ['BO-LA', '⚽'], ['GA-TO', '🐱'], ['PA-TO', '🦆'], ['CA-SA', '🏠'], ['SA-PO', '🐸'],
  ['BO-LO', '🎂'], ['VA-CA', '🐄'], ['LU-A', '🌙'], ['U-VA', '🍇'], ['O-VO', '🥚'],
  ['DA-DO', '🎲'], ['SI-NO', '🔔'], ['FO-GO', '🔥'], ['LO-BO', '🐺'], ['CA-MA', '🛏️'],
  ['MA-CA-CO', '🐒'], ['BA-NA-NA', '🍌'], ['TO-MA-TE', '🍅'], ['CA-VA-LO', '🐴'],
  ['JA-CA-RÉ', '🐊'], ['PI-PO-CA', '🍿'], ['SA-PA-TO', '👞'],
].map(([divisao, figura]) => {
  const silabas = divisao.split('-');
  return { palavra: silabas.join(''), silabas, figura };
});
