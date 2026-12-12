"""Genskab de små orkesterfiler. Spillet og dets build kræver ingen Python."""
from io import BytesIO
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen
import warnings

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfiltfilt

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'orchestra'
BASE = 'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/'
RATE = 24000
# Lokal fil, original, start i sekunder, længde i sekunder, indtoning i ms.
RECORDINGS = [
    ('harpC3', 'Strings/Harp/KSHarp_C3_mf.wav', 0, 2.1, 2),
    ('harpG3', 'Strings/Harp/KSHarp_G3_mf.wav', 0.048, 2, 2),
    ('harpD4', 'Strings/Harp/KSHarp_D4_mf.wav', 0.012, 1.81, 2),
    ('harpA4', 'Strings/Harp/KSHarp_A4_mf.wav', 0.011, 1.37, 2),
    ('harpE5', 'Strings/Harp/KSHarp_E5_mf.wav', 0.012, 1.04, 2),
    ('pizzG2', 'Strings/Cello Section/pizzT/pizzT_G1_v1_RR1.wav', 0.002, 1.14, 3),
    ('pizzD3', 'Strings/Cello Section/pizzT/pizzT_D2_v1_RR1.wav', 0.003, 1.08, 3),
    ('celloB2', 'Strings/Cello Section/susvib/susvib_B1_v1_1.wav', 0.343, 2.35, 44),
    ('celloF3', 'Strings/Cello Section/susvib/susvib_F2_v1_1.wav', 0.26, 2.35, 47),
    ('spicD4', 'Strings/Violin Section/Spic/VlnEns_Spic_D3_v1_rr1.wav', 0.019, 0.65, 6),
    ('spicA4', 'Strings/Violin Section/Spic/VlnEns_Spic_A3_v1_rr1.wav', 0.042, 0.56, 6),
    ('violinE4', 'Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_E4_f.wav', 0, 1.48, 14),
    ('violinA4', 'Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_A4_f.wav', 0.022, 1.48, 14),
    ('violinC5', 'Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_C5_f.wav', 0.018, 1.63, 14),
    ('clarinetD4', 'Woodwinds/Clarinet/susLong/DCClar_susLong_D3_v2_rr1_sum.wav', 0.063, 1.62, 14),
    ('clarinetBb4', 'Woodwinds/Clarinet/susLong/DCClar_susLong_A#3_v2_rr1_sum.wav', 0.112, 1.83, 14),
    ('fluteE4', 'Woodwinds/Flute/susNV/LDFlute_susNV_E3_v1_1.wav', 0.101, 1.54, 16),
    ('fluteA4', 'Woodwinds/Flute/susNV/LDFlute_susNV_A3_v1_1.wav', 0.102, 1.68, 16),
    ('fluteE5', 'Woodwinds/Flute/susNV/LDFlute_susNV_E4_v1_1.wav', 0.093, 1.58, 16),
    ('hornC4', 'Brass/F Horn/sus/MOHorn_sus_C3_v2_1.wav', 0.055, 1.7, 14),
    ('orchDrum', 'Percussion/BDrumNewhit_v3_rr1_Sum.wav', 0, 0.78, 1),
    ('orchTap', 'Percussion/Snare2-HitNS_v1_rr1_Sum.wav', 0, 0.52, 1),
    ('orchTamb', 'Percussion/Tamb1-Hit_v1_rr1_Sum.wav', 0, 0.44, 1),
]


def prepare(data, name, start, duration, attack):
    with warnings.catch_warnings():
        warnings.filterwarnings('ignore', category=wavfile.WavFileWarning)
        rate, samples = wavfile.read(BytesIO(data))
    mono = samples.astype(np.float64)
    if mono.ndim == 2:
        mono = mono.mean(axis=1)
    # Fjern lavfrekvent rumlen fra mikrofonerne uden at forskyde anslaget.
    cutoff = {'orchTap': 94, 'orchTamb': 540}.get(name, 32)
    highpass = butter(2, cutoff, btype='highpass', fs=rate, output='sos')
    clean = sosfiltfilt(highpass, mono)
    out = resample_poly(clean, RATE, rate)
    first, count = round(RATE * start), round(RATE * duration)
    out = out[first:first+count]
    if len(out) != count:
        raise ValueError(f'Optagelsen {name} er for kort')
    fade = round(RATE * attack / 1000)
    out[:fade] *= np.sin(np.linspace(0, np.pi / 2, fade)) ** 2
    tail = round(RATE * .085)
    out[-tail:] *= np.cos(np.linspace(0, np.pi / 2, tail)) ** 2
    out *= 32767 * 10 ** (-1 / 20) / np.max(np.abs(out))
    wavfile.write(OUT / (name + '.wav'), RATE, np.rint(out).astype(np.int16))


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True, parents=True)
    for name, source, start, duration, attack in RECORDINGS:
        print(name)
        with urlopen(BASE + quote(source), timeout=40) as response:
            prepare(response.read(), name, start, duration, attack)
