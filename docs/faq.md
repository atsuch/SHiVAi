# FAQ and troubleshooting

## Registration problems between T1 and FLAIR

First check your version: SHiVAi **0.5.8 to 0.6.2** had a known ANTs registration problem that often
misaligned FLAIR and T1. Update to 0.6.3 or later.

If images are still misaligned, adjust the registration in the `ants:` part of the
[configuration file](config.md):

```yaml
parameters:
  ants:
    initial_moving_transform_com: 1   # first align the centres of mass
    mask_fixed_image: false           # when both scans have the same field of view
```

More ANTs settings are listed, commented out, in
[`config_example.yml`](https://github.com/pboutinaud/SHiVAi/blob/master/apptainer/config_example.yml).

!!! tip
    Test registration settings quickly with `--preproc_only` and inspect the registered FLAIR in
    `shiva_preproc/flair_preproc/` before running everything ([Partial re-runs](running/partial.md)).

If tuning does not help, register the FLAIR to the T1 yourself and add `--prereg_flair`: SHiVAi then
only resamples the FLAIR.

## “Corrupted affine” error

```text
The affine of the image *image* is corrupted and cannot be corrected.
Please check the image or use the --enable_affine_reset option to correct it automatically.
```

The orientation matrix in the NIfTI header is unusable (no proper origin or non-orthogonal axes). Fix
the image, or add `--enable_affine_reset`. That option discards rotations, translations and the
origin, so images previously aligned with this one will no longer be. Combine it with
`initial_moving_transform_com: 1` (above) for better registration.

## PVS are under-segmented on skull-stripped images

Use the v4 PVS models (SHiVAi 0.5.9 or later; `shiva_download` gets them by default) and
`--brain_seg premasked`.

## Which `--prediction` should I use for PVS?

`PVS` (T1 only, model v5), even when you have a FLAIR: the current T1 + FLAIR model (`PVS2`, v4) has
not shown an added advantage over it. `all` uses `PVS2`; write `all PVS` to use the T1-only model
instead.

## Can I run without a GPU?

Yes: add `--use_cpu` (and `--brain_seg shiva` or `synthseg_cpu`). It is much slower. `--ai_threads`
sets how many CPU threads the models use.

## Where are the files from an earlier version?

Since 0.6.1, raw probability maps are saved in each participant's folder in `segmentations/`, not one
level above. Scripts that collect these files may need updating. See the [changelog](changelog.md).

## Can I re-use results or rerun only some steps?

Yes: see [Partial re-runs](running/partial.md) (`--preproc_only`, `--use_prev_preproc`,
`--postproc_only`).

## Can I use SHiVAi's post-processing on my own segmentations?

Yes, with [`shiva_postproc`](running/postproc.md).

## Something else?

Search or open an issue on [GitHub](https://github.com/pboutinaud/SHiVAi/issues). Include the SHiVAi
version (`shiva --version`), the command, and the error message; never attach participant images.
