"""Gera os áudios de narração em audio/ e, das historinhas, em historias/. O jogo não depende deste script: só dos .mp3.

Usa a voz "Carla - Children's Story Narrator", do ElevenLabs. Precisa de ffmpeg, numpy, um
plano pago do ElevenLabs e a chave em ELEVENLABS_API_KEY (nunca a grave no repositório).
Rode ao acrescentar palavras em js/conteudo.js, frases em js/frases.js, missões em js/missoes.js
ou historinhas em js/contos.js, com os nomes dos arquivos novos:

    python ferramentas/gerar_audios.py [nomes...]

Sem nomes, regrava tudo. Com nomes, um texto que já tem gravação em outro arquivo, como uma
sílaba que se repete, é copiado em vez de gravado de novo. Cada gravação sai um pouco diferente: ouça antes de publicar.
"""
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
VOZ = "oJebhZNaPllxk6W0LSBA"
TAXA = 24000

FRASES = {
    "muito-bem": "Muito bem!",
    "quase": "Quase! Tente de novo.",
    "fim": "Você montou cinco palavras!",
    "fim-ler": "Você respondeu cinco perguntas!",
    "fim-completar": "Você completou cinco frases!",
    "voce-montou": "Você montou:",
    "voce-escolheu": "Você escolheu:",
    "fim-tracar": "Você traçou cinco letras!",
    "fim-ditar": "Você escreveu cinco palavras!",
    "volte-bolinha": "Volte para a bolinha!",
    "fim-historia": "Você leu uma historinha!",
    "reler": "Não foi. Você pode reler a história!",
    "ordem-historia": "Toque nas cenas na ordem da história!",
    "parte-favorita": "De qual parte você mais gostou?",
    "conte-a-parte": "Conte essa parte para alguém da sua casa!",
    "fim-cacar": "Você achou os sons!",
    "fim-trocar": "Você trocou cinco palavras!",
    "outro-som": "Esta começa com outro som.",
    "mesmo-som": "Todas começam com o mesmo som!",
    "virou": "Virou:",
    "dica": "Olhe a sílaba verde!",
    # Instruções: a capivara fala em cada tela.
    "instrucao-inicio": "Oi! Eu sou a Bianca. Toque nos blocos para ouvir. Depois, vamos brincar!",
    "instrucao-voz": "Leia a frase em voz alta! Toque em Gravar para começar e em Parar quando acabar.",
    "voz-adulto": "Este jogo usa o microfone. Chame um adulto para ligar!",
    "voz-falhou": "Não consegui usar o microfone. Chame um adulto!",
    "fim-voz": "Você leu em voz alta!",
    "perfil": "Chame um adulto para começar!",
    "quem-joga": "Quem vai jogar? Toque no seu bichinho!",
    "pausa": "Hora da pausa! Você já jogou bastante hoje. Que tal ler um livro? A gente se vê amanhã!",
    "instrucao-livro": "Pegue um livro de verdade! Eu leio o meu, e você lê o seu.",
    "fim-livro": "Que leitura boa! Você gostou do livro?",
    "instrucao-missao": "Missão de hoje! Faça longe da tela.",
    "missao-feita": "Que legal! Conte para alguém como foi.",
    "instrucao-estante": "Esta é a sua estante! Guarde aqui os livros que você leu.",
    "instrucao-jogos": "Qual jogo você quer jogar?",
    "instrucao-montar": "Olhe a figura e monte a palavra. Cuidado: tem sílaba sobrando!",
    "instrucao-cacar": "Ouça a palavra. Depois, toque nas figuras que começam com o mesmo som!",
    "instrucao-tracar": "Comece na bolinha e siga a seta com o dedo!",
    "instrucao-ditar": "Ouça a palavra e escreva, letra por letra!",
    "instrucao-historia": "Hora da história! Leia a página. Se quiser ajuda, toque em Ouvir.",
    "instrucao-trocar": "Troque um pedaço da palavra, para ela combinar com a figura!",
    "instrucao-ler": "O que é, o que é? Leia a pista e toque na figura!",
    "instrucao-completar": "Leia a frase e toque na palavra que falta.",
    "instrucao-mapa": "Para onde vamos hoje? Toque em um número!",
    "instrucao-album": "Este é o seu álbum! Toque em uma figurinha para ouvir.",
    "instrucao-sondagem": "Vamos brincar juntos? Se não souber, tudo bem!",
    "sondagem-som": "Qual figura começa com o mesmo som?",
    "sondagem-letra": "Toque na letra:",
    "sondagem-palavra": "Onde está escrito:",
    "fim-sondagem": "Obrigada! Já sei por onde começar.",
    "instrucao-ponto": "Ouça a frase. Qual ponto ela tem no fim?",
    "fim-ponto": "Você ouviu os pontos cantarem!",
    "instrucao-dupla": "Chame um adulto para ler com você!",
    "fim-dupla": "Que leitura boa!",
    "detetive-pista": "Agora, detetive: qual frase dá a pista?",
    "boa-ideia": "Boa ideia! Vire a página para descobrir.",
    "instrucao-biblioteca": "Escolha um texto para ler!",
    "instrucao-palavras": "Toque em uma figura e descubra!",
    "instrucao-recontar": "Olhe os desenhos e conte a história do seu jeito!",
    "instrucao-radio": "Quantas histórias você quer ouvir?",
    "radio-abre": "Rádio da Bianca no ar! Feche os olhos e escute.",
    "radio-adivinha": "O que é, o que é?",
    "radio-fecha": "Acabou o programa! Conte uma história para alguém.",
    "instrucao-autor": "Escolha os desenhos e escreva a sua história!",
    "instrucao-bilhetes": "Escrevi para você! Escolha um para ler.",
    "formatura": "Parabéns! Você já lê por conta própria. Agora, o caminho é nos livros!",
    "fase-trancada": "Termine a fase anterior primeiro!",
    "rever": "Vamos rever esta palavra!",
    "fim-fase": "Você terminou a fase!",
    "figurinha-nova": "E ganhou figurinha nova!",
    "figurinha-falta": "Acerte esta palavra em três dias diferentes, e a figurinha é sua!",
    # Blocos da página inicial.
    "por": "Pôr.",
    "tu": "Tú.",
    "gues": "Guês.",
}

# Nome de cada letra, escrito como se fala.
LETRAS = {
    "a": "Á", "b": "Bê", "c": "Cê!", "d": "Dê", "e": "É", "f": "Éfe", "g": "Gê", "h": "Agá", "i": "Í!",
    "j": "Jóta", "k": "Cá", "l": "Éle", "m": "Ême", "n": "Êne", "o": "Ó", "p": "Pê", "q": "Quê",
    "r": "Érre", "s": "Ésse", "t": "Tê", "u": "Ú", "v": "Vê", "w": "Dáblio", "x": "Xis",
    "y": "Ípsilon", "z": "Zê", "a-agudo": "Á, com acento agudo", "e-agudo": "É, com acento agudo",
    "i-agudo": "Í, com acento agudo", "o-agudo": "Ó, com acento agudo", "u-agudo": "Ú, com acento agudo",
    "a-circunflexo": "Á, com acento circunflexo", "e-circunflexo": "É, com acento circunflexo",
    "o-circunflexo": "Ó, com acento circunflexo", "a-til": "Á, com til", "o-til": "Ó, com til",
    "c-cedilha": "Cê cedilha",
}

# Sílabas soltas: o acento faz a vogal soar como se escreve.
VOGAIS = {"A": "á", "E": "ê", "I": "í", "O": "ô", "U": "ú"}
# Sílabas que soam diferente da regra, quase sempre por vogal aberta: (palavra, posição).
ABERTAS = {
    ("BOLA", 1): "bó", ("PIPOCA", 2): "pó", ("FOCA", 1): "fó", ("RODA", 1): "ró", ("COBRA", 1): "có",
    ("VELA", 1): "vé", ("JANELA", 2): "né", ("CASTELO", 2): "té", ("ANEL", 2): "nél",
    ("PORTA", 1): "pór", ("TORTA", 1): "tór", ("OSSO", 1): "ôs", ("MAÇÃ", 2): "sã",
    ("HORTA", 1): "ór", ("COPO", 1): "có", ("BOTA", 1): "bó", ("PANELA", 2): "né", ("BONECA", 2): "né",
    ("CANECA", 2): "né", ("ESCOLA", 2): "có", ("PORCO", 1): "pôr", ("LAÇO", 2): "sô", ("PALHAÇO", 3): "sô",
}


def soar(silaba):
    """Como escrever a sílaba solta para a voz ler certo."""
    solta = silaba.lower()
    # Com acento, terminada em consoante ou em ditongo, já se lê como se escreve.
    if solta != nome(solta) or silaba[-1] not in VOGAIS or silaba.endswith("EI"):
        return solta
    return solta[:-1] + VOGAIS[silaba[-1]]


def nome(palavra):
    return re.sub(r"[\u0300-\u036f]", "", unicodedata.normalize("NFD", palavra.lower()))


def falas():
    """Texto falado em cada arquivo."""
    textos = dict(FRASES)
    textos.update({f"letra-{letra}": som if som[-1] == "!" else f"{som}." for letra, som in LETRAS.items()})
    conteudo = (RAIZ / "js" / "conteudo.js").read_text(encoding="utf-8")
    for divisao in re.findall(r"'([A-ZÀ-Ú]+(?:-[A-ZÀ-Ú]+)+)'", conteudo):
        silabas = divisao.split("-")
        palavra = "".join(silabas)
        textos[nome(palavra)] = f"{palavra.capitalize()}."
        for i, silaba in enumerate(silabas, 1):
            textos[f"{nome(palavra)}-{i}"] = f"{ABERTAS.get((palavra, i), soar(silaba))}.".capitalize()
    frases = (RAIZ / "js" / "frases.js").read_text(encoding="utf-8")
    for arquivo, frase, certa in re.findall(r"\['((?:pista|completar)-\d+)', '([^']+)', '([^']+)'", frases):
        textos[arquivo] = frase.replace("___", certa)
    for arquivo, frase in re.findall(r"\['(frase-\w+)', '([^']+)'\]", frases):
        textos[arquivo] = frase
    missoes = (RAIZ / "js" / "missoes.js").read_text(encoding="utf-8")
    textos.update(re.findall(r"\['(missao-\d+)', '([^']+)'", missoes))
    pontos = (RAIZ / "js" / "pontos.js").read_text(encoding="utf-8")
    for palavra, frase in re.findall(r"\['(\w+)', '([^']+)'\]", pontos):
        textos[f"ponto-{palavra}-pergunta"] = f"{frase}?"
        textos[f"ponto-{palavra}-exclamacao"] = f"{frase}!"
    contos = (RAIZ / "js" / "contos.js").read_text(encoding="utf-8").split("].map(")[0]
    for n, conto in enumerate(contos.split("titulo: '")[1:], 1):
        textos[f"historia-{n}"] = conto.split("'")[0] + "."
        for i, pagina in enumerate(re.findall(r"texto: '([^']+)'", conto), 1):
            textos[f"historia-{n}-{i}"] = pagina
        for i, pergunta in enumerate(re.findall(r"frase: '([^']+)'", conto), 1):
            textos[f"historia-{n}-p{i}"] = pergunta
    return textos


def sintetizar(texto):
    """Devolve o som e o segundo em que cada palavra começa."""
    pedido = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOZ}/with-timestamps?output_format=pcm_{TAXA}",
        json.dumps({"text": texto, "model_id": "eleven_v3", "language_code": "pt"}).encode(),
        {"Content-Type": "application/json", "xi-api-key": os.environ["ELEVENLABS_API_KEY"]},
    )
    for espera in (2, 5, 10, 20, 0):
        try:
            with urllib.request.urlopen(pedido, timeout=60) as resposta:
                dados = json.load(resposta)
            break
        except urllib.error.HTTPError as erro:
            # 429: pedidos demais ao mesmo tempo, talvez de outro trabalho na mesma conta.
            if erro.code != 429 or not espera:
                raise
            time.sleep(espera)
    audio = np.frombuffer(base64.b64decode(dados["audio_base64"]), "<i2").astype(np.float32) / 32768
    letras = dados["alignment"]["characters"]
    segundos = dados["alignment"]["character_start_times_seconds"]
    comecos = [s for i, s in enumerate(segundos) if letras[i] != " " and (i == 0 or letras[i - 1] == " ")]
    return audio, comecos


def aparar(audio):
    """Tira o silêncio das pontas, para o som sair logo que a criança toca. Devolve o som e quantos segundos saíram do começo."""
    quadro = TAXA // 100
    quadros = audio[: len(audio) // quadro * quadro].reshape(-1, quadro)
    volume = np.sqrt((quadros**2).mean(axis=1))
    falados = np.flatnonzero(volume > volume.max() * 0.01)
    inicio = max(falados[0] - 5, 0) * quadro
    trecho = audio[inicio : (falados[-1] + 8) * quadro].copy()
    entrada, saida = TAXA // 200, TAXA // 25
    trecho[:entrada] *= np.linspace(0, 1, entrada)
    trecho[-saida:] *= np.linspace(1, 0, saida)
    return trecho, inicio / TAXA


def caminho(arquivo):
    pasta = "historias" if re.match(r"historia-\d", arquivo) else "audio"
    return RAIZ / pasta / f"{arquivo}.mp3"


def gravar(arquivo, audio):
    # Mesmo volume em todos: nível médio da parte falada, sem estourar o pico.
    falado = audio[np.abs(audio) > 0.02]
    audio = audio * min(0.13 / np.sqrt((falado**2).mean()), 0.95 / np.abs(audio).max())
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(TAXA), "-ac", "1",
         "-i", "-", "-b:a", "64k", "-map_metadata", "-1", str(caminho(arquivo))],
        input=audio.astype(np.float32).tobytes(), check=True,
    )


def guardar_tempos(novos):
    """js/tempos.js: quando começa cada palavra das páginas, para o jogo destacar a que é falada."""
    destino = RAIZ / "js" / "tempos.js"
    tempos = {}
    if destino.exists():
        tempos = json.loads(destino.read_text(encoding="utf-8").split("TEMPOS = ")[1].rstrip(";\n"))
    tempos |= novos
    linhas = ",\n".join(f'  "{k}": {json.dumps(tempos[k])}' for k in sorted(tempos))
    destino.write_text(
        "// Gerado por ferramentas/gerar_audios.py: o segundo em que começa cada palavra.\n"
        f"export const TEMPOS = {{\n{linhas}\n}};\n",
        encoding="utf-8",
    )


def main(*so_estes):
    # Arquivos com o mesmo texto usam a mesma gravação.
    arquivos = {}
    for arquivo, texto in falas().items():
        if not so_estes or arquivo in so_estes:
            arquivos.setdefault(texto, []).append(arquivo)

    if so_estes:
        prontos = {t: a for a, t in falas().items() if a not in so_estes and caminho(a).exists()}
        for texto in [t for t in arquivos if t in prontos]:
            for arquivo in arquivos.pop(texto):
                shutil.copyfile(caminho(prontos[texto]), caminho(arquivo))

    tempos = {}

    def produzir(texto):
        som, comecos = sintetizar(texto)
        audio, cortado = aparar(som)
        for arquivo in arquivos[texto]:
            gravar(arquivo, audio)
            if re.fullmatch(r"historia-\d+-\d+", arquivo):
                tempos[arquivo] = [round(max(c - cortado, 0), 2) for c in comecos]

    with ThreadPoolExecutor(2) as executor:
        list(executor.map(produzir, arquivos))
    if tempos:
        guardar_tempos(tempos)


if __name__ == "__main__":
    main(*sys.argv[1:])
