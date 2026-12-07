# Parallel runs and SLURM

SHiVAi is built on [Nipype](https://nipype.readthedocs.io/), which can run independent steps (for
example different participants) at the same time. This needs the [mixed](../install/mixed.md) or
[Python-only](../install/pip.md) route; `run_shiva.py` runs steps one after another.

## SLURM

```bash
shiva \
    --in ~/myShivaiProject/BIDS_dataset \
    --out ~/myShivaiProject/shiva_results \
    --input_type BIDS \
    --prediction PVS2 WMH \
    --brain_seg fs_precomp \
    --config ~/myShivaiProject/config.yml \
    --containerized_nodes \
    --run_plugin SLURM
```

SHiVAi comes with SLURM settings used at GIN. To adapt them to your cluster, give Nipype
[`plugin_args`](https://nipype.readthedocs.io/en/latest/users/plugins.html) in YAML files:

- `--run_plugin_args workflow.yml`: settings for every job (e.g. `sbatch_args: "--partition=gpu --time=02:00:00"`);
- `--node_plugin_args nodes.yml`: settings for particular steps, under the keys `pred` (model
  predictions) and `reg` (registration), e.g. to request a GPU only for predictions.

`--max_jobs` (default 50) limits how many jobs are queued at once.

## Other schedulers and local parallelism

Any [Nipype execution plugin](https://nipype.readthedocs.io/en/latest/users/plugins.html) name can be
given to `--run_plugin`. The local `MultiProc` plugin has shown problems with GPU predictions: use it
with `--use_cpu`.
