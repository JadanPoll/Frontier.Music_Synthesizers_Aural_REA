# EastWing v2 — why do drums and piano share a layer?

[Recording](../../Database/EastWing_v2.mp3) · Git blob 91c6314eb03ad53ad601807327dbd94efe5d30bc

**Q.** Can we expose its rhythmic section without also reproducing the pitched accompaniment? The human listener identifies the drum group but hears piano leakage. This is a practical failure of the viewer, not a request to infer each kick/snare separately.

**M.** A layer is a union of spectral factors, not necessarily a physical instrument. A drum hit comprises impact and resonating decay; piano shares impact and persistent spectral components. Similar spectra and co-activation can merge unrelated sources.

**C-EAST-01 — observed recording and failure.** User-exported 16 kHz mono layer is 91.519s, RMS -22.06 dBFS, 81.6% spectral power below 180Hz; log-flux autocorrelation peaks at .38s (.648). The listener reports percussion and piano together. Median HPSS attributes 73.6% of spectral power to persistent-frequency mask; this is not a piano percentage. Recurrence template held-out median cosine .772, shifted .76s .776: rhythmic repetition alone is not discriminating. [Measurements and exact methods](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/blob/638e5d5b1a8bd06a5bb6b089226543d2103d01a5/Engineering/Research.Musical_Instructions.md#e-real-failure-eastwing_v2-human-labeled-drum-layer).

**C-EAST-02 — localization.** [Actual original-mix run 47761503983](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47761503983) produced groups with memberships [0,2,6,15,9,11,13,3,14,12], [4,5,8,10], [7], [1]. The first merges ten of sixteen factors. Their inferred roots and harmonic regularity differ materially. This supports inspecting factors, but does not certify which contain piano; original FFmpeg decode is not an exact numerical match to the user's browser export.

**B.** Grouping probably contributes to contamination, but decomposition and mask leakage remain plausible. [C-SEP-01/02](../Benchmarks/Separation.md) show a substantial benefit from source-informed factor subsets in independent piano/drum recordings and a counterexample to global tightening in general real music.

**Next question.** Can a human audition the first group's constituents, exclude piano-like components, and recover useful missing rhythm from other groups? A successful trial must keep the perceptible drum decay as well as remove audible piano. Preserve the original grouping, allow rollback and use the human listening comparison as evidence. No claim yet that a refined EastWing version has succeeded. Further classifier changes require independent reference tests and useful latency on Safari.

**Perceptual cross-check:** [C-LISTEN-02](../Benchmarks/Perceptual_Investigation.md) records Gemini's blinded comparison of four matched-level alternatives of 24–36s. It preferred the HPSS transient output. This suggests an audition candidate, not a validated complete percussion stem.
