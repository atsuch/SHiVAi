# Preparing your data

SHiVAi reads a folder of participants. Choose its layout with `--input_type`:
**`standard`** (the default, simple sub-folders) or **`BIDS`**. NIfTI (`.nii`, `.nii.gz`) works with both;
**DICOM** works with `standard` only (add `--file_type dicom`).

## Standard layout

One folder per participant, one sub-folder per scan type (`t1`, `flair`, `swi`), **one image per
sub-folder**. File names inside do not matter.

```text
MyDataset/
├── sub-21/
│   ├── t1/     sub-21_T1_raw.nii.gz
│   ├── flair/  sub-21_FLAIR_raw.nii.gz
│   ├── swi/    sub-21_SWI_raw.nii.gz        (only for CMB)
│   └── seg/    sub-21_brainparc.nii.gz      (optional, see below)
└── sub-51/
    └── ...
```

With several sessions, add a level per session (any folder name):

```text
MyDataset/
└── sub-21/
    ├── ses-01/
    │   ├── t1/     ...
    │   └── flair/  ...
    └── ses-02/
        └── ...
```

For **DICOM**, put each series' files in the scan-type folder (`t1/`, `flair/`, …); file names do not
matter. They are converted with dcm2niix.

## BIDS layout

Point `--in` at the folder that directly contains the `sub-*` folders (often `rawdata/`). Put every
image, including SWI, in `anat/`.

```text
rawdata/
├── sub-01/
│   └── anat/
│       ├── sub-01_T1w.nii.gz
│       ├── sub-01_FLAIR.nii.gz
│       └── sub-01_aparc+aseg.mgz            (optional)
└── sub-02/
    └── ses-AB123/
        └── anat/
            └── ...
```

File names must start with the participant ID as written in the folder name (`sub-01_...`), and contain
the scan type in **upper case** (`T1`, `FLAIR`, `SWI`). Sessions are kept as they are named
(`ses-01`, `ses-AB123`, …) and appear the same way in the outputs.

## Choosing participants

| Option | Effect |
| --- | --- |
| `--sub_names sub-01 sub-02` | Only these participants (`sub-21/ses-AB123` for one session) |
| `--sub_list list.txt` | Only participants listed in a text file |
| `--exclusion_list list.txt` | Everyone except those listed |

## Brain masks and parcellations

SHiVAi needs the brain outline to crop images and normalise intensities. With a **parcellation**, it
also reports markers per brain region. Choose with `--brain_seg`:

| `--brain_seg` | What SHiVAi uses | Region-wise results |
| --- | --- | --- |
| `shiva` (default) | Its own brain-mask model (`brainmask`), on CPU; `shiva_gpu` on GPU | No |
| `premasked` | Your images are already skull-stripped | No |
| `synthseg` | Runs SynthSeg (GPU; `synthseg_cpu` on CPU) | **Yes** |
| `fs_precomp` | Your FreeSurfer parcellation named `aparc+aseg` (`.nii`, `.nii.gz` or `.mgz`) | **Yes** |
| `custom` | Your own mask, or a parcellation with a look-up table (`--custom_LUT`) | With a LUT |

For `fs_precomp` and `custom`, put the file in the participant's `seg/` folder (standard layout) or in
`anat/` (BIDS), in the same space as the T1 (or the SWI for CMB-only runs).

!!! warning
    A custom segmentation must cover the **whole brain**: it is also used to normalise intensities.

Region definitions, built from the SynthSeg labels, differ by marker (hemispheres are always kept
apart):

- **PVS**: basal ganglia, cerebral white matter, hippocampus, cerebellum, ventral diencephalon, brainstem.
- **WMH**: shallow, deep (including basal ganglia and thalamus), periventricular and cerebellar white
  matter, brainstem.
- **CMB and lacunes**: the [Microbleed Anatomical Rating Scale (MARS)](https://doi.org/10.1212/wnl.0b013e3181c34a7d).

Since version 0.6.4, a cluster that crosses regions (for example a WMH crossing the corpus callosum) is
split between them.

## Missing a scan type?

| Option | Use |
| --- | --- |
| `--replace_t1 t2 --inverse_t2` | Use a T2-weighted image (a `t2/` folder, or `T2` in BIDS names) in place of the T1, with inverted intensities |
| `--replace_flair <type>`, `--replace_swi <type>` | Use another acquisition type in place of FLAIR or SWI (for example a T2\*-GRE image for CMB), named by its folder or BIDS label |
| `--use_t1` | CMB-only runs: also use the T1 for the brain parcellation |
| `--prereg_flair` | FLAIR is already registered to the T1: skip registration |
