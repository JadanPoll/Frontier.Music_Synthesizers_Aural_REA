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
