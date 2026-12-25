"""Boucle de la procession : bourdon et aulos générés (Higgsfield, elevenlabs_music_v2_5), tambour, lyre et réponse d'aulos fabriqués ici.
   python3 sources/eleusis/musique.py original.mp3 sortie.wav"""
import sys, subprocess, wave, numpy as np
S = 44100; r = np.random.default_rng(3); v = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', sys.argv[1], '-ac', '2', '-ar', str(S), '-f', 's16le', '-'], capture_output=True).stdout, 'int16').reshape(-1, 2) / 32768
v = v[int(3.6 * S):int(86 * S)]; n = 4 * S; t = np.linspace(0, np.pi / 2, n)[:, None]; b = v[n:].copy(); b[-n:] = b[-n:] * np.cos(t) + v[:n] * np.sin(t); L = len(b); D = L / S
sec = np.zeros((L, 2)); mou = np.zeros((L, 2))
def pose(x, t0, g=1, pan=0, ou=sec):   # tout est posé en rond : ce qui dépasse la fin revient au début
    i = (np.arange(len(x)) + int(t0 * S)) % L; np.add.at(ou, (i, 0), x * g * (1 - max(0, pan))); np.add.at(ou, (i, 1), x * g * (1 + min(0, pan)))
def tambour(f=68, d=1.1):
    t = np.arange(int(d * S)) / S; h = f * (1 + .9 * np.exp(-t * 34)); s = np.sin(2 * np.pi * np.cumsum(h) / S) * np.exp(-t * 6.5); p = np.convolve(r.standard_normal(len(t)), np.ones(60) / 60, 'same') * np.exp(-t * 42) * 2; return s + p
def lyre(f, d=3.2):   # corde pincée
    n = int(S / f); y = np.convolve(r.uniform(-1, 1, n), np.ones(9) / 9, 'same'); o = np.zeros(int(d * S)); 
    for i in range(0, len(o), n): k = min(n, len(o) - i); o[i:i + k] = y[:k]; y = .4985 * (y + np.roll(y, 1))
    return o * np.minimum(1, np.arange(len(o)) / 90)
def aulos(f, d):      # tube cylindrique : harmoniques impaires, un peu de souffle, une attaque par en dessous
    t = np.arange(int(d * S)) / S; h = f * (1 - .035 * np.exp(-t * 9) + .004 * np.sin(2 * np.pi * 4.6 * t) * np.minimum(1, t)); p = 2 * np.pi * np.cumsum(h) / S; s = sum(np.sin(p * k) * a for k, a in [(1, 1), (3, .42), (5, .2), (7, .09)]) + np.convolve(r.standard_normal(len(t)), np.ones(5) / 5, 'same') * .1; return s * np.minimum(1, t / .09) * np.minimum(1, (d - t) / .35)
pas = 44; T = D / pas
for i in range(pas): pose(tambour(66 if i % 2 else 72), i * T + r.normal(0, .012), [.30, .19][i % 2] * r.uniform(.9, 1.08), .1 if i % 2 else -.1)
RE, MI, FA, SOL, LA, DO, RE2 = 146.83, 164.81, 174.61, 196, 220, 261.63, 293.66
for t0, f in [(5, LA), (5.95, RE), (15.6, FA), (16.5, MI), (17.45, RE), (28.8, SOL), (29.8, LA), (39.6, DO), (40.6, LA), (41.5, FA), (42.6, RE), (54, RE2), (55, LA), (66.2, FA), (67.2, SOL), (68.1, MI), (69.2, RE), (77, LA)]: pose(lyre(f), t0, .11, r.uniform(-.45, .45), mou)
e = np.array([np.sqrt((b[i:i + S // 2] ** 2).mean()) for i in range(0, L - S // 2, S // 2)])
for t0, P in [(8.2, [(LA * 2, 1.6), (SOL * 2, .7), (FA * 2, 2.2)]), (20.5, [(RE2 * 1, 1.0), (FA * 2, .8), (MI * 2, 2.6)]), (44, [(DO * 2, 1.4), (LA * 2, .8), (SOL * 2, .6), (LA * 2, 2.6)]), (57, [(FA * 2, 1.2), (MI * 2, .8), (RE2, 3)]), (70.5, [(LA * 2, 2.2), (SOL * 2, .5), (FA * 2, .7), (MI * 2, 2.8)])]:
    for f, d in P: pose(aulos(f, d + .12), t0, .035, .35, mou); t0 += d
# un grand espace vide autour de la lyre et de l'aulos
k = int(3.4 * S); q = np.arange(k) / S; ir = r.standard_normal((k, 2)) * np.exp(-q * 1.9)[:, None]; ir = np.stack([np.convolve(ir[:, c], np.ones(7) / 7, 'same') for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); N = L
IR = np.zeros((N, 2)); IR[:k] = ir; rev = np.fft.irfft(np.fft.rfft((mou + sec * .12), axis=0) * np.fft.rfft(IR, axis=0), N, axis=0)
o = b * .82 + sec + mou * .55 + rev * .8; k = int(T * .62 * S); o = np.roll(o, -k, 0); f = int(.05 * S); w = np.sin(np.linspace(0, np.pi / 2, f))[:, None]; o[:f] *= w; o[-f:] *= w[::-1]; o *= .84 / np.abs(o).max()
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(S); w.writeframes((o * 32767).astype('int16').tobytes()); print('boucle de', round(D, 2), 's')
