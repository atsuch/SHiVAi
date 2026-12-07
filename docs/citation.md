# Citation and licences

## How to cite

If you use SHiVAi, please cite the papers describing the models you used:

| Marker | Reference |
| --- | --- |
| PVS | Boutinaud P, Tsuchida A, Laurent A, et al. 3D segmentation of perivascular spaces on T1-weighted 3 Tesla MR images with a convolutional autoencoder and a U-shaped neural network. *Front Neuroinform.* 2021;15:641600. [doi:10.3389/fninf.2021.641600](https://doi.org/10.3389/fninf.2021.641600) |
| WMH | Tsuchida A, Boutinaud P, Verrecchia V, et al. Early detection of white matter hyperintensities using SHIVA-WMH detector. *Hum Brain Mapp.* 2024;45(1):e26548. [doi:10.1002/hbm.26548](https://doi.org/10.1002/hbm.26548) |
| CMB | Tsuchida A, Goubet M, Boutinaud P, et al. SHIVA-CMB: a deep-learning-based robust cerebral microbleed segmentation tool trained on multi-source T2\*GRE- and susceptibility-weighted MRI. *Sci Rep.* 2024;14:30901. [doi:10.1038/s41598-024-81870-5](https://doi.org/10.1038/s41598-024-81870-5) |
| Lacunes | *To be completed by the SHiVAi team.* |

and mention the SHiVAi version (`shiva --version`) in your methods.

!!! note "For the SHiVAi team"
    Please check the author lists above and add the lacune reference, a reference for the pipeline
    itself if there is one, and a `CITATION.cff` file so GitHub shows a "Cite this repository" button.

## Licences

- **SHiVAi code**: [GNU Affero General Public License v3](https://www.gnu.org/licenses/agpl-3.0.html)
  or later ([LICENSE.md](https://github.com/pboutinaud/SHiVAi/blob/main/LICENSE.md)). Registered with the
  French *Agence pour la Protection des Programmes* under
  [IDDN.FR.001.410014.000.S.P.2024.000.21000](https://secure2.iddn.org/app.server/certificate/?sn=2024410014000&key=25dae5f5f3fc7b77d5018285173dc2b184d9358e091bbd1fe3e0be955306d7ee&lang=fr).
- **SHiVA models**: © Fealinx, distributed separately from the code under their own terms
  (see each [model repository](https://github.com/pboutinaud)).
- **Third-party tools** used by the pipeline keep their own licences, including
  [ANTs](https://github.com/ANTsX/ANTs), [Quickshear](https://github.com/nipy/quickshear),
  [PyDog](https://github.com/neurolabusc/PyDog), [dcm2niix](https://github.com/rordenlab/dcm2niix),
  [niimath](https://github.com/rordenlab/niimath), [Nipype](https://nipype.readthedocs.io/),
  [TensorFlow](https://www.tensorflow.org/) and, optionally,
  [SynthSeg](https://github.com/BBillot/SynthSeg).

## Acknowledgements

SHiVAi was developed by [Fealinx](http://www.fealinx-biomedical.com/en/) and the
[GIN](https://www.gin.cnrs.fr/en/) laboratory (Groupe d'Imagerie Neurofonctionnelle, UMR5293, IMN,
Univ. Bordeaux, CEA, CNRS), with grants from the Agence Nationale de la Recherche (ANR) for the projects
[GinesisLab](http://www.ginesislab.fr/) (ANR 16-LCV2-0006-01) and [SHIVA](https://rhu-shiva.com/en/)
(ANR-18-RHUS-0002).
