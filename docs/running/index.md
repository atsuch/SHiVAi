# Running SHiVAi

Every run needs the same five things: an **input folder**, an **output folder**, the **layout**
(`--input_type`), the **markers** (`--prediction`) and your **configuration file** (`--config`).
The brain extraction defaults to SHiVAi's own mask (`--brain_seg shiva`).

## Fully contained (`run_shiva.py`)

For the [Apptainer](../install/apptainer.md) and [Docker](../install/docker.md) routes. The script reads
the container settings from the configuration file and mounts the folders for you.

```bash
python3 run_shiva.py \
    --in ~/myShivaiProject/MyDataset \
    --out ~/myShivaiProject/shiva_results \
    --input_type standard \
    --prediction PVS CMB \
    --brain_seg synthseg \
    --config ~/myShivaiProject/config.yml
```

`python3 run_shiva.py --help` lists its options, a subset of `shiva`'s. The workflow runs in one
container, one step after another unless you add `--run_plugin MultiProc`. With SynthSeg, the
parcellation runs first in its own container, then the main pipeline.

## With the Python package (`shiva`)

For the [mixed](../install/mixed.md) and [Python-only](../install/pip.md) routes.

=== "Mixed approach"
    ```bash
    shiva \
        --in ~/myShivaiProject/BIDS_dataset \
        --out ~/myShivaiProject/shiva_results \
        --input_type BIDS \
        --prediction PVS2 WMH \
        --brain_seg synthseg \
        --config ~/myShivaiProject/config.yml \
        --containerized_nodes
    ```
    `--containerized_nodes` sends the steps that need TensorFlow, ANTs and other tools to the
    container named in the configuration file.

=== "Python only"
    ```bash
    shiva \
        --in ~/myShivaiProject/BIDS_dataset \
        --out ~/myShivaiProject/shiva_results \
        --input_type BIDS \
        --prediction PVS2 WMH \
        --brain_seg synthseg \
        --config ~/myShivaiProject/config.yml
    ```

`shiva` and `shivai` are the same command. All options are listed in the
[command-line reference](../cli.md).

## Options you are likely to need

| Option | Use |
| --- | --- |
| `--sub_names`, `--sub_list`, `--exclusion_list` | Process only some participants ([details](../inputs.md#choosing-participants)) |
| `--use_cpu` | Run the models on CPU (slow, but no GPU needed) |
| `--prereg_flair` | FLAIR already aligned with the T1 |
| `--enable_affine_reset` | Repair corrupted NIfTI orientation headers ([FAQ](../faq.md#corrupted-affine-error)) |
| `--remove_intermediates` / `--keep_all` | Save disk space, or keep every intermediate file |
| `--run_plugin MultiProc` | Process participants in parallel on this machine ([details](hpc.md)) |
| `--run_plugin SLURM` | Run steps as cluster jobs; `shiva` only, not `run_shiva.py` ([details](hpc.md)) |
| `--girder_upload` | Also upload results to a Girder server ([details](girder.md)) |

## Where to go next

- Change a threshold or re-use preprocessing without starting over: [Partial re-runs](partial.md).
- Large datasets: [Parallel runs and SLURM](hpc.md).
- Read the results: [Understanding the outputs](../outputs.md).
