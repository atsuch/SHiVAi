# SHiVAi: SHiVA preprocessing and deep learning segmentation workflow

<img src="src/shivai/postprocessing/logo_shiva.png" align="right" width="100px" alt="SHiVAi logo"/>

**SHiVAi** finds and measures markers of covert cerebral small vessel disease (cSVD) on structural
brain MRI: it preprocesses the images, segments the markers with the SHiVA 3D U-Net models, counts them
by brain region and writes tables, label maps, quality control and a PDF report per participant.

📖 **Documentation: <https://pboutinaud.github.io/SHiVAi/>**

<br clear="right"/>

| Marker | Scans needed | `--prediction` |
| --- | --- | --- |
| Perivascular spaces (PVS) | T1 (recommended; or T1 + FLAIR) | `PVS` (`PVS2`) |
| White matter hyperintensities (WMH) | T1 + FLAIR | `WMH` |
| Cerebral microbleeds (CMB) | SWI (or T2*-GRE) | `CMB` |
| Lacunes | T1 + FLAIR | `LAC` |

Inputs: NIfTI (BIDS or a simple folder layout) or DICOM. Runs on Linux, ideally with an NVIDIA GPU,
through Apptainer, Docker, or a local Python install.

## Get started

- [Quick start](https://pboutinaud.github.io/SHiVAi/quick-start/): first results with the Apptainer image.
- [Choose how to install](https://pboutinaud.github.io/SHiVAi/install/): Apptainer, Docker, the mixed
  approach for HPC clusters, or Python only.
- [Preparing your data](https://pboutinaud.github.io/SHiVAi/inputs/) ·
  [Running SHiVAi](https://pboutinaud.github.io/SHiVAi/running/) ·
  [Understanding the outputs](https://pboutinaud.github.io/SHiVAi/outputs/) ·
  [FAQ](https://pboutinaud.github.io/SHiVAi/faq/)
- No installation: [try the models in your browser](https://pboutinaud.github.io/SHiVAi/browser/)
  with SHiVAi-rs (PVS, WMH and lacunes; images stay on your computer).

The documentation sources are in [`docs/`](docs/). To preview them locally:

```bash
python -m pip install -r docs/requirements.txt
mkdocs serve
```

## What's new

**v0.6.4** (2026-11-17): `shiva_download` for models; region-aware clusters that split across
hemispheres, cerebellum and brainstem (cluster assignments may change). **v0.6.3** fixes a T1–FLAIR
registration problem present since v0.5.8. See the [CHANGELOG](CHANGELOG.md).

## Citation

Please cite the papers for the models you use (full list in the
[documentation](https://pboutinaud.github.io/SHiVAi/citation/)):

- PVS: Boutinaud P, et al. *Front Neuroinform.* 2021;15:641600. [doi:10.3389/fninf.2021.641600](https://doi.org/10.3389/fninf.2021.641600)
- WMH: Tsuchida A, et al. *Hum Brain Mapp.* 2024;45(1):e26548. [doi:10.1002/hbm.26548](https://doi.org/10.1002/hbm.26548)
- CMB: Tsuchida A, et al. *Sci Rep.* 2024;14:30901. [doi:10.1038/s41598-024-81870-5](https://doi.org/10.1038/s41598-024-81870-5)

## Intellectual property and licence

All the content, code, and resources of this repository have been registered at the French
'Agence pour la Protection des Programmes' under the number
[IDDN.FR.001.410014.000.S.P.2024.000.21000](https://secure2.iddn.org/app.server/certificate/?sn=2024410014000&key=25dae5f5f3fc7b77d5018285173dc2b184d9358e091bbd1fe3e0be955306d7ee&lang=fr).

The SHiVAi pipeline and all the repository content are provided under the GNU Affero General Public
License version 3 (Affero GPLv3) or more recent ([LICENSE.md](LICENSE.md)). The trained models are
distributed separately at <https://github.com/pboutinaud>.

## Acknowledgements

This work has been done within the [RHU-SHIVA](https://rhu-shiva.com/en/) project, in collaboration between DV Group (formerly [Fealinx](http://www.fealinx-biomedical.com/en/)) and the [GIN](https://www.gin.cnrs.fr/en/) laboratory (Groupe d'Imagerie Neurofonctionelle, UMR5293, IMN, Univ. Bordeaux, CEA , CNRS) with grants from the Agence Nationale de la Recherche (ANR) with the projects [GinesisLab](http://www.ginesislab.fr/) (ANR 16-LCV2-0006-01) and [SHIVA](https://rhu-shiva.com/en/) (ANR-18-RHUS-0002)

|<img src="https://github.com/pboutinaud/SHIVA_PVS/blob/main/docs/logos/shiva_blue.png" width="100" height="100" alt="SHiVAi logo"/>|<img src="https://github.com/pboutinaud/SHIVA_PVS/blob/main/docs/logos/fealinx.jpg" height="200" alt="Fealinx logo"/>|<img src="https://github.com/pboutinaud/SHIVA_PVS/blob/main/docs/logos/Logo-Gin.png" height="200" alt="GIN logo"/>|<img src="https://github.com/pboutinaud/SHIVA_PVS/blob/main/docs/logos/logo_ginesis-1.jpeg" height="100" alt="GinesisLab logo"/>|<img src="https://github.com/pboutinaud/SHIVA_PVS/blob/main/docs/logos/logo_anr.png" height="50" alt="ANR logo"/>|
|---|---|---|---|---|
