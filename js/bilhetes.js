// Bilhetes da Bianca, sem tela: textos que se usam na vida, do mais fácil ao mais comprido, cada
// um com um pedido de resposta. São escritos por gente e sempre os mesmos: a Bianca não conversa,
// não analisa a resposta nem cobra quem não respondeu. Todo texto novo passa por um professor.
//
// comeco: a forma do texto, que já vem na folha da criança. deVerdade: o mesmo texto, para alguém
// de casa. Nada de pedir endereço, telefone ou nome completo.
import { memoriaDaVez } from './jogadores.js';

const CHAVE = 'pea-bilhetes'; // { bilhete-1: resposta }
export const RESPOSTA_MAXIMA = 400;

export const BILHETES = [
  {
    id: 'bilhete-1',
    tipo: 'Bilhete',
    titulo: 'O tatu',
    texto: 'Vi o tatu!\nEle comia a uva.\nE você? Viu o gato?',
    pedido: 'Conte para a Bianca o que você viu hoje.',
    comeco: 'Bianca,\neu vi ',
    deVerdade: 'Escreva um bilhete e deixe no travesseiro de alguém.',
  },
  {
    id: 'lista-1',
    tipo: 'Lista',
    titulo: 'Para o piquenique',
    texto: 'Levar no piquenique:\n1. uva\n2. bolo\n3. suco\n4. um livro',
    pedido: 'Faça a sua lista: o que você levaria no piquenique?',
    comeco: 'Levar no piquenique:\n1. \n2. \n3. ',
    deVerdade: 'Ajude alguém a escrever a lista do mercado. Depois, leia a lista na hora das compras!',
  },
  {
    id: 'convite-1',
    tipo: 'Convite',
    titulo: 'Festa na lagoa',
    texto: 'Convite\nPara: você\nO quê: festa do sapo\nDia: sábado\nHora: 3 da tarde\nLugar: na lagoa\nTraga uma música para cantar!',
    pedido: 'Invente uma festa e escreva o convite para a Bianca.',
    comeco: 'Convite\nPara: Bianca\nO quê: \nDia: \nHora: \nLugar: ',
    deVerdade: 'Faça um convite de papel para uma tarde de leitura na sua casa.',
  },
  {
    id: 'aviso-1',
    tipo: 'Aviso',
    titulo: 'Silêncio!',
    texto: 'Aviso\nO bebê tatu está dormindo.\nPor favor, ande devagar\ne fale baixinho.\nObrigada!',
    pedido: 'Que aviso você colocaria na porta do seu quarto?',
    comeco: 'Aviso\n',
    deVerdade: 'Escreva o aviso em um papel bem grande e prenda na porta.',
  },
  {
    id: 'receita-da-bianca',
    tipo: 'Receita',
    titulo: 'Salada de frutas',
    texto: 'Salada de frutas da Bianca\nVocê precisa de: banana, uva e laranja.\n1. Lave as frutas.\n2. Peça a um adulto para cortar.\n3. Misture tudo em uma tigela.\n4. Divida com alguém!',
    pedido: 'Invente a receita de uma salada maluca. O que vai nela?',
    comeco: 'Salada maluca\nVocê precisa de: \n1. \n2. \n3. ',
    deVerdade: 'Peça a alguém mais velho uma receita da família e escreva em um papel.',
  },
  {
    id: 'regras-1',
    tipo: 'Regras',
    titulo: 'Estátua',
    texto: 'Como se brinca de estátua\n1. Todos dançam enquanto a música toca.\n2. A música para, e ninguém se mexe.\n3. Quem se mexer escolhe a próxima música.',
    pedido: 'Ensine para a Bianca uma brincadeira que você conhece.',
    comeco: 'Como se brinca de \n1. \n2. \n3. ',
    deVerdade: 'Leia as suas regras para alguém e brinquem juntos.',
  },
  {
    id: 'cartao-1',
    tipo: 'Cartão-postal',
    titulo: 'Da praia',
    texto: 'Oi! Estou na praia.\nHoje andei de jangada, e um peixe pulou bem na minha frente!\nA areia é branquinha, e o vento leva o meu chapéu toda hora.\nUm abraço da Bianca',
    pedido: 'Mande um cartão de um lugar que você conhece ou inventou.',
    comeco: 'Oi, Bianca!\nEstou ',
    deVerdade: 'Desenhe um lugar em um lado do papel e escreva o cartão do outro. Entregue para alguém!',
  },
  {
    id: 'carta-1',
    tipo: 'Carta',
    titulo: 'O livro da minha avó',
    texto: 'Querido leitor, querida leitora,\nhoje achei no baú um livro que era da minha avó. As páginas estão amarelas, e ela escreveu na capa: “Leia devagar, que é gostoso”.\nLi uma história antes de dormir e sonhei com ela.\nQual é a história de que você mais gosta?\nCom carinho,\nBianca',
    pedido: 'Responda à carta: conte de que história você gosta e por quê.',
    comeco: 'Querida Bianca,\n',
    deVerdade: 'Escreva uma carta para alguém da família que mora longe. Um adulto ajuda a mandar.',
  },
];

export function lerRespostas(memoria) {
  try {
    const salvo = JSON.parse((memoria ?? memoriaDaVez()).getItem(CHAVE));
    return Object.fromEntries(
      BILHETES.filter(({ id }) => typeof salvo?.[id] === 'string').map(({ id }) => [id, salvo[id].slice(0, RESPOSTA_MAXIMA)]),
    );
  } catch {
    return {};
  }
}

// Resposta vazia apaga a que havia. Devolve false se não couber.
export function guardarResposta(id, resposta, memoria) {
  if (!BILHETES.some((b) => b.id === id)) return false;
  const { [id]: antes, ...outras } = lerRespostas(memoria);
  const respostas = resposta.trim() ? { ...outras, [id]: resposta.slice(0, RESPOSTA_MAXIMA) } : outras;
  try {
    (memoria ?? memoriaDaVez()).setItem(CHAVE, JSON.stringify(respostas));
    return true;
  } catch {
    return false;
  }
}

export function apagarRespostas(memoria) {
  try {
    (memoria ?? memoriaDaVez()).removeItem(CHAVE);
  } catch {
    // nada a apagar
  }
}
