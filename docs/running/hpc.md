# Parallel runs and SLURM

SHiVAi is built on [Nipype](https://nipype.readthedocs.io/), which can run independent steps (for
example different participants) at the same time. The default plugin, `Linear`, runs them one after
another; `--run_plugin` chooses another.

| Route | Parallel on one machine | Cluster jobs (SLURM) |
| --- | --- | --- |
| Fully contained (`run_shiva.py`) | Yes, `--run_plugin MultiProc` | Only as a [SLURM array](#slurm-array-one-participant-per-task), one call per task |
| Mixed approach, Python only (`shiva`) | Yes, `--run_plugin MultiProc` | Yes, `--run_plugin SLURM` |

## Fully contained runs (`run_shiva.py`)

`run_shiva.py` starts **one** container and runs the whole workflow inside it, passing `--run_plugin`
(and `--run_plugin_args`) on to Nipype there. With `--run_plugin MultiProc`, several participants are
processed in parallel within that container, on the machine where you launched it:

```bash
python3 run_shiva.py --in ~/myShivaiProject/MyDataset --out ~/myShivaiProject/shiva_results \
    --input_type standard --prediction PVS WMH --config ~/myShivaiProject/config.yml \
    --run_plugin MultiProc --use_cpu
```

`MultiProc` has shown problems with predictions on the GPU, hence `--use_cpu` (see
[below](#other-schedulers-and-local-parallelism)); limit the number of parallel processes with
`--run_plugin_args`, for example a YAML file containing `n_procs: 8`. `--run_plugin SLURM` cannot be used
from inside the container, which has no access to the scheduler. To spread participants over cluster
nodes, use the [mixed approach](../install/mixed.md), or submit `run_shiva.py` as a
[SLURM array](#slurm-array-one-participant-per-task).

## Mixed approach and Python only: SLURM

```bash
shiva \
    --in ~/myShivaiProject/BIDS_dataset \
    --out ~/myShivaiProject/shiva_results \
    --input_type BIDS \
    --prediction PVS WMH \
    --brain_seg fs_precomp \
    --config ~/myShivaiProject/config.yml \
    --containerized_nodes \
    --run_plugin SLURM
```

SHiVAi comes with SLURM settings used at GIN. To adapt them to your cluster, give Nipype
[`plugin_args`](https://miykael.github.io/nipype_tutorial/notebooks/basic_plugins.html) in YAML files:

- `--run_plugin_args workflow.yml`: settings for every job (e.g. `sbatch_args: "--partition=gpu --time=02:00:00"`);
- `--node_plugin_args nodes.yml`: settings for particular steps, under the keys `pred` (model
  predictions) and `reg` (registration), e.g. to request a GPU only for predictions.

`--max_jobs` (default 50) limits how many jobs are queued at once.

## Large datasets: split into several calls

One SHiVAi call builds a single Nipype workflow for all selected participants. Up to a few hundred
participants this works well. With more than about a thousand, one call becomes impractical: the
workflow is slow to build, the controlling process must keep running for days, and a failure is hard
to recover from. Split the dataset instead (see also [Choosing a route](../install/index.md#choosing-a-route)).

### Batches

Write the participant IDs into lists of a few hundred and run one call per list, each with its own
output folder:

```bash
split -l 200 -d all_subjects.txt batch_      # batch_00, batch_01, ...
for b in batch_*; do
    shiva --in ~/myShivaiProject/BIDS_dataset --out ~/myShivaiProject/shiva_runs/${b} \
        --input_type BIDS --prediction PVS WMH --brain_seg synthseg \
        --config ~/myShivaiProject/config.yml --containerized_nodes \
        --run_plugin SLURM --sub_list ${b}
done
```

Run the batches one after another, or at the same time if your cluster allows it.

### SLURM array: one participant per task

When only the containers are available (no SHiVAi Python package on the cluster), submit
`run_shiva.py` as a SLURM array, whatever the size of the dataset: each task runs one participant in
its own container. A participant that fails does not stop the others, and rerunning it means
resubmitting only that task.

Compared with the mixed approach, each task holds its GPU for the whole participant, although only the
predictions use it, and the group tables and population QC must be [combined
afterwards](#merging-results-from-several-calls). On a cluster without GPUs, or with plenty of them,
that costs little; where GPUs are scarce, use [two arrays](#two-stage-arrays-preprocess-on-cpu-predict-on-gpu).

```bash
#!/bin/bash
#SBATCH --job-name=shivai
#SBATCH --array=1-1200%20            # one task per line of subjects.txt, at most 20 at once
#SBATCH --gres=gpu:1
#SBATCH --cpus-per-task=4
#SBATCH --mem=32G
#SBATCH --time=02:00:00
#SBATCH --output=logs/shivai_%A_%a.log

SUB=$(sed -n "${SLURM_ARRAY_TASK_ID}p" subjects.txt)   # e.g. sub-0001

python3 run_shiva.py \
    --in /path/to/BIDS_dataset \
    --out /path/to/shiva_runs/${SUB} \
    --input_type BIDS \
    --sub_names ${SUB} \
    --prediction PVS WMH \
    --brain_seg synthseg \
    --config /path/to/config.yml
```

To get this script filled in for your data and cluster, use the
[script generator](#generate-your-slurm-array-scripts) below. Adjust the resources to your cluster and markers; use `--use_cpu` (and no `--gres`) on CPU-only
nodes. Each task loads the container and models again, which costs little next to preprocessing.

!!! warning "One output folder per call"
    Never let calls that run at the same time share an `--out` folder. SHiVAi **appends** to existing
    group tables in `results_summary/`, and simultaneous appends can lose rows; Nipype's working
    folders would also be shared.

### Two-stage arrays: preprocess on CPU, predict on GPU

Where GPUs are few or shared, split each participant's run in two: preprocessing (registration,
brain masks, SynthSeg on CPU) as an array on CPU nodes, then predictions and post-processing as an
array on GPU nodes, re-using the preprocessing.

```bash
# Stage 1, CPU nodes: preprocessing only
python3 run_shiva.py --in /path/to/BIDS_dataset --out /path/to/preproc/${SUB} \
    --input_type BIDS --sub_names ${SUB} --prediction PVS WMH \
    --brain_seg synthseg_cpu --config /path/to/config.yml --preproc_only

# Stage 2, GPU nodes: predictions and post-processing
python3 run_shiva.py --in /path/to/BIDS_dataset --out /path/to/shiva_runs/${SUB} \
    --input_type BIDS --sub_names ${SUB} --prediction PVS WMH \
    --brain_seg synthseg_cpu --config /path/to/config.yml \
    --use_prev_preproc --prev_results /path/to/preproc/${SUB}/results
```

Put each stage in its own array script (stage 1 without `--gres`, stage 2 with `--gres=gpu:1`) and
start stage 2 after stage 1 with `sbatch --dependency=aftercorr:<stage 1 job ID> stage2.sh`, so each
participant's prediction starts as soon as its preprocessing has succeeded. Keep the same
`--prediction`, `--brain_seg` and `--replace_*` options in both stages ([Partial re-runs](partial.md)).

!!! note
    This combines options that `run_shiva.py` supports (`--preproc_only`, `--use_prev_preproc`,
    `--prev_results`) but has not yet been tested end to end as two arrays.

### Generate your SLURM array scripts

Fill in what you know; anything left blank appears in the script as a placeholder marked `TODO`,
listed above the script. The script changes as you type: copy or download it when ready.
`run_shiva.py` reads NIfTI only: convert DICOM first (for example with
[dcm2niix](https://github.com/rordenlab/dcm2niix)).

<div id="sbatch-generator" markdown>
*The script generator needs JavaScript. Adapt the [example script](#slurm-array-one-participant-per-task) by hand instead.*
</div>

### Merging results from several calls

Each call has its own `results/results_summary/`. Combine the per-call tables afterwards, for example:

```python
import glob
import pandas as pd

for marker in ["pvs", "wmh"]:
    files = glob.glob(f"shiva_runs/*/results/results_summary/segmentations/{marker}_metrics/prediction_metrics.csv")
    pd.concat(pd.read_csv(f) for f in files).to_csv(f"{marker}_prediction_metrics_all.csv", index=False)
```

Check the folder names in one of your runs first (SWI-space outputs have their own suffix, e.g.
`cmb_metrics_swi-space`). The population QC in `preproc_qc/` (outliers in `failed_qc.json` and the
QC plot) only compares participants within one call, so with one participant per call it cannot flag
outliers: combine the `qc_metrics.csv` files the same way and review them across the whole dataset.

## Other schedulers and local parallelism

Any [Nipype execution plugin](https://miykael.github.io/nipype_tutorial/notebooks/basic_plugins.html) name can be
given to `--run_plugin`. The local `MultiProc` plugin has shown problems with GPU predictions: use it
with `--use_cpu`.
