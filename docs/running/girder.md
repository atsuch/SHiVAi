# Uploading to Girder

SHiVAi can also upload results to a [Girder](https://girder.readthedocs.io/) data server. Add
`--girder_upload` to the command and a `girder:` section to the configuration file.

## Configuration

```yaml
girder:
  host: "https://girder.example.com/api/v1"
  auth_method: api_key          # or: password
  collection: "Shivai_results_2026"   # created if missing
  # root_folder_id: "5f4b1c2e8d3a4b0012345678"   # or upload into an existing folder
  overwrite: false              # skip files that already exist
  create_missing_folders: true
  subjectwise_folders:
    report: "reports/${subject_id}"
    shiva_preproc.t1_preproc: "preprocessing/${subject_id}/t1_preproc"
    segmentations.pvs_segmentation: "segmentations/${subject_id}/pvs_segmentation"
    segmentations.wmh_segmentation: "segmentations/${subject_id}/wmh_segmentation"
  global_folders:
    preproc_qc: "qc/preproc_qc"
    segmentations.pvs_metrics: "metrics/pvs_metrics"
    wf_graph: "misc/wf_graph"
```

| Key | Meaning |
| --- | --- |
| `host` | Girder API address |
| `auth_method` | `api_key` (default) or `password` |
| `collection` / `root_folder_id` | Where to upload: a named collection, or an existing folder (wins if both are set) |
| `subjectwise_folders` | Output → destination for per-participant results; `${subject_id}` is replaced |
| `global_folders` | Output → destination for group results (no `${subject_id}`) |
| `overwrite` | `false` (default): skip files that already exist |
| `create_missing_folders` | `true` (default): create the folder tree on Girder |
| `verify_ssl` | `true` (default). Set `false` only to debug a server with a self-signed certificate |

Only the outputs you list are uploaded; listed outputs that a run does not produce are skipped with a
warning. Keys for SWI-space outputs depend on your acquisition naming (e.g.
`segmentations.cmb_segmentation_swi-space`): check the folder names of a local run first.
Each uploaded file records its path relative to `results/` as `original_path` metadata.

## Credentials

The API key, user name or password are **never** read from the command line or configuration file.
SHiVAi looks for them in this order:

1. Arguments of the `shiva()` Python function (`girder_api_key=...`), when called from Python.
2. Environment variables `SHIVAI_GIRDER_API_KEY`, or `SHIVAI_GIRDER_USERNAME` and
   `SHIVAI_GIRDER_PASSWORD`, for batch jobs.
3. A masked prompt when the run starts.

The secret is never stored in Nipype's cache or crash files.

!!! note
    With `auth_method: api_key`, the Girder client sends the key as a URL parameter (protected by
    TLS) when it opens a session, so it can appear in the Girder server's access logs. Treat it like
    a password, or use `auth_method: password`.
