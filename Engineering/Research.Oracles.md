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

Current workflow: [real-factor audit](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47762747614). First submission failed YAML parsing due to an unquoted colon in the workflow title; corrected in f0654da0efea15021cebb3a730db15ec91cd127a. The corrected job completed successfully; results follow.


## First completed benchmark: real recordings challenge grouping hypothesis

[Successful workflow 47762747614](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47762747614), experiment commit f0654da0efea15021cebb3a730db15ec91cd127a; engine pinned 9fde229905c295215d06274a44d267db68c752e8. Archive MD5 verified. All twelve test excerpts decoded to 108855 samples each (~6.803s). Decoded original mixture differs from sum of references by 1.34–5.59% relative L2 norm, so use the summed reference mix. Twelve controlled cases (ten drum-positive, two drum-free) reproduce prior experiment G. Real tracks, systematic evenly spaced indices of sorted test files: AM Contra - Heart Peripheral; BKS - Bulldozer; Buitraker - Revo X; Forkupines - Semantics; James Elder & Mark M Thompson - The English Actor; M.E.R.C. Music - Knockout; Nerve 9 - Pray For The Rain; Sambasevam Shanmugam - Kaathaadi; Signe Jakobsen - What Have You Done To Me; The Easton Ellises (Baumi) - SDRNR; The Sunshine Garcia Band - For I Am The Moon; Zeno - Signs.

Actual worker factor discovery, singleton waveform renders, grouping ablations with same masks. Current complete-link threshold .10, tighter thresholds .025/.05/.075; alternative .10 plus veto when factors' median post-attack decay differs by >4/8/12 dB. Event profile measured on individual waveform STFT512 hop128, local rises in log smoothed frame energy, median early vs late power (roughly first 0–56ms versus 96–248ms, window centers), early/late spectral cosine and low-band centroid drift. Attack detection and decay are proxies; coincident hits and sustained leakage can confound them. Greedy oracle unions use cached factor/group Gram matrix and reference dot products; oracle results are not automatic separation.

| Grouping | Controlled best / union SI-SDRi dB | Real best / union SI-SDRi dB | Median real groups |
|---|---:|---:|---:|
| Current | 5.712 / 7.320 | 5.288 / 5.844 | 9 |
| .025 | 8.593 / 10.216 | 4.346 / 6.422 | 15 |
| .05 | 7.986 / 8.602 | 4.753 / 5.876 | 13 |
| .075 | 7.374 / 8.401 | 5.288 / 5.876 | 10.5 |
| Decay veto 4dB | 11.316 / 11.830 | 3.968 / 6.411 | 12 |
| Decay veto 8dB | 11.084 / 11.830 | 4.410 / 5.844 | 10.5 |
| Decay veto 12dB | 11.084 / 11.830 | 4.388 / 5.844 | 10 |
| Singleton | 11.316 / 12.318 | 4.346 / 6.644 | 16 |

Critical red-team outcome: stricter grouping and decay veto dramatically improve controlled mixtures, but worsen best real-recording group recovery while increasing count. Greedy oracle unions over singletons still improve real median over original grouped unions by .80dB, much smaller than controlled +5.00dB. Real case heterogeneity: Buitraker improves oracle union 7.222->8.846; Easton Ellises 5.307->7.986; Sunshine Garcia Band 3.203->5.616. Existing grouping preserves useful real percussion components too. No global threshold tightening.

Second diagnostic: factor binary target = >=50% of jointly projected reference-source power attributable to drums (unmodeled residual excluded); factor waveform-energy sample weights. Regularized logistic regression, C=.3 balanced class weights. Static = existing fingerprint (including coarse activity stats) plus root/centroid/periodicity, low/high power and flatness. Dynamic additionally median early-late decay, spectral cosine, low-frequency centroid drift, event rate and median/p90 activation. Two evaluations: train on all controlled cases, test on real; leave one real excerpt/song out, train on other real songs. Compare weighted AUC and waveform recovery from probability-weighted sum and hard .5 gate.

| Training / features | Factor AUC | Soft sum median SI-SDRi | Hard gate median SI-SDRi |
|---|---:|---:|---:|
| Controlled / static | .890 | 3.236 | 3.140 |
| Controlled / dynamic | .925 | 2.978 | 2.118 |
| Other real songs / static | .949 | 5.967 | 5.556 |
| Other real songs / dynamic | .966 | 5.840 | 4.912 |

Dynamic features increase factor-ranking AUC but do not improve the downstream waveform. Real training generalizes better than sampled training in this small matrix, but weighted AUC is not an audio-quality objective; factor dominance omits unresolved residue and correlated interference. Short excerpts cannot assess whole-piece grouping or production latency; real heldout is exploratory cross-validation, not an untouched external evaluation. No neural model or automatic group update deployed.

Next: expose constituent audition/refinement selectively for human-identified contamination rather than fragmenting every layer. For a blind refinement hypothesis, learn on real references and test on separate full recordings with named instrument stems (MedleyDB/MoisesDB), measure retained drum energy and rejection of piano specifically. A real reference dataset is a much stronger red-team substrate, not permission for endless parameter search. Keep source audio upstream; research scripts remain on experiment branch.


## Additional independent reference regimes

- [MDB Drums](https://github.com/CarlSouthall/MDBDrums): checked repository tree, not just README. The 23 MusicDelta recordings include downloadable WAV files, metadata, original multitracks and separate class/subclass hit annotations. Six named piano/drum recordings selected before measuring outputs: BebopJazz (drums S01, piano S03), CoolJazz (drums S02, piano S03), FunkJazz (drums S01, electric piano S03), ModalJazz (drums S01, piano S03), SwingJazz (drums S02, piano S03), LatinJazz (drums S02, electric piano S03). Metadata marks all six as no-bleed; this is a metadata claim, not an independent measurement. No song-name overlap with our twelve MUSDB test excerpts. All tracks are from MusicDelta, so six songs are not six independent recording ecosystems. Use the processed stereo stem files, downmix and resample to 16 kHz, sum them to form controlled mixtures. Preserve non-piano/non-drum stems. Compare full tracks to matched initial 6.803s excerpts to expose duration effects; the same song's excerpts must not be treated as independently held-out songs.
- [StemGMD / LarsNet](https://github.com/polimi-ispl/larsnet): individual rendered kit component stems based on human Groove MIDI performances and ten acoustic kit configurations. Particularly suited to actual drum-class separation, and to holding out an entire kit rather than randomly holding out individual hits. Rendered, not independent acoustic multitrack performances.
- [ENST-Drums](https://zenodo.org/records/21506051): human-performed percussion, multiple microphone channels and annotated events. Microphone channels can contain bleed; a close mic is not necessarily isolated instrument ground truth. Relevant to actual drum event recovery.
- [SPDMX](https://pnlong.github.io/SPDMX/): aligned symbolic music and large-scale rendered stems; useful for note attribution and motif/composition experiments, not a replacement for recorded music.
- [mss-datasets](https://github.com/crlandsc/mss-datasets): existing corpus aggregation tooling; important for avoiding duplicated tracks across MUSDB18/MedleyDB/MoisesDB. No need to install a full training-data pipeline merely to run selected reference excerpts.
- [ISMIR MIR dataset registry](https://github.com/ismir/mir-datasets): discovery index for other task-specific oracles.

Experiment: [independent piano/drum multitrack validation](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47763700508), workflow commit 112364746a4cae079074e90fbcefd7667b98f172. Keep the original 12 MUSDB excerpts as training data for the exploratory factor classifier, and all six MusicDelta songs as external evaluation. Full vs short is a paired comparison, not a new train/test partition. Measure best group, best subset within that group, unrestricted factor union, and grouped union against the reference drum waveform. Also measure jointly projected drum/piano power ratio and drum gain, since SI-SDR alone can reward retaining a small pure part of the source. No audio committed; source licenses continue to apply. No change to production pending evidence.


### Beyond percussion: distinct truth contracts for future investigations

| Corpus / tooling | Truth available | Failure class to challenge |
|---|---|---|
| [MAESTRO](https://magenta.withgoogle.com/datasets/maestro) | Real piano audio aligned to performance MIDI (~3ms) | Missing/excess notes, chord voicing, repeated notes, pedal tails |
| [GuitarSet](https://github.com/marl/GuitarSet) | Annotated guitar recordings with individual-string pickup audio | Harmonic ambiguity, simultaneous strings, onset and pitch recovery |
| [URMP](https://www2.ece.rochester.edu/projects/air/projects/URMP.html) | Individually recorded chamber instruments, score and note annotations | Same-register source interference; coordinated yet distinct parts |
| [ASAP](https://github.com/fosfrancesco/asap-dataset) | Aligned scores and performances with metrical annotations | Tempo variation, motif identity under performance variation |
| [mirdata](https://github.com/mir-dataset-loaders/mirdata) | Existing loaders, indexes, annotation formats and validation for many MIR corpora | Avoid rebuilding corpus-specific ingestion |

Do not treat model-separated sources as independent clean reference stems (e.g. separated piano outputs supplied by the Jazz Trio Database). DSD100 substantially overlaps MUSDB18 by construction; a second corpus name does not guarantee independent evaluation. A real oracle requires a reference acquisition mechanism independent of our inference task. These resources are catalogued, not all downloaded or experimentally exercised.


## Completed independent MDB Drums validation

[Successful run 47763700508](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47763700508), workflow commit 112364746a4cae079074e90fbcefd7667b98f172, engine pinned 9fde229905c295215d06274a44d267db68c752e8. Downloaded and decoded all processed stems for the six metadata-selected MusicDelta tracks directly from the MDBDrums GitHub repository. Full recordings 49.386–103.779s, paired opening excerpts 6.803s. The six tracks are independent of the particular twelve MUSDB training excerpts, but share MusicDelta recording provenance and jazz instrumentation. No test tuning. Re-ran the previous MUSDB extraction and model fit for comparison.

| Oracle selector | Full SI-SDR improvement dB | Full drum/piano projected power ratio dB | Full drum projection gain | Short SI-SDR improvement dB |
|---|---:|---:|---:|---:|
| Best existing group | 2.328 | 6.875 | .395 | 1.768 |
| Best greedy subset within best group | 8.652 | 11.727 | .370 | 13.831 |
| Greedy union across all factors | 8.717 | 11.251 | .530 | 13.837 |
| Greedy union across existing groups | 2.893 | 1.975 | .556 | 2.967 |

All entries are medians over six songs per duration; SI-SDRi relative to the respective input mixture. Projection uses simultaneous least squares onto the decoded reference stems, and measures only explained component power, not the unmodeled residual. Gain is a linear amplitude coefficient, not percent of all audible drum information. Oracle selection maximizes SI-SDR against true drums, not the piano ratio; those objectives can disagree (CoolJazz full group-union vs unrestricted factor union shows why).

Full-recording per-song best group -> best subset within group: BebopJazz 9.585->14.695; CoolJazz 10.568->10.568; FunkJazz 1.301->6.735; ModalJazz 2.509->12.285; SwingJazz 2.148->2.148; LatinJazz -.036->-.036 dB. BebopJazz projected drum/piano ratio 1.797->15.601 dB; FunkJazz -3.468->13.518; ModalJazz 8.948->18.381. SwingJazz and LatinJazz benefit only from going beyond the best group (full oracle unions +6.578 and +2.753 respectively). This distinguishes contaminated grouping, distributed recoverable factors, and genuinely difficult factorization. Within-group refinement cannot repair all cases.

Grouping threshold and decay veto comparisons (pool six full and six short cases; paired observations, not independent sample count):

| Mechanism | Best group SI-SDRi | Greedy group union SI-SDRi | Group count |
|---|---:|---:|---:|
| Current .10 | 2.328 | 2.893 | 7.5 |
| .025 | 5.311 | 6.767 | 12.5 |
| .05 | 2.796 | 3.976 | 10.5 |
| .075 | 2.796 | 3.006 | 9 |
| Decay veto 4dB | 9.120 | 9.250 | 11 |
| Decay veto 8dB | 8.700 | 8.896 | 10 |
| Decay veto 12dB | 7.878 | 8.005 | 9 |
| Singleton | 11.044 | 11.492 | 16 |

Same regularized classifier trained on MUSDB excerpts only; evaluate externally on MDB full/short pairs. Weighted factor AUC static .728, dynamic .882. Soft probability-weighted factor sum median SI-SDRi -.295 -> +2.165dB; hard .5 gate -.348 -> +3.550dB. Median admitted factors 3 in both. This materially supports the incremental value of temporal features in this specific domain, unlike earlier within-MUSDB waveform results. Still modest vs oracle, and not validation of automatic source assignment or universal thresholds. Duration differences are confounded by arrangement content, production hop and training frame coverage; this paired comparison is not a controlled duration-only intervention.

Decision: maintain original grouping by default; strong case for selectively exposing and recombining raw constituents, especially in percussion/pitched-instrument mixtures. Test a user-requested drum refinement suggestion before global adoption. New temporal descriptors were computed on rendered factors at short STFT resolution, so their browser compute cost is unmeasured. No production algorithm or UI change. Future validation: non-MusicDelta piano/drum sessions (MoisesDB or other licensed multitrack corpus), drum-free controls, and class-level hit timing from MDB annotations. Annotation evaluation not run here. Do not turn an oracle improvement into a claimed blind-separation improvement.


## Cross-capability oracle landscape

A reference acquisition process should match the contract being tested, not simply be a large audio collection. The same W/H, factor waveforms and reference stems can be reused across many interventions; cache Gram matrices, source projections, local-window statistics and model outputs rather than repeating discovery or inference.

| Capability | Reference / independent intervention | Discriminating downstream metric |
|---|---|---|
| Decomposition and grouping | MUSDB18, MDBDrums, MoisesDB, URMP | Best group vs within-group subset vs unrestricted factor subset; SI-SDRi plus source gain and cross-source contamination; all source classes, not just drums |
| Contextual refinement | A user-selected source group, real independently recorded stems | Improvement after blind factor selection conditioned on a correct initial selection, rejected useful source energy, unchanged cases, failures when no source matches; do not confuse oracle initial selection with automatic identification |
| Exposed-example retrieval | Real reference stems | Does chosen excerpt actually increase target-source share compared to loudest available excerpt? Separate model contrast from real source purity; measure target audibility as well |
| Instrument identity / relationships | MedleyDB instrument metadata and activation, GuitarSet per-string audio, URMP | Correct family, time-local activation, same source vs same instrument family vs correlated different sources; test genuine octave doubling and synchronized different instruments |
| Note recovery and assignment | BabySlakh aligned per-source MIDI + waveforms; MAESTRO real piano; GuitarSet; URMP | Exact pitch with onset tolerance, offset/duration, extra/missing events, octave error; separate source assignment from global recognition; compare clean, mix, factor, fused inputs |
| Synthesis recipe and articulation | NSynth instrument identity across pitches/velocities, known notes; held-out note transfer | Predict spectral/envelope behavior on unseen pitches from same instrument; compare stock patch, learned envelope, partial recipe, joint recipe; no claim of perceptual similarity from one spectral metric |
| Recurrence and motif retrieval | SALAMI human section labels; aligned score/performance (ASAP, URMP), independently rendered aligned MIDI (Slakh) | Segment retrieval rank, false positives for same chord sequence/different melody, transposed and tempo-altered queries, real human-perceived similarity distinct from exact transformed-source identification |
| Rhythm | MDB Drums class/subclass annotations, ENST-Drums, StemGMD | Hits with timing tolerance, overlapping drum events and class confusion; distinguish detection on clean source, original mix and recovered source |
| Recomposition | BabySlakh, MAESTRO, URMP | Compare recovered instructions to reference instructions; render both with the same replacement patch to isolate note/timing error from timbre error; actual listening for musical preservation |

Additional primary resources:
- [BabySlakh](https://zenodo.org/records/4603870), 20 external arrangements at 16kHz, 882.8MB archive (MD5 311096dc2bde7d61c97e930edbfc7f78), CC BY 4.0; aligned source audio and MIDI. These are independently designed sampled arrangements, not independently recorded live performances. [Slakh utilities](https://github.com/ethman/slakh-utils).
- [GuitarSet](https://zenodo.org/records/3371780), hexaphonic individual string channels plus annotations, including debleeded version. Particularly relevant to multiple constituents sharing one instrument timbre.
- [NSynth](https://magenta.withgoogle.com/datasets/nsynth), 305,979 notes, labelled instrument identity, pitch, velocity, source/family and qualities. Train/validation/test instrument identities disjoint. Use grouped holdouts and small subsets; do not download all data simply for a canary.
- [SALAMI](https://ddmal.ca/research/salami/annotation/), section annotations and partial audio retrieval from Internet Archive; label same-section relation as structural, not proof of an identical melodic motif. [MSAF data](https://github.com/urinieto/msaf-data) and [framework](https://github.com/urinieto/msaf) supply comparison baselines.
- [URMP](https://labsites.rochester.edu/air/projects/URMP.html), individual instrument performances plus MIDI scores and annotated ensemble music. Score timing is not automatically identical to recorded onset timing; use supplied performance annotations where applicable.

Current cross-source audit: [run 47764925418](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47764925418), commit a6ff5eb8ae29c0175271e013d1e79ef39ad639ca. Same 12 MUSDB excerpts and six MDB songs with full/short paired variants. Exhaustively evaluate nonempty subsets of 16 factors via cached Gram matrices and reference dot products, not 65,535 waveform renders. Compare current best group, greedy within-group subset, unrestricted greedy and exact oracle subset for each reference source. These are independent per-source upper bounds, allowing overlapping factor assignments; not an attainable joint partition. Test current exposure example against loudest rendered-group excerpt and a sparsely sampled oracle using local joint reference projection. Test conditional drum refinement from the existing MUSDB-trained dynamic classifier restricted to oracle best group, falling back if no factors pass. This is exploratory reuse of the previous corpus, not a new independent validation. Completed; results below.


## Completed all-source audit and contextual refinement

[Successful run 47764925418](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47764925418), commit a6ff5eb8ae29c0175271e013d1e79ef39ad639ca. Reuse previous 12 MUSDB excerpts and six MDB songs (full and opening excerpt); no additional independent songs. Enumerated all 65,535 nonempty binary subsets using factor Gram matrices and source dot products. Exact means exact over unweighted subset sums of these factors, not exact separation. Each source may independently reuse factors; results do not establish a mutually exclusive assignment.

| Corpus / source | Best group | Within-group greedy | All-factor greedy | Exact subset |
|---|---:|---:|---:|---:|
| MUSDB bass (12) | .256 | .518 | 2.878 | 2.878 |
| MUSDB drums (12) | 5.289 | 5.455 | 6.645 | 6.645 |
| MUSDB other composite (12) | -1.379 | -1.379 | 2.135 | 2.135 |
| MUSDB vocals (12) | .583 | .583 | 4.341 | 4.341 |
| MDB full piano (6) | -.950 | .691 | 4.216 | 4.216 |
| MDB full drums (6) | 2.328 | 8.652 | 8.717 | 8.717 |
| MDB full other individual sources (16) | 2.665 | 3.744 | 6.438 | 6.438 |
| MDB short piano (6) | .062 | .968 | 5.799 | 5.799 |
| MDB short drums (6) | 1.768 | 13.831 | 13.837 | 13.837 |
| MDB short other individual sources (16) | 3.222 | 4.118 | 6.679 | 6.679 |

All numbers median SI-SDR improvement in dB over the input mixture. Greedy and exact have identical reported medians; individual equality is not established by aggregate logs. No demonstrated aggregate benefit of exhaustive search over greedy selection. Piano and vocal information is distributed across displayed groups; refinement must support recombination, not solely removal of constituents from one group.

Exposure selection: define target as source with highest jointly projected power in whole rendered group; estimate local target fraction of projected source powers in .975s waveform windows. Current first example (model contrast), rendered waveform loudest window, and sampled oracle (roughly 24 or more samples of windows at least .25 of max rendered-group mean-square). This is not exact physical purity: unmodeled residual omitted; local collinearity can bias projection; oracle window grid may not include production choice, and eligibility uses a different energy proxy from production. No guarantee oracle is an upper bound on every actual selection.

| Corpus | Groups | Current example median projected target share | Loudest | Sampled oracle |
|---|---:|---:|---:|---:|
| MUSDB | 114 | .583 | .583 | .785 |
| MDB full | 45 | .508 | .455 | .971 |
| MDB short | 45 | .785 | .810 | .901 |

Exposure heuristic not consistently superior to loudest; headroom remains, especially in full pieces. Do not conflate this measure with classifier naming accuracy. A future candidate should identify source consistency across time rather than optimize the same modeled contrast again.

Conditional percussion suggestion: dynamic logistic classifier trained only on MUSDB, .5 threshold restricted to members of oracle best initial drum group; if no factors accepted, keep original group. Full MDB median baseline 2.328, suggested 4.622, within-group oracle 8.652 dB; 2 songs improve (Bebop +5.111 and Funk +5.434), 4 unchanged. Opening excerpts median baseline 1.768, suggested 5.418, oracle 13.831; three improve, two unchanged, one worsens (SwingJazz -.720 -> -5.521). These are medians of method outcomes, not median paired improvement. This supports optional, auditionable suggestions, not destructive automatic refinement. Assumes correct initial group, and evaluation corpus has already been inspected in earlier research. No production changes.

Related additional references: [Medley-solos-DB](https://zenodo.org/records/3464194) for eight labelled instrument families and song-separated examples; [JKU Patterns Development Database / MIREX](https://music-ir.org/mirex/wiki/2017%3ADiscovery_of_Repeated_Themes_%26_Sections) for repeated musical patterns in audio and symbolic representations. The latter is a more specific motif-discovery oracle than human section annotations alone. URMP offers a single downloadable exemplar as a cheaper first canary than the full 12.5GB corpus. These were researched but not executed.
