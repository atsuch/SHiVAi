# Choose how to install

SHiVAi needs TensorFlow, CUDA, ANTs and several other tools. Containers bundle all of them; the routes
below differ in how much runs inside a container.

| Route | Best for | Parallel processing | You install |
| --- | --- | --- | --- |
| [**Apptainer, fully contained**](apptainer.md) | Workstations; clusters where you can only use containers | One machine (`MultiProc`), or a cluster as a [SLURM array](../running/hpc.md#slurm-array-one-participant-per-task) | Apptainer, Python + `pyyaml` |
| [**Docker, fully contained**](docker.md) | Machines where you have Docker rights | One machine (`MultiProc`) | Docker, Python + `pyyaml` |
| [**Mixed approach**](mixed.md) | Clusters where you can install a Python package | One machine, or a cluster with the SLURM plugin | SHiVAi Python package + Apptainer or Docker |
| [**Python only**](pip.md) | Development; full control | One machine, or a cluster with the SLURM plugin | Everything: TensorFlow, CUDA, ANTs, dcm2niix, Graphviz, … |

## Choosing a route

Three things decide the best route:

1. **How many participants.** One SHiVAi call (one Nipype workflow) works well for up to a few
   hundred participants. With more than about a thousand, a single call becomes impractical: it is
   slow to build, its controlling process must keep running for days, and it is hard to restart
   after failures. Split the dataset into several calls.
2. **What you can install.** On a cluster, the [mixed approach](mixed.md) needs the SHiVAi Python
   package in an environment there. If you can only use containers, `run_shiva.py` still uses a
   cluster when you submit it as a SLURM array, one participant per task.
3. **How efficiently it uses your cluster.** With the mixed approach, SHiVAi submits every step as
   its own job, so a GPU is requested **only for the model predictions**; preprocessing runs on CPU
   jobs. It also produces the group tables and the population QC in one place. An array task holds
   its GPU for a whole participant, mostly idle during preprocessing, and the group tables and QC
   must be [combined afterwards](../running/hpc.md#merging-results-from-several-calls).

=== "Help me choose"

    Answer a few questions to get the pages to follow, in order, and an example command.

    <div id="route-wizard" markdown>
    *This questionnaire needs JavaScript. Use the **Overview** and **By type of cluster** tabs instead.*
    </div>

=== "Overview"

    ```mermaid
    flowchart LR
      N{How many<br>participants?}
      N -- "one, to try it out" --> B["Browser (SHiVAi-rs)<br>PVS, WMH, lacunes only"]
      N -- "a few hundred,<br>on a workstation" --> C["Fully contained<br>one run_shiva.py call"]
      N -- "cluster-sized" --> P{Python package<br>installable on<br>the cluster?}
      P -- yes --> M["Mixed approach<br>SLURM plugin<br>(batches above ~1000)"]
      P -- "no, containers only" --> G{GPUs on<br>the cluster?}
      G -- none --> A0["SLURM array of run_shiva.py<br>on CPU (use_cpu option)"]
      G -- "few, shared" --> A1["Two SLURM arrays:<br>preprocess on CPU,<br>then predict on GPU"]
      G -- plenty --> A2["SLURM array of run_shiva.py<br>one GPU per task"]
    ```

=== "By type of cluster"

    | Cluster | Python package installable (mixed approach) | Containers only (`run_shiva.py` as a SLURM array) |
    | --- | --- | --- |
    | **No GPU** | SLURM plugin with `--use_cpu`: every step on CPU jobs | Array with `--use_cpu`: as efficient, since there is no GPU to hold idle |
    | **Few or shared GPUs** | **Best fit**: SLURM plugin requests a GPU only for predictions | [Two arrays](../running/hpc.md#two-stage-arrays-preprocess-on-cpu-predict-on-gpu): `--preproc_only` on CPU nodes, then `--use_prev_preproc` on GPU nodes |
    | **Plenty of GPUs** | SLURM plugin, or an array: both work well | Array with one GPU per task: the simplest |

    Without GPUs, choose CPU options for every step: `--use_cpu`, and `--brain_seg shiva` (CPU by default)
    or `synthseg_cpu`. Predictions are much slower on CPU, and the help for `--use_cpu` warns that some
    models may not support it: try one participant first.

    These limits are rough: they depend on your cluster, scans and markers. Whatever the route, give each
    call its own `--out` folder; see [Parallel runs and SLURM](../running/hpc.md) for commands.

<div class="wz-links" hidden markdown>
[browser](../browser.md){#wz-browser}
[apptainer](apptainer.md#steps){#wz-apptainer}
[docker](docker.md#steps){#wz-docker}
[mixed](mixed.md#steps){#wz-mixed}
[pip](pip.md){#wz-pip}
[synthseg](#optional-synthseg-parcellation){#wz-synthseg}
[models](models-config.md){#wz-models}
[inputs](../inputs.md){#wz-inputs}
[run contained](../running/index.md#fully-contained-run_shivapy){#wz-run-contained}
[run package](../running/index.md#with-the-python-package-shiva){#wz-run-package}
[hpc mixed](../running/hpc.md#mixed-approach-and-python-only-slurm){#wz-hpc-mixed}
[hpc batches](../running/hpc.md#batches){#wz-hpc-batches}
[hpc array](../running/hpc.md#slurm-array-one-participant-per-task){#wz-hpc-array}
[hpc two stage](../running/hpc.md#two-stage-arrays-preprocess-on-cpu-predict-on-gpu){#wz-hpc-two-stage}
[hpc merge](../running/hpc.md#merging-results-from-several-calls){#wz-hpc-merge}
[hpc generator](../running/hpc.md#generate-your-slurm-array-scripts){#wz-hpc-generator}
[outputs](../outputs.md){#wz-outputs}
</div>

## Apptainer, Docker or Python?

On a workstation, or for the containers used by the other routes:

```mermaid
flowchart LR
  Q2{Apptainer available?} -- yes --> A[Apptainer]
  Q2 -- no --> Q3{Docker available?}
  Q3 -- yes --> D[Docker]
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
       [`apptainer/`](https://github.com/pboutinaud/SHiVAi/tree/master/apptainer) folder into a new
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
