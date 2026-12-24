"""Génère les effets sonores du site (site/sfx_data.js) : vrais échantillons audio, pas des bips.
Gayageum (corde pincée, Karplus-Strong avec léger 농현), marimba, cloches, bois, gazouillis, avec réverbération.
Relancer : python site/sfx_gen.py  (numpy, scipy, ffmpeg)."""
import base64, os, subprocess, tempfile
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100
rng = np.random.default_rng(7)
HERE = os.path.dirname(os.path.abspath(__file__))
N = lambda d: int(SR * d)
def hz(note):  # 'C5', 'A#4'
    names = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
    n, o = note[:-1], int(note[-1]); return 440 * 2 ** ((names[n] + 12 * (o + 1) - 69) / 12)

def lp(x, fc, o=2): b, a = butter(o, fc / (SR / 2)); return lfilter(b, a, x)
def hp(x, fc, o=2): b, a = butter(o, fc / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)

# Réverbération : réponse impulsionnelle synthétique (petite salle boisée, douce)
_ir_t = np.arange(N(1.1)) / SR
IR = lp(rng.standard_normal(len(_ir_t)) * np.exp(-_ir_t / 0.28), 5200)
IR[0] = 0; IR /= np.sqrt(np.sum(IR ** 2))
def reverb(x, wet=.18): y = fftconvolve(x, IR)[:len(x) + N(.9)]; x2 = np.pad(x, (0, len(y) - len(x))); return x2 * (1 - wet * .4) + y * wet

def place(buf, x, t):
    i = N(t); end = min(len(buf), i + len(x)); buf[i:end] += x[:end - i]; return buf

def marimba(f, dur=.7, v=1.):
    t = np.arange(N(dur)) / SR
    s = (np.sin(2*np.pi*f*t) * np.exp(-t/0.22)
         + .35*np.sin(2*np.pi*f*3.93*t) * np.exp(-t/0.05)
         + .12*np.sin(2*np.pi*f*9.2*t) * np.exp(-t/0.018))
    click = bp(rng.standard_normal(len(t)), 1200, 4000) * np.exp(-t/0.003) * .06  # attaque adoucie (21 déc.)
    att = np.minimum(1, t / .002)
    return (s + click) * att * v

def bell(f, dur=1.6, v=1.):
    t = np.arange(N(dur)) / SR
    parts = [(1,1,.9),(2.0,.5,.6),(2.76,.35,.4),(5.4,.2,.25),(8.93,.1,.12)]
    s = sum(a*np.sin(2*np.pi*f*r*t + rng.random()*6) * np.exp(-t/(d*dur)) for r,a,d in parts)
    s *= 1 + .02*np.sin(2*np.pi*5*t)  # léger battement
    return s * np.minimum(1, t/.003) * v

def pluck(f, dur=1.2, v=1., bright=.5, bend=True):
    """Gayageum : corde pincée (Karplus-Strong), avec une petite inflexion de hauteur (농현) après l'attaque."""
    n = N(dur); out = np.zeros(n)
    period = SR / f; L = int(period) + 2
    buf = lp(rng.uniform(-1, 1, L), 1200 + 5000 * bright)
    frac_delay = period
    pos = 0.0; ring = np.concatenate([buf, np.zeros(4)])
    # implémentation par ligne à retard fractionnaire
    line = np.zeros(L + 8); line[:L] = buf; w = 0
    damp = .996
    for i in range(n):
        t = i / SR
        p = period / (1 + (0.012 * np.sin(2*np.pi*5.5*(t-.18)) * min(1,(t-.18)/.15) if bend and t > .18 else 0))
        r = w - p
        ri = int(np.floor(r)); fr = r - ri
        a = line[ri % len(line)]; b = line[(ri + 1) % len(line)]
        y = a * (1 - fr) + b * fr
        prev = line[(ri - 1) % len(line)]
        newv = damp * .5 * (y + (prev * fr + a * (1 - fr)))
        out[i] = y
        line[w % len(line)] = newv if i >= L else line[w % len(line)]
        w += 1
    out = hp(out, 70)
    body = bp(out, 180, 4500, 1) * .6 + out * .4  # corps de l instrument
    t = np.arange(n) / SR
    return body * np.minimum(1, t / .0015) * np.exp(-t / (dur * .55)) * v

def tick(v=1.):
    t = np.arange(N(.06)) / SR
    n = bp(rng.standard_normal(len(t)), 1800, 5200) * np.exp(-t / .006)
    w = np.sin(2*np.pi*1650*t) * np.exp(-t/.012) * .5
    return (n * .7 + w) * v

def whoosh(dur=.55, v=1.):
    t = np.arange(N(dur)) / SR; x = rng.standard_normal(len(t)); out = np.zeros_like(x)
    seg = 512
    for i in range(0, len(x), seg):
        fc = 300 + 5000 * (i / len(x)) ** 1.6
        out[i:i+seg] = bp(x[i:i+seg+256], fc * .7, min(fc * 1.4, 18000), 1)[:len(out[i:i+seg])]
    env = np.sin(np.pi * np.minimum(1, t / dur)) ** 1.5
    return out * env * v

def chirp_note(f0, f1, dur, v=1.):
    t = np.arange(N(dur)) / SR
    f = f0 + (f1 - f0) * (t / dur) ** .7 + 140 * np.sin(2*np.pi*38*t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * t / dur) ** 2
    return (np.sin(ph) + .25 * np.sin(2 * ph) + .08 * np.sin(3 * ph)) * env * v

def song(events, length):
    buf = np.zeros(N(length))
    for t, x in events: place(buf, x, t)
    return buf

PENTA = ['C5','D5','E5','G5','A5','C6','D6','E6','G6']

S = {}
S['tap'] = (tick(.9), .32, 0)
S['ok'] = (song([(0, marimba(hz('E5'), .5)), (.075, marimba(hz('B5'), .7)), (.075, bell(hz('B6'), .9, .12))], 1.0), .62, .14)
S['no'] = (song([(0, marimba(hz('D4'), .45, .9)), (.11, marimba(hz('A3'), .55, .8))], .8), .5, .1)
S['combo'] = (song([(i * .055, marimba(hz(n), .5, .8)) for i, n in enumerate(['C5','E5','G5','C6','E6'])] + [(.3, bell(hz('G6'), 1.2, .25))], 1.6), .62, .2)
S['next'] = (song([(0, marimba(hz('G5'), .4, .7)), (.06, marimba(hz('C6'), .5, .7))], .7), .45, .12)
S['rec'] = (song([(0, tick(.6)), (.01, marimba(hz('A5'), .3, .5))], .4), .4, .08)
S['step'] = (song([(i * .09, pluck(hz(n), 1.3, .9, .55, bend=(i == 3))) for i, n in enumerate(['G4','A4','C5','E5'])] + [(.36, bell(hz('C6'), 1.6, .45))], 2.2), .7, .22)
run = ['C4','D4','E4','G4','A4','C5','D5','E5','G5','A5','C6']
fan = [(i * .07, pluck(hz(n), 1.2, .75, .6, bend=False)) for i, n in enumerate(run)]
fan += [(.8, bell(hz(n), 2.2, .5)) for n in ['C5','E5','G5','C6']]
fan += [(.8, pluck(hz('C3'), 2.0, .9, .3, bend=True))]
S['fanfare'] = (song(fan, 3.2), .8, .25)
S['streak'] = (song([(0, whoosh(.5, .5)), (.42, bell(hz('E6'), 1.4, .8)), (.42, marimba(hz('E6'), .5, .5))], 1.9), .62, .2)
S['coin'] = (song([(0, bell(hz('E6'), .7, .7)), (.07, bell(hz('B6'), .9, .9)), (.07, marimba(hz('B6'), .3, .3))], 1.1), .5, .14)
S['buy'] = (song([(i * .06, marimba(hz(n), .45, .8)) for i, n in enumerate(['G5','C6','E6'])] + [(.2, bell(hz('E6'), 1.0, .7)), (.27, bell(hz('B6'), 1.2, .8)), (.2, pluck(hz('C4'), 1.2, .7, .4, bend=False))], 1.7), .66, .2)
# Sons de clic doux (10 déc. : le « tic » d'avant faisait robotique)
def drop(f0=1250, f1=430, dur=.09, v=1.):
    t = np.arange(N(dur)) / SR
    f = f1 + (f0 - f1) * np.exp(-t / .012)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, t / .002) * np.exp(-t / .028)
    return (np.sin(ph) + .18 * np.sin(2 * ph)) * env * v
def softwood(f, v=1.):
    t = np.arange(N(.12)) / SR
    s = np.sin(2*np.pi*f*t) * np.exp(-t/.035) + .25*np.sin(2*np.pi*f*2.76*t) * np.exp(-t/.012)
    return lp(s * np.minimum(1, t/.0015), 3500) * v
def tinybell(f, v=1.):
    t = np.arange(N(.35)) / SR
    s = np.sin(2*np.pi*f*t)*np.exp(-t/.09) + .3*np.sin(2*np.pi*f*2.0*t)*np.exp(-t/.05) + .12*np.sin(2*np.pi*f*3.1*t)*np.exp(-t/.03)
    return s * np.minimum(1, t/.002) * v
def pop(v=1.):
    t = np.arange(N(.07)) / SR
    f = 300 + 900 * np.exp(-t / .006)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.minimum(1, t/.001) * np.exp(-t/.018) * v
# 21 déc. : clics encore plus doux, sans aigus (« moins strident et robotique »)
def felt(f=290, v=1.):
    """Doigt sur du bois tendre / feutre : grave, très court, sans aigus."""
    t = np.arange(N(.09)) / SR
    fr = f * (1 + .12 * np.exp(-t / .006))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    body = np.sin(ph) * np.exp(-t / .03) + .3 * np.sin(2 * ph) * np.exp(-t / .012)
    air = bp(rng.standard_normal(len(t)), 250, 1400) * np.exp(-t / .006) * .25
    return lp((body + air) * np.minimum(1, t / .003), 1600) * v
S['tap'] = (felt(), .2, .05)
S['tap_soft'] = (felt(), .2, .05)
S['tap_drop'] = (lp(drop(720, 380, .09), 2000), .2, .05)
S['tap_wood'] = (lp(softwood(hz('E5')), 2200), .2, .05)
S['tap_bell'] = (lp(tinybell(hz('A5')), 3000), .16, .08)
S['tap_pop'] = (lp(pop(), 1800), .2, .03)
ch = [(0, chirp_note(2600, 3900, .075)), (.1, chirp_note(2900, 4300, .07)), (.21, chirp_note(4200, 2700, .12, .9)), (.38, chirp_note(3000, 3600, .06, .6))]
S['chirp'] = (song(ch, .55), .42, .06)

def enc(x):
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, 'a.wav'); m = os.path.join(d, 'a.mp3')
        import wave
        with wave.open(w, 'wb') as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
            f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-codec:a', 'libmp3lame', '-b:a', '80k', m], check=True)
        return open(m, 'rb').read()

SOFT = {'ok': (4200, .5), 'no': (3500, .42), 'next': (3800, .36), 'rec': (3500, .32), 'combo': (5000, .52), 'coin': (5000, .42), 'buy': (5000, .55)}
for k, (fc, pk) in SOFT.items():
    x, peak, wet = S[k]; S[k] = (lp(x, fc), pk, wet)

# 24 déc. : sons de réussite et de récompense refaits (« stridents et horribles ») : registre médium,
# partiels harmoniques seulement (plus de cloches métalliques aiguës), attaque feutrée, rien au-dessus de ~2,5–3 kHz, moins forts.
def kal(f, dur=.7, v=1.):
    """Lamelle douce (kalimba feutrée) : fondamentale + harmoniques faibles + un peu de corps grave."""
    t = np.arange(N(dur)) / SR
    s = (np.sin(2*np.pi*f*t) * np.exp(-t/.2) + .14*np.sin(2*np.pi*2*f*t) * np.exp(-t/.07)
         + .04*np.sin(2*np.pi*3*f*t) * np.exp(-t/.035) + .25*np.sin(2*np.pi*.5*f*t) * np.exp(-t/.11))
    return s * (1 - np.exp(-t/.005)) * v
def glass(f, dur=1.4, v=1.):
    """Bol chantant doux : partiels harmoniques, léger battement, attaque lente."""
    t = np.arange(N(dur)) / SR
    s = sum(a*np.sin(2*np.pi*f*r*t + ph) * np.exp(-t/d) for r, a, d, ph in [(1, 1, .5, 0), (1.004, .45, .45, 1.3), (2, .16, .22, .4), (3, .04, .1, 2.)])
    return s * (1 - np.exp(-t/.014)) * v
def soft(x, fc): return lp(lp(x, fc), fc * 1.25)
def swish(dur=.5, v=1.):
    return lp(whoosh(dur, v), 1500, 2)
S['ok'] = (soft(song([(0, kal(hz('C5'), .5, .85)), (.075, kal(hz('E5'), .7, 1.))], .9), 2500), .4, .12)
S['combo'] = (soft(song([(i * .065, kal(hz(n), .6, .85)) for i, n in enumerate(['C5', 'E5', 'G5'])] + [(.2, glass(hz('C5'), 1.3, .35))], 1.5), 2700), .45, .16)
S['coin'] = (soft(song([(0, glass(hz('E5'), .9, .75)), (.085, glass(hz('A5'), 1.0, .9)), (.085, kal(hz('A4'), .4, .35))], 1.1), 2600), .34, .14)
S['buy'] = (soft(song([(i * .065, kal(hz(n), .5, .8)) for i, n in enumerate(['G4', 'C5', 'E5'])] + [(.2, glass(hz('E5'), 1.1, .55)), (.2, pluck(hz('C3'), 1.2, .6, .3, bend=False))], 1.6), 2700), .44, .16)
S['step'] = (soft(song([(i * .09, pluck(hz(n), 1.3, .85, .4, bend=(i == 3))) for i, n in enumerate(['G3', 'A3', 'C4', 'E4'])] + [(.36, glass(hz('C5'), 1.6, .45))], 2.1), 2900), .52, .2)
run = ['C3', 'D3', 'E3', 'G3', 'A3', 'C4', 'D4', 'E4', 'G4', 'A4', 'C5']
fan = [(i * .075, pluck(hz(n), 1.2, .7, .4, bend=False)) for i, n in enumerate(run)]
fan += [(.85, glass(hz(n), 2.2, .45)) for n in ['C4', 'E4', 'G4', 'C5']]
fan += [(.85, pluck(hz('C2'), 2.0, .8, .25, bend=True))]
S['fanfare'] = (soft(song(fan, 3.2), 3000), .56, .22)
S['streak'] = (soft(song([(0, swish(.5, .45)), (.42, glass(hz('E5'), 1.4, .8)), (.42, kal(hz('E5'), .5, .45))], 1.9), 2700), .44, .18)
S['next'] = (soft(song([(0, kal(hz('G4'), .4, .7)), (.06, kal(hz('C5'), .5, .7))], .7), 2300), .3, .1)
S['rec'] = (soft(song([(0, kal(hz('A4'), .35, .6))], .45), 2300), .28, .06)
ch = [(0, chirp_note(1700, 2400, .08)), (.11, chirp_note(1900, 2600, .075)), (.23, chirp_note(2500, 1700, .12, .9)), (.4, chirp_note(1900, 2300, .06, .6))]
S['chirp'] = (soft(song(ch, .58), 3200), .26, .06)

out = []
os.makedirs('/tmp/sfx', exist_ok=True)
for k, (x, peak, wet) in S.items():
    if wet: x = reverb(x, wet)
    fade = np.ones(len(x)); nf = min(len(x), N(.08)); fade[-nf:] = np.linspace(1, 0, nf); x = x * fade
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    b = enc(x); open(f'/tmp/sfx/{k}.mp3', 'wb').write(b)
    out.append(f'"{k}":"{base64.b64encode(b).decode()}"')
    print(k, len(b), 'octets')
open(os.path.join(HERE, 'sfx_data.js'), 'w').write('const SFXDATA={' + ','.join(out) + '};\n')
