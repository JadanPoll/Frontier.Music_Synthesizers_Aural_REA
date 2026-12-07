# Can an observed sound become a reusable instrument?

**M.** Separate musical instructions from synthesis recipe and amplitude articulation. A recipe approximates acoustic behavior; it does not establish the original synthesis mechanism.

## C-SYN-01 — envelope and partial structure are independent controls

576 held-out notes from 12 sampled GM instruments with 4 conditions; spectral/temporal normalized STFT distribution error (lower better):

| Recipe | Spectral | Temporal |
|---|---:|---:|
| Preset | .419 | .443 |
| Envelope only | .418 | .147 |
| Harmonics only | .313 | .439 |
| Both static | .311 | .142 |
| Both evolving | .310 | .144 |

No aggregate improvement from evolving partials. Free partial basis on 192 held-out cases: integer .311, free .244, conditional .216; high residual subgroup .582→.204, but saw lead .199→.378. Organ subharmonic .501x and sampled bells' noninteger partials explain why integer-only models fail. **Decision:** sparse partial recipe optional; independent envelope contour; retain stock preset default. These are spectral proxies, not listening judgments. [Exact methods](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/blob/638e5d5b1a8bd06a5bb6b089226543d2103d01a5/Engineering/Research.Synthesis_Recipes.md#experiment-a-independent-envelope-and-harmonic-interventions).

## C-SYN-02 — acquiring trustworthy examples is harder than rendering them

Clean reference notes preset spectral/temporal .379/.275 → conditional .236/.068. Extracted with known notes .415/.413 → .311/.285. Inferred notes .398/.333 → .481/.241: timbre actually worsens. Stable loud unison contamination can falsely validate calibration (observed spectral gain .140, true held-out gain -.045). Repeat-selection gains in deliberately exposed examples do not transfer to repeated arrangements with constant interference: actual NMF  .402 all occurrences, .404 RMS, .403 overlap, .404 oracle. See [C-SEP-04](Separation.md#c-sep-04--example-selection-has-unrealized-headroom) for independent real-source exposure benchmark.

**Decision:** observed patch remains experimental, one-pitch estimate marked; no automatic adoption gate. A user-selected example can be more useful than forcing a blind recipe. Preserve articulation optionally via activation contour; not identical to experimental waveform estimator. [C–G details and deployment qualification](https://github.com/JadanPoll/Frontier.Music_Synthesizers_Aural_REA/blob/638e5d5b1a8bd06a5bb6b089226543d2103d01a5/Engineering/Research.Synthesis_Recipes.md#experiment-c-imperfect-decomposition-and-inferred-note-calibration). Reopen when note-conditioned pitch, uncontaminated exposure and timbre similarity can be tested across independent instruments and pitches (NSynth, actual isolated stems). Do not add a synth editor or dynamic inverse optimization without useful held-out gain.
