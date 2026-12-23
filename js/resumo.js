// Estrelas para a criança e, para os responsáveis, o painel, os jogadores e a pausa.
import { PALAVRAS } from './conteudo.js';
import { SITUACOES, avaliar, paraPraticar, separarPalavras } from './habilidades.js';
import {
  VAGAS, acrescentarJogador, bichosLivres, lerJogadores, memoriaDe, tirarJogador, trocarBicho,
} from './jogadores.js';
import { ligarVoz, vozLigada } from './gravador.js';
import { LIMITES, MAIS, apagarTempo, darMais, guardarLimite, horaDaPausa, lerLimite, lerTempo } from './pausa.js';
import { JOGOS, apagar, ler, lerPalavras } from './progresso.js';
import { criarBicho, nomeDoBicho } from './turma.js';

const tela = document.querySelector('[data-tela="responsaveis"]');
const el = (nome) => tela.querySelector(`[data-adulto="${nome}"]`);
let vista; // a vaga que o responsável está olhando
let conta; // a resposta do portão
let liberado = false;

export function mostrarEstrelas() {
  const tudo = ler();
  for (const jogo of JOGOS) {
    const { rodadas } = tudo[jogo];
    const lugar = document.querySelector(`[data-estrelas="${jogo}"]`);
    // Uma estrela por rodada terminada; depois de cinco, um número.
    lugar.textContent = rodadas > 5 ? `⭐ × ${rodadas}` : '⭐'.repeat(rodadas);
    lugar.setAttribute('aria-label', rodadas === 1 ? '1 estrela' : `${rodadas} estrelas`);
  }
}

function criar(marca, classe, ...filhos) {
  const novo = document.createElement(marca);
  novo.className = classe;
  novo.append(...filhos);
  return novo;
}

// Dois toques, para não apagar sem querer.
function criarPerigoso(texto, confirmar, acao) {
  const botao = criar('button', '', texto);
  botao.type = 'button';
  botao.addEventListener('click', () => {
    if (botao.textContent === texto) botao.textContent = confirmar;
    else acao();
  });
  return botao;
}

// ---- portão: uma conta que a criança de 6 a 8 anos ainda não faz de cabeça

export function fecharPortao() {
  liberado = false;
}

function mostrarPortao() {
  const [a, b] = [6, 6].map((n) => n + Math.floor(Math.random() * 4));
  conta = a * b;
  el('conta').textContent = `Quanto é ${a} × ${b}?`;
  el('resposta').value = '';
  el('recado').textContent = '';
}

el('portao').addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (Number(el('resposta').value) !== conta) {
    mostrarPortao();
    el('recado').textContent = 'Não é esse o resultado. Tente esta outra conta.';
    el('resposta').focus();
    return;
  }
  liberado = true;
  mostrarResumo();
  tela.querySelector('h1').focus();
});

export function mostrarResumo() {
  el('portao').hidden = liberado;
  el('area').hidden = !liberado;
  if (!liberado) {
    mostrarPortao();
    return;
  }
  const { lista, atual } = lerJogadores();
  if (!lista.some((j) => j.vaga === vista)) vista = atual;
  mostrarPainel();
  mostrarJogadores();
  mostrarPausa();
  mostrarVoz();
}

// ---- painel por habilidade

const minusculas = (palavras) => palavras.map((p) => p.palavra.toLowerCase()).join(', ');

function mostrarPainel() {
  const { lista } = lerJogadores();
  const memoria = memoriaDe(vista);
  const habilidades = avaliar(memoria);
  const foco = paraPraticar(habilidades);
  const { domina, aprendendo, praticar } = separarPalavras(memoria);

  el('de-quem').hidden = lista.length === 1;
  el('de-quem').replaceChildren(
    ...lista.map(({ vaga, bicho }) => {
      const botao = criarBicho(bicho, vaga === vista);
      botao.addEventListener('click', () => {
        vista = vaga;
        mostrarResumo();
        el('de-quem').querySelector('[aria-pressed="true"]').focus();
      });
      return botao;
    }),
  );

  const jogou = habilidades.some((h) => h.total > 0);
  const linhas = [];
  if (!jogou) linhas.push('Ainda não há rodadas para mostrar. Depois de algumas, este painel diz o que praticar.');
  if (foco) linhas.push(criar('strong', '', `Para praticar agora: ${foco.nome.toLowerCase()}.`), foco.casa);
  if (praticar.length) linhas.push(criar('strong', '', 'Palavras para ler juntos:'), `${minusculas(praticar.slice(0, 6))}.`);
  if (jogou && !foco && !praticar.length) linhas.push('Tudo certo por aqui: nenhuma dificuldade apareceu nas últimas rodadas.');
  el('foco').replaceChildren(...linhas.map((l) => criar('p', '', l)));

  el('habilidades').replaceChildren(
    ...habilidades.map(({ nome, situacao, acertos, total }) =>
      criar(
        'li',
        `habilidade ${situacao}`,
        criar('span', '', nome),
        criar('b', '', SITUACOES[situacao]),
        criar('small', '', total ? `${acertos} de ${total} certas de primeira` : ''),
      ),
    ),
  );
  const ganhas = Object.values(lerPalavras(memoria)).filter((p) => p.figurinha).length;
  el('palavras').replaceChildren(
    criar('li', '', `Já domina: ${domina.length ? minusculas(domina) : 'nenhuma ainda'}.`),
    criar('li', '', `Está aprendendo: ${aprendendo.length ? minusculas(aprendendo) : 'nenhuma agora'}.`),
    criar('li', '', `Errou na última vez: ${praticar.length ? minusculas(praticar) : 'nenhuma'}.`),
    criar('li', '', `Figurinhas no álbum: ${ganhas} de ${PALAVRAS.length}.`),
    criar('li', '', `Rodadas de leitura em voz alta: ${ler(memoria).voz.rodadas}.`),
  );
  el('apagar').replaceChildren(
    criarPerigoso('Apagar este progresso', 'Tocar de novo para apagar', () => {
      apagar(memoriaDe(vista));
      mostrarResumo();
    }),
  );
}

// ---- jogadores

function escolherBicho(pergunta, aoEscolher) {
  el('bichos').hidden = false;
  el('bichos').replaceChildren(
    criar('p', '', pergunta),
    criar(
      'div',
      'turma',
      ...bichosLivres().map((bicho) => {
        const botao = criarBicho(bicho);
        botao.addEventListener('click', () => {
          aoEscolher(bicho);
          mostrarResumo();
        });
        return botao;
      }),
    ),
  );
  el('bichos').querySelector('button').focus();
}

function mostrarJogadores() {
  const { lista } = lerJogadores();
  el('bichos').hidden = true;
  el('jogadores').replaceChildren(
    ...lista.map(({ vaga, bicho }) => {
      const imagem = criar('img', '');
      imagem.src = `img/fig-${bicho}.svg`;
      imagem.alt = '';
      const nome = nomeDoBicho(bicho);
      const trocar = criar('button', '', 'Trocar');
      trocar.type = 'button';
      trocar.setAttribute('aria-label', `Trocar o bichinho: ${nome}`);
      trocar.addEventListener('click', () => escolherBicho(`Qual bichinho entra no lugar do ${nome}?`, (b) => trocarBicho(vaga, b)));
      const item = criar('li', '', imagem, criar('span', '', nome), trocar);
      if (lista.length > 1) {
        item.append(
          criarPerigoso('Tirar', 'Apagar tudo e tirar', () => {
            apagar(memoriaDe(vaga));
            apagarTempo(memoriaDe(vaga));
            tirarJogador(vaga);
            mostrarResumo();
          }),
        );
      }
      return item;
    }),
  );
  el('acrescentar').hidden = lista.length >= VAGAS;
}

el('acrescentar').addEventListener('click', () =>
  escolherBicho('Qual é o bichinho da outra criança?', (b) => acrescentarJogador(b)),
);

// ---- pausa combinada

function mostrarPausa() {
  const limite = lerLimite();
  const memoria = memoriaDe(vista);
  el('limites').replaceChildren(
    ...LIMITES.map((minutos) => {
      const botao = criar('button', '', minutos ? `${minutos} min` : 'Sem limite');
      botao.type = 'button';
      botao.setAttribute('aria-pressed', minutos === limite);
      botao.addEventListener('click', () => {
        guardarLimite(minutos);
        mostrarPausa();
        el('limites').querySelector('[aria-pressed="true"]').focus();
      });
      return botao;
    }),
  );
  const jogados = Math.floor(lerTempo(undefined, memoria).segundos / 60);
  const quem = lerJogadores().lista.length > 1 ? `O ${nomeDoBicho(lerJogadores().lista.find((j) => j.vaga === vista).bicho)} jogou` : 'A criança jogou';
  el('hoje').textContent = `${quem} ${jogados === 1 ? '1 minuto' : `${jogados} minutos`} hoje.`;
  el('mais').hidden = !horaDaPausa(undefined, memoria);
  el('mais').textContent = `Dar mais ${MAIS} minutos hoje`;
}

el('mais').addEventListener('click', () => {
  darMais(undefined, memoriaDe(vista));
  mostrarPausa();
});

// ---- microfone: começa desligado

function mostrarVoz() {
  el('voz').textContent = vozLigada() ? 'Desligar o microfone' : 'Ligar o microfone';
  el('voz-estado').textContent = vozLigada() ? 'O microfone está ligado para este jogo.' : 'O microfone está desligado.';
}

el('voz').addEventListener('click', () => {
  ligarVoz(!vozLigada());
  mostrarVoz();
});
