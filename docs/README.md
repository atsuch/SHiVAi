# Documentation sources

The files in this folder are the sources of the SHiVAi documentation website,
**<https://pboutinaud.github.io/SHiVAi/>**. Read them there: they use
[MkDocs Material](https://squidfunk.github.io/mkdocs-material/) features that GitHub does not render,
such as boxes (`!!! note`), tabs (`=== "Apptainer"`), diagrams and the generated command-line
reference.

To preview the site while editing:

```bash
python -m pip install -r docs/requirements.txt
mkdocs serve        # then open http://127.0.0.1:8000/SHiVAi/
```

The site is built and published by `.github/workflows/docs.yml` on every push to `master`.
