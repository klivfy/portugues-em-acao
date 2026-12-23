// Frases de "Leia e escolha" e "Complete a frase". Uma linha por frase:
// [áudio, frase, resposta certa, errada, errada]. Depois de mudar, gere a narração
// com ferramentas/gerar_audios.py. Toda resposta é uma palavra de js/conteudo.js. Em "Leia e
// escolha", a pista não diz a palavra, e as erradas combinam só com uma parte dela, para a
// criança precisar ler até o fim.
const item = ([audio, frase, certa, ...erradas]) => ({ audio, frase, certa, erradas });

export const LER = [
  ['pista-01', 'É verde e pula bem alto.', 'sapo', 'folha', 'coelho'],
  ['pista-02', 'Brilha no céu de noite.', 'lua', 'nuvem', 'vela'],
  ['pista-03', 'É uma fruta comprida e amarela.', 'banana', 'lápis', 'maçã'],
  ['pista-04', 'É redonda, e a gente chuta.', 'bola', 'roda', 'sapato'],
  ['pista-05', 'Tem rodas, mas não tem asas.', 'carro', 'avião', 'pato'],
  ['pista-06', 'Tem boca enorme e mora no rio.', 'jacaré', 'leão', 'peixe'],
  ['pista-07', 'Tem asas e faz mel.', 'abelha', 'tucano', 'aranha'],
  ['pista-08', 'Tem folhas, mas não é planta.', 'livro', 'milho', 'cama'],
  ['pista-09', 'Cabe no bolso e abre a porta.', 'chave', 'bala', 'janela'],
  ['pista-10', 'Fica na cabeça e protege do sol.', 'chapéu', 'olho', 'casa'],
  ['pista-11', 'Cai do céu e molha a rua.', 'chuva', 'folha', 'nuvem'],
  ['pista-12', 'Tem listras e come capim.', 'zebra', 'tigre', 'cavalo'],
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

// Frases do álbum, com a palavra escrita: [áudio, frase]. As palavras que faltam aqui usam a
// frase de "Complete a frase".
const ALBUM = [
  ['frase-gato', 'O gato bebe leite.'],
  ['frase-vaca', 'A vaca come capim.'],
  ['frase-macaco', 'O macaco come banana.'],
  ['frase-pato', 'O pato nada no lago.'],
  ['frase-lua', 'A lua brilha à noite.'],
  ['frase-sino', 'O sino faz blim-blom.'],
  ['frase-bola', 'A menina chuta a bola.'],
  ['frase-bolo', 'O bolo tem velas.'],
  ['frase-jacare', 'O jacaré tem dentes grandes.'],
  ['frase-uva', 'A uva é roxa.'],
  ['frase-sapato', 'O sapato fica no pé.'],
  ['frase-fogo', 'O fogo é muito quente.'],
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
  const doAlbum = ALBUM.find(([som]) => som === `frase-${audio}`);
  if (doAlbum) return { audio: doAlbum[0], frase: doAlbum[1] };
  const nome = palavra.toLowerCase();
  const doJogo = COMPLETAR.find((i) => i.certa === nome);
  return { audio: doJogo.audio, frase: doJogo.frase.replace('___', nome) };
}
