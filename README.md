# Português em Ação

Mini game educacional multiplataforma para incentivar crianças a desenvolverem o hábito de leitura e aprimorarem escrita e fala em português do Brasil.

## Visão do projeto

O jogo proporá desafios curtos e lúdicos de leitura, vocabulário, escrita e expressão oral, com progressão amigável para o público infantil.

## Tecnologia

- **Aplicação:** web, totalmente em 2D.
- **Linguagens:** HTML, CSS e JavaScript (módulos ES), sem engine, bibliotecas ou etapa de build.
- **Arte e sons:** SVG e Web Audio, feitos em código. Narração gravada em `audio/` e, das historinhas, em `historias/`.
- **Letra:** versão reduzida da Andika (SIL Open Font License, em `css/letra-licenca.txt`).
- **Plataformas-alvo:** site (PWA), Android, Windows e extensões para Chrome, Edge e Firefox. iOS adiado.

## Como rodar

```sh
npm start   # abre em http://localhost:8000
npm test    # testes automáticos (Node 22 ou mais novo, sem instalar pacotes)
```

Depois de qualquer mudança nos arquivos do jogo, rode `node ferramentas/listar_offline.mjs`.

## Extensões e aplicativos

`node ferramentas/empacotar.mjs` monta as pastas. O GitHub Actions (fluxo "Pacotes") compila as extensões, o APK e o AAB do Android e o programa para Windows.

## Privacidade e conteúdo infantil

O projeto deve evitar coletar dados pessoais de crianças. Recursos de voz, caso sejam usados, devem funcionar com consentimento responsável e uma política de privacidade apropriada antes de qualquer publicação.

## Desenvolvedora e mantenedora

**Klivfy Tecnologia e Consultoria em TI LTDA**  
CNPJ: 68.027.889/0001-34  
Rua Pais Leme, 215, Conj 1713, Pinheiros, São Paulo/SP, CEP 05424-150

## Licença

Todos os direitos reservados. Veja [LICENSE](LICENSE).
