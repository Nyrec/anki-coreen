#!/usr/bin/env python3
"""Compare des voix coréennes sur un extrait d'émission → voix/Comparatif-voix-2.mp3.
Lancé par le workflow « Échantillons de voix » (pas utilisé par le site)."""
import asyncio, os, subprocess, traceback
OUT = "voix"; os.makedirs(OUT, exist_ok=True)
LINES = [
    "안녕하세요, 여러분. 오늘은 한국의 편의점에 대해서 이야기해 볼게요.",
    "한국에는 편의점이 정말 많아요.",
    "집 앞에도 있고, 회사 옆에도 있고, 지하철역 안에도 있어요.",
    "그래서 밤늦게 배가 고플 때 아주 편해요. 여러분 나라는 어때요?",
]
TEXT = " ".join(LINES)

def ko(ssml):
    return ssml.replace("xml:lang='en-US'", "xml:lang='ko-KR'")
import edge_tts.communicate as ec
_orig = ec.mkssml
ec.mkssml = lambda *a, **k: ko(_orig(*a, **k))

async def edge(voice, text, path, rate="+0%", pitch="+0Hz"):
    import edge_tts
    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(path)

def sh(*a): subprocess.run(a, check=True, capture_output=True)
def wav(src, dst): sh("ffmpeg", "-y", "-i", src, "-ar", "24000", "-ac", "1", dst)
def silence(dst, s): sh("ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r=24000:cl=mono", "-t", str(s), dst)
def concat(parts, dst):
    with open(dst + ".txt", "w") as f:
        for p in parts: f.write(f"file '{os.path.abspath(p)}'\n")
    sh("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", dst + ".txt", "-ar", "24000", "-ac", "1", dst)

async def by_line(name, fn):
    """fn(i, text, path) produit chaque phrase ; pauses naturelles entre phrases."""
    parts = []; silence(f"{OUT}/p.wav", 0.45)
    for i, t in enumerate(LINES):
        p = f"{OUT}/{name}-{i}"
        await fn(i, t, p)
        wav(p, p + ".wav"); parts += [p + ".wav", f"{OUT}/p.wav"]
    concat(parts, f"{OUT}/{name}.wav")

CANDS = []
def cand(label):
    def deco(f): CANDS.append((label, f)); return f
    return deco

@cand("InJoon, comme aujourd'hui, tout d'un bloc")
async def a(n): await edge("ko-KR-InJoonNeural", TEXT, f"{OUT}/{n}.mp3"); wav(f"{OUT}/{n}.mp3", f"{OUT}/{n}.wav")

@cand("InJoon, phrase par phrase, avec des pauses et un débit qui varie")
async def b(n):
    rates = ["-4%", "+2%", "-2%", "-6%"]; pitches = ["+0Hz", "+3Hz", "-2Hz", "+2Hz"]
    await by_line(n, lambda i, t, p: edge("ko-KR-InJoonNeural", t, p, rates[i], pitches[i]))

@cand("Hyunsu, phrase par phrase")
async def c(n): await by_line(n, lambda i, t, p: edge("ko-KR-HyunsuMultilingualNeural", t, p))

@cand("SunHi, voix de femme, phrase par phrase")
async def d(n): await by_line(n, lambda i, t, p: edge("ko-KR-SunHiNeural", t, p))

def supertonic(voice):
    async def f(n):
        from supertonic import TTS
        global _ST
        try: _ST
        except NameError: _ST = TTS(auto_download=True)
        st = _ST.get_voice_style(voice_name=voice)
        w, _ = _ST.synthesize(TEXT, voice_style=st, lang="ko", total_steps=10)
        _ST.save_audio(w, f"{OUT}/{n}.raw.wav"); wav(f"{OUT}/{n}.raw.wav", f"{OUT}/{n}.wav")
    return f
for v, lab in [("M1", "Supertonic, voix d'homme 1"), ("M2", "Supertonic, voix d'homme 2"), ("M3", "Supertonic, voix d'homme 3"), ("F1", "Supertonic, voix de femme")]:
    CANDS.append((lab, supertonic(v)))

async def main():
    parts = []; silence(f"{OUT}/gap.wav", 1.0)
    letters = "ABCDEFGHIJKL"; ok = []
    for k, (label, f) in enumerate(CANDS):
        n = f"v{k}"
        try:
            await f(n)
        except Exception:
            traceback.print_exc(); print("ÉCHEC", label); continue
        L = letters[len(ok)]; ok.append((L, label))
        await edge("fr-FR-DeniseNeural", f"Voix {L}.", f"{OUT}/ann{L}.mp3"); wav(f"{OUT}/ann{L}.mp3", f"{OUT}/ann{L}.wav")
        parts += [f"{OUT}/ann{L}.wav", f"{OUT}/gap.wav", f"{OUT}/{n}.wav", f"{OUT}/gap.wav", f"{OUT}/gap.wav"]
    concat(parts, f"{OUT}/all.wav")
    sh("ffmpeg", "-y", "-i", f"{OUT}/all.wav", "-b:a", "96k", f"{OUT}/Comparatif-voix-2.mp3")
    open(f"{OUT}/voix.txt", "w").write("\n".join(f"{L} : {lab}" for L, lab in ok) + "\n")
    print(open(f"{OUT}/voix.txt").read())
asyncio.run(main())
