// Tela da "Voz da família": o adulto lê um texto da biblioteca, página por página, e a criança ouve
// depois. Fica atrás do portão dos responsáveis. As gravações não saem do aparelho.
import { PRATELEIRAS, acharTexto, textosDa } from './biblioteca.js';
import { descartarGravacao, gravar, pararGravacao } from './gravador.js';
import { calar } from './narracao.js';
import { ouvirFamilia } from './ouvir.js';
import { criarPerigoso } from './perigoso.js';
import { apagarVozes, guardarVoz, situacaoDaVoz, vozesGuardadas } from './vozes.js';

const CONVITE = 'Toque em Gravar e leia a página.';
const LIMITE = 60000; // milissegundos por página: a mais comprida leva uns vinte segundos
const SITUACAO = { nada: '', parte: ' (falta uma parte)', inteiro: ' (gravado)' };
const tela = document.querySelector('[data-tela="familia"]');
const el = (nome) => tela.querySelector(`[data-familia="${nome}"]`);

let vozes = new Set();
let gravando = null; // o nome da página que está sendo gravada

export async function mostrarFamilia() {
  gravando = null;
  el('recado').textContent = CONVITE;
  await atualizar();
}

export function pararFamilia() {
  if (gravando) descartarGravacao();
  gravando = null;
}

async function atualizar() {
  vozes = await vozesGuardadas();
  const escolhido = el('escolha').value || acharTexto('historia-1').id;
  el('escolha').replaceChildren(
    ...PRATELEIRAS.map(({ id, nome }) => {
      const grupo = document.createElement('optgroup');
      grupo.label = nome;
      grupo.append(...textosDa(id).map((t) => new Option(`${t.titulo}${SITUACAO[situacaoDaVoz(t, vozes)]}`, t.id, false, t.id === escolhido)));
      return grupo;
    }),
  );
  mostrarPaginas();
  el('apagar').hidden = vozes.size === 0;
  el('apagar').replaceChildren(
    criarPerigoso('Apagar todas as gravações', 'Tocar de novo para apagar', () => apagar()),
  );
}

function criarBotao(texto, nome, aoTocar) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = texto;
  botao.setAttribute('aria-label', nome);
  botao.addEventListener('click', aoTocar);
  return botao;
}

function mostrarPaginas() {
  const { trechos } = acharTexto(el('escolha').value);
  el('paginas').replaceChildren(
    ...trechos.map(({ texto, audio, quem }, i) => {
      const lugar = document.createElement('li');
      const escrito = document.createElement('p');
      escrito.className = 'para-ler';
      escrito.textContent = quem ? `${quem}: ${texto}` : texto;
      const botoes = document.createElement('div');
      botoes.className = 'limites';
      const pagina = `página ${i + 1}`;
      const numero = document.createElement('small');
      numero.textContent = `Página ${i + 1} de ${trechos.length}`;
      const gravada = vozes.has(audio);
      const gravador = criarBotao(gravada ? 'Gravar de novo' : 'Gravar', `${gravada ? 'Gravar de novo' : 'Gravar'} a ${pagina}`, () => usarMicrofone(audio, gravador));
      gravador.className = 'gravar';
      botoes.append(gravador);
      if (gravada) {
        botoes.append(
          criarBotao('Ouvir', `Ouvir a ${pagina}`, () => ouvirFamilia([audio])),
          criarBotao('Apagar', `Apagar a gravação da ${pagina}`, () => apagar([audio])),
        );
      }
      lugar.append(numero, escrito, botoes);
      return lugar;
    }),
  );
}

async function usarMicrofone(audio, botao) {
  if (gravando) {
    pararGravacao();
    return;
  }
  calar();
  travar(botao, true);
  botao.disabled = true; // enquanto o aparelho pede a permissão
  gravando = audio;
  el('recado').textContent = 'Permita o uso do microfone, se o aparelho perguntar.';
  let som;
  try {
    som = await gravar(() => {
      botao.disabled = false;
      botao.textContent = 'Parar';
      botao.setAttribute('aria-label', 'Parar de gravar');
      botao.classList.add('gravando');
      el('recado').textContent = 'Gravando. Leia a página e toque em Parar.';
    }, LIMITE);
  } catch {
    gravando = null;
    mostrarPaginas();
    travar(null, false);
    el('recado').textContent = 'Não foi possível usar o microfone. Confira a permissão nas configurações do aparelho.';
    return;
  }
  if (!som) return; // o adulto saiu da tela
  gravando = null;
  if (!(await guardarVoz(audio, som))) {
    mostrarPaginas();
    travar(null, false);
    el('recado').textContent = 'Não coube no aparelho. Apague uma gravação ou libere espaço e tente de novo.';
    return;
  }
  navigator.storage?.persist?.().catch(() => {}); // pede ao navegador para não apagar sozinho
  await atualizar();
  travar(null, false);
  const numero = acharTexto(el('escolha').value).trechos.findIndex((t) => t.audio === audio);
  const falta = acharTexto(el('escolha').value).trechos.some((t) => !vozes.has(t.audio));
  el('recado').textContent = falta ? 'Página guardada. Grave a próxima.' : 'Pronto! O texto inteiro já tem a sua voz.';
  el('paginas').children[numero]?.querySelector('button').focus();
}

// Durante a gravação só o botão de parar funciona.
function travar(menos, sim) {
  for (const outro of tela.querySelectorAll('button, select')) outro.disabled = sim && outro !== menos;
}

async function apagar(nomes) {
  calar();
  try {
    await apagarVozes(nomes);
  } catch {
    el('recado').textContent = 'Não foi possível apagar. Tente de novo.';
    return;
  }
  await atualizar();
  el('recado').textContent = nomes ? 'Gravação apagada.' : 'Todas as gravações foram apagadas.';
  tela.querySelector('h1').focus();
}

el('escolha').addEventListener('change', () => {
  calar();
  el('recado').textContent = CONVITE;
  mostrarPaginas();
});
