# Try it in your browser

[**SHiVAi-rs**](https://neurolabusc.github.io/SHiVAi-rs/) is an independent port of SHiVAi's default
pipeline to Rust and WebAssembly ([neurolabusc/SHiVAi-rs](https://github.com/neurolabusc/SHiVAi-rs)). It runs the published SHiVA models inside a web
page, so you can try SHiVAi on one scan without installing anything.

[Open SHiVAi-rs :material-open-in-new:](https://neurolabusc.github.io/SHiVAi-rs/){ .md-button .md-button--primary }
[Source code](https://github.com/neurolabusc/SHiVAi-rs){ .md-button }

## What it does

| | SHiVAi-rs (browser) |
| --- | --- |
| Perivascular spaces | :material-check: from a T1 |
| White matter hyperintensities | :material-check: needs a T1 **and** a FLAIR from the same session |
| Lacunes | :material-check: needs a T1 **and** a FLAIR |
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

SHiVAi-rs also exists as a command-line tool for macOS (Metal) and Linux (CUDA or CPU); see its
[README](https://github.com/neurolabusc/SHiVAi-rs#readme).

## Licences

SHiVAi-rs code is AGPL-3.0-or-later, derived from SHiVAi. The SHiVA models are © Fealinx under
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) (non-commercial use). If you
use results from it, cite the model papers listed in [Citation and licences](citation.md).
