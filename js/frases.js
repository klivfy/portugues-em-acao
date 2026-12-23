// Frases de "Leia e escolha" e "Complete a frase". Uma linha por frase:
// [áudio, frase, resposta certa, errada, errada]. Depois de mudar, gere a narração
// com ferramentas/gerar_audios.py. Toda resposta é uma palavra de js/conteudo.js. Em "Leia e
// escolha", as erradas têm escrita parecida com a certa, para a criança precisar ler.
const item = ([audio, frase, certa, ...erradas]) => ({ audio, frase, certa, erradas });

export const LER = [
  ['ler-01', 'O gato bebe leite.', 'gato', 'pato', 'sapo'],
  ['ler-02', 'A vaca come capim.', 'vaca', 'casa', 'cama'],
  ['ler-03', 'O macaco come banana.', 'macaco', 'cavalo', 'jacaré'],
  ['ler-04', 'O pato nada no lago.', 'pato', 'gato', 'sapato'],
  ['ler-05', 'A lua brilha à noite.', 'lua', 'uva', 'sino'],
  ['ler-06', 'O sino faz blim-blom.', 'sino', 'sapo', 'dado'],
  ['ler-07', 'A menina chuta a bola.', 'bola', 'bolo', 'lobo'],
  ['ler-08', 'O bolo tem velas.', 'bolo', 'bola', 'lobo'],
  ['ler-09', 'O jacaré tem dentes grandes.', 'jacaré', 'macaco', 'cavalo'],
  ['ler-10', 'A uva é roxa.', 'uva', 'lua', 'ovo'],
  ['ler-11', 'O sapato fica no pé.', 'sapato', 'sapo', 'pato'],
  ['ler-12', 'O fogo é muito quente.', 'fogo', 'lobo', 'dado'],
].map(item);

export const COMPLETAR = [
  ['completar-01', 'O ___ faz miau.', 'gato', 'pato', 'sino'],
  ['completar-02', 'Eu durmo na ___.', 'cama', 'uva', 'vaca'],
  ['completar-03', 'A galinha bota um ___.', 'ovo', 'lobo', 'dado'],
  ['completar-04', 'O ___ pula na lagoa.', 'sapo', 'bolo', 'sapato'],
  ['completar-05', 'Eu chuto a ___.', 'bola', 'lua', 'casa'],
  ['completar-06', 'No céu, à noite, vejo a ___.', 'lua', 'cama', 'pipoca'],
  ['completar-07', 'Eu moro em uma ___.', 'casa', 'uva', 'banana'],
  ['completar-08', 'O ___ come capim e galopa.', 'cavalo', 'tomate', 'sino'],
  ['completar-09', 'No cinema, eu como ___.', 'pipoca', 'sapato', 'jacaré'],
  ['completar-10', 'O ___ uiva na floresta.', 'lobo', 'bolo', 'ovo'],
  ['completar-11', 'No aniversário tem ___.', 'bolo', 'fogo', 'dado'],
  ['completar-12', 'A ___ dá leite.', 'vaca', 'bola', 'cama'],
].map(item);

// Frases que só aparecem no álbum, para palavras sem frase nos jogos: [áudio, frase].
const SO_ALBUM = [
  ['frase-banana', 'A banana é amarela.'],
  ['frase-tomate', 'O tomate é vermelho.'],
  ['frase-dado', 'O dado tem seis lados.'],
  ['frase-bala', 'A bala é doce.'],
  ['frase-mala', 'A roupa está na mala.'],
  ['frase-mesa', 'O prato está na mesa.'],
  ['frase-rato', 'O rato gosta de queijo.'],
  ['frase-dedo', 'Eu aponto com o dedo.'],
  ['frase-foca', 'A foca nada no mar.'],
  ['frase-galo', 'O galo canta de manhã.'],
  ['frase-rede', 'Eu descanso na rede.'],
  ['frase-roda', 'A roda do carro gira.'],
  ['frase-vela', 'A vela está acesa.'],
  ['frase-tatu', 'O tatu cava um buraco.'],
  ['frase-navio', 'O navio anda no mar.'],
  ['frase-janela', 'Eu abro a janela.'],
  ['frase-tucano', 'O tucano tem bico grande.'],
  ['frase-urubu', 'O urubu voa alto.'],
  ['frase-chave', 'A chave abre a porta.'],
  ['frase-chuva', 'A chuva molha a rua.'],
  ['frase-chapeu', 'O chapéu fica na cabeça.'],
  ['frase-peixe', 'O peixe nada no rio.'],
  ['frase-abacaxi', 'O abacaxi tem coroa.'],
  ['frase-folha', 'A folha é verde.'],
  ['frase-milho', 'A pipoca é feita de milho.'],
  ['frase-olho', 'Eu pisco o olho.'],
  ['frase-ilha', 'A ilha fica no meio do mar.'],
  ['frase-coelho', 'O coelho pula na grama.'],
  ['frase-ninho', 'O ovo está no ninho.'],
  ['frase-galinha', 'A galinha cuida dos pintinhos.'],
  ['frase-aranha', 'A aranha faz a teia.'],
  ['frase-abelha', 'A abelha faz mel.'],
  ['frase-queijo', 'O queijo é feito de leite.'],
  ['frase-foguete', 'O foguete vai para o espaço.'],
  ['frase-prato', 'A comida está no prato.'],
  ['frase-livro', 'Eu leio um livro.'],
  ['frase-zebra', 'A zebra tem listras.'],
  ['frase-cobra', 'A cobra não tem pernas.'],
  ['frase-tigre', 'O tigre é um animal forte.'],
  ['frase-globo', 'O globo mostra o nosso planeta.'],
  ['frase-planta', 'A planta precisa de água.'],
  ['frase-igreja', 'A igreja tem uma torre.'],
  ['frase-iglu', 'O iglu é feito de gelo.'],
  ['frase-estrela', 'A estrela brilha no céu.'],
  ['frase-porta', 'Eu fecho a porta.'],
  ['frase-torta', 'A torta saiu do forno.'],
  ['frase-barco', 'O barco tem duas velas.'],
  ['frase-urso', 'O urso gosta de mel.'],
  ['frase-carro', 'O carro anda na rua.'],
  ['frase-dente', 'Eu escovo cada dente.'],
  ['frase-tambor', 'Eu toco tambor.'],
  ['frase-osso', 'O cachorro roeu o osso.'],
  ['frase-castelo', 'O rei mora no castelo.'],
  ['frase-lapis', 'Eu desenho com o lápis.'],
  ['frase-anel', 'O anel fica no dedo.'],
  ['frase-nuvem', 'A nuvem está no céu.'],
  ['frase-balao', 'O balão subiu no ar.'],
  ['frase-leao', 'O leão tem juba.'],
  ['frase-aviao', 'O avião voa no céu.'],
  ['frase-limao', 'O limão é azedo.'],
  ['frase-maca', 'A maçã é vermelha.'],
  ['frase-violao', 'Eu toco violão.'],
];

// A frase de cada palavra no álbum: { audio, frase }.
export function fraseDe({ palavra, audio }) {
  const nome = palavra.toLowerCase();
  const doJogo = [...LER, ...COMPLETAR].find((i) => i.certa === nome);
  if (doJogo) return { audio: doJogo.audio, frase: doJogo.frase.replace('___', nome) };
  const [som, frase] = SO_ALBUM.find(([a]) => a === `frase-${audio}`);
  return { audio: som, frase };
}
