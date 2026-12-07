# Recovering reusable synthesis recipes from constituent audio

Research investigation, not a deployed viewer feature. The intended frequent downstream use is to turn a discovered sound into a reusable approximate instrument that can play new notes, instead of needing to name it or select a fixed preset.

## Research admission and stopping points

- High-value capability: recover and reuse unfamiliar timbres, swap pitches and compositions, explain what a sound consists of.
- Test the cheap static factorization before inverse optimization or a more complex synth.
- Do not assume matching a spectral shape establishes the original physical synthesis mechanism.
- Stop before adding UI or a general synth editor; the next unresolved boundary is obtaining reliable note-conditioned observations from approximate decomposed layers.

## Hypotheses and competing explanations

1. Harmonic amplitudes principally govern frequency-energy distribution; amplitude envelopes principally govern time-energy distribution. Test both separately, together, and compare with evolving partial amplitudes.
2. An integer harmonic basis is generally sufficient. Challenge with sampled metallic sounds and octave-layered organ.
3. A free partial representation is always better. Challenge on harmonically structured sounds and detuned or filtered samples.

## Experiment A: independent envelope and harmonic interventions

TimGM6mb SoundFont rendered via FluidSynth, 16 kHz mono; reverb and chorus disabled in the synthesizer. Twelve GM programs: piano 0, electric keys 4, drawbar organ 16, nylon guitar 24, fingered bass 33, violin 40, trumpet 56, flute 73, saw lead 81, tubular bell 14, glockenspiel 9, warm pad 89. Base MIDI notes respectively 60,60,60,55,43,64,60,67,60,72,72,60. Independent calibration at base-5, base, base+5; 0.8s held notes. Tests at base-12,-2,+3,+12 and durations 0.35,0.8,1.1s. Conditions clean, second-order 1600 Hz lowpass, 120ms softened attack, or +20-cent delayed (14ms) secondary voice at 0.45 amplitude. Condition is shared by calibration and test, not a claim of invariance to unknown production changes.

Extract per-note RMS envelope and twelve relative harmonic amplitudes at 32 time points from 25ms to 1.05s using Hann 2048, zero-padding to 8192, local spectral peaks around known MIDI frequency multiples. Average across calibration pitches, energy-weighted for evolving spectra. Render oscillator patch with static or interpolated harmonic coefficients and original preset or measured amplitude envelope. Measured envelope uses absolute time during held phase and a scaled observed note-off tail. Existing-palette baseline is a production-like cosine harmonic match against the actual palette coefficient vectors, followed by an approximate local oscillator/ADSR render, not execution of the browser worker.

Compare entire reconstructed audio via STFT 1024, hop 160, 96 logarithmic frequency bands 35-8000 Hz. Spectral error = energy-weighted total variation of frame-normalized frequency energy distributions; temporal error = total variation of normalized energy distribution across frames. Both gain-invariant, approximately 0-1. They are proxies, not perceptual ratings.

576 held-out note/condition/duration observations, five renders each = 2880 comparisons. Native compute ~14.1s excluding source-code construction.

| Recipe | Spectral error | Temporal error |
|---|---:|---:|
| Preset | .419 | .443 |
| Learned envelope only | .418 | .147 |
| Learned harmonics only | .313 | .439 |
| Both static | .311 | .142 |
| Both evolving | .310 | .144 |

Independent ablation supports functional separation. Evolving amplitudes did not materially improve these aggregate metrics, and slightly worsened the chorus spectral error (.344 -> .352). It does not establish that dynamic timbre is unimportant for all sound families.

## Experiment B: challenge harmonic assumptions

Inspect spectral peaks relative to known note frequency. Drawbar organ showed a stable 0.501x component alongside 1.001x, 2.004x, 4.007x and 8.014x. Tubular bell contained strong 2.938x, 4.000x, 5.168x peaks. Glockenspiel contained strong 5.305x and 8.584x peaks. These are observations of specific sampled patches, not universal ratios for the instruments.

Free partial fitter: take up to 20 peaks above 7% of maximum from a Hann-windowed first 350ms FFT (zero-pad 32768); cluster frequency ratios with tolerance max(.016, .012*ratio) across calibration notes, at most one peak per note per cluster, retain peaks present in >=2/3 notes; median normalized magnitude weighted by support. Render with the learned amplitude envelope. Compare 192 held-out notes at 0.8s; four conditions as above.

| Cases | Integer harmonics | Free partials | Conditional |
|---|---:|---:|---:|
| All 192 | .311 | .244 | .216 |
| 48 with calibration residual > .25 | .582 | .204 | .204 |
| Other 144 | .220 | .258 | .220 |
| Organ | .419 | .065 | .065 |
| Tubular bell | .473 | .300 | .300 |
| Glockenspiel | .855 | .247 | .247 |
| Saw lead | .199 | .378 | .199 |

Calibration residual is the measured fraction of spectral power outside narrow bands around the first 12 known-frequency harmonics. The .25 gate is an exploratory choice, not independently optimized or validated on a new library. It catches subharmonics, inharmonicity, upper harmonics, pitch errors and noise; it does not identify their causes. Free ratios improve cases where the integer basis omits important persistent partials but can fit transient/sidelobe/detuning artifacts and fail to transfer to other pitch registers. The experiments support conditional model selection, not unconditional addition of complexity.

## Effective causal descriptions (REM-06.01 / 06.02)

- Sustained and plucked sounds with similar stationary spectra can diverge because their energy envelopes differ. An independently estimated envelope allows a common spectral generator to recover the temporal distinction.
- If strong noninteger or subharmonic peaks recur at corresponding ratios across several notes, a synthesis recipe allowing those ratios can reproduce energy that an integer-only harmonic basis cannot generate.
- If most measured power is already explained by stable integer harmonics, free peak matching can worsen predictions by preserving accidental details that do not generalize.
- A large unexplained residual is a reason to test an alternative model, not evidence of a specific physical instrument or oscillator.

## Candidate capability and limitations

Portable patch representation: reference pitch basis, sparse partials (frequency ratio and relative amplitude), amplitude envelope, optional stable detuned voices or unpitched residual. A future renderer can turn this recipe into an instrument independently of note events and existing GM palette. Preserve source evidence and allow approximation audition.

Known MIDI pitch and onset were available in this audit; actual layer transcription has uncertainty, leakage, chords and incomplete articulation. The results establish conditional patch transfer on one sampled sound library, not successful blind extraction from arbitrary mixtures. No listener study. A further test on approximate recovered note events and competing layers is needed before exposing automatic learned patches in viewer.html. No stereo research, exact hardware emulation, extra runtime dependency, or production changes in this experiment.
