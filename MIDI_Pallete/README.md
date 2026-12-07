collection of instruments and sounds
a piece broken down into its midi can easily then swap various broken down or factored tunes for audio pieces in here all in the browser.


## Browser recomposition palette

[palette.json](palette.json) is a small synthesis library, not a set of GM samples. `tone` uses integer harmonics; `partials` uses arbitrary frequency ratios and relative amplitudes, including octave stacks and detuned composite sounds; `bell` adds partial-specific damping; `noise` supplies unpitched hits. ADSR-like parameters control stock articulation. GM numbers are approximate export programs. `manualOnly` recipes are intentionally not considered by the existing harmonic auto matcher.

In the viewer, select Recompose, choose a layer or the whole piece, then choose Closest palette, 8-bit style, a named patch, or Observed patch? (experimental). Keep articulation independently substitutes the inferred note contour. A single-layer observed patch can be saved locally and selected in another recording; saved entries are not repo commits and can be removed by selecting the saved patch and tapping Remove saved. Copy analysis includes the recipe data. Learned patches may capture coupled sounds or leakage. MIDI cannot preserve arbitrary synthesis recipes or activation contours through a stock GM program.
