import { telaDoHash } from './rotas.js';
import { calar, falar } from './narracao.js';
import { aplicarLeitura } from './leitura.js';
import { encerrarFesta, reagir } from './mascote.js';
import { mostrarAlbum } from './album.js';
import { mostrarJunto } from './conversar.js';
import { mostrarAutor } from './criar.js';
import { mostrarProfessor } from './ensinar.js';
import { mostrarFormatura } from './formar.js';
import { lerFormatura } from './formatura.js';
import { mostrarProjetor, pararProjetor } from './projetar.js';
import { mostrarBilhetes } from './responder.js';
import { mostrarMapa } from './mapa.js';
import { iniciarRodada, pararRodada } from './montar.js';
import { iniciarCaca } from './cacar.js';
import { liberadasDaVez, passoDaVez } from './caminho.js';
import { iniciarHistoria } from './contar.js';
import { mostrarMissao } from './cumprir.js';
import { mostrarPalavras } from './descobrir.js';
import { iniciarDitado } from './ditar.js';
import { mostrarLivrinho } from './dobrar.js';
import { mostrarBiblioteca } from './emprestar.js';
import { iniciarEscolha } from './escolher.js';
import { mostrarFolhas } from './folhas.js';
import { horaAberta, iniciarLivro, pararLivro } from './folhear.js';
import { mostrarEstante } from './guardar.js';
import { iniciarTracado, pararTracado } from './tracar.js';
import { iniciarTroca } from './trocar.js';
import { iniciarDupla } from './parear.js';
import { emUso, horaDaPausa, somarTempo } from './pausa.js';
import { faltaIdade, mostrarPerfil } from './perfil.js';
import { mostrarFamilia, pararFamilia } from './narrar.js';
import { iniciarPonto } from './pontuar.js';
import { lerFases } from './progresso.js';
import { iniciarReconto, pararReconto } from './recontar.js';
import { mostrarRadio, pararRadio } from './sintonizar.js';
import { iniciarSondagem } from './sondar.js';
import { ligarSons, sonsLigados } from './sons.js';
import { fecharPortao, mostrarAprendidas, mostrarResumo, portaoAberto } from './resumo.js';
import { acharFase, faseAberta } from './trilha.js';
import { mostrarTurma } from './turma.js';
import { iniciarVoz, pararVoz } from './voz.js';

const COM_INSTRUCAO = ['mapa', 'album', 'cacar', 'tracar', 'montar', 'trocar', 'ditar', 'ler', 'completar', 'historia', 'ponto', 'dupla', 'recontar', 'voz', 'biblioteca', 'palavras', 'radio', 'sondagem', 'livro', 'missao', 'estante', 'pausa', 'perfil', 'autor', 'bilhetes', 'formatura'];
// As telas do adulto, que não fecham o portão.
const DO_ADULTO = ['responsaveis', 'folhas', 'livrinho', 'familia', 'junto', 'professor', 'projetor'];
// Continuam abertas depois da pausa combinada e antes de o responsável informar a idade.
const SEM_JOGO = ['inicio', 'album', 'livro', 'lendo', 'missao', 'estante', 'radio', 'pausa', 'formatura', ...DO_ADULTO];
const explicados = new Set();
const aviso = document.querySelector('#aviso-voz');
let anterior;

function mostrarTela({ focar = true } = {}) {
  let fase = acharFase(location.hash.slice(1));
  let atual = fase?.jogo ?? telaDoHash(location.hash);
  if (fase && !faseAberta(fase, lerFases(), liberadasDaVez())) atual = 'mapa';
  const avulsa = { treino: 'treino', rever: 'revisao' }[atual];
  if (avulsa) {
    // O treino e a revisão são montados na hora. Sem nada para treinar ou rever, a criança vai ao mapa.
    const passo = passoDaVez();
    fase = passo.tipo === avulsa ? passo.fase : null;
    atual = fase?.jogo ?? 'mapa';
  }
  if (atual === 'pausa' && !horaDaPausa()) atual = 'mapa';
  if (!SEM_JOGO.includes(atual) && horaDaPausa()) atual = 'pausa';
  if (!SEM_JOGO.includes(atual) && faltaIdade()) atual = 'perfil';
  if (atual === 'formatura' && !lerFormatura()) atual = 'mapa'; // só com o diploma na mão
  if (atual === 'familia' && !portaoAberto()) {
    // Só um adulto grava. O endereço muda junto, para o link funcionar depois da conta.
    history.replaceState(null, '', '#responsaveis');
    atual = 'responsaveis';
  }
  // Os dois jogos de escolha usam a mesma tela.
  const escolha = atual === 'ler' || atual === 'completar';
  const visivel = escolha ? 'escolher' : atual;
  for (const tela of document.querySelectorAll('[data-tela]')) {
    tela.hidden = tela.dataset.tela !== visivel;
  }
  document.documentElement.dataset.lugar = visivel; // cenário de fundo
  calar();
  encerrarFesta();
  aviso.hidden = true;
  if (atual === 'montar') iniciarRodada(fase);
  else pararRodada();
  if (escolha) iniciarEscolha(atual, fase);
  if (atual === 'cacar') iniciarCaca(fase);
  if (atual === 'tracar') iniciarTracado(fase);
  else pararTracado();
  if (atual === 'ditar') iniciarDitado(fase);
  if (atual === 'historia') iniciarHistoria(fase);
  if (atual === 'trocar') iniciarTroca(fase);
  if (atual === 'ponto') iniciarPonto(fase);
  if (atual === 'dupla') iniciarDupla();
  if (atual === 'sondagem') iniciarSondagem();
  if (atual === 'voz') iniciarVoz();
  else pararVoz();
  if (atual === 'recontar') iniciarReconto();
  else pararReconto();
  if (atual === 'familia') mostrarFamilia();
  else pararFamilia();
  if (atual === 'radio') mostrarRadio();
  else pararRadio();
  if (atual === 'biblioteca') mostrarBiblioteca();
  if (atual === 'palavras') mostrarPalavras();
  if (atual === 'autor') mostrarAutor();
  if (atual === 'bilhetes') mostrarBilhetes();
  if (atual === 'formatura') mostrarFormatura();
  if (atual === 'junto') mostrarJunto();
  if (atual === 'professor') mostrarProfessor();
  if (atual === 'projetor') mostrarProjetor();
  else pararProjetor();
  if (atual === 'livro') iniciarLivro();
  else pararLivro();
  if (atual === 'missao') mostrarMissao();
  if (atual === 'estante') mostrarEstante();
  if (atual === 'livrinho') mostrarLivrinho(anterior);
  if (atual === 'perfil') mostrarPerfil();
  if (atual === 'inicio') mostrarTurma();
  if (atual === 'mapa') mostrarMapa();
  if (atual === 'album') mostrarAlbum();
  // Quem ainda não lê precisa ouvir o que fazer. Na abertura da página o navegador não
  // deixa tocar som sem um toque; aí a criança toca na capivara.
  const lendo = document.documentElement.dataset.lugar === 'lendo'; // silêncio, por favor
  if (COM_INSTRUCAO.includes(atual) && focar && !lendo) {
    // A capivara guarda a instrução e, em alguns jogos, a palavra da vez, que se ouve sempre.
    const falas = document.querySelector(`[data-tela="${visivel}"] .capivara`).dataset.falar.split(' ');
    if (explicados.has(atual)) falas.shift();
    explicados.add(atual);
    if (falas.length) falar(...falas);
  }
  if (atual === 'jogos') mostrarAprendidas();
  if (!DO_ADULTO.includes(atual)) fecharPortao();
  if (atual === 'responsaveis') {
    // Quem vem destas telas procura o tempo de jogo ou o microfone.
    if (['pausa', 'voz', 'recontar'].includes(anterior)) document.querySelector('[data-grupo="ajustes"]').open = true;
    mostrarResumo();
  }
  if (atual === 'folhas') mostrarFolhas();
  if (focar) document.querySelector(`[data-tela="${visivel}"] h1`).focus();
  anterior = atual;
}

document.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-falar]');
  if (!botao) return;
  const { falar: nomes, recado, humor } = botao.dataset;
  if (recado) reagir(botao.closest('[data-tela]'), humor ?? 'oi', recado);
  aviso.hidden = await falar(...nomes.split(' '));
});

// Outra criança pegou o aparelho: ela também precisa ouvir as instruções.
document.addEventListener('trocou-jogador', () => explicados.clear());

// Conta o tempo só com o jogo à vista e em uso. O lugar muda para 'fim' sem mudar o endereço.
const PASSO = 5;
let ultimoToque = Date.now();
for (const gesto of ['pointerdown', 'pointermove', 'keydown', 'wheel']) {
  document.addEventListener(gesto, () => { ultimoToque = Date.now(); }, { passive: true });
}
setInterval(() => {
  const { lugar } = document.documentElement.dataset;
  if (!document.hidden && !SEM_JOGO.includes(lugar) && emUso(ultimoToque, Date.now())) somarTempo(PASSO);
}, PASSO * 1000);

const botaoSons = document.querySelector('[data-sons]');
const mostrarSons = () => botaoSons.setAttribute('aria-pressed', sonsLigados());
botaoSons.addEventListener('click', () => {
  ligarSons(!sonsLigados());
  mostrarSons();
});
mostrarSons();

aplicarLeitura();
window.addEventListener('hashchange', () => mostrarTela());
// O aparelho fechou o jogo enquanto a criança lia: a Hora do livro continua de onde estava.
if (!location.hash && horaAberta()) history.replaceState(null, '', '#livro');
mostrarTela({ focar: false });

// Uso sem internet, só no site: extensões e apps já levam o jogo inteiro.
const site =
  location.protocol.startsWith('http') &&
  !['appassets.androidplatform.net', 'jogo.local'].includes(location.hostname);
if (site) navigator.serviceWorker?.register('sw.js').catch(() => {});
else for (const e of document.querySelectorAll('[data-so-web]')) e.hidden = true;
