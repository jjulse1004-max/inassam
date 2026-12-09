"""Two voices + pencil-on-paper foley + a few kalimba notes → out/mix.wav (48 kHz stereo)."""
import sys, os, json, numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, add, compress
ev = json.load(open(os.path.join(HERE, 'events.json'))); E = ev['ev']; DUR = ev['dur']
dur = json.load(open(os.path.join(HERE, 'voices', 'dur.json'))); rng = np.random.default_rng(3)
NS = int((DUR + 1.2) * SR); db = lambda x: 10 ** (x / 20); tt = lambda d: np.arange(int(d * SR)) / SR
fol, room, vo, mus = (np.zeros((NS, 2), np.float32) for _ in range(4))
# room: very soft paper-room tone
n = rng.standard_normal(NS); t = np.arange(NS) / SR
tone = (lp(np.cumsum(n) / 500, 250, 2) * .6 + lp(n, 700, 2) * .03) * .05; room[:, 0] = room[:, 1] = tone
# graphite on paper: grainy, mid-high band, shaped by the hand-speed curve; thicker line = a bit lower and louder
_b = {}
def band(n_, lo, hi):
    k = (lo, hi)
    if k not in _b: _b[k] = bp(rng.standard_normal(SR * 6), lo, hi, 2).astype(np.float32)
    b = _b[k]; i = int(rng.integers(0, len(b) - n_ - 1)); return b[i:i + n_]
def scratch(d, w):
    d = max(.05, d); n_ = int(d * SR); u = np.linspace(0, 1, n_); v = 1 - np.cos(2 * np.pi * u) * .8
    a = (v / 1.8) ** .9 * np.minimum(1, u * d / .01) * np.minimum(1, (1 - u) * d / .03)
    k = 1 if w >= 6 else 1.25
    grit = (rng.random(n_) < .02 * (1 + v)) * rng.standard_normal(n_)          # paper tooth: little ticks
    x = (band(n_, 1800 * k, 6500 * k) * .8 + band(n_, 700, 1800) * .35 + bp(grit, 2500, 8000) * .6) * a
    return x * (.35 + .03 * min(w, 8))
for e in E:
    if e['type'] == 'stroke' and not (15.5 <= e['t'] < 16.6):
        add(fol, scratch(e['dur'], e['w']), e['t'], db(-5), float(np.clip((e.get('x', 540) - 540) / 900, -.3, .3)))
# thuds: the pencil's hop-in lands (paper bump), and a pop when the pink point appears
def thud(f=95, d=.22, v=1.):
    ts = tt(d); x = np.sin(2 * np.pi * f * ts * (1 - .3 * ts / d)) * np.exp(-ts / .05) + lp(rng.standard_normal(len(ts)), 600, 2) * np.exp(-ts / .02) * .4
    return x * v
add(fol, thud(110, .25, .9), .3 + .75 * .0 + .02, db(-14), -.4); add(fol, thud(90, .28, 1.3), 1.05, db(-10), -.3)
def pop():
    ts = tt(.18); f = 900 * np.exp(-ts / .03) + 300; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-ts / .05) * .8
for e in E:
    if e['type'] == 'pop': add(fol, pop(), e['t'], db(-12), 0)
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def kal(f, d=1.6, v=1.):
    ts = tt(d); x = np.sin(2 * np.pi * f * ts) * np.exp(-ts / .5) + .3 * np.sin(2 * np.pi * f * 4.01 * ts) * np.exp(-ts / .09) + .1 * np.sin(2 * np.pi * f * 2 * ts) * np.exp(-ts / .3)
    k = int(.003 * SR); x[:k] *= np.linspace(0, 1, k); return x * v * .5
PENT = [72, 74, 76, 79, 81, 84, 86]
for e in E:
    if e['type'] == 'sparkle':
        add(mus, kal(midi(PENT[int(e['t'] * 7) % len(PENT)] + 12), 1.3, .5), e['t'], db(-20), float(np.clip((e['s'] - 40) / 80, -.2, .2)))
for e in E:
    if e['type'] == 'note': add(mus, kal(midi(e['n'])), e['t'], db(-17), 0)
for i, nn in enumerate([72, 76, 79, 84, 88]): add(mus, kal(midi(nn), 2.2), 28.4 + i * .22, db(-18), 0)      # closing arpeggio after the last line
# voices: pencil a little left, eraser a little right
VO = {e['id']: (e['t'], e['who']) for e in E if e['type'] == 'vo'}
for k, (t0, who) in VO.items():
    a, sr = sf.read(os.path.join(HERE, 'voices', k + '.wav'), dtype='float32'); a = a.mean(1) if a.ndim > 1 else a
    a = soxr.resample(a, sr, SR).astype(np.float32); a = compress(a); a = a / (np.abs(a).max() + 1e-9) * .5
    add(vo, a, t0, 1.0, -.22 if who == 'p' else .22)
duck = np.ones(NS, np.float32)
for k, (t0, who) in VO.items(): duck[int((t0 - .1) * SR):int((t0 + dur[k] + .25) * SR)] = .4
duck = lp(duck, 6, 1).astype(np.float32); mus *= duck[:, None]
mix = np.clip(vo + fol * db(-6) + mus + room, -.98, .98)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int((DUR + .6) * SR)], SR)
print('mix.wav', round(len(mix) / SR, 2), 's peak', round(float(np.abs(mix).max()), 3))
