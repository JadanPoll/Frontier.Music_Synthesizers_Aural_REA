# Benchmarks and oracles — what is established, and why?

The central question is whether our intermediate representations make music more understandable and manipulable. The reference acquisition mechanism must be independent of the algorithm being tested. A dataset is a reference source; a certificate is an investigated conclusion with an explicit validity boundary. Oracle selection using the true stem measures *recoverable information*, not blind production performance.

## Decision index

| Question | Current conclusion | Certificate |
|---|---|---|
| Should we globally split more spectral factors? | No. Preserve the default; selectively refine and recombine. | [C-SEP-01](Separation.md#c-sep-01--grouping-is-often-the-bottleneck-but-not-universally) |
| Do attack/decay profiles help? | Conditionally; optional suggestions, not destructive regrouping. | [C-SEP-02](Separation.md#c-sep-02--temporal-information-is-useful-but-classifier-accuracy-isnt-audio-quality) |
| Does repeating sound establish percussion? | No when accompaniment also repeats. | [C-SEP-03](Separation.md#c-sep-03--repetition-is-conditional-evidence) |
| Does a high model contrast establish exposed instrument audio? | No; substantial gap to reference-informed selection. | [C-SEP-04](Separation.md#c-sep-04--example-selection-has-unrealized-headroom) |
| Should note inference run independently per layer? | Prefer optional global note detection and separate source evidence. | [C-NOTE-01](Musical_Instructions.md#c-note-01--infer-globally-before-multiplying-per-layer-candidates) |
| Is every attack a percussion event? | No; synchronous pitched onsets confound recognition. | [C-RHYTHM-01](Musical_Instructions.md#c-rhythm-01--onset-is-not-percussion-identity) |
| Can transformed passages be found without MIDI? | Yes conditionally; cheap ordered chroma, scale and rotation. | [C-MOTIF-01](Musical_Instructions.md#c-motif-01--ordered-chroma-is-cheap-but-similarity-is-not-melody-identity) |
| Can we learn a reusable timbre? | Sparse partials and articulation are useful, but source/note acquisition limits accuracy. | [C-SYN-01/02](Synthesis_Recipes.md) |

| Can audio-capable LLM listening help? | Coarse recognition and comparative critique show promise; balance, identity and true fidelity remain unverified. | [C-LISTEN-01/02](Perceptual_Investigation.md) |

## Oracle landscape

| Reference | Ground truth and most consequential use | Status |
|---|---|---|
| [MUSDB18 7s](https://github.com/sigsep/sigsep-mus-db/releases/tag/v0.4.0) | Drums/bass/vocals/other, real excerpts; general waveform grouping | Executed, 12 test excerpts |
| [MDB Drums](https://github.com/CarlSouthall/MDBDrums) | Named individual stems, class/subclass hit annotations | Executed, 6 full songs + paired excerpts; hit annotations not yet scored |
| [BabySlakh](https://zenodo.org/records/4603870) | Independent sampled compositions and exact per-source synthesis MIDI | First audit configured; see [musical instructions](Musical_Instructions.md) for outcome |
| [MedleyDB](https://github.com/marl/medleydb), [MoisesDB](https://github.com/moises-ai/moises-db) | Finer real instrument identities and source activations | Candidate, guard overlapping songs |
| [URMP](https://labsites.rochester.edu/air/projects/URMP.html) | Independently recorded coordinated instruments, annotated notes | Candidate, same-register interference |
| [MAESTRO](https://magenta.withgoogle.com/datasets/maestro), [GuitarSet](https://github.com/marl/GuitarSet) | Aligned acoustic performance and MIDI / individual-string pickup channels | Candidate, polyphony, repeated notes, sustain |
| [NSynth](https://magenta.withgoogle.com/datasets/nsynth) | Instrument-labelled notes across pitch and velocity | Candidate, held-out timbre transfer |
| [StemGMD/LarsNet](https://github.com/polimi-ispl/larsnet), [ENST-Drums](https://zenodo.org/records/21506051) | Kit-level audio, hits and mic channels; rendered vs recorded | Candidate, percussion classes |
| [SALAMI](https://ddmal.ca/research/salami/annotation/), [JKU repeated patterns](https://music-ir.org/mirex/wiki/2017%3ADiscovery_of_Repeated_Themes_%26_Sections), [ASAP](https://github.com/fosfrancesco/asap-dataset) | Human structure, repeated patterns, aligned scores and performances | Candidate, motif and arrangement navigation |

[mirdata](https://github.com/mir-dataset-loaders/mirdata) and [mss-datasets](https://github.com/crlandsc/mss-datasets) supply ingestion and deduplication machinery. Do not regard model-separated pseudo-stems as independent references. MUSDB and MedleyDB overlap; check song provenance, not just dataset labels. Audio licenses apply; download upstream, do not mirror data into this repository.

## Reopening conditions

- For a source representation, first measure its oracle headroom before improving its selector. Compare a cheap baseline and the full downstream capability; a better intermediate AUC can produce worse waveform audio.
- For an automatic rule, test known positive/negative cases and separate source/recording holdouts. Report weak-source loss, group fragmentation, runtime and ambiguity as relevant; test representative Safari behavior before deployment.
- For independent instruction recovery, evaluate exact-pitch matched events (onset and offset separately), source assignment and same-patch resynthesis. For timbre transfer, hold out pitches and instruments. For motifs, distinguish exact transformed queries from human-annotated structural similarity.
- For cases without reference stems, use aligned listening, user labels and measurable observations; do not report oracle accuracy.

Experiments run on [experiment/aural-decomposition](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/tree/experiment/aural-decomposition), not a required viewer dependency. Exact revisions, configurations and primary evidence appear in each certificate. The old exploratory logs are permanently addressable: [oracles](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/blob/638e5d5b1a8bd06a5bb6b089226543d2103d01a5/Engineering/Research.Oracles.md), [musical instructions](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/blob/638e5d5b1a8bd06a5bb6b089226543d2103d01a5/Engineering/Research.Musical_Instructions.md), [synthesis recipes](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/blob/638e5d5b1a8bd06a5bb6b089226543d2103d01a5/Engineering/Research.Synthesis_Recipes.md). These contain granular evidence, not the current research index.
