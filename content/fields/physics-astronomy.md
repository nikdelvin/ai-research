# Domain Dossier #4: Physics and Astronomy (`field/physics-astronomy`)

> **Structural Scores**: Formalization `5/5` · RLVR Verifiability `3/5` · Wet-Lab Friction `3/5` · `DCRI = 5` (**#4 AI Frontier Domain**)  
> **Token Budget (`v_field_token_budgets`)**: Wave 1 **`63.29B` mid** (`38.72%` open OpenAlex scholarly prose; corroborated independently by `arXiv`'s `3.32M` cumulative submissions / `43.14B` raw tokens across physics/CS/math in `P3.03`) · Wave 2 RLVR `0` dedicated rollout stock tracked (benefits heavily from shared mathematical/code RLVR).

## Empirical Trajectory: The Theory-vs-Experiment Split (`10` Benchmarks · `1,165` Eval Rows)
Physics occupies the exact inflection boundary between pure formal domains (`Wet-Lab = 1`) and hard experimental sciences (`Wet-Lab = 5`):
- **Theoretical & Graduate-Exam Saturation (`6 / 10` saturated)**: `OpenBookQA` (`97.0%`, `gpt-4-turbo`), `GPQA Diamond` (`96.84%`, `gpt-6.2-astra` — `27.1pp` above the `69.7%` PhD human baseline), and `GPQA Main` (`79.15%`, `gpt-5`).
- **Computational & Research Frontier Wall**: `Humanity's Last Exam` sits at `54.8%` (`gpt-6-astra`), while scientific simulation coding (`SciCode`) collapses to **`7.31%`** (`claude-opus-4.1`) — exposing a sharp drop when moving from textbook derivations to multi-step numerical physics implementations without errors.
- **Preprint Openness Advantage (`P3.03`)**: Physics pioneered universal open preprints (`arXiv` since 1991, reaching `396.2k` total submissions in `2026`, `+39.3%` YoY), insulating theoretical physics from commercial paywall moats (`P3.10`), while `physics.stackexchange` questions declined more slowly (`14.92%` of 2022 volume in 2026) than Code (`1.56%`) or Security (`7.60%`).

## Structural Bottleneck (`Wet-Lab = 3`)
Symbolic derivations, PDE surrogates, and astrophysical survey analysis accelerate rapidly; experimental high-energy, condensed-matter, and plasma physics remain bounded by multi-year beamline, cryogenics, fabrication, and instrumentation build times that no token scaling can compress.
