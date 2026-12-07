# Mixed approach (recommended for studies)

The SHiVAi Python package runs locally and organises the work, while the steps that need TensorFlow,
CUDA, ANTs or other tools run inside the SHiVAi container. Because the package drives the workflow
directly, steps can run **in parallel**, for example as SLURM jobs on a cluster.

## Requirements

- Linux, with an NVIDIA GPU recommended.
- Apptainer **or** Docker (see the [Apptainer](apptainer.md) or [Docker](docker.md) pages for the
  image).
- Python 3.11 or newer.

## Steps

1. **Get the SHiVAi container image** as in step 1 of the [Apptainer](apptainer.md#steps) or
   [Docker](docker.md#steps) page.

2. **Install the Python package** (without TensorFlow) in a virtual environment:

    ```bash
    git clone https://github.com/pboutinaud/SHiVAi.git ~/myShivaiProject/SHiVAi
    python3 -m venv ~/shivai_env
    source ~/shivai_env/bin/activate
    pip install ~/myShivaiProject/SHiVAi
    ```

    `shiva --help` should now print the options. Any environment manager (e.g. conda) works.

3. **Download the models**:

    ```bash
    shiva_download -m PVS2 WMH brainmask -o ~/myShivaiProject/shivai_models
    ```

4. **Prepare the configuration file**:

    ```bash
    cp ~/myShivaiProject/shivai_models/auto_config.yml ~/myShivaiProject/config.yml
    ```

    Set the container runtime and image (required in this approach) with absolute paths:

    === "Apptainer"
        ```yaml
        container_runtime: apptainer
        apptainer_image: /home/me/myShivaiProject/shivai.sif
        # synthseg_image: /home/me/myShivaiProject/synthseg/synthseg.sif
        ```
    === "Docker"
        ```yaml
        container_runtime: docker
        docker_image: vnozais/shivai:latest
        # synthseg_docker_image: vnozais/synthseg_shivai
        ```

5. **Run** with `shiva ... --containerized_nodes`: see
   [Running SHiVAi](../running/index.md#with-the-python-package-shiva) and
   [Parallel runs and SLURM](../running/hpc.md).
