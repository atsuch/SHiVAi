# Docker (fully contained)

The same set-up as [Apptainer](apptainer.md), with Docker as the container system. The launcher
script mounts your folders and builds the `docker run` commands for you.

## Requirements

- [Docker Engine](https://docs.docker.com/engine/install/), and membership of the `docker` group (or
  root rights). Ask your system administrator if unsure.
- For GPU use, the
  [NVIDIA container toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html).
- Python 3 with `pyyaml`.

## Steps

1. **Get the image.**

    ```bash
    docker pull vnozais/shivai
    ```

    Add a tag (e.g. `vnozais/shivai:0.6.4`) to pin a version. Images are listed on
    [Docker Hub](https://hub.docker.com/u/vnozais).

    ??? note "Building the image yourself"
        From the root of a SHiVAi checkout (the folder with the `Dockerfile`):

        ```bash
        docker build --rm -t myId/shivai:latest .
        ```

2. **Get the launcher and download helper.**

    ```bash
    cd ~/myShivaiProject
    curl -LO https://raw.githubusercontent.com/pboutinaud/SHiVAi/master/apptainer/run_shiva.py
    curl -LO https://raw.githubusercontent.com/pboutinaud/SHiVAi/master/apptainer/download_models.py
    ```

3. **Download the models.**

    ```bash
    python3 download_models.py --docker vnozais/shivai:latest \
        -m all -o ~/myShivaiProject/shivai_models
    ```

    On Linux and WSL the container runs with your user ID, so the files belong to you.

    ??? note "Native Windows with Docker Desktop"
        The output folder is mounted at `/mnt/model` and the generated `auto_config.yml` uses those
        paths. Keep that mount point when running, or edit the paths:

        ```powershell
        python .\download_models.py --docker vnozais/shivai:latest -m PVS -o C:\models
        ```

4. **Prepare the configuration file.**

    ```bash
    cp shivai_models/auto_config.yml config.yml
    ```

    In `config.yml`, set:

    ```yaml
    container_runtime: docker
    docker_image: vnozais/shivai:latest
    # synthseg_docker_image: vnozais/synthseg_shivai   # optional
    ```

    `docker images` lists the exact image names on your machine.

5. **Run** with `run_shiva.py`: see [Running SHiVAi](../running/index.md#fully-contained-run_shivapy).
