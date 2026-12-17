# Configuration file

The YAML file passed with `--config`. Command-line options of the same name override it.
A complete, commented example is
[`apptainer/config_example.yml`](https://github.com/pboutinaud/SHiVAi/blob/master/apptainer/config_example.yml).

## Top level

| Key | Type | Meaning |
| --- | --- | --- |
| `model_path` | path | Folder containing all downloaded models (bound into the container) |
| `container_runtime` | `apptainer` \| `docker` | Container system used by `run_shiva.py` or `--containerized_nodes` |
| `apptainer_image` | path | SHiVAi Apptainer image (`.sif`) |
| `synthseg_image` | path | SynthSeg Apptainer image (optional) |
| `docker_image` | name | SHiVAi Docker image, e.g. `vnozais/shivai:latest` |
| `synthseg_docker_image` | name | SynthSeg Docker image (optional) |
| `girder` | section | Upload settings: see [Uploading to Girder](running/girder.md) |

## `parameters`

| Key | Type | Meaning |
| --- | --- | --- |
| `brainmask_descriptor` | path | Brain-mask model descriptor (`model_info.json`), relative to `model_path` |
| `PVS_descriptor` | path | PVS model (T1) descriptor |
| `PVS2_descriptor` | path | PVS model (T1 + FLAIR) descriptor |
| `WMH_descriptor` | path | WMH model descriptor |
| `CMB_descriptor` | path | CMB model descriptor |
| `LAC_descriptor` | path | Lacune model descriptor |
| `swi_echo` | int | Echo used for SWI read from DICOM: `0` (first) or `1` (second) |
| `percentile` | float | Percentile used for intensity normalisation |
| `threshold` | float | Threshold to binarise brain masks |
| `threshold_pvs`, `threshold_wmh`, `threshold_cmb`, `threshold_lac` | float | Probability above which a voxel counts as the marker |
| `min_pvs_size`, `min_wmh_size`, `min_cmb_size`, `min_lac_size` | int | Clusters smaller than this (in voxels) are discarded |
| `final_dimensions` | list | Model input size; keep `[160, 214, 176]` |
| `voxels_size` | list | Voxel size images are resampled to (1 mm) |
| `voxels_tolerance` | list | Keep the original voxel size along an axis if it is within this tolerance |
| `ants` | dict | ANTs registration settings (see [registration problems](faq.md#registration-problems-between-t1-and-flair)) |

??? example "`voxels_tolerance` example"
    With original voxels of 1.2 × 1.2 × 3.0 mm, `voxels_size: [1, 1, 1]` and
    `voxels_tolerance: [0.3, 0.3, 0.3]`, the result has 1.2 × 1.2 × 1.0 mm voxels: x and y are within
    the tolerance and kept, z is resampled. Mostly useful when preparing data to train models.
