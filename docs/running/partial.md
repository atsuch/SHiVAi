# Partial re-runs

SHiVAi runs in three stages: **preprocessing**, **prediction** (the models) and **post-processing**
(thresholds, clusters, statistics, reports). You can run or repeat a stage on its own.

| I want to… | Option | Re-uses |
| --- | --- | --- |
| Prepare images only (check registration, build training data) | `--preproc_only` | — |
| Try another model, threshold or batch size | `--use_prev_preproc` | Preprocessing |
| Change a threshold or minimum cluster size only | `--postproc_only` | Preprocessing and raw predictions |

The three options cannot be combined. `--prev_results` points to the **`results`** folder of the
earlier run (or its parent).

!!! tip "Keep the same settings"
    Use the same `--prediction`, `--brain_seg`, `--replace_*`, participant selection and configuration
    file as the earlier run, so SHiVAi finds the files it expects. Write to a **new** `--out` folder so
    the earlier results stay intact. Re-using preprocessing works for NIfTI inputs only, not DICOM.

## Preprocessing only

```bash
shiva --in ~/myShivaiProject/MyDataset --out ~/myShivaiProject/preproc_run \
    --input_type standard --prediction PVS2 WMH --brain_seg synthseg \
    --config ~/myShivaiProject/config.yml --preproc_only
```

The prediction choice still decides which scans are prepared, and the model descriptors are still
checked. Results go to `results/shiva_preproc`.

## New predictions on earlier preprocessing

```bash
shiva --in ~/myShivaiProject/MyDataset --out ~/myShivaiProject/new_predictions \
    --prediction PVS2 WMH --brain_seg synthseg \
    --config ~/myShivaiProject/config.yml \
    --use_prev_preproc --prev_results ~/myShivaiProject/preproc_run/results
```

If some participants have no earlier preprocessing, SHiVAi writes `missing_datasets.txt` in the new
output folder and stops.

## Post-processing only

```bash
shiva --in ~/myShivaiProject/MyDataset --out ~/myShivaiProject/reprocessed \
    --prediction PVS2 WMH --brain_seg synthseg \
    --config ~/myShivaiProject/config.yml \
    --postproc_only --prev_results ~/myShivaiProject/first_run/results
```

No preprocessing or model runs: clusters, region-wise metrics, summaries and reports are recomputed
from the saved probability maps.
