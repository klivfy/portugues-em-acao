// Até quatro crianças no mesmo aparelho, cada uma com um bichinho e o seu progresso.
// O jogo não pergunta nome; a idade, quem informa é o responsável. A vaga 1 usa as chaves de sempre, então quem já jogava não perde
// nada; as outras vagas usam as mesmas chaves com um número no fim.
import { diaDeHoje } from './dia.js';

const CHAVE = 'pea-jogadores'; // { lista: [{ vaga, bicho, idade, desde }], atual }
export const BICHOS = ['gato', 'sapo', 'pato', 'leao', 'tatu', 'coelho', 'tucano', 'macaco'];
export const VAGAS = 4;
export const IDADES = [4, 5, 6, 7, 8, 9, 10];

export function lerJogadores(memoria) {
  let salvo;
  try {
    salvo = JSON.parse((memoria ?? localStorage).getItem(CHAVE));
  } catch {
    salvo = null;
  }
  const vistos = new Set();
  const validos = (Array.isArray(salvo?.lista) ? salvo.lista : []).filter((j) => {
    const vale = Number.isInteger(j?.vaga) && j.vaga >= 1 && j.vaga <= VAGAS && BICHOS.includes(j.bicho);
    if (!vale || vistos.has(j.vaga) || vistos.has(j.bicho)) return false;
    vistos.add(j.vaga).add(j.bicho);
    return true;
  });
  const lista = validos.map(({ vaga, bicho, idade, desde }) =>
    IDADES.includes(idade) && Number.isInteger(desde) ? { vaga, bicho, idade, desde } : { vaga, bicho },
  );
  if (lista.length === 0) lista.push({ vaga: 1, bicho: BICHOS[0] });
  const atual = lista.some((j) => j.vaga === salvo?.atual) ? salvo.atual : lista[0].vaga;
  return { lista, atual };
}

function guardar(turma, memoria) {
  try {
    (memoria ?? localStorage).setItem(CHAVE, JSON.stringify(turma));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function bichosLivres(memoria) {
  const usados = lerJogadores(memoria).lista.map((j) => j.bicho);
  return BICHOS.filter((b) => !usados.includes(b));
}

export function escolherJogador(vaga, memoria) {
  const turma = lerJogadores(memoria);
  if (turma.lista.some((j) => j.vaga === vaga)) guardar({ ...turma, atual: vaga }, memoria);
}

// Devolve a vaga do jogador novo, ou null se não couber.
export function acrescentarJogador(bicho, memoria) {
  const { lista, atual } = lerJogadores(memoria);
  const vaga = [1, 2, 3, 4].find((v) => !lista.some((j) => j.vaga === v));
  if (!vaga || !bichosLivres(memoria).includes(bicho)) return null;
  guardar({ lista: [...lista, { vaga, bicho }], atual }, memoria);
  return vaga;
}

export function trocarBicho(vaga, bicho, memoria) {
  if (!bichosLivres(memoria).includes(bicho)) return;
  const { lista, atual } = lerJogadores(memoria);
  guardar({ lista: lista.map((j) => (j.vaga === vaga ? { ...j, bicho } : j)), atual }, memoria);
}

// desde = o dia da resposta. O jogo não pergunta a data de nascimento.
export function guardarIdade(vaga, idade, hoje = diaDeHoje(), memoria) {
  if (!IDADES.includes(idade)) return;
  const { lista, atual } = lerJogadores(memoria);
  guardar({ lista: lista.map((j) => (j.vaga === vaga ? { ...j, idade, desde: hoje } : j)), atual }, memoria);
}

// A idade hoje, ou null se ninguém informou.
export function idadeDe(vaga, hoje = diaDeHoje(), memoria) {
  const jogador = lerJogadores(memoria).lista.find((j) => j.vaga === vaga);
  return jogador?.idade ? jogador.idade + Math.max(Math.floor((hoje - jogador.desde) / 365), 0) : null;
}

// Quem chama apaga antes o progresso da vaga. O último jogador não sai.
export function tirarJogador(vaga, memoria) {
  const { lista, atual } = lerJogadores(memoria);
  const ficam = lista.filter((j) => j.vaga !== vaga);
  if (ficam.length) guardar({ lista: ficam, atual: atual === vaga ? ficam[0].vaga : atual }, memoria);
}

// O armazenamento de um jogador: as mesmas chaves, separadas por vaga.
export function memoriaDe(vaga, memoria = localStorage) {
  const chave = (nome) => (vaga === 1 ? nome : `${nome}-${vaga}`);
  return {
    getItem: (nome) => memoria.getItem(chave(nome)),
    setItem: (nome, valor) => memoria.setItem(chave(nome), valor),
    removeItem: (nome) => memoria.removeItem(chave(nome)),
  };
}

export const memoriaDaVez = () => memoriaDe(lerJogadores().atual);
