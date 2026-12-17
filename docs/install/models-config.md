# Models and configuration

## Download the models

The trained SHiVA models are distributed separately from the code. Download only the ones you need:

| Model name | Used for | Scans |
| --- | --- | --- |
| `PVS` | Perivascular spaces | T1 |
| `PVS2` | Perivascular spaces | T1 + FLAIR |
| `WMH` | White matter hyperintensities | T1 + FLAIR |
| `CMB` | Cerebral microbleeds | SWI |
| `LAC` | Lacunes | T1 + FLAIR |
| `brainmask` | SHiVAi's own brain mask (`--brain_seg shiva`, the default) | T1 (or the CMB input) |

=== "With the Python package"
    ```bash
    shiva_download -m PVS WMH brainmask -o ~/myShivaiProject/shivai_models
    ```
=== "With a container only"
    ```bash
    python3 download_models.py --apptainer ~/myShivaiProject/shivai.sif \
        -m PVS WMH brainmask -o ~/myShivaiProject/shivai_models
    # or: --docker vnozais/shivai:latest
    ```
    [`download_models.py`](https://github.com/pboutinaud/SHiVAi/blob/master/apptainer/download_models.py)
    needs no packages beyond Python itself.

Versions that `shiva_download` currently offers (the latest is chosen by default):

| Model | Versions | Repository |
| --- | --- | --- |
| `PVS` (T1-PVS) | V4, **V5** | [SHIVA_PVS](https://github.com/pboutinaud/SHIVA_PVS) |
| `PVS2` (T1.FLAIR-PVS) | **V4** (no added advantage over PVS V5 so far) | [SHIVA_PVS](https://github.com/pboutinaud/SHIVA_PVS) |
| `WMH` (T1.FLAIR-WMH) | V2, **V5** | [SHIVA_WMH](https://github.com/pboutinaud/SHIVA_WMH) |
| `CMB` (SWI-CMB) | V2, **V5** | [SHIVA_CMB](https://github.com/pboutinaud/SHIVA_CMB) |
| `LAC` (T1.FLAIR-LAC) | **V0** (early beta) | [SHIVA_LAC](https://github.com/pboutinaud/SHIVA_LAC) |
| `brainmask` | **V0** | — |

!!! warning "Lacune model"
    LAC V0 is an early beta and does not perform well; an improved model will be released with its
    paper. Treat lacune results as exploratory until then.

`-m all` downloads every model, including `brainmask`. The latest version of each model is chosen
automatically; `-v` picks an older one when downloading a single model (e.g. `-m PVS -v V4`). Without
`-o`, a folder picker opens (needs a graphical session).

Both helpers unpack the models, fetch each model's JSON descriptor (`model_info.json`), and write
**`auto_config.yml`** in the output folder with all model paths filled in.

!!! note "SynthSeg models are separate"
    The SynthSeg models are not downloaded by these helpers; see
    [Optional: SynthSeg parcellation](index.md#optional-synthseg-parcellation).

## The configuration file

Copy `auto_config.yml` to your project, e.g. `config.yml`, and pass it to every run with
`--config config.yml`. It holds the paths that rarely change and the processing parameters, which
keeps command lines short.

```yaml
model_path: /home/me/myShivaiProject/shivai_models   # folder with all models

container_runtime: apptainer                          # or docker
apptainer_image: /home/me/myShivaiProject/shivai.sif
# synthseg_image: /home/me/myShivaiProject/synthseg/synthseg.sif
# docker_image: vnozais/shivai:latest
# synthseg_docker_image: vnozais/synthseg_shivai

parameters:
  brainmask_descriptor: "brainmask/V0/model_info.json"  # relative to model_path
  PVS2_descriptor: "T1.FLAIR-PVS/.../model_info.json"
  WMH_descriptor:  "T1.FLAIR-WMH/.../model_info.json"
  swi_echo: 1
  # threshold_wmh: 0.2      # uncomment to change post-processing defaults
  # min_pvs_size: 5
```

Leave the `parameters` section as generated unless you have a reason to change it: thresholds and
minimum cluster sizes are tuned for each model. Every key is described in the
[configuration reference](../config.md).

??? question "A model has no `model_info.json`"
    Create it from the model folder with `shiva_prep_json --folder /path/to/model_folder`
    (or `python prep_json.py --folder ...` from `src/shivai/scripts/`), then point the matching
    `*_descriptor` key to it.

!!! warning "Old models"
    SHiVAi 0.5 and later no longer read models saved as `.h5` files. If you have older downloads,
    get the current models with the commands above.
