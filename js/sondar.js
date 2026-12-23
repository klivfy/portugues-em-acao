// Tela da sondagem: a Bianca brinca de perguntar e descobre por onde a criança começa. Aqui não
// aparece nota, contagem nem certo e errado.
import { acharPalavra } from './conteudo.js';
import { guardarInicio } from './caminho.js';
import { idadeDe, lerJogadores } from './jogadores.js';
import { lerLeitura, naCaixa } from './leitura.js';
import { audioDaLetra } from './letras.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { NIVEIS, novaSondagem, novoItem, responderSondagem } from './sondagem.js';
import { tocarEfeito } from './sons.js';
import { ILHAS, acharFase } from './trilha.js';

const RESPIRO = 450; // milissegundos: um toque a mais não pode responder a pergunta seguinte
const RECADOS = ['Legal!', 'Anotei!', 'Obrigada!', 'Entendi!'];
const PEDIDOS = {
  sons: 'Qual figura começa com o mesmo som?',
  letras: 'Toque na letra que eu falar.',
  simples: 'Onde está escrito o nome da figura?',
  dificeis: 'Onde está escrito o nome da figura?',
  frases: 'Leia e toque na figura.',
};

const tela = document.querySelector('[data-tela="sondagem"]');
const el = (nome) => tela.querySelector(`[data-sondagem="${nome}"]`);

let sondagem;
let item;
let usados;
let recebe; // já aceita a resposta?

export function iniciarSondagem() {
  sondagem = novaSondagem(idadeDe(lerJogadores().atual));
  usados = [];
  el('jogo').hidden = false;
  el('fim').hidden = true;
  abrirItem('');
  tela.querySelector('.capivara').dataset.falar = ['instrucao-sondagem', ...falas()].join(' ');
}

const nivel = () => NIVEIS[sondagem.nivel].id;

function falas() {
  if (nivel() === 'letras') return ['sondagem-letra', audioDaLetra(item.alvo)];
  if (nivel() === 'frases') return ['instrucao-ler'];
  return [nivel() === 'sons' ? 'sondagem-som' : 'sondagem-palavra', acharPalavra(item.alvo).audio];
}

function abrirItem(recado) {
  item = novoItem(sondagem.nivel, usados);
  usados.push(item.chave);
  const comFigura = item.alvo && nivel() !== 'letras';
  el('figura').hidden = !comFigura;
  if (comFigura) el('figura').src = acharPalavra(item.alvo).figura;
  el('frase').hidden = !item.frase;
  el('frase').textContent = item.frase ?? '';
  el('ouvir').hidden = Boolean(item.frase); // nas frases, a ideia é a criança ler
  const figuras = nivel() === 'sons' || nivel() === 'frases';
  el('opcoes').className = figuras ? 'opcoes ler' : `opcoes escritas${nivel() === 'letras' ? '' : ' palavras'}`;
  el('opcoes').replaceChildren(...item.opcoes.map((opcao) => criarOpcao(opcao, figuras)));
  preparar(...falas(), ...(nivel() === 'sons' ? item.opcoes.map((o) => acharPalavra(o).audio) : []));
  tela.querySelector('.capivara').dataset.falar = falas().join(' ');
  reagir(tela, 'oi', `${recado} ${PEDIDOS[nivel()]}`.trim());
  recebe = false;
  setTimeout(() => { recebe = true; }, RESPIRO);
}

// Como nos jogos: maiúsculas primeiro, e nas palavras difíceis a letra dos livros.
const escrever = (opcao) => naCaixa(opcao.toUpperCase(), lerLeitura().caixa, nivel() === 'dificeis' ? 1 : 0);

function criarOpcao(opcao, comFigura) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'opcao';
  botao.dataset.opcao = opcao;
  if (comFigura) {
    const imagem = document.createElement('img');
    imagem.src = acharPalavra(opcao).figura;
    imagem.alt = opcao;
    botao.append(imagem);
  } else {
    botao.textContent = escrever(opcao);
  }
  botao.addEventListener('click', () => responder(opcao === item.certa));
  return botao;
}

function responder(acertou) {
  if (!recebe) return;
  const antes = sondagem.nivel;
  sondagem = responderSondagem(sondagem, acertou);
  tocarEfeito('encaixe'); // o mesmo som para qualquer resposta
  if (sondagem.inicio) {
    terminar();
    return;
  }
  abrirItem(RECADOS[usados.length % RECADOS.length]);
  // Nas frases, a instrução só se ouve na primeira; nos outros níveis, ela traz a pergunta.
  if (nivel() !== 'frases' || antes !== sondagem.nivel) falar(...falas());
  el('opcoes').firstElementChild.focus();
}

function terminar() {
  guardarInicio(sondagem.inicio);
  const fase = acharFase(sondagem.inicio);
  el('jogo').hidden = true;
  el('fim').hidden = false;
  el('ilha').src = `img/ilha-${ILHAS.find((i) => i.fases.includes(fase)).id}.svg`;
  el('recado').textContent = `Vamos começar na ${fase.ilha}!`;
  el('comecar').href = `#${fase.id}`;
  tela.querySelector('.capivara').dataset.falar = 'fim-sondagem';
  reagir(tela, 'feliz', 'Obrigada! Já sei por onde começar.');
  tocarEfeito('acerto');
  falar('fim-sondagem');
  el('recado').focus();
}

el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(...falas());
});
el('nao-sei').addEventListener('click', () => responder(false));
