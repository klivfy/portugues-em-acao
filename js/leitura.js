// Como cada criança lê melhor: a letra, o tamanho, o contraste e a velocidade da voz. O
// responsável escolhe; vale para um jogador. A primeira opção de cada lista é a de fábrica.
import { memoriaDaVez } from './jogadores.js';
import { lerPalavras } from './progresso.js';

const CHAVE = 'pea-leitura'; // { caixa, tamanho, espaco, contraste, fala }
export const PREFERENCIAS = [
  {
    id: 'caixa',
    nome: 'Letra das palavras nos jogos',
    opcoes: [
      { valor: 'as-duas', nome: 'BOLA, depois bola' },
      { valor: 'maiuscula', nome: 'Só BOLA' },
      { valor: 'minuscula', nome: 'Só bola' },
    ],
  },
  { id: 'tamanho', nome: 'Tamanho dos textos', opcoes: [{ valor: 'normal', nome: 'Normal' }, { valor: 'grande', nome: 'Grande' }] },
  { id: 'espaco', nome: 'Espaço entre as letras', opcoes: [{ valor: 'normal', nome: 'Normal' }, { valor: 'maior', nome: 'Maior' }] },
  { id: 'contraste', nome: 'Contraste das cores', opcoes: [{ valor: 'normal', nome: 'Normal' }, { valor: 'alto', nome: 'Alto' }] },
  { id: 'fala', nome: 'Voz da Bianca', opcoes: [{ valor: 'normal', nome: 'Normal' }, { valor: 'devagar', nome: 'Mais devagar' }] },
];

export function lerLeitura(memoria) {
  let salvo;
  try {
    salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
  } catch {
    salvo = null;
  }
  return Object.fromEntries(
    PREFERENCIAS.map(({ id, opcoes }) => [id, (opcoes.find((o) => o.valor === salvo?.[id]) ?? opcoes[0]).valor]),
  );
}

export function guardarLeitura(id, valor, memoria) {
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, JSON.stringify({ ...lerLeitura(memoria), [id]: valor }));
  } catch {
    // sem espaço ou navegação privada
  }
}

export function apagarLeitura(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}

// O conteúdo do jogo é todo em maiúsculas. Com as duas letras, a criança conhece a palavra em
// maiúsculas e, depois do primeiro dia de acerto, passa a vê-la como nos livros.
export function naCaixa(texto, caixa, acertos) {
  const minuscula = caixa === 'minuscula' || (caixa === 'as-duas' && acertos > 0);
  return minuscula ? texto.toLowerCase() : texto;
}

// Devolve a função que escreve a palavra, suas sílabas ou letras. Pegue uma por pergunta, para
// a letra não mudar no meio.
export function escritaDe({ audio }) {
  const { caixa } = lerLeitura();
  const acertos = lerPalavras()[audio]?.acertos ?? 0;
  return (texto) => naCaixa(texto, caixa, acertos);
}

export const velocidadeDaFala = () => (lerLeitura().fala === 'devagar' ? 0.8 : 1);

// O tamanho, o espaço e o contraste são regras de css/estilo.css.
export function aplicarLeitura() {
  const { tamanho, espaco, contraste } = lerLeitura();
  Object.assign(document.documentElement.dataset, { tamanho, espaco, contraste });
}
