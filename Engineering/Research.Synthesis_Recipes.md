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


## Experiment C: imperfect decomposition and inferred-note calibration

[Production-engine audit, run 47727659150](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47727659150). Main pinned at dd51097842adaf5743d42bbab3b6c419cc516194. Six 9-second FluidR3_GM sampled mixtures: organ/tubular bell/bass, electric piano/flute/guitar, saw/glockenspiel/violin; each balanced and with second instrument approximately -12 dB relative to the others. Eight held notes per source, four pitches. Actual layer-engine.js runs in Node, followed by its own note extraction and mask reconstruction. Select best group per source by oracle SI-SDR for evaluation only; not a deployable source-assignment method.

For each held-out pitch, exclude that pitch from calibration; for blind calibration also exclude events overlapping the known target note times. Require at least two distinct inferred calibration pitches, durations >= .20s, and no simultaneous inferred event overlap >= .12s among eligible events. Three acquisition variants: original known source/timings, reconstructed layer with known timings/pitches, reconstructed layer with inferred events. Learn median normalized held-note energy contours in 12 relative-time bins and harmonic/free partial profiles from short spectra, conditional residual gate .25. Evaluate rendered held notes against original source with the spectral and temporal energy distribution errors described above (held phase only, no note-off tail). Preset comparison uses nearest harmonic library profile with stock envelope.

82/144 target notes eligible for all three acquisition variants; the omitted notes are missing coverage, not successes.

| Acquisition | Preset spectral / temporal | Harmonic spectral / temporal | Conditional spectral / temporal |
|---|---|---|---|
| Clean oracle | .379 / .275 | .425 / .068 | .236 / .068 |
| Extracted oracle | .415 / .413 | .444 / .285 | .311 / .285 |
| Inferred notes | .398 / .333 | .480 / .241 | .481 / .241 |

Learned spectra lose their advantage with inferred-note calibration. Learned held-note envelope retains a benefit. Source overlap and pitch/onset errors are plausible mechanisms; the oracle ablations separate acquisition conditions but do not uniquely identify individual internal causes.

Independent red-team matrix: same twelve TimGM6mb sampled instruments as Experiment A; three calibration pitches, four held-out pitches; 48 observations per condition. Apply 100ms late crop, one wrong training pitch by +1 semitone, all training and test labels -12 semitones, or another sampled instrument at controlled RMS ratio. Conditional spectral errors: clean .191, late .200, one wrong .227, consistent octave .205, leakage -12dB .210, leakage -6dB .261. Envelope errors (harmonic model): .122, .179, .122, .122, .128, .154 respectively. A consistent octave labeling error can be compensated by ratio scaling when the reconstruction uses the same erroneous pitch basis. This is not accurate MIDI transcription. Strong leakage can be mistaken for intrinsic timbre. These are transfer tests under controlled corruption, not new blind-separation results.

## Experiment D: bypass note boundaries using individual NMF templates

[Factor-only audit, run 47728028992](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47728028992). Reuse original W templates; use dominant inferred pitch and interpolated spectral peaks, compare first twelve harmonic coefficients and cross-factor partial ratios. Hold out factors labeled with target MIDI pitch. Filter candidate templates by ratio of first to second inferred note weight (1, 1.8, 3). Unlike the waveform note audit, use the same preset envelope for each spectral comparison to isolate the contribution of the spectrum. A single calibration factor is allowed; free partials need agreement across factors.

| Dominance gate | Eligible known notes | Preset spectral | Learned harmonic | Conditional |
|---|---:|---:|---:|---:|
| 1 | 144/144 | .518 | .513 | .519 |
| 1.8 | 128/144 | .454 | .449 | .452 |
| 3 | 128/144 | .444 | .445 | .445 |

Broad coverage but no compelling mean improvement over matched presets. Gate changes also change coverage, so raw errors across gates do not establish causal improvement. At 1.8, balanced cases: .447 preset vs .469 harmonic; quiet-overlap: .461 vs .428. No universal gain.

Real recordings (first 32 seconds each; Git blobs Ice_Sewer_v3.mp3 68b9296d6d3ff7170dbd9384e9641f816e9d538a, Christmas Day.mp3 8926c8197955a69cdf8410a7ade66c3cf0f34be7): 9 and 5 candidate groups respectively. Waveform-event test eligible 0 and 1 groups. Factor test with gate 1 has 3 and 4 groups with at least two distinct inferred pitches, 2 and 3 with at least three. Factor test measures held-out pitch-normalized harmonic-shape cosine distance to other inferred templates, not true source accuracy. Examples: Ice layer 0 (zero-based) .352 preset vs .128 learned; Christmas layer 2 .071 vs .010; Christmas layer 0 .337 vs .394. At gate 3, Christmas layer 2 .042 vs .001, but this is a selected subset and not validation against known instruments. Both factorization and grouping saw the full excerpt before the patch-fit pitch holdout, so this is an internal consistency probe rather than independent unseen-recording validation.

The evidence supports exploring *selective* recipe learning only when distinct-pitch observations corroborate it. A low internal consistency error may reflect grouping selection bias or a consistently wrong pitch basis, not an independently isolated instrument. A likely next discriminating experiment is whether cross-pitch consistency predicts the gain of learned spectra over presets on independently held-out source recordings, with separate envelope and spectral adoption decisions. Do not deploy blind learning globally yet.

Timing: first engine run ~13.9s wall for eight serial cases including rendering; audit 4.82s. Factor-only additional audit ~3.6s. Reuse templates for local decisions rather than rerun NMF. Production viewer and engine unchanged.


## Experiment E: is consistency predictive of useful recipe learning?

Native local experiment, TimGM6mb (same 12 programs as Experiment A), three calibration pitches at base-5, base, base+5, four clean held-out pitches at base-12,-2,+3,+12. The lowpass and soft-attack conditions are consistently applied to calibration and target; leakage and wrong-pitch conditions corrupt calibration only. 96 instrument/condition profiles; four reconstruction variants (preset, learned spectral recipe only, learned envelope only, both) evaluated on 384 held-out notes, and three leave-one-observed-pitch-out folds per profile. About 16.66s native compute. Use the conditional free-partial model from Experiment B. Compare the spectral adaptation while holding the stock envelope fixed and vice versa; the spectral and temporal errors are as defined in A.

Spearman correlation across the 96 profiles with actual spectral improvement over the preset: pairwise harmonic shape distance -.042; leave-one-observed-pitch-out improvement .684; unexplained harmonic residual .491. For temporal improvement, the analogous held-out observed envelope improvement correlation is .671. Merely looking at agreement among harmonic descriptors does not predict incremental value over the available preset.

| Calibration condition | Observed cross-validation spectral gain | True held-out spectral gain | True envelope gain |
|---|---:|---:|---:|
| Clean | .209 | .234 | .276 |
| Filtered | .131 | .162 | .348 |
| Soft attack | .199 | .218 | .356 |
| Unison competitor -6dB | .143 | .173 | .188 |
| Unison competitor +3dB | .140 | -.045 | -.006 |
| Fifth competitor -6dB | .182 | .165 | .182 |
| Varying leakage (pitch offsets +7,-3,+12, RMS ratios -18,-6,0dB) | .140 | .217 | .196 |
| One calibration note mislabeled +1 semitone | .031 | .210 | .247 |

The violin with a louder unison competitor is a direct counterexample: apparent observed spectral gain .377, true gain -.566; apparent envelope gain .305, true gain -.350. It is possible to predict repeated contaminated observations better while learning the wrong source. Input consistency and source identity are different properties.

Leave-one-instrument-out threshold selection on the observed cross-validation gain, candidates -.02,0,.025,.05,.10,.15,.20,1.0; maximize total held-out gain with double cost for negative gain on training instruments. On 96 unseen instrument-condition profiles, spectral gate adopted 69, mean gain .156 vs .167 always adapting, 8 harmful adoptions (true gain < -.025). Envelope gate adopted 84, mean gain .224 vs .223 always adapting, 8 harmful adoptions. No compelling evidence that this gate improves true performance; not a deployment rule. The comparison uses the same sampled library, not independent source-separation outputs.

## Experiment F: repeat selection, and why quiet complement can mislead

Controlled approximate complementary partition: for each of 12 instruments and 3 calibration pitches, simulate three repeated notes. Observed layer = scaled target + leakage fraction * competing sound; complement = remaining fraction * competing sound. Competing sampled instrument is a fifth above except the same-pitch mask-blindspot and persistent doubling conditions. Use identical clean target at four held-out pitches to evaluate learned conditional spectra and learned amplitude envelopes separately. Five conditions: clean; exposed repetitions with competitor RMS ratios .18,1,2 and fixed .5 leakage; same with target gain 1,.4,1.5; same-pitch competitor RMS ratio 1.3 and mask leakage .15,.55,.98 (complement becomes quiet when competing audio is assigned to target); persistent same-pitch competitor RMS 2, leakage .7. 60 profiles, four acquisition methods, 960 held-out notes across methods; 21.92s native computation. Compare fitting all occurrences (nine samples) with selecting one per pitch via lowest complementary RMS / layer RMS, lowest normalized FFT power-spectrum cosine overlap between observed layer and complement, and oracle lowest actual leakage / target RMS. No normalization or selection using the true target in nonoracle methods.

| Condition | All occurrences spectral error | Complement RMS selection | Spectral overlap selection | Oracle |
|---|---:|---:|---:|---:|
| Clean | .192 | .191 | .191 | .191 |
| Exposed repetition | .261 | .193 | .193 | .193 |
| Variable target volume | .319 | .194 | .194 | .194 |
| Mask blind spot | .309 | .475 | .209 | .209 |
| Persistent doubling | .497 | .497 | .497 | .497 |
| Overall | .315 | .310 | .257 | .257 |

Temporal errors overall .179, .183, .158, .158 respectively. The quiet-complement rule fails when the separator absorbs interference. Spectral overlap ranking rescued this particular artificial complementary partition, but real masks distribute spectral energy differently; this is not evidence of universal isolation. Persistent unison doubling is a negative control: no occurrence offers independent evidence of the target and all selectors fail equally.

Effective decision explanations:
- Repeated exposure supports learning when source balance varies independently: select observations in which the contaminating energy is reduced.
- A quiet complementary signal alone is ambiguous: either interference is absent or it was attributed to the selected layer.
- If the only observations are a stable combination, learning its timbre may still be useful as a *composite patch*, but assigning an independent physical source is not justified.
- Feature gain relative to an existing preset is more directly relevant than feature consistency alone; both can be deceived by correlated leakage.
- Retain separate spectral and envelope decisions. No automatic new patch feature in the production viewer.


## Experiment G: check repeat selectors on actual separator output

[GitHub Actions run 47728770307](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47728770307), completed successfully. Reuse the six sampled musical mixtures and the original layer-engine.js masks from Experiment C. Use oracle source-to-layer association and note timing/pitch to isolate the exemplar-selection question. For each target pitch, train on the other three pitches; compare all eligible occurrences against choosing one occurrence per pitch by minimum complementary RMS ratio, minimum FFT-power cosine overlap, or maximum true-note SI-SDR (oracle only). Evaluate 144 held-out target notes.

| Arrangement | All occurrences | RMS selection | Overlap selection | Oracle selection |
|---|---:|---:|---:|---:|
| Balanced | .325 | .327 | .327 | .327 |
| Quiet overlap | .478 | .481 | .479 | .482 |
| All | .402 | .404 | .403 | .404 |

Mean temporal errors .311, .310, .311, .310; mean preset spectral error .507 for all four methods. Unlike Experiment F, choosing an occurrence did not improve actual mask-output reconstruction. The oracle itself brought no gain, so there is no evidence that choosing a better observable ranking signal would help on this particular matrix. Important scope: these arrangements repeat the same four-note patterns and relative onsets; they were not explicitly designed to vary the interference between repetitions. Thus the test challenges unconditional occurrence selection but does not settle the narrower hypothesis that *independently exposed* occurrences are valuable with actual NMF outputs. A discriminating follow-up would hold the target melody fixed and change competing notes, dynamics and rests across repeats; first check whether oracle selection helps before spending resources on new predictors.

Decision: do not introduce overlap-based selection or cross-pitch confidence gates into the production viewer at this stage. The research supports conditional exposure and composite recipes as concepts, not a reliable blind source-learning rule. Prefer a user-selected example or a genuinely independent reference when necessary; label learned recipes as approximations of observed sound rather than recovered physical instrument identities.


## Consolidation: optional deployment, v0.5.3

- Keep articulation: optional per-note 12-point normalized activation contour taken from the pitch activation series already used for note events. The chosen oscillator/partial recipe is independent of that contour. This is a cheap proxy, **not** the waveform-envelope estimator evaluated in Experiments A–G; note threshold truncation, overlapping components, and stock patch release remain. Local synthesis only, not encoded as MIDI expression.
- Observed patch (experimental): use dominant-pitch factor templates (first/second note weight >= 1.8, tonal gate .13), log-interpolated peaks > 7% of peak, ratios .25–24, max 16 partials. One factor per distinct inferred pitch, ratio clusters require >= half the distinct pitches and at least two observations when possible. Single-pitch recipes are allowed explicitly and marked as such. Missing eligible recipe falls back to preset visibly. These are candidate descriptions of observed sounds, including composites, not claims of physical source identity. No validated automatic adoption gate.
- General sparse partial synthesis uses independent oscillator phases and supports subharmonics, noninteger ratios, detuned stacks; band-limit at .47 * sample rate. Manual octave and detuned composite presets are excluded from auto matching. Existing preset matching stays the default. Saved observed patches are browser-local (80 maximum), selectable across recordings; select one saved patch to remove it. Copy analysis includes recipe data. MIDI export uses approximate GM program only.
- A known four-note octave-stack canary exercised the actual production synth -> NMF -> note events/recipe -> synth path: 4 intended notes, 24 inferred pitched events across 4 groups, 20 rendered events in 3 recipe-eligible groups. One learned recipe recovered ratios .4884, .9934, 2, 2.9992, 3.9789, 4.0097 (two distinct inferred calibration pitches). Another had an octave-shifted basis. Replay produced 43,200 finite samples (2.7s at 16kHz). In a direct held-envelope intervention, early/middle RMS ratio changed from 1.016 (stock envelope) to .554 (preserved contour). This verifies the new execution path, not perceptual accuracy or improved transcription. Browser runtime not yet verified.
- Stop automatic synthesis-recipe optimization for now. The major remaining research frontier is note and timing recovery: compare an existing instrument-agnostic multipitch model (Spotify Basic Pitch TypeScript/Python) on full mix, individual reconstructed groups, and the current factor-based note events, using the same known stems and real excerpts. Separate extra notes, missing notes, octave confusions, source assignment, and onset/offset error. Measure added inference cost and useful reconstruction gain before considering deployment. Do not assume a new network solves separation.
