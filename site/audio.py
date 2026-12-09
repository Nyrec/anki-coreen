#!/usr/bin/env python3
"""Enregistre l'audio manquant avec les voix neuronales coréennes (edge-tts).

  python site/audio.py --todo todo.json --dir /chemin/audio [--max 6000]
todo.json : liste [voix, texte à prononcer, nom de fichier], écrite par build.py --todo.
Les fichiers déjà présents dans --dir ne sont pas refaits.
"""
import argparse, asyncio, json, os, sys
VOICES = {"hyunsu": "ko-KR-HyunsuMultilingualNeural", "sunhi": "ko-KR-SunHiNeural", "injoon": "ko-KR-InJoonNeural", "injoon2": "ko-KR-InJoonNeural"}
# 9 déc. 2026 : Maxence trouvait Hyunsu (voix multilingue) robotique → voix principale = InJoon, Coréen natif, prononciation de Séoul nette.
# « injoon2 » : même voix un peu plus grave, pour distinguer les autres personnages masculins des histoires (민호, 준영).
PITCH = {"injoon2": "-14Hz"}
# « hyunsu@ko » : même voix, mais le document SSML annonce le coréen (edge-tts écrit xml:lang='en-US' en dur).
# Sans ça, la voix multilingue lit parfois un mot court comme un mot étranger (accent, mauvaise syllabe).
def _force_korean():
    import edge_tts.communicate as ec
    if getattr(ec.mkssml, "_ko", False): return
    orig = ec.mkssml
    def mk(*args, **kw): return orig(*args, **kw).replace("xml:lang='en-US'", "xml:lang='ko-KR'")
    mk._ko = True; ec.mkssml = mk
ap = argparse.ArgumentParser()
ap.add_argument("--todo", required=True); ap.add_argument("--dir", required=True)
ap.add_argument("--max", type=int, default=6000); ap.add_argument("--jobs", type=int, default=6)
a = ap.parse_args()
os.makedirs(a.dir, exist_ok=True)
todo = [t for t in json.load(open(a.todo, encoding="utf-8")) if not os.path.exists(os.path.join(a.dir, t[2]))][: a.max]
print(f"{len(todo)} fichiers à enregistrer", flush=True)
ok = ko = 0
async def one(sem, voice, text, fn):
    global ok, ko
    import edge_tts
    path = os.path.join(a.dir, fn); tmp = path + ".part"
    voice = voice.split("@")[0]; _force_korean()
    async with sem:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, VOICES[voice], pitch=PITCH.get(voice, "+0Hz")).save(tmp)
                if os.path.getsize(tmp) < 800: raise RuntimeError("fichier vide")
                os.replace(tmp, path); ok += 1
                if ok % 200 == 0: print(f"  {ok} faits", flush=True)
                return
            except Exception as e:
                await asyncio.sleep(2 + 4 * attempt)
        ko += 1
        if os.path.exists(tmp): os.remove(tmp)
        if ko <= 10: print("  échec :", voice, text[:40], flush=True)
async def main():
    sem = asyncio.Semaphore(a.jobs)
    await asyncio.gather(*(one(sem, *t) for t in todo))
if todo: asyncio.run(main())
print(f"terminé : {ok} enregistrés, {ko} échecs", flush=True)
