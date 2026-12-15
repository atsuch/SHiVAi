# Parallel runs and SLURM

SHiVAi is built on [Nipype](https://nipype.readthedocs.io/), which can run independent steps (for
example different participants) at the same time. The default plugin, `Linear`, runs them one after
another; `--run_plugin` chooses another.

| Route | Parallel on one machine | Cluster jobs (SLURM) |
| --- | --- | --- |
| Fully contained (`run_shiva.py`) | Yes, `--run_plugin MultiProc` | No |
| Mixed approach, Python only (`shiva`) | Yes, `--run_plugin MultiProc` | Yes, `--run_plugin SLURM` |

## Fully contained runs (`run_shiva.py`)

`run_shiva.py` starts **one** container and runs the whole workflow inside it, passing `--run_plugin`
(and `--run_plugin_args`) on to Nipype there. With `--run_plugin MultiProc`, several participants are
processed in parallel within that container, on the machine where you launched it:

```bash
python3 run_shiva.py --in ~/myShivaiProject/MyDataset --out ~/myShivaiProject/shiva_results \
    --input_type standard --prediction PVS2 WMH --config ~/myShivaiProject/config.yml \
    --run_plugin MultiProc --use_cpu
```

`MultiProc` has shown problems with predictions on the GPU, hence `--use_cpu` (see
[below](#other-schedulers-and-local-parallelism)); limit the number of parallel processes with
`--run_plugin_args`, for example a YAML file containing `n_procs: 8`. SLURM cannot be used from inside
the container, which has no access to the scheduler: to spread participants over cluster nodes, use
the [mixed approach](../install/mixed.md).

## Mixed approach and Python only: SLURM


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
