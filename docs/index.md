# SHiVAi

**SHiVAi** finds and measures markers of *cerebral small vessel disease* (cSVD) on structural brain MRI.
It prepares your images, runs the SHiVA deep-learning models, cleans up and counts what they find,
and writes per-participant tables, images and a PDF report.

<img src="assets/logo_shiva.png" align="right" width="90" alt="RHU-SHIVA logo">

SHiVAi was developed within the [RHU-SHIVA](https://rhu-shiva.com/en/) project (ANR-18-RHUS-0002)
by **DV Group** (formerly Fealinx) and the
[GIN](https://www.gin.cnrs.fr/en/) laboratory (Univ. Bordeaux, CNRS, CEA).
This documentation describes SHiVAi **<!-- shivai-version -->**.

<div class="grid cards" markdown>

- :material-rocket-launch: **[Quick start](quick-start.md)**: from nothing to a first result.
- :material-download: **[Install](install/index.md)**: pick the route that fits your computer.
- :material-folder-table: **[Prepare your data](inputs.md)**: folder layouts SHiVAi understands.
- :material-file-chart: **[Understand the outputs](outputs.md)**: what every file means.
- :material-web: **[Try it in your browser](browser.md)**: PVS, WMH and lacunes on one scan, nothing to install.
- :material-format-quote-close: **[Citing the tool](citation.md)**: papers to cite and a methods paragraph to adapt.

</div>

## What it detects, and which scans it needs

| Marker | What it is | Scans needed | `--prediction` |
| --- | --- | --- | --- |
| **Perivascular spaces** (PVS) | Fluid-filled spaces around small vessels, also called Virchow–Robin spaces | T1-weighted (recommended) | `PVS` |
| | | T1 + FLAIR | `PVS2` |
| **White matter hyperintensities** (WMH) | Bright white-matter lesions on FLAIR | T1 + FLAIR | `WMH` |
| **Cerebral microbleeds** (CMB) | Small dark spots from old micro-haemorrhages | SWI (or T2\*-GRE) | `CMB` |
| **Lacunes** | Small fluid-filled cavities, usually from old small infarcts | T1 + FLAIR | `LAC` |

For PVS, the T1-only model (`PVS`, v5) is recommended: the current T1 + FLAIR model (`PVS2`, v4) has
not shown an added advantage. `all` runs PVS2, WMH, CMB and LAC together and so needs T1, FLAIR and
SWI; write `all PVS` to use the T1-only PVS model instead. You can combine several, for example
`--prediction PVS WMH`.

=== "PVS (on T1)"
    ![PVS overlaid on a T1 image](assets/pvs.png){ width="320" }
=== "WMH (on FLAIR)"
    ![WMH overlaid on a FLAIR image](assets/wmh.png){ width="320" }
=== "CMB (on SWI)"
    ![CMB overlaid on an SWI image](assets/cmb.png){ width="320" }
=== "Lacunes (on FLAIR)"
    ![Lacunes overlaid on a FLAIR image](assets/lacuna.png){ width="320" }

## What happens to your images

```mermaid
flowchart LR
  A[NIfTI or DICOM<br>T1 / FLAIR / SWI] --> B[Brain mask or<br>parcellation]
  B --> C[Preprocessing<br>resample 1 mm, register,<br>deface, crop, normalise]
  C --> D[SHiVA models<br>3D U-Nets]
  D --> E[Post-processing<br>threshold, clusters,<br>region-wise counts]
  E --> F[Tables, label maps,<br>QC and PDF report]
```

1. **Brain extraction.** SHiVAi builds a brain mask with its own model, or uses a parcellation
   (SynthSeg, FreeSurfer, or your own) to report results per brain region.
2. **Preprocessing.** Images are resampled to 1 mm, registered to the T1 (FLAIR) or kept in their own
   space (SWI), defaced, cropped to 160 × 214 × 176 voxels around the brain and intensity-normalised.
3. **Segmentation.** Each marker's model outputs a probability map.
4. **Post-processing.** Maps are thresholded, split into clusters, small clusters are removed, and each
   cluster is assigned to a brain region.
5. **Reporting.** Per-participant CSV files and a PDF report, group summary tables and quality-control
   (QC) metrics.

## What you need

- A **Linux** computer (Windows works through WSL). An NVIDIA GPU with about 16 GB of memory is
  recommended; the CPU works but is much slower.
- **Apptainer** (formerly Singularity) or **Docker**, unless you install every dependency yourself.
- The **trained models**, downloaded once with `shiva_download` (see [Models and configuration](install/models-config.md)).

!!! tip "Just curious?"
    [SHiVAi-rs](browser.md) runs the PVS, WMH and lacune models on a single scan in a web browser, with
    no installation and without your images leaving your computer. It is a convenient way to see what
    SHiVAi does before installing it.
