# Try it in your browser

[**SHiVAi-rs**](https://neurolabusc.github.io/SHiVAi-rs/) is an independent port of SHiVAi's default
pipeline to Rust and WebAssembly ([neurolabusc/SHiVAi-rs](https://github.com/neurolabusc/SHiVAi-rs)). It runs the published SHiVA models inside a web
page, so you can try SHiVAi on one scan without installing anything.

[Open SHiVAi-rs :material-open-in-new:](https://neurolabusc.github.io/SHiVAi-rs/){ .md-button .md-button--primary }
[Source code](https://github.com/neurolabusc/SHiVAi-rs){ .md-button }

## What it does

| | SHiVAi-rs (browser) |
| --- | --- |
| Perivascular spaces | :material-check: from a T1 (the T1-only `PVS` model, not `PVS2`) |
| White matter hyperintensities | :material-check: needs a T1 **and** a FLAIR from the same session |
| Lacunes | :material-check: needs a T1 **and** a FLAIR; early beta model, see [Versions](#versions) |
| Cerebral microbleeds | :material-close: not available (SWI and T2\*-GRE are not supported) |
| Inputs | One participant at a time: NIfTI, or a DICOM folder (converted in the browser) |
| Privacy | Images are processed on your computer; **no image is uploaded** |
| Requirements | A desktop browser with WebGPU (recent Chrome or Edge, or Safari on macOS 26) |

The first run downloads the models (about 80 MB per marker; the lacune model is about 244 MB), which the
browser then keeps. A built-in example from
[OpenNeuro ds007522](https://doi.org/10.18112/openneuro.ds007522.v2.0.1) (CC0) lets you try it without
your own data. **Save all** downloads the overlays, a summary table and a provenance file.

!!! warning "Not for clinical use"
    SHiVAi-rs states that it is not for clinical use. Do not use its results for diagnosis.

## How it relates to SHiVAi

SHiVAi-rs reimplements SHiVAi's **default** configuration step for step (brain mask, preprocessing,
models, clusters) and runs the same models, so its results are very close to SHiVAi's. On the example
participant, SHiVAi-rs reports agreement with SHiVAi of Dice 0.999 for PVS and 1.000 for lacunes; WMH
agree at about 0.97, because SHiVAi-rs registers the FLAIR with niimath instead of ANTs.

It does **not** offer the rest of SHiVAi:

- no microbleeds (no SWI support);
- no brain parcellation (SynthSeg, FreeSurfer, custom) and so no region-wise counts;
- no PDF report, QC summaries or group tables;
- one scan at a time, no batch processing of a dataset.

Use the browser to explore a scan, check what SHiVAi will find, or show the method to colleagues.
Use SHiVAi itself for studies.

## Versions

SHiVAi-rs **0.1.0** was released on 26 November 2026. SHiVAi's release at that date was
**v0.6.4** (17 November 2026; nothing affecting the pipeline changed in between), so SHiVAi-rs 0.1.0
follows SHiVAi v0.6.4's default configuration. It runs these SHiVA models, converted from the files that
`shiva_download` fetches and pinned by checksum in its
[`models.json`](https://github.com/neurolabusc/SHiVAi-rs/blob/main/models.json):

| Marker | SHiVA model | Version | Folds | Threshold | Model repository |
| --- | --- | --- | --- | --- | --- |
| Brain mask | brainmask | V0 | 1 (two passes) | 0.5 | — |
| Perivascular spaces | T1-PVS | v5 | 5 | 0.5 | [SHIVA_PVS](https://github.com/pboutinaud/SHIVA_PVS) |
| White matter hyperintensities | T1.FLAIR-WMH | v5 | 5 | 0.2 | [SHIVA_WMH](https://github.com/pboutinaud/SHIVA_WMH) |
| Lacunes | T1.FLAIR-LAC | **v0 (beta)** | 3 | 0.2 | [SHIVA_LAC](https://github.com/pboutinaud/SHIVA_LAC) |

!!! warning "Lacune model: early beta"
    T1.FLAIR-LAC v0 is the earliest beta version of the lacune model and does not perform well. An
    improved model is being prepared together with its publication and is not online yet. Treat
    lacune results from SHiVAi-rs (and from SHiVAi with the v0 model) as exploratory.

These are the same versions that SHiVAi itself downloads today (`shiva_download` also offers PVS2 v4
and CMB v5, which SHiVAi-rs does not use). When a SHiVA model is updated, SHiVAi-rs needs newly
converted weights: updates are coordinated with its maintainer.

The brain mask is SHiVAi's own: the SHiVA brain-mask model in two passes, as with SHiVAi's default
`--brain_seg shiva`, not a tool from elsewhere. The one step done differently is the FLAIR-to-T1
registration (niimath instead of ANTs), which explains the small WMH differences.

!!! note "For the SHiVAi team"
    The SHiVAi version above is inferred from the release dates; SHiVAi-rs does not record it
    itself. To agree with its maintainer: stating the SHiVAi version in SHiVAi-rs's README or
    `models.json`, and how future model updates (the new lacune model first) will be converted and
    re-pinned.

## Citing it and describing it in your methods

Cite SHiVAi-rs with its version, and the papers of the models whose results you report (see
[Citation and licences](citation.md); there is no lacune paper yet):

> SHiVAi-rs, version 0.1.0. <https://github.com/neurolabusc/SHiVAi-rs>

A methods paragraph you can adapt (remove what you did not use; the file `shivai.json` saved with
the results records the version, models and settings of each run):

> Markers of cerebral small vessel disease were segmented with SHiVAi-rs (version 0.1.0;
> https://github.com/neurolabusc/SHiVAi-rs), a reimplementation of the default pipeline of SHiVAi
> (version 0.6.4) that runs the SHiVA deep-learning models [in a web browser (WebAssembly and WebGPU) / from the
> command line]. A brain mask was computed with the SHiVA brain-mask model in two passes. The
> T1-weighted image was resampled to 1 mm isotropic voxels, defaced, cropped to 160 × 214 × 176
> voxels around the brain and normalised to its 99th intensity percentile within the brain mask.
> The FLAIR image was registered rigidly to the T1-weighted image with niimath and processed in the
> same way. Perivascular spaces were segmented with the SHiVA T1-PVS model v5 (Boutinaud et al.,
> 2021), white matter hyperintensities with the T1.FLAIR-WMH model v5 (Tsuchida et al., 2024) and
> lacunes with the T1.FLAIR-LAC model v0. For each marker, the probability maps of the model's folds
> were averaged, thresholded (0.5 for perivascular spaces, 0.2 for white matter hyperintensities and
> lacunes) and split into 26-connected clusters, discarding clusters smaller than SHiVAi's minimum
> sizes. Cluster counts and volumes were measured on the cropped 1 mm grid.

SHiVAi-rs also exists as a command-line tool for macOS (Metal) and Linux (CUDA or CPU); see its
[README](https://github.com/neurolabusc/SHiVAi-rs#readme).

## Licences

SHiVAi-rs code is AGPL-3.0-or-later, derived from SHiVAi. The SHiVA models are © DV Group (formerly Fealinx) under
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) (non-commercial use). If you
use results from it, cite the model papers listed in [Citation and licences](citation.md).
