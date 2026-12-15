# Choose how to install

SHiVAi needs TensorFlow, CUDA, ANTs and several other tools. Containers bundle all of them; the routes
below differ in how much runs inside a container.

| Route | Best for | Parallel processing | You install |
| --- | --- | --- | --- |
| [**Apptainer, fully contained**](apptainer.md) | Getting started, a single workstation | One machine only (`MultiProc`) | Apptainer, Python + `pyyaml` |
| [**Docker, fully contained**](docker.md) | Machines where you have Docker rights | One machine only (`MultiProc`) | Docker, Python + `pyyaml` |
| [**Mixed approach**](mixed.md) (recommended for studies) | HPC clusters, large datasets, SLURM | One machine or a cluster (SLURM) | SHiVAi Python package + Apptainer or Docker |
| [**Python only**](pip.md) | Development; full control | One machine or a cluster (SLURM) | Everything: TensorFlow, CUDA, ANTs, dcm2niix, Graphviz, … |

```mermaid
flowchart LR
  Q1{Many participants or<br>an HPC cluster?} -- yes --> M[Mixed approach]
  Q1 -- no --> Q2{Apptainer available?}
  Q2 -- yes --> A[Apptainer, fully contained]
  Q2 -- no --> Q3{Docker available?}
  Q3 -- yes --> D[Docker, fully contained]
  Q3 -- no --> P[Python only]
```

Whichever route you choose, you then need the **models** and a **configuration file**:
see [Models and configuration](models-config.md).

!!! note "Windows and macOS"
    SHiVAi is developed for Linux. On Windows, use [WSL](https://learn.microsoft.com/windows/wsl/install)
    and follow the Linux instructions. Apptainer has
    [installation notes for macOS](https://apptainer.org/docs/admin/main/installation.html), but GPU
    acceleration is not available there. To simply try the models on a Mac or Windows computer, use
    the [browser version](../browser.md).

## Optional: SynthSeg parcellation

To report markers by brain region, SHiVAi can run
[SynthSeg](https://surfer.nmr.mgh.harvard.edu/fswiki/SynthSeg) in a second container. It must use the
same container system as SHiVAi (Apptainer with Apptainer, Docker with Docker).

=== "Apptainer"
    1. Download `apptainer_synthseg_tf.recipe` and `precomp_synthseg.py` from the
       [`apptainer/`](https://github.com/pboutinaud/SHiVAi/tree/main/apptainer) folder into a new
       folder, e.g. `~/myShivaiProject/synthseg/`.
    2. Download `SynthSeg_models.zip` from the link in the
       [SynthSeg repository](https://github.com/BBillot/SynthSeg#installation) into the same folder.
    3. Build the image (needs administrator rights, once):

        ```bash
        sudo apptainer build synthseg.sif apptainer_synthseg_tf.recipe
        ```

    4. Set `synthseg_image:` in your configuration file to the absolute path of `synthseg.sif`.

=== "Docker"
    Pull the prebuilt image:

    ```bash
    docker pull vnozais/synthseg_shivai
    ```

    and set `synthseg_docker_image: vnozais/synthseg_shivai` in your configuration file.
    To build it yourself, put `SynthSeg_models.zip` in the `apptainer/` folder of a SHiVAi checkout and
    run `docker build --rm -f synthseg.Dockerfile -t myId/synthseg_shivai .` there.

If you already have FreeSurfer (`aparc+aseg`) or SynthSeg parcellations, you do not need this:
see [Brain masks and parcellations](../inputs.md#brain-masks-and-parcellations).
