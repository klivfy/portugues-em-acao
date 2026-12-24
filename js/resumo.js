// O que a criança aprendeu e, para os responsáveis, o painel, os jogadores e a pausa.
import { mostrarCopia, mostrarLeitura } from './ajustes.js';
import { apagarLivros, lerLivros } from './autor.js';
import { ACERVO, apagarLidos, lerLidos } from './biblioteca.js';
import { apagarRespostas, lerRespostas } from './bilhetes.js';
import { apagarCaminho, lerCaminho } from './caminho.js';
import { PALAVRAS } from './conteudo.js';
import { CONTOS } from './contos.js';
import { dataDoDia } from './dia.js';
import { apagarDuplas, lerDuplas, medir } from './dupla.js';
import { FAMILIAS, situacaoDasFamilias, somFraco } from './familias.js';
import { apagarFormatura, formar, lerFormatura, prontoParaFormar, sinais } from './formatura.js';
import { SITUACOES, aprendidas, avaliar, paraPraticar, separarPalavras } from './habilidades.js';
import {
  IDADES, VAGAS, acrescentarJogador, bichosLivres, escolherJogador, guardarIdade, idadeDe, lerJogadores, memoriaDe, tirarJogador, trocarBicho,
} from './jogadores.js';
import { apagarEstante, lerEstante } from './estante.js';
import { ligarVoz, vozLigada } from './gravador.js';
import { encerrarHora } from './hora.js';
import { apagarLeitura, aplicarLeitura } from './leitura.js';
import { apagarMissoes, lerMissoes } from './missoes.js';
import { LIMITES, MAIS, apagarTempo, darMais, guardarLimite, horaDaPausa, lerLimite, lerTempo } from './pausa.js';
import { criarPerigoso } from './perigoso.js';
import { criarPortao } from './portao.js';
import { apagar, ler, lerPalavras, lerSons } from './progresso.js';
import { apagarVez } from './radio.js';
import { acharFase } from './trilha.js';
import { criarBicho, nomeDoBicho } from './turma.js';
import { situacaoDaVoz, vozesGuardadas } from './vozes.js';

const tela = document.querySelector('[data-tela="responsaveis"]');
const el = (nome) => tela.querySelector(`[data-adulto="${nome}"]`);
let vista; // a vaga que o responsável está olhando
let liberado = false;

const NA_FILEIRA = 4; // cabem em uma linha no celular

// No jogo livre: as últimas palavras aprendidas, com atalho para o álbum.
export function mostrarAprendidas() {
  const lugar = document.querySelector('[data-aprendidas]');
  const palavras = aprendidas();
  const titulo = palavras.length
    ? `Você já aprendeu ${palavras.length === 1 ? '1 palavra' : `${palavras.length} palavras`}!`
    : 'As palavras que você aprender aparecem aqui.';
  lugar.replaceChildren(
    criar('p', '', titulo),
    criar(
      'ul',
      'feitas',
      ...palavras.slice(0, NA_FILEIRA).map(({ palavra, figura }) => {
        const imagem = criar('img', '');
        imagem.src = figura;
        imagem.alt = '';
        return criar('li', '', imagem, palavra.toLowerCase());
      }),
    ),
  );
}

function criar(marca, classe, ...filhos) {
  const novo = document.createElement(marca);
  novo.className = classe;
  novo.append(...filhos);
  return novo;
}

// ---- portão

const portao = criarPortao({ pergunta: el('conta'), resposta: el('resposta'), recado: el('recado') });

export const portaoAberto = () => liberado;

export function fecharPortao() {
  liberado = false;
}

el('portao').addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!portao.conferir()) return;
  liberado = true;
  mostrarResumo();
  tela.querySelector('h1').focus();
});

export function mostrarResumo() {
  el('portao').hidden = liberado;
  el('area').hidden = !liberado;
  if (!liberado) {
    portao.trocar();
    return;
  }
  const { lista, atual } = lerJogadores();
  if (!lista.some((j) => j.vaga === vista)) vista = atual;
  mostrarPainel();
  mostrarInicio();
  mostrarFamilias();
  mostrarDuplas();
  mostrarJogadores();
  mostrarPausa();
  mostrarPapel();
  mostrarEscritos();
  mostrarFormar();
  mostrarLeitura(vista);
  el('leitura-de-quem').hidden = lista.length === 1;
  el('leitura-de-quem').textContent = `Estas escolhas valem para o ${nomeDoBicho(lista.find((j) => j.vaga === vista).bicho)}.`;
  mostrarCopia();
  mostrarVoz();
  mostrarFamilia();
}

tela.addEventListener('copia-usada', mostrarResumo);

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
    criar('li', '', `Textos lidos até o fim: ${lerLidos(memoria).length}.`),
  );
  el('apagar').replaceChildren(
    criarPerigoso('Apagar este progresso', 'Tocar de novo para apagar', () => {
      apagarAprendizado(memoriaDe(vista));
      mostrarResumo();
    }),
  );
}

function apagarAprendizado(memoria) {
  apagar(memoria);
  apagarCaminho(memoria);
  apagarDuplas(memoria);
  apagarLidos(memoria);
  apagarVez(memoria);
  apagarFormatura(memoria);
}

// ---- por onde a criança começa

function mostrarInicio() {
  const { inicio, dia } = lerCaminho(memoriaDe(vista));
  el('inicio').textContent = inicio
    ? `Em ${dataDoDia(dia)}, a Bianca sugeriu começar na ${acharFase(inicio).ilha}, fase ${acharFase(inicio).numero}. Se passou muito tempo, vale brincar de novo.`
    : 'A Bianca ainda não brincou com a criança para descobrir o que ela já lê. Por enquanto, a sugestão segue a idade.';
  el('sondar').textContent = inicio ? 'Brincar de novo' : 'Brincar com a Bianca';
}

// O que vem a seguir vale para quem o responsável está olhando, que passa a ser quem joga.
function passarAVez() {
  if (vista === lerJogadores().atual) return;
  escolherJogador(vista);
  aplicarLeitura();
  document.dispatchEvent(new Event('trocou-jogador'));
}

el('sondar').addEventListener('click', () => {
  passarAVez();
  location.hash = '#sondagem';
});

// ---- letras e sons

function mostrarFamilias() {
  const memoria = memoriaDe(vista);
  const situacao = situacaoDasFamilias(lerPalavras(memoria));
  const nomes = (qual) => FAMILIAS.filter((f) => situacao[f.id] === qual).map((f) => f.nome);
  const som = somFraco(lerSons(memoria));
  const fracas = [...nomes('fraca'), ...(som ? [`o som de ${som}`] : [])];
  const linhas = [['Firmes', nomes('firme')], ['Aprendendo', nomes('aprendendo')], ['Vale voltar', fracas]];
  const cheias = linhas.filter(([, lista]) => lista.length);
  el('familias').replaceChildren(
    ...(cheias.length
      ? cheias.map(([titulo, lista]) => criar('li', '', criar('strong', '', `${titulo}: `), `${lista.join('; ')}.`))
      : [criar('li', '', 'Aparecem aqui depois das primeiras rodadas com palavras.')]),
  );
}

// ---- leitura em dupla

const LEITURAS = 6; // as mais novas

function mostrarDuplas() {
  const duplas = lerDuplas(memoriaDe(vista)).slice(-LEITURAS).reverse();
  el('duplas').hidden = duplas.length === 0;
  el('duplas').replaceChildren(
    ...duplas.map(({ dia, conto, palavras, tropecos, segundos }) => {
      const { certas, porMinuto } = medir({ palavras, tropecos: tropecos.length, segundos });
      const ritmo = porMinuto === null ? '' : `, ${porMinuto} por minuto`;
      const quais = tropecos.length ? ` Tropeçou em: ${[...new Set(tropecos)].join(', ')}.` : '';
      const titulo = CONTOS.find((c) => c.id === conto).titulo;
      return criar('li', '', criar('strong', '', `${dataDoDia(dia)}, ${titulo}: `), `${certas} de ${palavras} palavras sem tropeço${ritmo}.${quais}`);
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

function criarIdade(vaga, nome) {
  const escolha = criar('select', '');
  escolha.setAttribute('aria-label', `Idade: ${nome}`);
  const idade = idadeDe(vaga);
  if (idade === null) escolha.append(new Option('Idade?', ''));
  // Quem passou dos 10 anos continua no último degrau.
  escolha.append(...IDADES.map((anos) => new Option(`${anos} anos`, anos, false, anos === Math.min(idade, IDADES.at(-1)))));
  escolha.addEventListener('change', () => guardarIdade(vaga, Number(escolha.value)));
  return escolha;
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
      const item = criar('li', '', imagem, criar('span', '', nome), criarIdade(vaga, nome), trocar);
      if (lista.length > 1) {
        item.append(
          criarPerigoso('Tirar', 'Apagar tudo e tirar', () => {
            apagarAprendizado(memoriaDe(vaga));
            apagarTempo(memoriaDe(vaga));
            apagarLeitura(memoriaDe(vaga));
            apagarEstante(memoriaDe(vaga));
            apagarMissoes(memoriaDe(vaga));
            apagarLivros(memoriaDe(vaga));
            apagarRespostas(memoriaDe(vaga));
            encerrarHora(memoriaDe(vaga));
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

// ---- leitura no papel

const contar = (quantos, um, varios) => `${quantos} ${quantos === 1 ? um : varios}`;

function mostrarPapel() {
  const memoria = memoriaDe(vista);
  const { livros, visitas, leituras } = lerEstante(memoria);
  el('papel').replaceChildren(
    criar('li', '', `Livros na estante: ${livros.length}.`),
    criar('li', '', `Hora do livro: ${contar(leituras.vezes, 'vez', 'vezes')}, ${contar(leituras.minutos, 'minuto', 'minutos')} ao todo.`),
    criar('li', '', `Missões de papel feitas: ${lerMissoes(memoria).feitas}.`),
    criar('li', '', `Visitas à biblioteca: ${visitas.length}.`),
  );
  el('apagar-estante').hidden = !(livros.length || visitas.length || leituras.vezes);
  el('apagar-estante').replaceChildren(
    criarPerigoso('Apagar a estante', 'Tocar de novo para apagar', () => {
      apagarEstante(memoria);
      mostrarPapel();
    }),
  );
}

// ---- o que a criança escreveu

function mostrarEscritos() {
  const memoria = memoriaDe(vista);
  const livros = lerLivros(memoria).length;
  const respostas = Object.keys(lerRespostas(memoria)).length;
  el('escritos').textContent = `${contar(livros, 'livro', 'livros')} no Autor mirim e ${contar(respostas, 'resposta', 'respostas')} nos Bilhetes da Bianca.`;
  el('apagar-escritos').hidden = !(livros || respostas);
  el('apagar-escritos').replaceChildren(
    criarPerigoso('Apagar o que a criança escreveu', 'Tocar de novo para apagar', () => {
      apagarLivros(memoria);
      apagarRespostas(memoria);
      mostrarEscritos();
    }),
  );
}

// ---- formatura: quem decide é o adulto

function mostrarFormar() {
  const memoria = memoriaDe(vista);
  const dia = lerFormatura(memoria);
  el('sinais').replaceChildren(...sinais(memoria).map(({ nome, feito }) => criar('li', '', criar('strong', '', feito ? 'Sim: ' : 'Ainda não: '), nome)));
  if (dia) el('formado').textContent = `Diploma entregue em ${dataDoDia(dia)}.`;
  else el('formado').textContent = prontoParaFormar(memoria) ? 'Os três sinais apareceram. Se você concorda, é hora da festa!' : 'Os sinais só ajudam. Quem conhece a criança é você.';
  el('formar').textContent = dia ? 'Ver o diploma' : 'Entregar o diploma';
  el('desfazer-formatura').hidden = !dia;
}

el('formar').addEventListener('click', () => {
  if (!lerFormatura(memoriaDe(vista))) formar(undefined, memoriaDe(vista));
  passarAVez();
  location.hash = '#formatura';
});

el('desfazer-formatura').addEventListener('click', () => {
  apagarFormatura(memoriaDe(vista));
  mostrarFormar();
  el('formar').focus();
});

// ---- microfone: começa desligado

function mostrarVoz() {
  el('voz').textContent = vozLigada() ? 'Desligar o microfone' : 'Ligar o microfone';
  el('voz-estado').textContent = vozLigada() ? 'O microfone está ligado para estes jogos.' : 'O microfone está desligado.';
}

el('voz').addEventListener('click', () => {
  ligarVoz(!vozLigada());
  mostrarVoz();
});

// ---- voz da família

async function mostrarFamilia() {
  const vozes = await vozesGuardadas();
  const gravados = ACERVO.filter((t) => situacaoDaVoz(t, vozes) === 'inteiro').length;
  el('familia').textContent = gravados ? `${contar(gravados, 'texto tem', 'textos têm')} a voz da família.` : 'Ninguém gravou ainda.';
}
