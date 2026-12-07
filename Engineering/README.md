Dealling with actual technical breakdowns like the mathematics or electrical engineering of synths, 8-bit game music, actual code studies etc

Research conclusions and benchmark certificates live in [REA](../REA/README.md). This directory owns implementation and UI contracts; archived detailed experimental records are linked from the certificates.

## Perceptual co-activation and REM subtraction

A viewer should rapidly evoke the consequential things an expert sees, hears or feels, and the relationships that tell an expert where to navigate next. This is a design analogy to reverse-engineered neural activation, not a claim about measured neural activity.

Evaluate each visible feature by three questions:

1. **Live demonstration:** Is its function obvious to an audience without an explanation? Can it be demonstrated economically?
2. **Usage over time:** After a month, what would we actually use frequently? After a year away, what would we forget how to use or why it matters?
3. **Presentation:** Is the capability better represented as a toggle, an immediately recognizable icon, an accented contextual cue, or a less prominent detail?

Prefer meaningful auditory names and navigable relationships over raw measurements. Keep evidence available on demand; don't create separate panels merely because an algorithm produces more data. For example, tapping an instrument candidate highlights its temporal occurrences; a next-occurrence action enables comparative listening. Predictions remain candidates, not recovered stems.


## Auditory glossary: v0.6.1

Reference: [GitHub Pocket v0.4.41](https://github.com/JadanPoll/Frontier.Intelligence_OS/blob/main/GitHub-Pocket.user.js), specifically renderSource's stable file-wide landmarks and update-driven local beacons, scope and related references. The analogy is a design hypothesis about useful perceptual associations, not measured neuroscience.

| User-level object | Presentation | Interaction |
|---|---|---|
| Whole-piece fingerprint | Stable candidate layer names and aligned activity timelines; compact mix-only candidates and structural landmarks | Tap a name to focus; tap a timeline to seek; play a candidate |
| Local auditory glossary | At playhead / Now hearing: up to five strongest active candidates, bass cue, selected layer relationships | Green = estimated current activity; purple = focus/relationship; other rows stay in place |
| Related musical idea | Contextual Find phrase; purple candidate regions on one rail, query anchor and clickable timestamps, semitone shift and relative duration when relevant | Return to query or listen to a candidate |
| Rhythmic activity | Remembered Rhythm toggle; ochre attack marks on the same rail | Seek by time; attacks are not drum labels |
| Musical instructions | Notes / recompose opens existing piano roll and patch controls only on demand | Per-layer or all-layer synthesis and MIDI; optional separate Mix notes |
| Lower-frequency investigation controls | Layer listening & evidence, Signal, Evidence & diagnostics | Exposed examples, boost, detailed scores, numerical features, raw logs |

No separate panel per algorithm. Keep names and time positions stable during playback; active states should change emphasis, not reorganize the map. During solo/reconstructed playback the original audio playhead remains the reference location (At playhead), not an advancing cursor for that preview. Do not conceal ambiguity: uncertain names, overlap cue, unassigned mix notes, approximate phrase candidates. Keep raw evidence copyable. User decides whether actual long-term interactions warrant further subtraction.

### Implementation choices and evidence boundaries

- Navigation uses compact pitch-class vectors and multiband log-spectral-flux attacks derived from the worker's existing magnitude matrix. No new FFT or separation pass; discard magnitude matrix after computing compact profiles. Phrase search is on demand: four-second query, 32 normalized frames, eight duration scales, 12 consistent pitch-class rotations, top five non-overlapping candidates (score >= .72). This is an economical adaptation of the research, not the exact prior native implementation. No DTW, no asserted exact melody identity. A production-function audio canary (eight-note phrase, reversed negative, +5 semitone 1.2x-duration variant) ranked the transformed phrase first at 10.2s, estimated +5 semitones and 1.12x duration, similarity .889; reversed segment did not pass threshold. Single canary, not real-recording accuracy validation.
- Rhythm intentionally shows general attacks rather than introducing automatic extra noise hits. The prior spectral-novelty percussion discriminator remains research-only. Its false positives and missed quiet hits were consequential.
- Optional Basic Pitch mix transcription is isolated in a separate cancellable module worker and loaded only on selection. Browser package @spotify/basic-pitch 1.0.1, 22.05 kHz mono, five-minute budget; two decodes from one inference (.5/.3/11 frames with melodia, .6/.45/7 frames without), stored in memory until track changes. Fewer notes is optional; neither decoder is a verified score. No hard source attribution. Mix notes use a reference keys patch by default, not instrument inference. Existing layer transcription and patch controls remain available. Browser CDN/model import and Safari execution unverified; a visible error and retry are provided. The Python audit is not a browser benchmark.
- Signals, numerical diagnostics and contrast remain available behind the existing Signal toggle; frequency filter stays visible whenever active so the user can restore the original.
- Version 0.6.1 was syntax checked and inspected for duplicate/missing static IDs. No browser-runtime or long-term usability claim. 


## v0.6.4 — one selection, independent viewport

User-confirmed v0.6.3 fixed the previous silent isolated playback (not mistaken playback of the MP3). The layer checks now constitute the single shared selection for audition, reconstructed notes, timbre substitution, reference audio and MIDI. Checking another layer adds it; unchecking removes it. Stopping retains the selection; removing the last explicitly checked layer stops playback rather than unexpectedly sounding the full piece. All clears individual selection and explicitly returns to the full piece (or recomposes all when already reconstructing). Inspecting a layer name/relationship does not change membership. Unassigned broadband cues are included in the all-layer transcription, not an individual acoustic selection.

Removed the duplicated layer dropdown and contextual Mix button. The independent optional mix transcription and articulation controls live under Sound & note options, with detailed per-layer patch diagnostics; the palette remains one selector and respects the selected layer subset. Selecting layers returns from unassigned mix notes to layer-based notes.

The taller piano roll has one-second-to-whole-piece time zoom via minus, plus and Fit. Its viewport follows playback when the playhead leaves the visible window; zooming does not stop or truncate playback or change MIDI export. Playback starts at the cursor and continues to the end, or repeats the existing eight-second loop. MIDI exports the selected whole piece or active loop, independently of zoom. No new analysis algorithm, external dependency, or gesture-only control. Static element references and syntax verified; an extracted production-function state probe exercised multi-layer selection/removal, recomposition selection changes, zoom versus export and loop range. Safari gesture and audio behavior still require live verification.


## AI context handoff (v0.6.10)

One visible **Copy AI context** button in transport replaces the old Copy analysis / log action. Like AI Pill's context packet, it includes source identity, coverage, mechanism landmarks, current focus and observed decisions in a single compact JSON copy. Existing signal, layer, note, relationship, manual-label, synthesis, comparison and playback logs remain. New evidence: actual 16 factor fingerprints, 120 pair distances with separate shape/register terms, ordered merge trace, bounded per-factor peak-normalized activation profiles, classifier excerpt gains/top scores/admission gates, source/worker SHA-256 where available, decode/resample and phase timing, selected patch and exported WAV manifest. No added FFT, model inference, automatic transmission or source-code dump. Source landmarks navigate to the actual pinned worker/viewer; attach source or exported audio separately. Not a serialized W/H checkpoint or evidence of physical instrument identities. Hashes may be pending/unavailable; coverage fields make missing stages explicit.

Verification: actual JS worker ran on a two-tone varying-amplitude 2s mixture (3 groups, 13 merges); replaying logged merges exactly reconstructed group memberships, all factors mapped, rendered samples finite. Factor trace 9,886 compact JSON bytes on that example. Mocked handoff carried focused layer/time and serialized diagnostics. Viewer syntax, unique copy button and DOM ID references checked. Safari clipboard and layout not yet verified. This is a diagnostic capability certificate, not a claim that the separator improved. Perceptual benchmark rationale: [C-LISTEN-01–03](../REA/Benchmarks/Perceptual_Investigation.md).

### v0.6.12 — compact perceptual context

Same one-click copy; investigation schema v2. Explicit columns/rows for signal bins, note events (including contours), optional Basic Pitch and attack candidates; group time arrays rounded to 3–4 significant digits, table numeric values 4–5. No deletion of original observations in the runtime; clipboard is approximate, not a lossless numerical checkpoint. Exact grouping decisions remain available. Add actual engineConfig (KL, FFT, hop, linkage, feature weights, mask); band/time-local squared model mismatch, under/over-estimation and unsupported input-bin power from the existing sampled magnitude error pass. This is NOT a discarded waveform residual, or a measurement of losses before 16k mono resampling. Add fixed-window signal, prominence, note register/count and attack summaries, strongest mean local-mix-dB changes, near-threshold group splits, actual attachment/runner-up decisions and routes at the current playhead. No automatic role assignment, interaction surveillance, new panels, FFT, or model inference. Keep optional phrase/comparison/export fields as actual operation results, not fabricate results when unused.

Verification: actual JS worker on 1.5s two-frequency mixture, two groups, finite rendered samples, squared error matches under+over ratios within rounding tolerance; extracted actual viewer serialization helpers with mixed pitched/noise event fixture preserve columns and contour, syntax checked. Prior EastWing v0.6.10 JSON compact transformation replicated in Python: 269506 to 172610 UTF-8 bytes (36% reduction before new summaries/worker diagnostics), not an end-to-end v0.6.12 browser measurement. No claim of 70% token reduction or better listening; Safari untested. See [perceptual investigation](../REA/Benchmarks/Perceptual_Investigation.md). No new source-separation rule.

### v0.6.13 — reversible constituent manipulation

Factors/Groups switches between the original complete-link partition and a cached singleton partition of the same W/H dictionary. Factor rows are ordered by their original parent group and show the factor identifier, inferred root and original parent. No automatic naming on singleton view; manual labels and selection/patch state are separate per view. Existing listening, seek, complement, notes, synthesis and MIDI controls operate on the active partition. Selected union WAV download uses the same original-phase mask. Returning to Groups restores the prior grouped selection, labels and note state. Explicit view switch pauses playback; changing view is unavailable during a WAV export. Factor summaries are built lazily using a temporary magnitude matrix, then cached without retaining that matrix. This does not automatically resolve source identity or improve note detection. One-click context records the active partition, original memberships and merge trace.

[Actual production-worker full-piece flow](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47779648786), pinned 71a0aa90c7f8dc89ca7920eab1c512e63e3f4b55: EastWing 91.519s, Ice Sewer 120.571s, Christmas Day 131.7355s. 4/11/9 original groups, largest tested group 10/3/7 factors. First factor-view build 584/531/540ms on runner; cached switch 0ms at clock resolution. All three: original group union relative waveform error 0, cross-group full WAV export maximum sample difference 0 vs direct render, original group restored bitwise, same W/H objects, one template per singleton note track. Selected note events 365/45/384 (not accuracy). Actual browser interaction, palette synthesis and MIDI export in alternate view are not verified by this run. FFmpeg mono decode differs from Safari. Viewer syntax checked. No automatic algorithmic-quality improvement claimed; this realizes access to the oracle-demonstrated constituent headroom in C-SEP-01.

### v0.6.14 — global instructions linked to acoustic candidates

The optional **Linked notes** mode reuses the existing Basic Pitch worker and existing acoustic partition. It assigns deduplicated global pitch/onset events using local harmonic attack novelty measured from ratio-masked mixture power, preserves native noise cues, and uses the same selection, synthesis and MIDI controls. It does not change the audio masks or claim a physical source identity. Native and unassigned mix modes remain available.

The actual JS implementation improved source-specific F1 .132 → .187 on four fixed Slakh excerpts (all four improved), with 98 versus 69 matching events, 621 reference events. Linking took 85–107ms per 20-second excerpt on CI, excluding model inference and discovery. Event conservation, noise cues, group/factor restoration and synthesis checks passed. See [C-NOTE-02/03](../REA/Benchmarks/Musical_Instructions.md) and [CI](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/actions/runs/47804263725). This is not a browser performance or perceptual-quality certificate. Note-conditioned NMF, universal tail compensation, stricter grouping and external-template-dependent note ownership remain research-only; their gains were conditional, unavailable at inference, or did not transfer.

### Closest external work — reuse before reinvention

The holistic objective is established in related literature, not a claim of novelty. The project-specific constraint is an inspectable, locally usable pipeline from an unfamiliar recording to editable acoustic and musical constituents and reusable synthesis recipes. Compare external implementations against aligned references and meaningful user edits before replacing a working mechanism.

| Work | Relevant capability | Boundary / engineering use |
|---|---|---|
| [Cerberus](https://interactiveaudiolab.github.io/demos/cerberus/) (2020) | Shared representation for polyphonic/percussive separation and transcription | Early joint-model precedent; compare learned separation rather than more hand-built grouping heuristics. |
| [Lin et al., Unified Model](https://arxiv.org/abs/2108.03456) (2021), [code](https://github.com/Kikyo-16/A-unified-model-for-zero-shot-musical-source-separation-transcription-and-synthesis) | Separation, transcription and timbre-conditioned resynthesis of unseen instruments | Two monophonic instruments in reported setting, not arbitrary dense polyphony. |
| [MIDI-DDSP](https://openreview.net/forum?id=UseMOjWfY5) (2022) | Hierarchical note, performance and synthesis controls | Relevant representation for articulations and timbre; not a general arbitrary-mixture inverse. |
| [Jointist](https://arxiv.org/abs/2302.00286) (2023) | Joint instrument-aware separation and transcription | Direct comparator for the source-attribution bottleneck; model size, taxonomy and deployment cost must be checked. |
| [Score-informed DDSP mixture model](https://ismir2025program.ismir.net/lbd_438.html) (2025) | Independent source synthesis/editing via differentiable mixture fitting | Requires score initialization; distinguishes recoverable controls from original mechanism. |
| [SpanSynth-Edit](https://mimbres.github.io/spansynth-edit/) (2026), [paper](https://arxiv.org/abs/2609.25546) | Editable instrument-labelled MIDI conditioned audio generation using surrounding timbre; YourMT3+ transcription workflow | Close end-user comparator. Generative resynthesis is distinct from obtaining portable explicit synthesis recipes; CPU/GPU cost and preservation of unrelated streams must be evaluated. |
| [INSTRUMENTAL](https://github.com/philippbogdan/instrumental) (2026) | Demucs, pitch detection and parameter optimization for explicit subtractive synth inversion | Inspectable inverse-synthesis comparator; expensive search, limited synthesis family. |
| [Stemforge](https://github.com/TheAgencyMGE/stemforge) | Repository describes separation, source discovery, per-source MIDI, synchronized editing and render evaluation | Direct workflow comparator; implementation claims not independently reproduced here. |

Next research is conditional on actual failure of the integrated system. In particular, compare pretrained instrument-aware transcription/separation and a user-controlled query-based extractor before inventing new spectral classification. No additional model dependencies or architecture changes are justified by the literature alone.
