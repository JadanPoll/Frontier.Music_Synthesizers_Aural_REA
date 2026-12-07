# Reference recordings and separation oracles

Do not confuse a known reference stem with an oracle selector that uses it. The production engine receives the mixture only; reference stems are reserved for measurement. Oracle selection tells us whether a candidate representation contains useful information before investing in automatic selection.

| Corpus | Reference objects | Use |
|---|---|---|
| [MUSDB18](https://sigsep.github.io/datasets/musdb.html) / [parser](https://github.com/sigsep/sigsep-mus-db) | 150 real songs; drums, bass, other, vocals | General drum/non-drum separation on recorded music |
| [MUSDB18 7s excerpts](https://zenodo.org/records/3270814) | Short aligned AAC multitrack containers | Cheap screening across many songs |
| [MedleyDB](https://medleydb.weebly.com/description.html) / [metadata and tools](https://github.com/marl/medleydb) | 196 multitracks across v1/v2; individual instrument annotations | Explicit piano/drum/bell contamination, selected no-bleed recordings |
| [MoisesDB](https://github.com/moises-ai/moises-db) | 240 real songs, hierarchical source taxonomy | Finer instrument-level and sub-source separation |
| [MDB Drums](https://github.com/CarlSouthall/MDBDrums) | 23 MedleyDB songs, drum mix, original multitrack and hit annotations (6 classes / 21 subclasses) | Link waveform recovery to actual drum-hit recovery |
| [IDMT-SMT-Drums](https://www.idmt.fraunhofer.de/en/publications/datasets/drums.html) | Isolated kit components and loops | Intra-percussion separation when warranted |
| [Slakh2100](https://zenodo.org/records/4599666) / [tools](https://github.com/ethman/slakh-utils) | 2100 sampled arrangements, aligned MIDI and individual stems | End-to-end composition, attribution, transcription, recomposition |

First pass: [official 147 MB AAC excerpt archive](https://github.com/sigsep/sigsep-mus-db/releases/download/v0.4.0/MUSDB18-7-STEMS.zip), published MD5 dc2bdfac5b46ce742bd60009866758a5. Use test split, systematic sample of 12 sorted tracks, no result-based cherry picking. Resample each reference to 16k mono; sum decoded references to avoid independently compressed mixture/stem mismatch. Record that mismatch separately. This is a remixed real multitrack excerpt, not a byte-identical original commercial master. Full recordings remain important for grouping across entire musical structures and identifying independently exposed occurrences.

Three complementary evaluation regimes:
- Controlled sampled arrangements: vary synchronization, register, dynamics, repeated vs changing accompaniment, instrument family and effect tails; explain interventions.
- Real reference multitracks: test transfer, use song-level holdouts rather than random factor splits; measure drum recovery, contamination, missing gain, and source grouping independently. Do not tune on the test partition and call the same results independent confirmation.
- Database recordings with human labels: ecological listening and concrete failure certificates, not numerical source ground truth.

Compare baseline grouped masks, individual masks, oracle subsets, blind predictions and a simple established baseline. More groups are not automatically better: finer granularity raises the cost of human navigation and can fragment one instrument. Prefer an automatic change only when its gains persist without hiding weak sources or destroying coherent instruments. Use finer-grained oracles to distinguish actual piano leakage from bass/vocal leakage. Keep expensive datasets and licensed audio outside the repository; fetch upstream for research, respect research/noncommercial terms (MDB Drums CC BY-NC-SA 4.0; MedleyDB noncommercial; check each corpus). Keep experiments on the research branch, not mandatory viewer dependencies.

Current workflow: [real-factor audit](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47762747614). First submission failed YAML parsing due to an unquoted colon in the workflow title; corrected in f0654da0efea15021cebb3a730db15ec91cd127a. No result claim until the job completes.
