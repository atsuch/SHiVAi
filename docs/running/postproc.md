# Post-processing other data

`shiva_postproc` applies SHiVAi's post-processing (clusters, region-wise statistics) to a segmentation
made by **another method**. It does not preprocess images, run models or make reports.

## Input layout

One prediction and one brain mask or parcellation per participant (`.nii` or `.nii.gz`; any file name):

```text
custom_postproc_input/
├── sub-001/
│   ├── pred/  prediction_mask.nii.gz
│   └── seg/   brain_segmentation.nii.gz
└── sub-002/
    └── ...
```

## Run

```bash
shiva_postproc --indir custom_postproc_input \
    --outdir custom_postproc_results \
    --segtype custom --custom_lut custom_lut.tsv \
    --pred WMH \
    --cluster_val_thr 0.5 --cluster_size_thr 3
```

| Option | Meaning |
| --- | --- |
| `--segtype` | `synthseg`, `freesurfer`, `brain_mask` (a plain mask) or `custom` (needs `--custom_lut`) |
| `--pred` | Marker type: `PVS`, `WMH`, `CMB` or `LAC` (chooses the region scheme) |
| `--cluster_val_thr` | Value above which a voxel belongs to a cluster (default 0.5) |
| `--cluster_size_thr` | Minimum cluster size in voxels (default 1) |

The segmentation is resampled to the prediction's space, header orientations are checked, and the
labelled clusters, census and metric CSV files are written to `--outdir`. See `shiva_postproc --help`.
