# Quick start

This page takes the shortest route: the **fully contained Apptainer** set-up, PVS and WMH on a T1 +
FLAIR dataset. Everything goes in one project folder, `~/myShivaiProject` here.

!!! tip "Not sure this route suits you?"
    The best way to install SHiVAi depends on how many participants you have, whether you work on a
    workstation or a cluster, what you are allowed to install there, and which GPUs you can use.
    **[Choosing a route](install/index.md#choosing-a-route)** helps you decide:

    - **Help me choose**: a few questions (dataset size, workstation or cluster, GPUs, containers,
      region-wise results) lead to the pages to follow, in order, and an example command.
    - **Overview** and **By type of cluster**: the same advice as a flowchart and a table.
    - For large datasets on a SLURM cluster, a
      [script generator](running/hpc.md#generate-your-slurm-array-scripts) writes the array job
      for you.
    - Just want to see what SHiVAi finds on one scan? [Try it in your browser](browser.md), with
      nothing to install.

!!! info "Before you start"
    - A Linux machine (or WSL on Windows), ideally with an NVIDIA GPU.
    - [Apptainer](https://apptainer.org/docs/user/main/quick_start.html) installed.
    - Python 3 with the `pyyaml` package (`python3 -m pip install --user pyyaml`).
    - About 5 GB of free disk space for the image and models.

## 1. Get the SHiVAi image and launcher

Download the Apptainer image (about 4 GB) from
[cloud.efixia.com](https://cloud.efixia.com/sharing/zReR9cKYU) and save it as
`~/myShivaiProject/shivai.sif`. Then download the two helper scripts:

```bash
cd ~/myShivaiProject
curl -LO https://raw.githubusercontent.com/pboutinaud/SHiVAi/master/apptainer/run_shiva.py
curl -LO https://raw.githubusercontent.com/pboutinaud/SHiVAi/master/apptainer/download_models.py
```

## 2. Download the models

```bash
python3 download_models.py --apptainer ~/myShivaiProject/shivai.sif \
    -m PVS WMH brainmask -o ~/myShivaiProject/shivai_models
```

This also writes `shivai_models/auto_config.yml` with the model paths filled in.

## 3. Write the configuration file

```bash
cp shivai_models/auto_config.yml config.yml
```

Open `config.yml` and uncomment these two lines, using absolute paths:

```yaml
container_runtime: apptainer
apptainer_image: /home/me/myShivaiProject/shivai.sif
```

## 4. Arrange your images

One folder per participant, one sub-folder per scan type, one NIfTI file in each:

```text
~/myShivaiProject/data/
├── sub-01/
│   ├── t1/     sub-01_T1.nii.gz
│   └── flair/  sub-01_FLAIR.nii.gz
└── sub-02/
    ├── t1/     sub-02_T1.nii.gz
    └── flair/  sub-02_FLAIR.nii.gz
```

BIDS datasets work too: see [Preparing your data](inputs.md).

## 5. Run

```bash
python3 run_shiva.py \
    --in ~/myShivaiProject/data \
    --out ~/myShivaiProject/results_run1 \
    --input_type standard \
    --prediction PVS WMH \
    --config ~/myShivaiProject/config.yml
```

## 6. Look at the results

Open `results_run1/results/report/sub-01/Shiva_report.pdf` for a participant's report, and
`results_run1/results/results_summary/` for group tables. [Understanding the outputs](outputs.md)
explains every file.

!!! tip "No public data at hand?"
    [OpenNeuro ds007522](https://doi.org/10.18112/openneuro.ds007522.v2.0.1) (CC0) has T1w, FLAIR and
    multi-echo GRE images that can be used to try SHiVAi.
