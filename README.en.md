<h1 align="center">FF14 Spec Estimator</h1>

<p align="center">
  <strong>Zero-dependency static web tool that estimates FINAL FANTASY XIV Patch 8.0 (Evercold) benchmark scores and average FPS by PC spec</strong>
</p>

<p align="center">
  <a href="https://forultraplayer.github.io/ff14-spec-checker/"><img src="https://img.shields.io/badge/Live-GitHub%20Pages-22c55e" alt="Live Demo"></a>
  <img src="https://img.shields.io/badge/Stack-Static%20Web%20%C2%B7%20Zero%20CDN-0078D4" alt="Static Web Zero CDN">
  <img src="https://img.shields.io/badge/i18n-KO%20%C2%B7%20EN%20%C2%B7%20JP-555555" alt="Languages KO EN JP">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue" alt="License: MIT"></a>
</p>

<p align="center">
  <a href="README.md">한국어</a> · English<br>
  <a href="#highlights">Highlights</a> ·
  <a href="#usage">Usage</a> ·
  <a href="#reference">Reference</a> ·
  <a href="#local-run">Local Run</a> ·
  <a href="#license">License</a>
</p>

---

Estimates **FINAL FANTASY XIV Patch 8.0 (Evercold)** benchmark scores and average FPS directly in the browser from player-shared benchmark data across GPU, CPU, resolution, preset, and upscaler combinations.

Runs entirely from local HTML, CSS, JavaScript, and a bundled model file—with no CDN dependencies, no backend API, and built-in Korean, English, and Japanese switching.

```text
Live site: https://forultraplayer.github.io/ff14-spec-checker/
Example:   RTX 5070 Ti / Ryzen 7 9800X3D / 1440p · Maximum · FSR
Outputs:   Estimated score + 70% prediction interval (PI70) + official tier
           Estimated avg FPS + FPS range + refresh-rate checks (60/120/144/240Hz)
           Comparable measured runs + same-GPU resolution scaling chart
```

> [!NOTE]
> **Unofficial tool & scope**: Unofficial community statistical tool unrelated to SQUARE ENIX Co., Ltd. FINAL FANTASY XIV is a registered trademark of SQUARE ENIX. Covers the **Maximum** and **High (Desktop)** presets with stock **FSR** and **DLSS** (RTX GPUs only). Custom graphics tweaks, swapped DLSS files, CPU overclocking, memory clocks, and system-specific bottlenecks are not modeled; treat estimates as reference values.

## Highlights

- **Performance Estimate**: Search and filter **79 GPUs** (62 desktop, 17 laptop/iGPU) and **169 selectable CPU presets** (6 tiers) to view predicted score, PI70 interval, official tier crest, average FPS, and 60/120/144/240Hz readiness pills. Includes comparable measured runs (exact 5-field match, same GPU and resolution, similar-tier GPU) and an inline SVG resolution scaling bar chart.
- **Upgrade Diff**: Compare current and target GPU, CPU, resolution, preset, and upscaler side by side with score delta, average FPS delta, percentage change, and tier change indicator.
- **GPU Recommendations**: Reverse-lookup GPUs meeting a target tier/score or average FPS (presets or custom value) for a chosen resolution, preset, upscaler, and CPU tier. Supports brand filtering, desktop-only filtering, conservative PI70 lower-bound filtering, and one-click application back to the estimator.
- **Player Benchmarks**: Filter **1,081 recorded community runs** by GPU, CPU, resolution, and preset with pagination (100 rows per page). Unreported average FPS and loading times are shown explicitly as unreported.
- **Zero-CDN static app & i18n**: Auto-detects browser language for **KO**, **EN**, and **JP** (defaults to English). Uses `localStorage` (`ff14-spec-checker.noticeHiddenOn`) solely to remember the "Don't show again today" setting for the initial notice dialog.

## Usage

1. Open the [FF14 Spec Estimator](https://forultraplayer.github.io/ff14-spec-checker/).
2. On **Performance Estimate**, filter/pick a GPU and CPU, then choose output resolution (`1080p`, `1440p`, `UWQHD`, `4K`), preset (**Maximum** / **High (Desktop)**), and upscaler (**FSR** / **DLSS**).
3. Switch to **Upgrade Diff** for side-by-side comparisons, **GPU Recommendations** for target-based GPU lookup, or **Player Benchmarks** to browse recorded runs.
4. Report issues or data discrepancies via [GitHub Issues](https://github.com/ForUltraplayer/ff14-spec-checker/issues).

## Reference

<details>
<summary><strong>Dataset, model &amp; validation summary (schema 3.0.0)</strong></summary>

- **Generated**: `2026-12-09T06:41:11+00:00`
- **Dataset**: 1,221 total Evercold submissions (1,122 eligible, 1,087 training rows), **1,081 displayed measured runs**, **79 GPUs** (NVIDIA, AMD, Intel), 170 CPU preset entries in `model.json` (**169 selectable** after excluding the generic `Other` fallback), and 634 Dawntrail 7.0 v11 reference entries
- **Model**: `evercold_stock_observed_huber` log-score model with smooth CPU ceiling (`ceiling_power = 4`) and CPU-tier-calibrated PI70 intervals targeting ~70% empirical coverage
- **CPU tiers (6)**: `x3d_9000`, `x3d_7000`, `x3d_5000`, `highend_modern`, `mainstream`, `older_budget_mobile`
- **Score-to-FPS conversion**: Linear fit on Evercold 8.0 paired measurements (`n = 50`, `R² = 0.9976`, linear MAE 1.32 FPS)
- **5-fold CV (`cv5_evercold`, `n = 587`)**: `R² = 0.848`, median APE `6.84%`, official tier accuracy `81.94%`, PI70 coverage `70.19%`

</details>

<details>
<summary><strong>Official benchmark tiers</strong></summary>

| Score | English | 한국어 | 日本語 |
|---:|---|---|---|
| 15,000+ | Extremely High | 굉장히 쾌적 | 非常に快適 |
| 11,000+ | Very High | 아주 쾌적 | とても快適 |
| 8,000+ | High | 쾌적 | 快適 |
| 6,000+ | Fairly High | 약간 쾌적 | やや快適 |
| 4,000+ | Standard | 보통 | 普通 |
| 2,500+ | Slightly Low | 설정 변경 필요 | 設定変更を推奨 |
| 1,000+ | Low | 설정 변경 권장 | 設定変更が必要 |
| &lt; 1,000 | Insufficient | 동작 곤란 | 動作困難 |

</details>

<details>
<summary><strong>Repository files</strong></summary>

| File | Purpose |
|---|---|
| `index.html` | Markup for the four tabs, language switch, notice dialog, and footer |
| `style.css` | Dark workbench stylesheet with zero external fonts or CDN assets |
| `inference.js` | Shared score and PI70 interval calculation (`window.EVERCOLD_INFERENCE`) |
| `app.js` | Estimator, upgrade diff, GPU lookup, player benchmarks, and KO/EN/JP UI logic |
| `model.js` | Browser-ready model bundle (`window.EVERCOLD_MODEL`) |
| `model.json` | Raw model coefficients, GPU/CPU metadata, and benchmark records JSON |

</details>

## Local Run

No build step or package install is required. Open `index.html` directly or serve the directory over HTTP:

```powershell
git clone https://github.com/ForUltraplayer/ff14-spec-checker.git
cd ff14-spec-checker
python -m http.server 8000
```

Visit `http://localhost:8000` in your browser.

## License

Distributed under the [MIT](LICENSE) License.
