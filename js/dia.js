// O número do dia, que muda à meia-noite do aparelho.
export const diaDeHoje = (data = new Date()) =>
  Math.floor((data.getTime() - data.getTimezoneOffset() * 60000) / 86400000);

export const dataDoDia = (dia) => new Date(dia * 86400000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
