# Python only

Everything is installed on your machine, with no container. This gives full control and suits
development, but TensorFlow and CUDA versions must match your GPU driver, which can take some work.
For most users the [mixed approach](mixed.md) is simpler.

## Install the package with TensorFlow

In a Python 3.11 virtual environment, from a SHiVAi checkout (the folder with `pyproject.toml`):

=== "With CUDA libraries"
    ```bash
    python -m pip install ".[TF_CUDA]"
    ```
    Installs TensorFlow together with NVIDIA's CUDA libraries from pip.
=== "CUDA already installed"
    ```bash
    python -m pip install ".[TF]"
    ```
    Uses the CUDA installed on your system (with `CUDA_HOME` set). Its version must match the
    TensorFlow version pinned in `pyproject.toml`.

## Install the external tools

| Tool | Needed for | Install |
| --- | --- | --- |
| [ANTs](https://github.com/ANTsX/ANTs) | Registration | Release binaries, or `conda install -c aramislab ants` |
| [Graphviz](https://graphviz.org/download/) | Workflow graph | System package, or `conda install graphviz` |
| [dcm2niix](https://github.com/rordenlab/dcm2niix) | DICOM input | `conda install -c conda-forge dcm2niix` |
| [niimath](https://github.com/rordenlab/niimath) | Some legacy steps (optional) | Release binaries |
| [SynthSeg](https://surfer.nmr.mgh.harvard.edu/fswiki/SynthSeg) | Region-wise results (optional) | Recent FreeSurfer, or the SynthSeg repository |

## Next

Download the models and write a configuration file
([Models and configuration](models-config.md)); no container settings are needed. Then
[run `shiva`](../running/index.md#with-the-python-package-shiva) without `--containerized_nodes`.
