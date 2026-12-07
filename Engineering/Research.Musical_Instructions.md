# Musical instructions: transcription, rhythm and motif recovery

## Research goal and stopping tree (REM-01/02/03/06)

Recover an intermediate representation that supports frequent downstream manipulation: MIDI, recomposition, patch learning and navigating transformed musical ideas. This is research, not an automatic mandate to replace the existing viewer. Prefer a working existing model, test complementary failure taxonomies, and stop when the remaining uncertainty does not justify more machinery.

## A. Pitch and note timing: actual Basic Pitch versus actual layer engine

[Basic Pitch](https://github.com/spotify/basic-pitch) 0.4.0 Python/TFLite, CPU, Python 3.10; [browser sibling](https://github.com/spotify/basic-pitch-ts). [Experiment run 47744921584](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47744921584), experiment branch commit 17087d00ed1b7c104e6996e36f83f5ac8b301564; production pinned at 018073e684ba7ae6a7cadc7b596cb03e95d7eb8b. FluidR3_GM sampled audio, 16 kHz mono, 6 nine-second simple mixtures and 6 twelve-second arrangements with independent bass, triadic chords and syncopated melody, five of latter with sampled drums. Quiet melody and balanced cases. 480 known unique pitch/onset events. Actual JS discover/transcribe/render in Node, actual model prediction on mixture, layers and clean stems. Same-pitch detections within 75ms deduplicated for global event metrics; maximum one-to-one pitch/exact MIDI and onset <=75ms matches. Source evaluation uses best layer per true source by SI-SDR, only for evaluation. Offset error is not part of match condition. Audio source notes are generated known events, not a general music dataset.

| Architecture | Matched | Predicted | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|
| Current factors | 244 | 808 | .302 | .508 | .379 |
| Basic Pitch mixture | 323 | 754 | .428 | .673 | .524 |
| Basic Pitch all layers | 404 | 1907 | .212 | .842 | .339 |
| Layer BP with mix agreement | 371 | 1146 | .324 | .773 | .456 |
| Layer BP with factor agreement | 269 | 700 | .384 | .560 | .456 |
| Mix plus factor-supported layer notes | 363 | 1091 | .333 | .756 | .462 |
| Basic Pitch clean stems (oracle) | 404 | 915 | .442 | .842 | .579 |

For mixture BP matched onset MAE 16.8ms vs factor 24.4ms, offset MAE 240.7ms vs 191.6ms. Clean-stem BP still generates many extra events; source separation is not the only failure. Approximate layer masks may distribute same note energy among multiple groups or emphasize overtones; independent inference multiplies candidates. Evidence supports global note inference over per-group inference, not unique causation of every false note.

Known best-source-group factor note F1 .307, layer BP .276, layer BP with mix agreement .303. Real excerpts (first 32s, both Database files) counts: Ice Sewer 142 dedup factor, 97 mix BP, 779 layer BP; Christmas Day 333, 403, 899. No reference note labels, so counts are warning not accuracy evidence. Warm inference ~0.19–0.27s for 9–12s mixture, .66–.67s for 32s mix; layer inference 3.30–5.85s for 32s, first call 10.78s including initialization/JIT. Not Safari performance.

## B. Decode once, challenge note admission, then attribute

[Experiment run 47745448517](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47745448517), branch commit 8c7c2d7dcde56432579b68de55927df7bec8f352 (see run for exact workflow revision). Reuse the same model outputs for 25 decoder variants: onset threshold .4/.6/.75, frame .3/.45, duration 80/160ms, melodia trick on/off, plus default .5/.3/128/on. Also test three octave/harmonic suppression ratios and factor agreement. No repeated inference per decoder. Six folds keep balance/quiet variants of each arrangement family together; select best F1 on remaining families.

| Decoder | Matched | Predicted | F1 |
|---|---:|---:|---:|
| Default | 323 | 754 | .524 |
| .6/.3/80/on | 369 | 750 | .600 |
| .6/.3/80/off | 333 | 523 | .664 |
| .6/.45/80/off | 311 | 427 | .686 |
| .6/.45/160/off | 281 | 372 | .660 |
| Held-out family threshold choice | 302 | 438 | .658 |
| Default + octave suppression .70 | 313 | 705 | .528 |
| Default + factor agreement | 231 | 406 | .521 |

The best tested decoder trades 12 matched notes for 327 fewer predictions than default. Disabling melodia trick and tightening frame/onset evidence rejects many weak candidates, but may also omit legitimate sustained or weak notes. Shorter minimum duration allows brief notes to remain while stronger evidence constrains admission. Blanket octave suppression has negligible benefit at best; real octave doubling is a relevant negative case. The strong aggregate result is bounded by one sampled bank and arrangement taxonomy. On real excerpts, .6/.45/80/off reduces Ice Sewer 97 -> 19 and Christmas Day 403 -> 83; absence of ground truth means a universal strict default is premature. Keep decoding as a cheap adjustable stage, not repeated model calls.

Attribution experiment: use correct default mixture matches only (323), oracle best group per original stem based on whole-source SI-SDR, then score rendered layer STFT near each note's first six harmonics, weighted 1/sqrt(h); compare strongest fundamental only, harmonic energy multiplied by factor-event support (.25 or 1), and fundamental with support. Agreement counts 177,158,177,164 respectively. Oracle group mapping itself is not unique in several mixtures. This is agreement with best-source group, not validated physical identity. No support for hard assignment based on these rules. Better representation may be global events with ambiguous/independent layer evidence. The key explanatory bridge: recognition requires knowing a note exists; attribution requires independently resolving who played it. These are separate contracts.

## C. Percussion and rhythmic constituent recovery

Existing reference implementation: [librosa median-filter HPSS](https://librosa.org/doc/main/api/generated/librosa.decompose.hpss.html) (Fitzgerald 2010). Native local matrix using TimGM6mb via FluidSynth, four independent sampled bass/chord/melody arrangements at beat periods .50,.42,.60,.46s; 32 drum times each, sampled kick 36, snare 38, closed/open hat 42/46; level RMS 0,.012,.03,.065 against 3 pitched stems each RMS .07. Evaluate unique drum times (not drum class or overlapping hits), one-to-one onset match within 75ms. Compare existing broadband gate reimplementation (SciPy STFT scaling differs from production FFT, not bit-identical), multiband log spectral flux (30–200,200–1800,1800–7500 Hz; normalize each band by 95th percentile; max across bands, threshold 1.0 or .65, min gap 80ms), median HPSS mask (17 time/frequency frames, power2) followed by same flux.

| Method | Aligned drums hits/384 | Aligned predictions | Shifted drums hits/384 | Shifted predictions | Drum-free predictions (4 controls) |
|---|---:|---:|---:|---:|---:|
| Broadband gate proxy | 59 | 59 | 69 | 69 | 0 |
| Flux 1.0 | 369 | 398 | 277 | 540 | 155 |
| HPSS + flux 1.0 | 381 | 529 | 293 | 618 | 191 |
| Flux .65 | 384 | 613 | 303 | 656 | 219 |

Shift each drum by +120/-85/+75ms cyclically to break accidental onset co-occurrence. Initial high apparent recall is confounded by pitched onsets on grid. HPSS exposes transient energy but does not uniquely identify percussion, including struck pitched instruments.

Follow-up on shifted arrangements: examine positive power novelty after minus before each flux .65 candidate (1024 FFT, 160 hop, four frames after vs prior local mean). High-frequency innovation 1700–7500Hz: strict flatness>.16 and high fraction>.08; relaxed .09/.04. Optional low impulse rule: novelty energy below 180Hz >.55 of total and low-band early/tail energy ratio >3.5. Results:

| Rule | Hit | Predicted | F1 | Drum-free predictions |
|---|---:|---:|---:|---:|
| Strict novelty | 79 | 80 | .341 | 1 |
| Strict + low | 103 | 104 | .422 | 1 |
| Relaxed novelty | 163 | 180 | .578 | 9 |
| Relaxed + low | 167 | 184 | .588 | 9 |

A frequency-rich transient and rapid low-frequency decay are complementary evidence. Relaxed novelty recovers more true drum times than the conservative broadband proxy with some false positives. The extra low-impulse rule has small marginal gain in the relaxed condition; no reason to add it unconditionally. Quiet hits remain difficult (20/128 at lowest level for relaxed+low). Never infer drum class from these gates. General onsets may be useful as rhythmic navigation even when not percussion. No automatic noise-MIDI substitution or new deployment gate on this evidence. Beat/tempo, metrical interpretation, and class-specific drum recovery remain separate problems.

## D. Transformed passage recognition without exact MIDI

Related literature: Müller and Clausen, Transposition-Invariant Self-Similarity Matrices (ISMIR 2007). Practical goal: find similar ideas under transposition, different tempo, different timbre, local rhythmic variation and ornamentation, even when transcription is unreliable.

Local native audio experiment: 12 distinct eight-note tonal motifs with diverse interval/rhythmic contours, TimGM6mb sampled sounds; reference programs piano/guitar/flute/organ, alternate trumpet/electric keys/violin/saw. 6 positive transformations per motif (transpose +5, tempo .28->.39s unit, different instrument, combined -3 semitones + slower + instrument + bass, added grace notes + transposition, nonuniform note duration change); 4 negatives (reverse, shuffled same pitch set, distinct motif, transformed distinct motif), 120 pairs. Chroma: Hann 2048 FFT/hop320 at 16kHz, log-interpolated local spectral peaks >7.5% max, weight magnitude^1.3/sqrt(f), map to nearest pitch class, L2 normalize frames. Compare fixed time ordered chroma, mean chroma cosine, resample 48 frames, best single circular shift across full resampled sequence, bounded DTW (top3 shifts, +/-8 frames, .17 horizontal/vertical step penalty). AUC on all pairs and within-query ranking:

| Method | AUC | Within-query correct ranking |
|---|---:|---:|
| Fixed | .395 | .396 |
| Global chroma | .478 | .486 |
| Duration-normalized | .538 | .538 |
| + consistent transposition | .995 | .997 |
| + bounded local warping | .999 | 1.000 |

Transposition, temporal scale and order are separate constituent operations. Global chroma confuses reordered same-note phrases, whereas one consistent chroma rotation preserves ordered harmonic evolution. Warping raises rhythm-change mean positive score .657->.900; other improvements tiny. These are known-segment bounds and a small designed taxonomy; not general motif recognition accuracy. Chroma conflates octave and simultaneous notes. A similar chord progression is not proof of the same melody.

Real audio validation: 14 fixed four-second excerpts from Ice Sewer at 0,4,8,12,20,28,36,48,60,72,80,92,100,112s. ffmpeg asetrate/aresample/atempo create 3 variants per query (+5 semitones same length, 1.33x speed same pitch, -3 semitones and .78x speed). Retrieve exact original source among 14 known windows. Top1: fixed 9/42, global chroma 14/42, resampled 15/42, resampled+shift 33/42, DTW 33/42. Top3 best 39/42. Independently search continuous full track at .20s start steps, 32 resampled points, scale candidates .70,.80,.90,1,1.12,1.25,1.4,1.55; 12 shifts and distinct nonoverlapping top5 candidates (starts separated >.7 min window duration). Exact-source criterion start +/- .4s and length +/- .65s. Top1 21/42, top3 26/42, top5 29/42. Some retrieved alternatives may be genuinely related passages; exact source is a stricter criterion. Duration/start search is materially harder than known-window comparison. Short repetitive passages can match by chance, so return navigable candidates, not a classification. For the real first 4s query, fixed chroma ranks 4,20,52,36,16s; shift allows 8s (.891) and 24s (.805) among top5, plausible changed harmonic material but not verified melody identity.

## Decisions

1. Best next deployment candidate: optional global Basic Pitch notes with separate evidence/decoder controls, only after assessing browser inference and real excerpt usefulness. Do not replace factor-based per-layer MIDI or assign every note to a single source automatically.
2. Rhythm: preserve distinction between general rhythmic attacks and likely percussion. The novelty results motivate a targeted later on-demand pulse cue; they do not justify generating extra MIDI noise hits automatically.
3. Motifs: strong evidence for economical ordered chroma, global transposition, duration normalization. Local warping is useful for altered note timing but not clearly needed for real source retrieval. A lightweight optional related-passage search is a compelling candidate; actual sliding-search accuracy and false matches bound the claim.
4. Stop additional broad parameter grids. Research-only changes; no production viewer or layer-engine changes in these audits.


## E. Real failure: EastWing_v2, human-labeled drum layer

User-provided full exported layer 1, EastWing_v2_layer-1_Drums_percussion_16k.wav, 1,464,304 mono float samples at 16 kHz (91.519s). Human reports audible percussion and piano leakage. RMS -22.06 dBFS, peak .8774. No aligned original or independent stems in this particular local experiment. Cannot uniquely attribute leakage to NMF factorization, grouping, or mask overlap.

SciPy Hann STFT 1024, hop160: 81.6% of spectral power below 180Hz, 13.1% 180–500Hz, 4.5% 500–2000Hz, .9% 2–7.9kHz (rounding). Dominant low peaks change between sections (e.g. 203.1/93.8/265.6Hz at 0–8s, 171.9/109.4/78.1Hz at 8–24s). Positive log-spectrum flux autocorrelation peaks at .38s (.648 normalized), 1.52s (.640), 1.14s (.637), .76s (.610). This supports recurring rhythmic activity, not source identity.

Median HPSS with 31-frame temporal and 17-bin spectral filters, squared soft masks: 73.6% power-weighted harmonic-mask share, including 76.3% below 180Hz. Output persistent RMS -24.22dBFS, transient -30.68dBFS. This does not mean 74% piano: ringing/repeating drums also produce persistent spectral ridges. Detected flux events (357), median 120–240ms post-attack power versus first 50ms peak: -2.94dB at 30–180Hz, -4.74 at 180–500Hz, -2.81 at 500–2000Hz, -4.04 at 2–7.9kHz. These are mixture-layer aggregate envelopes, not isolated instrument decay constants. Overlapping/repeated attacks and sustain confound the measurement.

Recurrence-based alternative: optimize flux phase coherence over .377–.383s -> .3797s. Median magnitude template across 4-grid (1.5188s) cycles, linearly interpolated time bins, capped ratio mask with original phase. Held out every fourth cycle (15). Median cosine .772 vs template rotated .19s .729, .38s .767, .57s .727, .76s .776. Thus attack phase matters somewhat but 4-grid phase template lacks distinctive evidence over a simpler two-grid pattern; shared stationary low frequencies dominate cosine. Recurring candidate RMS -30.19dBFS, residual -25.32dBFS. Neither is validated as a clean drum/piano stem. Do not deploy automatic HPSS or recurrence postprocessing from these tests. Next discriminating experiment: on the original mix, inspect individual W/H factors inside the manually identified drum group; compare ungrouped masks to group masks, then assess repeated-hit templates conditioned on attack and spectral evolution against sampled drums plus independent piano, including synchronized piano attacks and ringing percussion. Separate whether leakage originates before grouping or during grouping. Use a real excerpt listening comparison, not solely spectral consistency.

## F. Shared-level timeline (v0.6.9)

Reuses normalized mixture STFT V and ratio-mask W/H estimates. Per frame, sum one-sided spectral power (double interior bins); group power is sum of mixture power times squared group mask. For each .25s-or-coarser activity bucket, retain maximum frame power relative to maximum mixture-frame power over the entire recording and sum group/mix frame powers for local relative level. Height uses -40..0 dB with same reference across rows; shade uses -30..0 dB local mix ratio. These are STFT proxies, not exact waveform RMS or additive source percentages (correlated components have cross terms). No additional FFT or waveform rendering. Existing activity and grouping remain unchanged. Numerical canary: 10:1 magnitude ratio and tenfold overall level change produced exactly 20dB separation between rows and 20dB height-level change across time, while local relative level remained constant. Viewer syntax checked, Safari visual fit unverified.


## G. Drum separation rather than drum onset detection

[Production-engine audit, run 47761503983](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47761503983), experiment commit b0e00ba9b9bf782ddd8a4a33f2f94fa63655731f, production pinned d07726c1c0722d8ea0afdd4f654f78adce2b0e82. Actual JS discovery and waveform render, original grouping and singleton factors using the same W/H and ratio masks. Twelve FluidR3_GM sampled mixtures (three arrangement families with bass/chords/melody, quiet melody or balanced, aligned or cyclically shifted drums +120/-85/+75 ms, including two drum-free controls excluded from waveform metrics). Five positive arrangements per timing condition; sampled kick/snare/hats. Greedy oracle unions select candidates maximizing true waveform SI-SDR, stopping when no gain. Compare to median HPSS (1024 FFT, hop160, 31 temporal and 17 spectral bins, power-2 mask). This matrix evaluates drum waveform recovery, unlike the previous onset detector and pitch transcription matrices.

| Method | Median SI-SDR improvement dB | Median projected drum/pitched power ratio dB | Median projected drum gain |
|---|---:|---:|---:|
| Best existing group | 5.712 | 3.016 | .368 |
| Best singleton factor | 11.316 | 15.164 | .334 |
| Greedy group union | 7.320 | .891 | .510 |
| Greedy factor union | 12.318 | 12.106 | .428 |
| Greedy factor subset within best group | 10.176 | 13.027 | .334 |
| HPSS on mix | 6.610 | -4.880 | .597 |
| HPSS on best group | 9.481 | 10.795 | .292 |

Projection is simultaneous least-squares fit onto known stems; residual is unmodeled, not a source attribution. SI-SDR is scale-invariant; low drum gain is a separate recovery limitation. Oracle selectors use known true drums only for evaluation, not automatic deployment. In shifted case poly-9 the best group [6,9,12,7] improved 4.780dB; keeping only factor 7 improved 11.807dB, and union of 7 and 13 improved 15.752dB. The shifted condition median best group 4.780 vs singleton 11.510 vs union 14.876; aligned condition 6.894 vs 9.066 vs 11.286. Grouping can destroy separation already present in the individual factors; HPSS postprocessing sometimes removes contamination but also drum energy. The test is bounded by one sample bank and small arrangement taxonomy; control cases do not assess automatic false assignments.

Real EastWing_v2.mp3 (full original from Database, ffmpeg mono16k, blob 91c6314eb03ad53ad601807327dbd94efe5d30bc): actual engine produced four groups with membership [0,2,6,15,9,11,13,3,14,12], [4,5,8,10], [7], [1]. First group includes ten of sixteen factors; examples k0 root62.5Hz, low-band power98.4%, periodic .650; k6 root80.3Hz, high-band power16.9%, periodic .937; k3 root163.9Hz periodic .980; k12 root123.5Hz periodic .926; k13 root219.9Hz low-band power .5%, periodic .781. All have recurring flux around .38s; recurrence alone does not resolve them. These are zero-based factor IDs and inferred roots, not true instrument identities. Original decoding differs from browser resampling; group identity is consistent with the reported first-layer contamination but the uploaded waveform was not numerically matched to this rerender. Complete-link distance uses normalized harmonic shape and weak aggregate temporal statistics; penalty for register distance starts beyond 1.5 octaves. Single-ridge drum resonances and pitched notes can appear similar in that representation; a group of ten such factors is a concrete localization target, not proof of which individual factors are piano.

## H. Recurring event template acquisition under coupled accompaniment

Local native TimGM6mb FluidSynth, 12 mixtures = 3 programs (piano0, electric piano4, tubular bells14) x changing vs fixed repeating pitched patterns x drum RMS .035/.09 (pitched RMS .07). Kick, snare, closed hat, 30 hits on .375s grid. All pitched attacks synchronized. Learn 36-frame 1024 FFT/hop160 magnitude templates by four known grid phases using first 14 hits, apply to second half using capped magnitude ratio mask and original mixture phase. Median or lower-quartile across occurrences; oracle uses clean drum magnitude templates. Evaluate held-out interval from hit15 through hit29; HPSS baseline. Runtime 6.43s.

| Method | Changing pitched accompaniment median SI-SDRi dB | Fixed repeating pitched accompaniment |
|---|---:|---:|
| HPSS | 6.970 | 5.069 |
| Median mixture template | 4.392 | .100 |
| Lower-quartile mixture template | 6.238 | .090 |
| Clean drum template oracle | 7.840 | 9.168 |

Known hit timing and phase are oracle inputs; this tests acquisition, not automatic rhythmic detection. Lower-quantile selection reduces contamination when accompaniment varies; when both sources repeat, it learns both. Clean template substantially improves results but not universally (loud drums plus changing tubular bells oracle -3.001dB), so template and original-phase mask have limitations even with ground truth. Implication: prioritize preserving and selectively reassigning factors, guided by human labels or independent acoustic evidence; test whether finer attack/decay trajectories predict factor suitability before globally changing grouping. Expose an optional split/refine path if evidence supports it; don't indiscriminately split all instruments or claim every recurring constituent is percussion. No production algorithm changes in this investigation.
