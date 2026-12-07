# Christmas Day — can we recover the rhythm under the organ and bell textures?

[Recording](../../Database/Christmas%20Day.mp3)

**Q.** Which recurring sounds are independent pitched voices and which are hits or resonances? Can we recompose the piece with substitute sounds while retaining its rhythmic identity?

**M.** A pitched note, a drum hit and a spectral factor are different objects. A resonating percussion instrument can have multiple spectral peaks; a harmonically structured factor is not evidence that several MIDI keys were pressed.

**C-XMAS-01 — human failure report, v0.6.1.** User's copied analysis reported 131.7355s, 2599 frames and seven candidate groups; magnitude mismatch .4449 is not source purity. Three organ-like classifier hypotheses. User recognized drum/percussion constituents that the model missed and enjoyed 8-bit recomposition. A weak group (zero-based id6, factor15) generated 680 pitched events, exactly 170 each of MIDI 38,42,59,84, with no noise events. This repeating pitch tuple is a compelling warning for percussion-as-chord interpretation, not proof of its source. User described layer 3/4 as drums and 5/6 as bell/percussion; displayed order vs internal IDs was ambiguous. Evidence is the user's v0.6.1 export and listening report in the project conversation; raw export is not retained in this public repo. Do not treat this as a reference MIDI or verified instrument map.

**C-XMAS-02 — note count is not accuracy.** On first 32s, factor transcription 333 deduplicated events, Basic Pitch mix 403, independent layer Basic Pitch 899. [Controlled audit 47744921584](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47744921584) supports testing global detection separately from source attribution, but no reference notes exist for this piece. [C-NOTE-01](../Benchmarks/Musical_Instructions.md).

**B.** A human-recognized percussion label should allow a distinct hit representation rather than automatically reinterpret spectral peaks as notes. The best automatic rule is still open; use [C-RHYTHM-01](../Benchmarks/Musical_Instructions.md) for the synchronized-onset confound.

**Next question.** With the layer toggles and manual labels, can we recover useful rhythmic instructions and preserve actual pitched material in an 8-bit reconstruction? Compare original, extracted and same-patch reconstructed passages by listening. Do not convert labels into automatic drum classes or promise exact source identity.
