# Can the engine expose the musical constituents already present in its factors?

**M.** Mixture → 16 nonnegative spectral/activation factors → complete-link groups → soft-mask audio → recognition and note events. Failure can occur at each boundary. Distinguish source recovery, grouping, factor selection, semantic identification and useful listening. A reference waveform measures recoverable acoustic information, not unique physical identity.

## C-SEP-01 — grouping is often the bottleneck, but not universally

**Q.** Is more aggressive ungrouping a reliable improvement? **B revised:** yes on some piano/drum arrangements; no as a global policy.

Median SI-SDR improvement vs original input (dB); reference-informed best group / best factor subset or greedy union. Values are per-source oracles, not blind results.

| Population / source | Best group | Within-group subset | All-factor union |
|---|---:|---:|---:|
| 10 sampled drum-positive arrangements | 5.71 | 10.18 | 12.32 |
| 12 MUSDB real excerpts, drums | 5.29 | 5.46 | 6.65 |
| 6 MDB full piano/drum recordings, drums | 2.33 | 8.65 | 8.72 |
| MDB full piano | -0.95 | 0.69 | 4.22 |
| MDB full other individual sources (16) | 2.67 | 3.74 | 6.44 |
| MUSDB bass | .26 | .52 | 2.88 |
| MUSDB vocals | .58 | .58 | 4.34 |
| MUSDB other (composite) | -1.38 | -1.38 | 2.14 |

Tightening distance .10→.025 increased best-group sampled drum recovery 5.71→8.59, but reduced MUSDB 5.29→4.35 while median groups rose 9→15. A 4dB decay veto yielded 11.32 sampled vs 3.97 real. Independent MDB full recordings: within-group drum/piano projected power ratio 6.88→11.73dB, projected drum gain .395→.370. Purity can improve while recovery falls. All 65,535 unweighted subsets of 16 factors gave the same aggregate medians as greedy unions; not proof of equality per source or of a joint disjoint partition.

**Decision.** Keep grouping default. Expose reversible constituent refinement/recombination when a group fails; do not deploy universal tighter clustering or exhaustive search. Cross-group recombination matters for piano, vocals, SwingJazz and LatinJazz. Reopen if new independent full-recording data shows a robust default gain with bounded fragmentation and useful drum retention.

**Certificates:** [sampled + EastWing 47761503983](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47761503983), [MUSDB 47762747614](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47762747614), [MDB 47763700508](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47763700508), [all-source 47764925418](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47764925418). [Exact configurations, per-song exceptions and source lists](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/blob/638e5d5b1a8bd06a5bb6b089226543d2103d01a5/Engineering/Research.Oracles.md). Model bounds: 16k mono, short MUSDB AAC decoded stems summed, six MDB songs from one recording ecosystem, oracle selectors know truth. [Case: EastWing](../CaseStudies/EastWing_v2.md).

## C-SEP-02 — temporal information is useful, but classifier accuracy isn't audio quality

**Q.** Do attack/decay trajectories distinguish factors beyond static fingerprints? Dynamic features: median early-late decay, spectral cosine, low-band centroid drift, event rate and activation quantiles from short-window rendered factor STFT. Logistic classifier held out by recording; binary label from joint reference projection.

| Training → evaluation | Static → dynamic AUC | Soft reconstruction SI-SDRi | Hard gate SI-SDRi |
|---|---|---|---|
| Sampled → MUSDB | .890→.925 | 3.24→2.98 | 3.14→2.12 |
| Other MUSDB songs → held-out MUSDB | .949→.966 | 5.97→5.84 | 5.56→4.91 |
| MUSDB → MDB full/short pairs | .728→.882 | -.30→2.17 | -.35→3.55 |

Conditional within-group suggestion (correct starting drum group oracle, keep original if no accepted factors): full median 2.33→4.62 vs within-group oracle 8.65; 2 improved, 4 unchanged. One short excerpt worsened -.72→-5.52. **Decision:** optional auditionable suggestions only, not destructive automatic edits. Browser cost not measured. New independent non-MusicDelta sessions and drum-free negatives required for a blind deployment gate. [Runs and configuration in C-SEP-01](#c-sep-01--grouping-is-often-the-bottleneck-but-not-universally).

## C-SEP-03 — repetition is conditional evidence

Recurring templates learned from aligned first-half sampled events improve median drum SI-SDRi 4.39dB when accompaniment varies but .10dB when accompaniment repeats; lower quartile 6.24 vs .09. Known clean drum templates 7.84 vs 9.17. Known hit timing was supplied. EastWing shift controls also undermine recurrence alone. **Decision:** no unconditional repeated-template or HPSS replacement. [Method and negative controls](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/blob/638e5d5b1a8bd06a5bb6b089226543d2103d01a5/Engineering/Research.Musical_Instructions.md#h-recurring-event-template-acquisition-under-coupled-accompaniment). Reopen when independently exposed hits are identifiable.

## C-SEP-04 — example selection has unrealized headroom

**Q.** Does model contrast select truly exposed sound better than loudness? For each rendered group choose its dominant projected true source, compare first .975s model-selected example to loudest and sparse reference-informed windows. Median projected target power fraction (unmodeled residual excluded):

| Corpus | Current | Loudest | Sampled reference |
|---|---:|---:|---:|
| MUSDB (114 groups) | .583 | .583 | .785 |
| MDB full (45) | .508 | .455 | .971 |
| MDB short (45) | .785 | .810 | .901 |

**Decision:** current heuristic is not uniformly better; do not assume contrast equals purity. Sparse oracle is not exact upper bound; window grids and energy eligibility differ. Seek independently varying exposure, validate downstream recognition and timbre fidelity, not only contrast. [Run 47764925418](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47764925418).

RSM method trace: [RSM-01.01/01.04] separate model and certificate; [RSM-06.03] keep the sampled→real counterexample trajectory; [RSM-10.13] stop universal tuning and reintegrate a conditional design.


## C-SEP-05 — high-frequency weighting improves fit, not useful separation

**Q.** Can quiet high-frequency content receive adequate representational capacity without sacrificing bass, pitched voices, or a manageable group count? EastWing v0.6.12 report gives input squared magnitude totals 53.02 (0–180Hz), 57.06 (180–2000Hz), .743 (2000–8000Hz), and respective squared-error ratios .091/.163/.359. Upper band is only ~.67% of input squared magnitude. Relative mismatch does not establish perceptual loss: ratio masks use original mixture magnitude/phase, and underestimation is not discarded audio. The reported low-band overestimate at 4–8s also does not establish audible bass leakage.

**B.** Frequency-dependent weighting might allocate a useful basis to quiet percussion; it could equally allocate factors to bright pitched harmonics or noise. Prior art: [perceptually weighted NMF](https://research.itu.edu.tr/en/publications/perceptually-weighted-non-negative-matrix-factorization-for-blind/). The minimal probe is not a full auditory model.

**Probe.** [Run 47776585485](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47776585485), experiment revision 47535824c5b44339614c3c7bfeb34b8883be8eba, worker pinned 3830951b680ef61da0676b3c324c2cc7ce8eaeff. Baseline actual worker versus 2x and 4x magnitude weighting for bins >=2kHz during fit and projection; undo weighting on W and renormalize with compensating H before grouping/rendering. For KL this is a weighted objective; initialization also changes, so not an isolated loss-only ablation. Rank16, same training frame selection, grouping and original-phase reconstruction. Reuse twelve previous MUSDB test excerpts for cheap paired screening (not a new holdout). Measure per-source best group and greedy factor-union SI-SDRi, projection gain, band mismatch, group count and discovery time. Oracle selection measures representational headroom, not blind identification. First run 47776470459 failed before decoding (FFmpeg missing); corrected with bundled decoder. The corrected workflow completed successfully. Results below.

**Stopping rule.** Do not deploy on improved fit or extra high-frequency factors alone. Require a meaningful paired gain in drum recovery without substantial loss of bass/vocals/other, excess fragmentation, or cost. If neither weight helps, stop this branch rather than sweep more weights. If one helps, examine worst cases and independently validate on named full-recording stems before adoption. Manual/contextual refinement remains a separate opportunity. Musical roles and arrangement cues should supplement acoustic controls, not force one instrument into one group. No new telemetry or runtime dependency needed for this probe.

| Metric, median across 12 songs | Current | 2x | 4x |
|---|---:|---:|---:|
| High-band squared model error ratio | .23524 | .22169 | .20870 |
| Low-band squared model error ratio | .10169 | .10543 | .15217 |
| Mid-band squared model error ratio | .19323 | .21010 | .23252 |
| Best group drum SI-SDRi dB | 5.288 | 4.428 | 5.543 |
| Greedy factor union drum SI-SDRi dB | 6.645 | 7.192 | 6.573 |
| Best group bass SI-SDRi dB | .257 | .111 | .632 |
| Best group other SI-SDRi dB | -1.401 | -1.501 | -1.968 |
| Best group vocal SI-SDRi dB | .585 | -.673 | -.020 |
| Group count | 9 | 10.5 | 10 |
| Discovery time (runner ms) | 1043 | 1047 | 1044 |

Paired median change in best drum group: 2x -.115dB, 4x -.106dB; both lose >1dB on 3 of 12 songs. Best vocal group paired median changes -.194 and -.830dB, >1dB losses on 5 and 6 songs respectively. Compare paired deltas rather than infer typical improvement from differences of medians. Best drum group's projected gain medians .596/.578/.623 (linear coefficient, not completeness). Neither intervention improves the typical usable drum group, though 2x improves the median oracle factor-union result modestly. No perceptual listening test or browser timing. **Decision: stop frequency weighting branch; retain existing unweighted engine.** A lower high-band modeling error did not translate to better useful separation and incurred costs elsewhere. Reopen only for a substantially different mechanism or independent evidence of a consequential source-specific benefit, not another arbitrary weighting sweep.


## C-SEP-06 — harmonic/percussive/residual is an acoustic view, not a source oracle

**Q.** Does a third ambiguous component make harmonic/percussive separation a reliable upstream instrument separator? [Driedger, Müller, Disch (ISMIR 2014)](https://audiolabs-erlangen.de/resources/2014-ISMIR-ExtHPSep/) supplies a useful three-component representation. Pitched attacks and resonating drums are counterexamples to identifying vertical/horizontal ridges with instrument classes.

**Probe:** [completed run 47778369776](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47778369776), revision ee4be95d0210137d92c2fc90b29cf9ab28957c31. Same 12 MUSDB excerpts, 16k mono reference sums, no NMF change. SciPy Hann STFT1024/hop160, median filters 31 temporal frames and 17 frequency bins. Soft masks H=h²/(h²+(beta*p)²+eps), P=p²/(p²+(beta*h)²+eps), R=max(0,1-H-P); margins 1,2,3. Reconstruct with original phase. Joint least-squares projection onto all four true stems measures drum gain and drum/other projected power; unmodeled residual excluded. For drum-free controls repeat extraction after removing the reference drums from each mixture. Medians:

| Metric | beta=1 | beta=2 | beta=3 |
|---|---:|---:|---:|
| P drum SI-SDRi dB | 2.950 | 2.737 | 2.256 |
| P projected drum amplitude gain | .520 | .283 | .178 |
| P projected drum/non-drum power ratio dB | .151 | 2.175 | 3.511 |
| P+R drum SI-SDRi dB | 2.950 | 2.342 | 1.633 |
| P+R projected drum amplitude gain | .520 | .739 | .828 |
| Drum-free P output/input power dB | -10.420 | -15.535 | -19.849 |
| H pitched aggregate SI-SDRi dB | .196 | -1.540 | -2.954 |

Paired median P SI-SDRi change vs beta1 -.385/ -1.123dB. H+P+R waveform reconstruction relative L2 error <2.1e-16 (floating-point precision); components partition audio, not physical sources. Stricter margins suppress non-drum transients and improve projected purity but lose substantial drum amplitude and lower waveform recovery. Returning R restores drum gain but also pitched leakage. H alone also worsens the recovery of the non-drum aggregate at stricter margins. Drum-free output is not silence. No listening evaluation, no pre-NMF integration test, no score-based phantom-note evaluation, and reuse of earlier excerpt population is not new independent validation.

**Decision:** do not make HPR a mandatory upstream split or claim a clean drum source. It remains a candidate complementary audition/attack view if it demonstrates added musical insight over existing selection, with ambiguity retained. Prioritize constituent recombination and testing note-level hit-vs-pitch hypotheses on aligned reference events. A higher purity metric cannot substitute for retention. No production change. The claim that high-band model mismatch identifies lost percussion is not supported by this probe or ratio-mask mechanics.

**Related research:** [source-filter clustering (Spiertz/Gnann 2009)](https://www.dafx.de/paper-archive/details/yeYsmT4-Sx6YsAb37OUJgg) is a candidate timbre representation, not a musical-role classifier; our fingerprint already uses pitch-relative harmonic features and aggregate temporal statistics. [YAMNet frontend](https://github.com/tensorflow/models/blob/master/research/audioset/yamnet/README.md) uses 125–7500Hz Mel range: low fundamental visibility is limited, but that alone does not causally explain naming failure (upper harmonics and domain shift remain). Do not raise pitches or retune classification based solely on sub-125Hz energy. [Christmas Day C-XMAS-03](../CaseStudies/Christmas_Day.md) establishes existing relation exposure independently of hierarchical attachment. Retain the distinction.

## C-SEP-07 — operational access to recoverable constituent information

**Q.** Can a listener manipulate the information that C-SEP-01 established is available before grouping, without degrading the existing representation? **Mechanism:** expose a second partition of the same dictionary rather than refitting or applying a universal threshold. Selectively recombine original-phase masks across former groups. Preserve the original grouped view, and use the same controls for notes, audition and export. This turns a reference-informed upper bound into an inspectable capability, not a blind source selector.

[Full-piece production-worker flow](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47779648786), revision eabeac3cbcdcf259d43c37ad4cc8cf7060778e93, engine pinned 71a0aa90c7f8dc89ca7920eab1c512e63e3f4b55. EastWing/Ice Sewer/Christmas Day: largest group 10/3/7 factors, all 16 available, first view build 584/531/540ms, cache switch below 1ms resolution. Union of original members exactly reproduces original group waveform; cross-group full WAV export equals direct render; original partition restores exactly, W/H unchanged. Singleton transcriptions use one template per factor. No new oracle-quality gain measured, no independent source truth for these pieces, Safari/actual MIDI export and synthesis interaction not verified. **Decision:** deploy optional Factors view v0.6.13, default remains grouped. Next discriminating user flow: isolate a recognizable musical constituent with a small number of selections, compare original-group and refined audio, ask Gemini for blind preservation/leakage critique, benchmark a hypothesized automatic selection against independent reference stems. If manual effort or fragmentation defeats usefulness, revise the interaction/algorithm rather than celebrate access to sixteen factors. Moon objective (REM-01.03): intelligible, manipulable musical ideas, not maximization of factor purity.
