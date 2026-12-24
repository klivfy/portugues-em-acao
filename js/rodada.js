// Uma rodada de qualquer jogo, sem tela: a fila de itens, os acertos e a volta dos erros.
import { marcarRevisao, marcarTreino } from './caminho.js';
import { diaDeHoje } from './dia.js';
import { sortearRodada } from './palavra.js';
import { registrarFase, registrarPalavra, registrarRodada } from './progresso.js';
import { estrelasDaRodada } from './trilha.js';

const VOLTAS = 2; // quantos itens errados voltam no fim da mesma rodada

// Escolhe o que treinar: primeiro o que a criança errou ou está na hora de rever, depois o
// que ela nunca viu, depois o resto. nomeDe diz qual palavra o item treina.
export function escolherItens(lista, quantas, nomeDe, palavras, hoje = diaDeHoje(), sortear = Math.random) {
  const ordem = (item) => {
    const p = palavras[nomeDe(item)];
    if (!p) return 10;
    return p.proxima <= hoje ? p.acertos : 20 + p.acertos;
  };
  const escolhidos = sortearRodada(lista, lista.length, sortear)
    .sort((a, b) => ordem(a) - ordem(b))
    .slice(0, quantas);
  return sortearRodada(escolhidos, quantas, sortear);
}

// treina = false: o jogo não pede leitura, então não conta para o domínio da palavra.
export function criarRodada({ jogo, itens, nomeDe, fase = null, treina = true }, memoria) {
  const fila = itens.map((item) => ({ item, revisao: false }));
  const novas = [];
  let numero = 0;
  let acertos = 0;
  let voltas = 0;
  return {
    get item() { return fila[numero].item; },
    get revisao() { return fila[numero].revisao; },
    get posicao() { return numero + 1; },
    get total() { return fila.length; },
    // Chame quando a criança acerta o item. semErro = acertou de primeira.
    concluir(semErro) {
      const { item, revisao } = fila[numero];
      if (treina && registrarPalavra(nomeDe(item), semErro, diaDeHoje(), memoria)) novas.push(nomeDe(item));
      if (revisao) return;
      if (semErro) acertos += 1;
      else if (voltas < VOLTAS) {
        voltas += 1;
        fila.push({ item, revisao: true });
      }
    },
    // Devolve false quando a rodada acabou.
    avancar() {
      numero += 1;
      return numero < fila.length;
    },
    terminar() {
      const estrelas = estrelasDaRodada(acertos, itens.length);
      registrarRodada(jogo, { acertos, total: itens.length }, memoria);
      if (fase?.treino) marcarTreino(diaDeHoje(), memoria);
      else if (fase?.revisao) marcarRevisao(diaDeHoje(), memoria);
      else if (fase) registrarFase(fase.id, estrelas, memoria);
      return { jogo, fase, estrelas, novas, nomes: itens.map(nomeDe).filter(Boolean) };
    },
  };
}
