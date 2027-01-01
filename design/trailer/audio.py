"""Música y efectos del tráiler, sintetizados aquí mismo (sin muestras de nadie).
Uso:  python design/trailer/audio.py docs/trailer/audio.wav"""
import sys
import wave

import numpy as np

SR, LONG, BEAT = 48000, 14.5, 0.5
CUTS = [2.5, 5.5, 8.0, 10.0, 12.0]
mix = np.zeros((int(SR * LONG), 2))
rng = np.random.default_rng(7)


def add(sound, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    sound = sound[: len(mix) - i]
    mix[i : i + len(sound), 0] += sound * gain * np.cos((pan + 1) * np.pi / 4) * 1.414
    mix[i : i + len(sound), 1] += sound * gain * np.sin((pan + 1) * np.pi / 4) * 1.414


def time(long):
    return np.arange(int(SR * long)) / SR


def note(n):
    return 440 * 2 ** ((n - 69) / 12)


def smooth(x, width):
    return np.convolve(x, np.ones(width) / width, "same")


def fade(x, start=0.005, end=0.02):
    a, b = int(start * SR), int(end * SR)
    x = x.copy()
    x[:a] *= np.linspace(0, 1, a)
    x[-b:] *= np.linspace(1, 0, b)
    return x


def pluck(n, long=0.5):  # marimba suave
    t, f = time(long), note(n)
    return fade(np.sin(2 * np.pi * f * t) * np.exp(-7 * t) + 0.35 * np.sin(2 * np.pi * f * 3.99 * t) * np.exp(-22 * t), 0.002)


def pad(notes, long):
    t, out = time(long), 0
    for n in notes:
        for detune in (-0.06, 0.05):
            f = note(n + detune)
            out = out + sum(np.sin(2 * np.pi * f * k * t + n) / k**2 for k in (1, 2, 3))
    return fade(out / len(notes), 0.12, 0.25)


def bass(n, long=0.42):
    t, f = time(long), note(n)
    return fade(np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t))) * np.exp(-3 * t), 0.004, 0.05)


def kick():
    t = time(0.28)
    return fade(np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 32)) * 0.5)) * np.exp(-13 * t), 0.001)


def clap():
    t = time(0.2)
    x = rng.standard_normal(len(t))
    return fade((x - smooth(x, 24)) * np.exp(-26 * t), 0.001)


def hat(long=0.05):
    x = rng.standard_normal(int(SR * long))
    return fade((x - smooth(x, 5)) * np.exp(-70 * time(long)), 0.001, 0.005)


def whoosh(long=0.5):
    t = time(long)
    x = rng.standard_normal(len(t))
    return fade((smooth(x, 9) - smooth(x, 90)) * np.sin(np.pi * t / long) ** 3, 0.01, 0.05)


def click():
    t = time(0.05)
    return fade(np.sin(2 * np.pi * 1900 * t) * np.exp(-110 * t) + 0.5 * np.sin(2 * np.pi * 620 * t) * np.exp(-80 * t), 0.0005, 0.01)


# Fa mayor 7, Sol, La menor 7, Do: un acorde cada dos pulsos desde el primer corte
CHORDS = [((53, 57, 60, 64), 29), ((55, 59, 62, 67), 31), ((57, 60, 64, 67), 33), ((52, 55, 60, 64), 36)]
add(pad((57, 60, 64, 67), 2.6), 0, 0.05)
for i in range(18):  # las ondas de la primera escena
    add(pluck([69, 72, 76, 79, 76, 72][i % 6], 0.35), 0.1 + i * BEAT / 4, 0.05 + 0.006 * i, (-1) ** i * 0.5)
t = time(1.1)
add(fade(smooth(rng.standard_normal(len(t)), 6) * (t / 1.1) ** 3, 0.01, 0.02), 1.4, 0.16)

at, i = CUTS[0], 0
while at < 12.0 - 1e-6:
    notes, root = CHORDS[i % 4]
    add(pad(notes, 1.15), at, 0.055)
    for j, step in enumerate((0, 0.75, 1.5)):
        add(bass(root + (12 if j == 1 else 0)), at + step * BEAT, 0.2)
    for j in range(8):
        add(pluck(notes[(j * 3 + i) % 4] + 12), at + j * BEAT / 4, 0.085 if j % 2 == 0 else 0.05, 0.45 * (-1) ** j)
    for beat in range(2):
        add(kick(), at + beat * BEAT, 0.5)
        add(hat(), at + (beat + 0.5) * BEAT, 0.09, 0.2)
        add(hat(), at + (beat + 0.75) * BEAT, 0.04, -0.3)
    add(clap(), at + BEAT, 0.13)
    at, i = at + 1.0, i + 1
for cut in CUTS:
    add(whoosh(), cut - 0.3, 0.3, 0.2)
for moment in (2.5 + 0.7, 5.5 + 1.0, 8 + 0.5, 10.2, 10.7, 11.25):
    add(click(), moment, 0.3)
add(kick(), 12.0, 0.6)
add(pad((48, 55, 60, 64, 67, 71), 2.5), 12.0, 0.12)
add(bass(36, 1.8), 12.0, 0.22)
for j, n in enumerate((72, 76, 79, 83, 84)):
    add(pluck(n, 1.4), 12.0 + j * BEAT / 4, 0.12, -0.5 + j * 0.25)

wet = np.zeros_like(mix)  # un poco de sala
for delay, gain in ((0.031, 0.22), (0.047, 0.18), (0.073, 0.13), (0.109, 0.09), (0.151, 0.06)):
    d = int(delay * SR)
    wet[d:] += mix[:-d, ::-1] * gain
mix += wet
mix[-int(0.7 * SR) :] *= np.linspace(1, 0, int(0.7 * SR))[:, None] ** 1.5
mix = np.tanh(mix * 1.5 / np.percentile(np.abs(mix), 99.7) * 0.72)
mix *= 0.89 / np.abs(mix).max()
print(f"pico {20 * np.log10(np.abs(mix).max()):.1f} dB, media {20 * np.log10(np.sqrt((mix**2).mean())):.1f} dB")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
