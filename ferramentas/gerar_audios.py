"""Gera os áudios de narração em audio/ e, das historinhas e da Biblioteca, em historias/. O jogo não depende deste script: só dos .mp3.

Usa o VoxCPM2 (Apache 2.0), que roda no próprio computador, sem chave e sem custo, com a voz de
ferramentas/voz-bianca.wav (criada a partir de uma descrição, não copia a voz de ninguém).
Precisa de ffmpeg, node e, em Python: voxcpm, faster-whisper, soundfile e numpy. Sem placa de
vídeo é lento: cerca de 20 segundos de máquina para cada segundo de áudio.
Rode ao acrescentar palavras, frases, missões, textos ou historinhas, com os nomes dos arquivos novos:

    python ferramentas/gerar_audios.py [nomes...]

Sem nomes, regrava tudo. Para dividir o trabalho em várias máquinas: --parte 0/20 (a primeira de 20),
e depois --juntar, que reúne os tempos e os relatórios de saida/. Cada gravação é conferida por
transcrição, mas ouça antes de publicar.
"""
import difflib
import functools
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
VOZ = RAIZ / "ferramentas" / "voz-bianca.wav"
TAXA = 48000  # taxa do VoxCPM2
SAIDA = RAIZ / "saida"
TENTATIVAS = int(os.environ.get("TENTATIVAS", "4"))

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
    # Área dos responsáveis: o que cada grupo faz, para quem prefere ouvir.
    "adulto-portao": "Esta parte é para adultos. Para entrar, responda à conta e toque em Entrar.",
    "adulto-indo": "Aqui você vê o que a criança já lê bem e o que ela ainda precisa praticar. Não é uma prova, e não tem nota.",
    "adulto-juntos": "Aqui há histórias para ler em dupla e perguntas para conversar. Você também pode gravar uma história com a sua voz.",
    "adulto-ajustes": "Aqui você escolhe quanto tempo a criança joga por dia, muda o tamanho das letras e liga o microfone.",
    "adulto-papel": "Aqui você imprime folhas para escrever e livrinhos de dobrar. Para a escola, há um kit do professor.",
    "adulto-copia": "Vai trocar de aparelho? Guarde uma cópia do progresso e abra essa cópia no aparelho novo.",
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
    # Biblioteca, bilhetes e missões sem número: lidos pelo próprio JavaScript do jogo.
    textos.update(json.loads(subprocess.run(
        ["node", "--input-type=module", "-e",
         "import { TEXTOS } from './js/textos.js'; import { BILHETES } from './js/bilhetes.js';"
         "const s = {};"
         "for (const t of TEXTOS) { s[t.id] = t.titulo; for (const x of t.trechos) s[x.audio] = x.texto; }"
         "for (const b of BILHETES) s[b.id] = b.texto;"
         "console.log(JSON.stringify(s));"],
        cwd=RAIZ, check=True, capture_output=True, text=True, encoding="utf-8").stdout))
    return textos


def falado(texto):
    """O texto em uma linha só, com pausa no fim de cada verso e ponto no final."""
    linhas = [linha.strip() for linha in texto.split("\n") if linha.strip()]
    linhas = [linha if linha[-1] in ".,;:!?…" else f"{linha}." for linha in linhas]
    return " ".join(linhas)


def so_letras(texto):
    return " ".join(re.findall(r"[a-z0-9]+", nome(texto)))


_modelos = {}


def modelos():
    if not _modelos:
        import torch
        from faster_whisper import WhisperModel
        from voxcpm import VoxCPM

        _modelos["torch"] = torch
        _modelos["voz"] = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
        _modelos["ouvido"] = WhisperModel("small", compute_type="int8")
    return _modelos


def sintetizar(texto):
    """Grava até TENTATIVAS vezes e fica com a que a transcrição entende melhor.

    Devolve o som, o segundo em que cada palavra do texto começa e a nota (de 0 a 1) com o que foi ouvido.
    """
    m = modelos()
    alvo = so_letras(texto)
    melhor = None
    for semente in range(1, TENTATIVAS + 1):
        m["torch"].manual_seed(semente)
        audio = np.asarray(m["voz"].generate(
            text=texto, reference_wav_path=str(VOZ), cfg_value=2.0, inference_timesteps=10), dtype=np.float32)
        # Para ouvir de novo, o Whisper quer 16 kHz.
        ouvido16 = np.interp(np.arange(0, len(audio), TAXA / 16000), np.arange(len(audio)), audio).astype(np.float32)
        trechos = list(m["ouvido"].transcribe(ouvido16, language="pt", word_timestamps=True)[0])
        ouvido = " ".join(t.text.strip() for t in trechos)
        nota = difflib.SequenceMatcher(None, alvo, so_letras(ouvido)).ratio()
        # Texto curto às vezes sai com sobra de fala ou de silêncio.
        comprido = len(audio) / TAXA > 0.12 * len(texto) + 2.5
        valor = nota - (0.5 if comprido else 0)
        if melhor is None or valor > melhor[0]:
            palavras = [(p.word, p.start) for t in trechos for p in t.words]
            melhor = (valor, audio, palavras, round(nota, 2), ouvido)
        if valor >= 0.92:
            break
    _, audio, palavras, nota, ouvido = melhor
    return audio, comecos_das_palavras(texto, palavras, len(audio) / TAXA), nota, ouvido


def comecos_das_palavras(texto, ouvidas, duracao):
    """Casa as palavras do texto com as ouvidas. O que não casar é estimado pelo tamanho das palavras."""
    escritas = texto.split(" ")
    pares = difflib.SequenceMatcher(
        None, [so_letras(p) for p in escritas], [so_letras(p) for p, _ in ouvidas], autojunk=False)
    sabidos = {}
    for bloco in pares.get_matching_blocks():
        for i in range(bloco.size):
            sabidos[bloco.a + i] = ouvidas[bloco.b + i][1]
    posicao = np.cumsum([0] + [len(p) + 1 for p in escritas])
    ancoras = {0: ouvidas[0][1] if ouvidas else 0.0} | sabidos
    x = sorted(ancoras)
    xs = [posicao[i] for i in x] + [posicao[-1]]
    ys = np.maximum.accumulate([ancoras[i] for i in x] + [max(duracao, ancoras[x[-1]])])
    return [float(v) for v in np.interp(posicao[:-1], xs, ys)]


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


@functools.cache
def da_biblioteca():
    """Nomes dos áudios dos textos da Biblioteca, que ficam em historias/."""
    return frozenset(json.loads(subprocess.run(
        ["node", "--input-type=module", "-e",
         "import { TEXTOS } from './js/textos.js';"
         "console.log(JSON.stringify(TEXTOS.flatMap((t) => [t.id, ...t.trechos.map((x) => x.audio)])));"],
        cwd=RAIZ, check=True, capture_output=True, text=True, encoding="utf-8").stdout))


def caminho(arquivo):
    pasta = "historias" if re.match(r"historia-\d", arquivo) or arquivo in da_biblioteca() else "audio"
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


def juntar():
    """Reúne o que as partes deixaram em saida/."""
    tempos, relatorio = {}, []
    for arquivo in sorted(SAIDA.glob("parte-*.json")):
        parte = json.loads(arquivo.read_text(encoding="utf-8"))
        tempos |= parte["tempos"]
        relatorio += parte["relatorio"]
    if tempos:
        guardar_tempos(tempos)
    destino = SAIDA / "relatorio.json"
    if destino.exists():
        novos = {a for r in relatorio for a in r["arquivos"]}
        relatorio += [r for r in json.loads(destino.read_text(encoding="utf-8")) if not novos & set(r["arquivos"])]
    destino.write_text(
        json.dumps(sorted(relatorio, key=lambda r: r["nota"]), ensure_ascii=False, indent=1), encoding="utf-8")


def main(*so_estes):
    parte = None
    if "--parte" in so_estes:
        i = so_estes.index("--parte")
        parte = tuple(int(n) for n in so_estes[i + 1].split("/"))
        so_estes = so_estes[:i] + so_estes[i + 2:]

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

    textos = sorted(arquivos, key=lambda t: (len(t), t))
    if parte:
        textos = textos[parte[0]::parte[1]]

    tempos, relatorio, feitos = {}, [], []
    for n, texto in enumerate(textos, 1):
        som, comecos, nota, ouvido = sintetizar(falado(texto))
        audio, cortado = aparar(som)
        for arquivo in arquivos[texto]:
            gravar(arquivo, audio)
            feitos.append(str(caminho(arquivo).relative_to(RAIZ)))
            if re.fullmatch(r"(?!ponto)[a-z]+-\d+-\d+", arquivo):
                tempos[arquivo] = [round(max(c - cortado, 0), 2) for c in comecos]
        relatorio.append({"arquivos": arquivos[texto], "texto": texto, "ouvido": ouvido, "nota": nota})
        print(f"{n}/{len(textos)} nota {nota} {arquivos[texto][0]}", flush=True)

    if parte:
        SAIDA.mkdir(exist_ok=True)
        (SAIDA / f"parte-{parte[0]}.json").write_text(
            json.dumps({"tempos": tempos, "relatorio": relatorio}, ensure_ascii=False), encoding="utf-8")
        (SAIDA / f"parte-{parte[0]}.txt").write_text("".join(f"{f}\n" for f in feitos), encoding="utf-8")
    elif tempos:
        guardar_tempos(tempos)


if __name__ == "__main__":
    juntar() if sys.argv[1:] == ["--juntar"] else main(*sys.argv[1:])
