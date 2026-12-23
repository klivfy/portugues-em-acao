// O número do dia, que muda à meia-noite do aparelho.
export const diaDeHoje = (data = new Date()) =>
  Math.floor((data.getTime() - data.getTimezoneOffset() * 60000) / 86400000);
