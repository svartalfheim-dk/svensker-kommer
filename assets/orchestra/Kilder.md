# Orkesteroptagelser til Svenskerne Kommer!

De fire melodier, indkøbsversene og arrangementerne er skrevet til spillet i [score.js](../../src/score.js). Hver WAV-fil her i mappen indeholder en enkelt spillet tone eller ét slag.

[Versilian Studios](https://versilian-studios.com/vsco-community/) udgiver **VS Chamber Orchestra 2 Community Edition** under [CC0 1.0][cc0]. Sam Gossner og Simon Dalzell stod for optagelserne, og Elan Hickler fra Soundemote klippede lydprøverne. Se [udgiverens kreditering](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) og [den medfølgende licens](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE).

## Sådan er filerne fremstillet

Kør `python3 tools/orchestra.py` fra projektmappen med NumPy og SciPy installeret for at genskabe filerne. Scriptet henter de 23 originaler fra den faste revision i tabellen og erstatter kun de tilsvarende WAV-filer. Spillet bruger de lokale lydfiler og fungerer offline.

[Scriptet](../../tools/orchestra.py) blander kanalerne til mono, filtrerer dyb rumlen væk, omsampler til 24 kHz og klipper hvert anslag til. Indtoningen er tilpasset instrumentet, og de sidste 85 ms toner ud. Hver fil er normaliseret til −1 dBFS og gemt som 16-bit PCM. Tonehøjderne i [score.js](../../src/score.js) tager højde for de forskellige oktavnumre i kildematerialet. A4 svarer her til 440 Hz.

## De enkelte optagelser

| Spillets fil | Original WAV fra VSCO 2 CE | Licens |
|---|---|---|
| [harpC3.wav](harpC3.wav) | [KSHarp_C3_mf.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Harp/KSHarp_C3_mf.wav) | [CC0 1.0][cc0] |
| [harpG3.wav](harpG3.wav) | [KSHarp_G3_mf.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Harp/KSHarp_G3_mf.wav) | [CC0 1.0][cc0] |
| [harpD4.wav](harpD4.wav) | [KSHarp_D4_mf.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Harp/KSHarp_D4_mf.wav) | [CC0 1.0][cc0] |
| [harpA4.wav](harpA4.wav) | [KSHarp_A4_mf.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Harp/KSHarp_A4_mf.wav) | [CC0 1.0][cc0] |
| [harpE5.wav](harpE5.wav) | [KSHarp_E5_mf.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Harp/KSHarp_E5_mf.wav) | [CC0 1.0][cc0] |
| [pizzG2.wav](pizzG2.wav) | [pizzT_G1_v1_RR1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/pizzT/pizzT_G1_v1_RR1.wav) | [CC0 1.0][cc0] |
| [pizzD3.wav](pizzD3.wav) | [pizzT_D2_v1_RR1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/pizzT/pizzT_D2_v1_RR1.wav) | [CC0 1.0][cc0] |
| [celloB2.wav](celloB2.wav) | [susvib_B1_v1_1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib/susvib_B1_v1_1.wav) | [CC0 1.0][cc0] |
| [celloF3.wav](celloF3.wav) | [susvib_F2_v1_1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib/susvib_F2_v1_1.wav) | [CC0 1.0][cc0] |
| [spicD4.wav](spicD4.wav) | [VlnEns_Spic_D3_v1_rr1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Violin%20Section/Spic/VlnEns_Spic_D3_v1_rr1.wav) | [CC0 1.0][cc0] |
| [spicA4.wav](spicA4.wav) | [VlnEns_Spic_A3_v1_rr1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Violin%20Section/Spic/VlnEns_Spic_A3_v1_rr1.wav) | [CC0 1.0][cc0] |
| [violinE4.wav](violinE4.wav) | [LLVln_ArcoVib_E4_f.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Violin/Arco%20Vib/LLVln_ArcoVib_E4_f.wav) | [CC0 1.0][cc0] |
| [violinA4.wav](violinA4.wav) | [LLVln_ArcoVib_A4_f.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Violin/Arco%20Vib/LLVln_ArcoVib_A4_f.wav) | [CC0 1.0][cc0] |
| [violinC5.wav](violinC5.wav) | [LLVln_ArcoVib_C5_f.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Violin/Arco%20Vib/LLVln_ArcoVib_C5_f.wav) | [CC0 1.0][cc0] |
| [clarinetD4.wav](clarinetD4.wav) | [DCClar_susLong_D3_v2_rr1_sum.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Woodwinds/Clarinet/susLong/DCClar_susLong_D3_v2_rr1_sum.wav) | [CC0 1.0][cc0] |
| [clarinetBb4.wav](clarinetBb4.wav) | [DCClar_susLong_A#3_v2_rr1_sum.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Woodwinds/Clarinet/susLong/DCClar_susLong_A%233_v2_rr1_sum.wav) | [CC0 1.0][cc0] |
| [fluteE4.wav](fluteE4.wav) | [LDFlute_susNV_E3_v1_1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Woodwinds/Flute/susNV/LDFlute_susNV_E3_v1_1.wav) | [CC0 1.0][cc0] |
| [fluteA4.wav](fluteA4.wav) | [LDFlute_susNV_A3_v1_1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Woodwinds/Flute/susNV/LDFlute_susNV_A3_v1_1.wav) | [CC0 1.0][cc0] |
| [fluteE5.wav](fluteE5.wav) | [LDFlute_susNV_E4_v1_1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Woodwinds/Flute/susNV/LDFlute_susNV_E4_v1_1.wav) | [CC0 1.0][cc0] |
| [hornC4.wav](hornC4.wav) | [MOHorn_sus_C3_v2_1.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Brass/F%20Horn/sus/MOHorn_sus_C3_v2_1.wav) | [CC0 1.0][cc0] |
| [orchDrum.wav](orchDrum.wav) | [BDrumNewhit_v3_rr1_Sum.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Percussion/BDrumNewhit_v3_rr1_Sum.wav) | [CC0 1.0][cc0] |
| [orchTap.wav](orchTap.wav) | [Snare2-HitNS_v1_rr1_Sum.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Percussion/Snare2-HitNS_v1_rr1_Sum.wav) | [CC0 1.0][cc0] |
| [orchTamb.wav](orchTamb.wav) | [Tamb1-Hit_v1_rr1_Sum.wav](https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Percussion/Tamb1-Hit_v1_rr1_Sum.wav) | [CC0 1.0][cc0] |

[cc0]: https://creativecommons.org/publicdomain/zero/1.0/
