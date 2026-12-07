# Ice Sewer v3 — initial aural reverse engineering

Source: user-supplied `Ice_Sewer_v3.mp3`; embedded artist tag BlueHairedZombie. [Recording](../../Database/Ice_Sewer_v3.mp3) is now present in Database (Git blob 68b9296d6d3ff7170dbd9384e9641f816e9d538a). Source redistribution rights have not been independently verified.

**Q.** How is the piece constructed from a small set of recurring musical ideas, and what changes between repetitions?

**M.** Recurring bass roots, independent voices, oscillator harmonics, rhythmic grouping and arrangement changes are distinct constituent explanations.

## C-ICE-01 — measured observations (2026-12-06)

- MP3 metadata: 120.600 s, stereo, 48 kHz, 128 kb/s, Studio One 6.6.4.102451, TBPM=105.
- Independent spectral-flux autocorrelation peaks at 0.57, 1.14 and 1.71 s support the 105 BPM grid. A 16 s phrase is 28 quarter-note beats at that tempo.
- The following spectral pattern recurs at offsets 0, 16, 32 and 48 seconds. Measurements are from a mono 12 kHz decode and Hann-window periodograms of the interior 3.4 s of each 4 s block.

| Time within phrase | Fundamental candidate | Strong spectral components (Hz) |
|---|---|---|
| 0–4 s | B1 | 61.8, 123.5, 185.3, 247.1 |
| 4–8 s | B1 | 61.8, 123.5, 185.3, 247.1 |
| 8–12 s | A1 | 55.0, 110.0, 165.0, 220.0 |
| 12–16 s | G1 | 49.1, 97.9, 147.1, 196.2 |

## B — interpretations and competing explanations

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

## C-ICE-02 — recurrence and navigation

Later comparison of 4s passages separated by 16s found cosine similarities .749–.975 across much of the first 48s; similarity dropped to .563 for the 48s/64s pair. This is consistent with recurring sections, not exact stem identities. Ordered chroma plus consistent transposition improved transformed-query retrieval; see [C-MOTIF-01](../Benchmarks/Musical_Instructions.md). The next compositional task remains discriminating independent note lines from bass partials, not merely matching a recurring chord color.

Reproduction: use ffprobe for metadata; decode mono at 12 kHz via ffmpeg; use scipy.signal.periodogram with a Hann window over [start+0.3, start+3.7] s for each 4 s block; for rhythmic analysis use STFT (1024 samples, hop 120), positive differences of log(1+1000*abs(STFT)), summed over frequency, and mean-centered autocorrelation. Initial certificate did not validate source identities by listening; no independent stems or MIDI. Later navigation evidence does not certify the exact score.

## B — perceptual reading across the arrangement (2026-12-07)

Gemini listening report supplied by the user: low sustained organ/synth opening (0–16s), percussion over ostinato (16–64s), bright arpeggiated motif over pads (64–100s), low impact and fading organ from ~104s. Its v0.6.12 trace interpretation reports changes at 16/64/104s and two organ labels. These are proposed perceptual landmarks, not certified instrument identities; the earlier measured 16s recurrence and weaker similarity across 64s support investigating the contrast. The latest raw JSON was not independently inspected in this follow-up. Keep the high-register motif's source identity open; compare constituent unions by audition. Do not infer discarded percussion from high-band model error or clean drum separation from HPSS alone (C-SEP-03/05).
