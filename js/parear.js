// Tela da "Leitura em dupla": a criança lê a história inteira em voz alta, e o adulto toca nas
// palavras em que ela tropeçou. Nesta tela ninguém vê tempo nem conta.
import { historiasProntas } from './caminho.js';
import { criarCena } from './cena.js';
import { acharPalavra } from './conteudo.js';
import { CONTOS, palavrasDe } from './contos.js';
import { guardarDupla } from './dupla.js';
import { fraseDe } from './frases.js';
import { reagir } from './mascote.js';
import { falar } from './narracao.js';
import { lerPalavras, registrarPalavra } from './progresso.js';
import { tocarEfeito } from './sons.js';

const tela = document.querySelector('[data-tela="dupla"]');
const el = (nome) => tela.querySelector(`[data-dupla="${nome}"]`);

let conto;
let comeco;

const limpa = (palavra) => palavra.toLowerCase().replace(/[^\p{L}]/gu, '');

function mostrarParte(qual) {
  for (const parte of ['escolha', 'leitura', 'fim']) el(parte).hidden = parte !== qual;
}

export function iniciarDupla() {
  const prontas = historiasProntas(lerPalavras());
  mostrarParte('escolha');
  el('historias').replaceChildren(...[...CONTOS].sort((a, b) => Boolean(b.facil) - Boolean(a.facil)).map((c) => criarHistoria(c, prontas.includes(c))));
  reagir(tela, 'oi', 'Chame um adulto para ler com você!');
}

function criarHistoria(c, pronta) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'opcao';
  const nome = document.createElement('span');
  nome.textContent = c.titulo;
  botao.append(criarCena(c.paginas[c.capa], 'span'), nome);
  if (pronta) {
    const selo = document.createElement('small');
    selo.textContent = 'Você já consegue ler!';
    botao.append(selo);
  }
  botao.addEventListener('click', () => abrirHistoria(c));
  return botao;
}

function abrirHistoria(escolhida) {
  conto = escolhida;
  mostrarParte('leitura');
  el('titulo').textContent = conto.titulo;
  el('texto').replaceChildren(
    ...conto.paginas.map(({ texto }) => {
      const linha = document.createElement('p');
      linha.append(...palavrasDe(texto).flatMap((palavra) => [criarPalavra(palavra), ' ']));
      return linha;
    }),
  );
  reagir(tela, 'oi', 'Leia em voz alta, sem pressa.');
  comeco = Date.now();
  el('titulo').focus();
}

// Um toque marca; outro toque desmarca.
function criarPalavra(palavra) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'palavra';
  botao.textContent = palavra;
  botao.setAttribute('aria-pressed', false);
  botao.addEventListener('click', () => botao.setAttribute('aria-pressed', botao.getAttribute('aria-pressed') !== 'true'));
  return botao;
}

el('terminar').addEventListener('click', () => {
  const todas = [...el('texto').querySelectorAll('.palavra')];
  const tropecos = todas.filter((p) => p.getAttribute('aria-pressed') === 'true').map((p) => limpa(p.textContent));
  guardarDupla({ conto: conto.id, palavras: todas.length, tropecos, segundos: Math.max(Math.round((Date.now() - comeco) / 1000), 1) });
  const unicas = [...new Set(tropecos)];
  // A palavra que o jogo conhece volta nos treinos.
  for (const palavra of unicas.map(acharPalavra).filter(Boolean)) registrarPalavra(palavra.audio, false);
  mostrarParte('fim');
  el('convite').textContent = unicas.length ? 'Agora leiam estas palavras juntos, bem devagar:' : 'Que tal ler outra vez, com voz de personagem?';
  el('reler').replaceChildren(...unicas.map(criarFicha));
  reagir(tela, 'feliz', 'Que leitura boa!');
  tocarEfeito('fim');
  falar('fim-dupla');
  el('convite').focus();
});

// Tem som só a palavra que o jogo gravou; as outras, o adulto lê.
function criarFicha(palavra) {
  const conhecida = acharPalavra(palavra);
  const ficha = document.createElement(conhecida ? 'button' : 'span');
  ficha.className = 'ficha';
  ficha.textContent = palavra;
  if (conhecida) {
    ficha.type = 'button';
    ficha.dataset.falar = conhecida.audio;
    ficha.dataset.recado = fraseDe(conhecida).frase;
  }
  return ficha;
}

el('outra').addEventListener('click', () => {
  iniciarDupla();
  tela.querySelector('h1').focus();
});
