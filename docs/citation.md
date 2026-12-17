# Citation and licences

## How to cite

If you use SHiVAi, please cite the papers describing the models you used:

| Marker | Reference |
| --- | --- |
| PVS | Boutinaud P, Tsuchida A, Laurent A, et al. 3D segmentation of perivascular spaces on T1-weighted 3 Tesla MR images with a convolutional autoencoder and a U-shaped neural network. *Front Neuroinform.* 2021;15:641600. [doi:10.3389/fninf.2021.641600](https://doi.org/10.3389/fninf.2021.641600) |
| WMH | Tsuchida A, Boutinaud P, Verrecchia V, et al. Early detection of white matter hyperintensities using SHIVA-WMH detector. *Hum Brain Mapp.* 2024;45(1):e26548. [doi:10.1002/hbm.26548](https://doi.org/10.1002/hbm.26548) |
| CMB | Tsuchida A, Goubet M, Boutinaud P, et al. SHIVA-CMB: a deep-learning-based robust cerebral microbleed segmentation tool trained on multi-source T2\*GRE- and susceptibility-weighted MRI. *Sci Rep.* 2024;14:30901. [doi:10.1038/s41598-024-81870-5](https://doi.org/10.1038/s41598-024-81870-5) |
| Lacunes | *To be completed by the SHiVAi team.* |

and mention the SHiVAi version (`shiva --version`) and the model versions in your methods.

!!! note "For the SHiVAi team"
    Please check the author lists above and add the lacune reference, a reference for the pipeline
    itself if there is one, and a `CITATION.cff` file so GitHub shows a "Cite this repository" button.

## Describing SHiVAi in your methods

A paragraph you can adapt: keep the options you used, fill in the brackets, and check the values
against your configuration file (the defaults are given here).

> Markers of cerebral small vessel disease were segmented with SHiVAi (version [<!-- shivai-version -->];
> https://github.com/pboutinaud/SHiVAi). [A brain mask was computed with the SHiVA brain-mask model /
> The brain was parcellated with SynthSeg / with FreeSurfer (aparc+aseg)]. Images were resampled to
> 1 mm isotropic voxels, defaced with Quickshear, cropped to 160 × 214 × 176 voxels around the brain
> and normalised to their 99th intensity percentile within the brain mask. FLAIR [and SWI] images were
> registered rigidly to the T1-weighted image with ANTs; microbleeds were segmented in SWI space.
> [Perivascular spaces were segmented with the SHiVA T1-PVS model v5 / the T1.FLAIR-PVS model v4
> (Boutinaud et al., 2021), white matter hyperintensities with the T1.FLAIR-WMH model v5 (Tsuchida et
> al., 2024), cerebral microbleeds with the SWI-CMB model v5 (Tsuchida et al., 2024) and lacunes with
> the T1.FLAIR-LAC model v0.] The probability maps of each model's folds were averaged and thresholded
> (0.5 for perivascular spaces and microbleeds, 0.2 for white matter hyperintensities and lacunes); the
> result was split into 26-connected clusters, and clusters smaller than 5 voxels (perivascular spaces),
> 3 voxels (lacunes) or 1 voxel (white matter hyperintensities, microbleeds) were discarded. [Clusters
> were assigned to brain regions derived from the parcellation.]

The [browser version](browser.md#citing-it-and-describing-it-in-your-methods) has its own paragraph.

## Licences

- **SHiVAi code**: [GNU Affero General Public License v3](https://www.gnu.org/licenses/agpl-3.0.html)
  or later ([LICENSE.md](https://github.com/pboutinaud/SHiVAi/blob/master/LICENSE.md)). Registered with the
  French *Agence pour la Protection des Programmes* under
  [IDDN.FR.001.410014.000.S.P.2024.000.21000](https://secure2.iddn.org/app.server/certificate/?sn=2024410014000&key=25dae5f5f3fc7b77d5018285173dc2b184d9358e091bbd1fe3e0be955306d7ee&lang=fr).
- **SHiVA models**: © DV Group (formerly Fealinx), distributed separately from the code under their own terms
  (see each [model repository](https://github.com/pboutinaud)).
- **Third-party tools** used by the pipeline keep their own licences, including
  [ANTs](https://github.com/ANTsX/ANTs), [Quickshear](https://github.com/nipy/quickshear),
  [PyDog](https://github.com/neurolabusc/PyDog), [dcm2niix](https://github.com/rordenlab/dcm2niix),
  [niimath](https://github.com/rordenlab/niimath), [Nipype](https://nipype.readthedocs.io/),
  [TensorFlow](https://www.tensorflow.org/) and, optionally,
  [SynthSeg](https://github.com/BBillot/SynthSeg).

## Acknowledgements

SHiVAi was developed within the [RHU-SHIVA](https://rhu-shiva.com/en/) project by DV Group (formerly
Fealinx) and the [GIN](https://www.gin.cnrs.fr/en/) laboratory (Groupe d'Imagerie Neurofonctionnelle, UMR5293, IMN,
Univ. Bordeaux, CEA, CNRS), with grants from the Agence Nationale de la Recherche (ANR) for the projects
[GinesisLab](http://www.ginesislab.fr/) (ANR 16-LCV2-0006-01) and [SHIVA](https://rhu-shiva.com/en/)
(ANR-18-RHUS-0002).
