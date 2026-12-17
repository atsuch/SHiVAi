# Apptainer (fully contained)

Everything SHiVAi needs runs inside one Apptainer image. You only need Apptainer, the image, a small
launcher script and Python with `pyyaml`. By default steps run one after another; they can run in
parallel on the same machine (see [Parallel runs](../running/hpc.md#fully-contained-runs-run_shivapy)), but not
as cluster jobs.

## Requirements

- Linux (or WSL on Windows).
- [Apptainer](https://apptainer.org/docs/user/main/quick_start.html) (formerly Singularity).
  For GPU use, your administrator may also need the
  [NVIDIA container toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html).
- Python 3 with `pyyaml`.

## Steps

1. **Get the image.** Download `shivai.sif` (about 4 GB) from
   [cloud.efixia.com](https://cloud.efixia.com/sharing/zReR9cKYU), for example to
   `~/myShivaiProject/shivai.sif`.

    ??? note "Building the image yourself"
        On a machine where you have administrator rights, from the `apptainer/` folder of a SHiVAi
        checkout:

        ```bash
        sudo apptainer build shivai.sif apptainer.recipe
        ```

        The `.sif` file can then be copied to any machine with Apptainer and used without
        administrator rights.

2. **Get the launcher and download helper.**

    ```bash
    cd ~/myShivaiProject
    curl -LO https://raw.githubusercontent.com/pboutinaud/SHiVAi/master/apptainer/run_shiva.py
    curl -LO https://raw.githubusercontent.com/pboutinaud/SHiVAi/master/apptainer/download_models.py
    ```

3. **Download the models** with the image (no GPU needed, but internet access is):

    ```bash
    python3 download_models.py --apptainer ~/myShivaiProject/shivai.sif \
        -m all -o ~/myShivaiProject/shivai_models
    ```

    Replace `all` with only the models you need, e.g. `-m PVS WMH brainmask`.
    See [Models and configuration](models-config.md).

4. **Prepare the configuration file.**

    ```bash
    cp shivai_models/auto_config.yml config.yml
    ```

    In `config.yml`, uncomment and set (absolute paths):

    ```yaml
    container_runtime: apptainer
    apptainer_image: /home/me/myShivaiProject/shivai.sif
    # synthseg_image: /home/me/myShivaiProject/synthseg/synthseg.sif   # optional
    ```

5. **Run** with `run_shiva.py`: see [Running SHiVAi](../running/index.md#fully-contained-run_shivapy).

!!! tip
    If you later install the SHiVAi Python package, `shiva_contained` is the same as
    `python run_shiva.py`.
