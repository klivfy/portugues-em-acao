// O portão dos adultos: uma conta que a maioria das crianças até 10 anos não faz de cabeça.
export function criarPortao({ pergunta, resposta, recado }) {
  let conta;
  const trocar = () => {
    const a = 12 + Math.floor(Math.random() * 8);
    const b = 4 + Math.floor(Math.random() * 4);
    conta = a * b;
    pergunta.textContent = `Quanto é ${a} × ${b}?`;
    resposta.value = '';
    recado.textContent = '';
  };
  return {
    trocar,
    // Errou: vem outra conta.
    conferir() {
      if (Number(resposta.value) === conta) return true;
      trocar();
      recado.textContent = 'Não é esse o resultado. Tente esta outra conta.';
      resposta.focus();
      return false;
    },
  };
}
