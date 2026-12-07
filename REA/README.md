# Aural reverse engineering

Remove the “untouchable mystery” of fully composed music. Recover enough of its constituent mechanisms, musical instructions and arrangement that we can understand, manipulate and compose with them. Exact replication is unnecessary when the remaining differences are nuance, instrument idiosyncrasy or taste.

| Navigate | Purpose |
|---|---|
| [CaseStudies](CaseStudies/README.md) | Actual pieces we care about; observations, interpretations and remaining musical mysteries |
| [Benchmarks and oracles](Benchmarks/README.md) | Transferable algorithmic conclusions, evidence, counterexamples and independent reference datasets |
| [Database](../Database/README.md) | Source recordings |
| [MIDI palette](../MIDI_Pallete/README.md) | Reusable instrument and synthesis recipes |
| [Engineering](../Engineering/README.md) | Implementation, playback and UI contracts |

## Current working model

Audio → constituent factors → approximate source groups → acoustic audition and evidence → musical instructions → substitute synthesis and recomposition. Arrangement/navigation can also use the original mixture directly. The representation is revisable: groups are not guaranteed instruments, harmonic peaks are not guaranteed independent notes, and note events do not uniquely determine an instrument's timbre. Human recognition is a complementary source of evidence, not a numerical oracle.

## Research contract for future investigators

Follow [RSM](https://github.com/JadanPoll/Learning_Visualizations_Taxonomy/blob/main/Navigationals/The_Richer_Scientific_Method.md) selectively. Four epistemic objects are enough: **Q** (the consequential question and parent purpose), **M** (the current representation and rival mechanisms), **B** (beliefs and unresolved hypotheses), **C** (what has actually been established, including negative results).

A useful certificate is a compact conditional conclusion, not a transcript of the experiment. Give it a stable semantic ID (e.g. C-SEP-01). Retain the experiment population, comparisons, consequential numeric results, assumptions, meaningful counterexamples, first-hand run or immutable Git revision, current decision and reopening condition. Distinguish user observations, measured evidence, oracle bounds and proposed mechanisms. Revise beliefs when new evidence changes them; preserve superseded evidence by Git link rather than append another chronological dump. A new dataset or experiment proposal is not a certificate.

When a case motivates a transferable algorithmic question, link it to the relevant benchmark certificate. Keep the case focused on the musical piece, not on reproducing all experiments. Keep implementation version and contract separate from empirical justification. No mandatory new schema, framework, database or elaborate experiment machinery. A short Markdown file is sufficient.

Method trace: RSM-01.01–01.04 distinguishes the four objects; RSM-05.01–05.02 separates question landscape from investigated knowledge; RSM-06.03 preserves the decisive trajectory, not the whole process; RSM-10.08/10.13 require continuity, sufficient resolution and reopening conditions. The parent purpose decides when to stop.
