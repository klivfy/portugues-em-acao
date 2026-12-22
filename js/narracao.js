// Só vozes do próprio aparelho: vozes remotas enviam o texto a um servidor.
export function escolherVoz(vozes) {
  return vozes.find((v) => v.localService && v.lang.replace('_', '-') === 'pt-BR') ?? null;
}

export function falar(texto, sintese = globalThis.speechSynthesis) {
  const voz = sintese && escolherVoz(sintese.getVoices());
  if (!voz) return false;
  const fala = new SpeechSynthesisUtterance(texto);
  fala.voice = voz;
  fala.lang = 'pt-BR';
  fala.rate = 0.85;
  sintese.cancel();
  sintese.speak(fala);
  return true;
}
