# Understanding the outputs

Everything is written to `results/` inside your `--out` folder. With sessions, each participant
folder gains a session level (`sub-21/ses-AB123/`).

```text
results/
├── report/<participant>/Shiva_report.pdf      ← start here
├── segmentations/                             marker results per participant
├── results_summary/                           group tables and QC
└── shiva_preproc/                             preprocessed images
```

## Reports

`report/<participant>/Shiva_report.pdf` summarises one participant: marker counts and volumes, by
region when a parcellation was used, distribution plots, and quality-control images (brain mask,
registration, cropping).

## Marker results: `segmentations/`

One folder per marker, each with one folder per participant: e.g. `pvs_segmentation/`, `wmh_segmentation/`, `lac_segmentation/`, and
`cmb_segmentation_swi-space/` (CMB results stay in SWI space).

| File | Contents |
| --- | --- |
| `pvs_map.nii.gz` | Raw probability map from the model (0–1, no threshold) |
| `labelled_pvs.nii.gz` | Clusters after threshold and size filter, each numbered |
| `pvs_census.csv` | One row per cluster: label, size, brain region |
| `pvs_stats.csv` | Per-participant statistics from the census (count, volumes, sizes, by region) |
| `Brain_Seg_for_PVS.nii.gz` | Parcellation used to assign regions to this marker |
| `pvs_region_dict.json` | Look-up table for that parcellation |

The folder also holds the per-fold model outputs, a wide-format statistics table, and the labelled
clusters resampled back to the **original image space** (native T1 or FLAIR; SWI and T1 for CMB).

Other markers use the same names with `wmh`, `cmb` or `lac`. The cluster numbers in
`labelled_*.nii.gz` match the `label` column of the census file, so a row can be found in a viewer.

## Group results: `results_summary/`

| Path | Contents |
| --- | --- |
| `segmentations/<marker>_metrics/prediction_metrics.csv` | Every participant's statistics in one table (long format) |
| `segmentations/<marker>_metrics/prediction_metrics_wide.csv` | The same, one row per participant |
| `preproc_qc/qc_metrics.csv` | Preprocessing QC metrics for every participant |
| `preproc_qc/` plot | QC metrics plotted to spot outliers at a glance |
| `preproc_qc/failed_qc.json` | Participants that failed a QC check |
| `wf_graph/graph.svg` | Diagram of the workflow that was run |

## Preprocessed images: `shiva_preproc/`

| Path | Contents |
| --- | --- |
| `t1_preproc/<participant>/` | Preprocessed T1 (`*_defaced_cropped_intensity_normed.nii.gz`), `brainmask_cropped.nii.gz`, crop coordinates (`cdg_ijk.txt`, `bbox1.txt`, `bbox2.txt`) |
| `flair_preproc/`, `swi_preproc/` | The same for FLAIR and SWI, plus the registration (`*_to_t1__Warped.nii.gz`, `*_to_t1__0GenericAffine.mat`) |
| `synthseg/<participant>/` | `cleaned_synthseg_parc.nii.gz`, `removed_clusters_synthseg_parc.nii.gz`, `derived_parc.nii.gz` (lobar), `brainmask_cropped.nii.gz` |
| `qc_metrics/<participant>/qc_metrics.csv` | Individual QC metrics used in the group summary |

!!! info "Image space"
    Most images are on the cropped, 1 mm grid the models work on (the T1's for PVS, WMH and lacunes;
    the SWI's for CMB). Use the native-space copies in `segmentations/` to overlay results on the
    original scans.

!!! question "What is “brain volume” in the report?"
    The volume of the brain mask, as an estimate of intracranial volume. With `shiva` it is the
    mask from SHiVAi's model; with `synthseg`, all labelled regions including CSF. A FreeSurfer
    `aparc+aseg` has no CSF, so with `fs_precomp` the value is smaller, closer to brain volume.
