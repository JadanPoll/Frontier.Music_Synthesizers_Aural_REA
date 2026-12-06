# Ice Sewer v3 — initial aural reverse engineering

Source: user-supplied `Ice_Sewer_v3.mp3`; embedded artist tag BlueHairedZombie. Original audio is not stored in this public repository; source provenance and redistribution rights have not been established.

## Observations (2026-12-06)

- MP3 metadata: 120.600 s, stereo, 48 kHz, 128 kb/s, Studio One 6.6.4.102451, TBPM=105.
- Independent spectral-flux autocorrelation peaks at 0.57, 1.14 and 1.71 s support the 105 BPM grid. A 16 s phrase is 28 quarter-note beats at that tempo.
- The following spectral pattern recurs at offsets 0, 16, 32 and 48 seconds. Measurements are from a mono 12 kHz decode and Hann-window periodograms of the interior 3.4 s of each 4 s block.

| Time within phrase | Fundamental candidate | Strong spectral components (Hz) |
|---|---|---|
| 0–4 s | B1 | 61.8, 123.5, 185.3, 247.1 |
| 4–8 s | B1 | 61.8, 123.5, 185.3, 247.1 |
| 8–12 s | A1 | 55.0, 110.0, 165.0, 220.0 |
| 12–16 s | G1 | 49.1, 97.9, 147.1, 196.2 |

## Interpretations and competing explanations

- B–B–A–G is a strong candidate for the bass-root sequence. B minor is a tonal hypothesis, not a confirmed key.
- The prominent fifth-class peaks at 185, 165 and 147 Hz can arise as third harmonics of a single bass oscillator. Do not mistake them for independent chord voices without additional evidence.
- Four-second root spans correspond to seven quarter-note beats. This does not establish 7/4 meter: alternative accent groupings, phrase boundaries and meter interpretations remain possible.

## Next discriminating experiments

| Question | Experiment | What would change our reconstruction? |
|---|---|---|
| Which pitches are independent notes? | Track partial amplitudes and onsets; compare harmonic ratios and stereo placement. | Separate melody/chords from oscillator overtones. |
| Where does the rhythmic phrase actually begin? | Overlay beat grid with transient and accent timelines; compare 7/4, 7/8 and other groupings. | Correct sequencer grid and accent pattern. |
| What produces the bass timbre? | Fit harmonic amplitudes over time to additive and subtractive models; audition alternatives. | Reusable instrument patch rather than sampled notes only. |
| Which layers enter and leave? | Compare aligned 16-second repetitions and stereo/time-frequency differences. | Arrangement and candidates for isolating added layers. |
| Does the reconstruction preserve the salient sound? | A/B original and resynthesis at equal loudness; inspect discrepancies in onset, pitch and timbre. | Identify the next consequential missing capability. |

## Representation

Keep evidence and hypotheses in REA; source references in Database; reusable instrument patches in MIDI_Pallete; implementation and DSP investigations in Engineering. Note events describe pitch, onset, duration and velocity independently of instrument synthesis and effects. Avoid committing unlicensed source recordings.

Reproduction: use ffprobe for metadata; decode mono at 12 kHz via ffmpeg; use scipy.signal.periodogram with a Hann window over [start+0.3, start+3.7] s for each 4 s block; for rhythmic analysis use STFT (1024 samples, hop 120), positive differences of log(1+1000*abs(STFT)), summed over frequency, and mean-centered autocorrelation. No source separation or listening validation has been completed.
