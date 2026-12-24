// Conteúdo de "Monte a palavra". Para acrescentar uma palavra, inclua uma linha e gere
// a narração com ferramentas/gerar_audios.py, e desenhe a figura em img/fig-<palavra>.svg.
export const PALAVRAS = [
  'BO-LA', 'GA-TO', 'PA-TO', 'CA-SA', 'SA-PO',
  'BO-LO', 'VA-CA', 'LU-A', 'U-VA', 'O-VO',
  'DA-DO', 'SI-NO', 'FO-GO', 'LO-BO', 'CA-MA',
  'MA-CA-CO', 'BA-NA-NA', 'TO-MA-TE', 'CA-VA-LO',
  'JA-CA-RÉ', 'PI-PO-CA', 'SA-PA-TO',
  // consoante e vogal
  'BA-LA', 'MA-LA', 'ME-SA', 'RA-TO', 'DE-DO', 'FO-CA', 'GA-LO', 'RE-DE', 'RO-DA', 'VE-LA',
  'TA-TU', 'NA-VI-O', 'JA-NE-LA', 'TU-CA-NO', 'U-RU-BU',
  // CH, X, LH, NH, QU e GU
  'CHA-VE', 'CHU-VA', 'CHA-PÉU', 'PEI-XE', 'A-BA-CA-XI', 'FO-LHA', 'MI-LHO', 'O-LHO', 'I-LHA',
  'CO-E-LHO', 'NI-NHO', 'GA-LI-NHA', 'A-RA-NHA', 'A-BE-LHA', 'QUEI-JO', 'FO-GUE-TE',
  // duas consoantes juntas
  'PRA-TO', 'LI-VRO', 'ZE-BRA', 'CO-BRA', 'TI-GRE', 'GLO-BO', 'PLAN-TA', 'I-GRE-JA', 'I-GLU',
  'ES-TRE-LA',
  // sílaba que termina em consoante
  'POR-TA', 'TOR-TA', 'BAR-CO', 'UR-SO', 'CAR-RO', 'DEN-TE', 'TAM-BOR', 'OS-SO', 'CAS-TE-LO',
  'LÁ-PIS', 'A-NEL', 'NU-VEM',
  // til
  'BA-LÃO', 'LE-ÃO', 'A-VI-ÃO', 'LI-MÃO', 'MA-ÇÃ', 'VI-O-LÃO',
  // os acentos e os sons que faltavam
  'VO-VÓ', 'BE-BÊ', 'RO-BÔ', 'BA-Ú', 'A-ÇA-Í', 'BA-LÕES', 'LÂM-PA-DA', 'HOR-TA',
  // o que se faz e como se está
  'NA-DAR', 'DOR-MIR', 'FE-LIZ', 'A-ZUL',
  // mais consoante e vogal
  'PI-PA', 'CO-PO', 'BO-CA', 'BO-TA', 'LU-VA', 'LU-PA', 'GO-TA', 'SO-PA', 'BO-NÉ',
  'PA-NE-LA', 'BO-NE-CA', 'CA-NE-CA', 'CA-MI-SA', 'CO-RU-JA', 'PI-RA-TA', 'BA-TA-TA', 'CO-RO-A', 'PI-A-NO',
  'ME-NI-NO', 'CA-ME-LO', 'JA-BU-TI', 'CA-NO-A', 'RA-PO-SA', 'A-RA-RA', 'TU-LI-PA', 'MA-RA-CÁ',
  'CA-PI-VA-RA', 'VA-GA-LU-ME', 'JA-BU-TI-CA-BA',
  // mais dos sons difíceis
  'U-NHA', 'TO-A-LHA', 'O-VE-LHA', 'BO-LA-CHA', 'CA-BRA', 'TRE-VO', 'ES-CO-LA', 'ES-CO-VA', 'ES-CA-DA',
  'CAR-TA', 'CO-CAR', 'POR-CO', 'BOR-BO-LE-TA', 'LA-ÇO', 'PA-LHA-ÇO',
  'ME-LÃO', 'MA-MÃO', 'PI-ÃO', 'CA-MA-LE-ÃO',
].map((divisao) => {
  const silabas = divisao.split('-');
  const palavra = silabas.join('');
  // Nome do arquivo em audio/: minúsculas e sem acento.
  const audio = palavra.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  return { palavra, silabas, audio, figura: `img/fig-${audio}.svg` };
});

// Palavra simples: só sílabas de uma ou duas letras, sem til nem cedilha.
export const simples = ({ silabas }) => silabas.every((s) => /^[^ÃÇ]{1,2}$/.test(s));

// Fora das fases, palavra difícil só entra depois que a criança a encontrou na trilha.
export const conhecidas = (vistas) => PALAVRAS.filter((p) => simples(p) || vistas[p.audio]);

const porNome = new Map(PALAVRAS.map((p) => [p.palavra.toLowerCase(), p]));
export const acharPalavra = (nome) => porNome.get(nome.toLowerCase());

const porAudio = new Map(PALAVRAS.map((p) => [p.audio, p]));
export const acharPalavraPorAudio = (audio) => porAudio.get(audio);
