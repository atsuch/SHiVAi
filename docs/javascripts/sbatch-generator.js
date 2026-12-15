/* SLURM array script generator for fully contained runs (run_shiva.py), on the
 * "Parallel runs and SLURM" page. Fills a form, writes one script (or two for the
 * two-stage recipe) plus the submit commands. Blank fields become placeholders
 * marked "TODO". Query parameters (?mode=gpu|cpu|two&seg=<brain_seg>) prefill the form,
 * as linked from the "Help me choose" questionnaire.
 */
(function () {
  "use strict";

  const FIELDS = {
    pvs: { label: "Perivascular spaces", type: "select", value: "PVS",
      options: [["", "None"], ["PVS", "PVS (T1 only, recommended)"], ["PVS2", "PVS2 (T1 + FLAIR)"]] },
    wmh: { label: "White matter hyperintensities (WMH, T1 + FLAIR)", type: "checkbox", value: true },
    cmb: { label: "Cerebral microbleeds (CMB, SWI)", type: "checkbox", value: false },
    lac: { label: "Lacunes (LAC, T1 + FLAIR)", type: "checkbox", value: false },
    seg: { label: "Brain mask or parcellation (--brain_seg)", type: "select", value: "shiva",
      options: [["shiva", "shiva: SHiVAi's brain mask (whole-brain results)"],
        ["synthseg", "synthseg: SynthSeg parcellation (region-wise results)"],
        ["fs_precomp", "fs_precomp: your FreeSurfer aparc+aseg"],
        ["premasked", "premasked: images already skull-stripped"],
        ["custom", "custom: your own mask or parcellation"]] },
    lut: { label: "Look-up table for a custom parcellation (optional)", type: "text", placeholder: "/path/to/custom_lut.txt", showIf: (v) => v.seg === "custom" },
    layout: { label: "Input layout (--input_type)", type: "select", value: "BIDS",
      options: [["BIDS", "BIDS"], ["standard", "standard (t1/, flair/, swi/ folders)"]] },
    mode: { label: "Resources per participant", type: "select", value: "gpu",
      options: [["gpu", "One GPU per task"], ["cpu", "CPU only (--use_cpu)"], ["two", "Two stages: preprocessing on CPU, then predictions on GPU"]] },
    dataset: { label: "Input dataset folder", type: "text", placeholder: "/path/to/dataset" },
    out: { label: "Output folder (one subfolder per participant)", type: "text", placeholder: "/path/to/shiva_results" },
    preproc: { label: "Preprocessing output folder (stage 1)", type: "text", placeholder: "/path/to/shiva_preproc", showIf: (v) => v.mode === "two" },
    config: { label: "Configuration file (config.yml)", type: "text", placeholder: "/path/to/config.yml" },
    runshiva: { label: "run_shiva.py", type: "text", placeholder: "/path/to/run_shiva.py" },
    subjects: { label: "Participant list (one ID per line)", type: "text", placeholder: "/path/to/subjects.txt" },
    logs: { label: "Log folder", type: "text", placeholder: "/path/to/logs" },
    partition: { label: "Partition (GPU partition for GPU tasks)", type: "text", placeholder: "" },
    cpupartition: { label: "CPU partition (stage 1)", type: "text", placeholder: "", showIf: (v) => v.mode === "two" },
    account: { label: "Account", type: "text", placeholder: "" },
    time: { label: "Time limit per task", type: "text", value: "02:00:00" },
    mem: { label: "Memory per task", type: "text", value: "32G" },
    cpus: { label: "CPUs per task", type: "text", value: "8" },
    maxrun: { label: "Tasks running at once (at most)", type: "text", value: "20" },
    setup: { label: "Commands to run first on the node (e.g. module load apptainer python)", type: "text", placeholder: "" },
  };

  const GROUPS = [
    ["What to run", ["pvs", "wmh", "cmb", "lac", "seg", "lut", "layout", "mode"]],
    ["Paths (absolute; leave blank to fill in later)", ["dataset", "out", "preproc", "config", "runshiva", "subjects", "logs"]],
    ["SLURM (leave blank if your cluster does not need them)", ["partition", "cpupartition", "account", "time", "mem", "cpus", "maxrun", "setup"]],
  ];

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (v !== undefined && v !== null) n.setAttribute(k, v);
    });
    (children || []).forEach((c) => n.append(c));
    return n;
  }

  /* Build the scripts from form values. Returns {todos, files:[{name, text}], submit}. */
  function generate(v) {
    const todos = [];
    const q = (s) => s.replace(/"/g, '\\"');
    const path = (key, varName, what) => {
      const val = (v[key] || "").trim();
      if (val) return `${varName}="${q(val)}"`;
      todos.push(what);
      return `${varName}="${FIELDS[key].placeholder}"   # TODO: ${what}`;
    };

    const preds = [v.pvs, v.wmh && "WMH", v.cmb && "CMB", v.lac && "LAC"].filter(Boolean);
    if (!preds.length) todos.push("choose at least one marker");
    const two = v.mode === "two";
    const cpu = v.mode === "cpu";
    let seg = v.seg;
    if (seg === "synthseg" && (cpu || two)) seg = "synthseg_cpu";

    const notes = [];
    const pathVars = {
      RUN_SHIVA: path("runshiva", "RUN_SHIVA", "path to run_shiva.py"),
      DATASET: path("dataset", "DATASET", "input dataset folder"),
      OUT_ROOT: path("out", "OUT_ROOT", "output folder"),
      PREPROC_ROOT: two ? path("preproc", "PREPROC_ROOT", "preprocessing output folder") : null,
      CONFIG: "# The container runtime and image are read from the configuration file.\n" + path("config", "CONFIG", "configuration file"),
      SUBJECTS: path("subjects", "SUBJECTS", "participant list (one ID per line)"),
    };
    const logs = (v.logs || "").trim() || FIELDS.logs.placeholder;
    if (!(v.logs || "").trim()) todos.push("log folder (in the #SBATCH --output line and the submit command)");

    function header(name, opts) {
      const lines = ["#!/bin/bash", `# ${opts.title}`, "# Generated by the SHiVAi documentation; check every line marked TODO.", "#",
        "#SBATCH --job-name=" + name];
      const part = (opts.partition || "").trim();
      lines.push(part ? `#SBATCH --partition=${part}` : `##SBATCH --partition=   # TODO (optional): ${opts.gpu ? "GPU" : "CPU"} partition, if your cluster needs one (then remove one #)`);
      const acc = (v.account || "").trim();
      lines.push(acc ? `#SBATCH --account=${acc}` : "##SBATCH --account=   # TODO (optional): account to charge, if needed (then remove one #)");
      if (opts.gpu) lines.push("#SBATCH --gres=gpu:1   # one GPU per task; some clusters use --gpus=1 or a GPU type (gpu:a100:1)");
      lines.push(`#SBATCH --cpus-per-task=${(v.cpus || "8").trim()}`);
      lines.push(`#SBATCH --mem=${(v.mem || "32G").trim()}`);
      lines.push(`#SBATCH --time=${(v.time || "02:00:00").trim()}${opts.slow ? "   # predictions on CPU are slow: allow more time" : ""}`);
      lines.push(`#SBATCH --output=${logs}/${name}_%A_%a.log`);
      return lines;
    }

    function body(opts) {
      const setup = (v.setup || "").trim();
      const lines = ["", "set -euo pipefail", "",
        "# Software: Apptainer (or Docker) and python3 with pyyaml must be available on the compute node.",
        setup ? setup : "# TODO (optional): load them if your cluster uses modules, e.g.  module load apptainer python",
        "", ...opts.vars.map((k) => pathVars[k]), "",
        '# The participant on line ${SLURM_ARRAY_TASK_ID} of the list (e.g. sub-01, or sub-01/ses-01)',
        'SUB=$(sed -n "${SLURM_ARRAY_TASK_ID}p" "$SUBJECTS")',
        '[ -n "$SUB" ] || { echo "No participant on line ${SLURM_ARRAY_TASK_ID} of $SUBJECTS"; exit 1; }',
        'echo "Task ${SLURM_ARRAY_TASK_ID}: ${SUB}"', "",
        'python3 "$RUN_SHIVA" \\',
        '    --in "$DATASET" \\',
        `    --out "${opts.outVar}/$SUB" \\`,
        `    --input_type ${v.layout} \\`,
        '    --sub_names "$SUB" \\',
        `    --prediction ${preds.join(" ") || "PVS   # TODO: markers"} \\`,
        `    --brain_seg ${seg} \\`];
      if (seg === "custom" && (v.lut || "").trim()) lines.push(`    --custom_LUT "${q(v.lut.trim())}" \\`);
      if (opts.cpu) lines.push("    --use_cpu \\", '    --ai_threads "$SLURM_CPUS_PER_TASK" \\');
      (opts.extra || []).forEach((x) => lines.push(`    ${x} \\`));
      lines.push('    --config "$CONFIG"');
      return lines;
    }

    const maxrun = (v.maxrun || "").trim();
    const pct = maxrun ? `%${maxrun}` : "";
    const files = [];
    let submit;
    if (!two) {
      const name = "shivai";
      files.push({ name: "shivai_array.sh", text: [...header(name, {
        title: `SHiVAi, one participant per array task (run_shiva.py, ${cpu ? "CPU only" : "one GPU per task"})`,
        gpu: !cpu, slow: cpu, partition: v.partition }),
        ...body({ outVar: "$OUT_ROOT", cpu, vars: ["RUN_SHIVA", "DATASET", "OUT_ROOT", "CONFIG", "SUBJECTS"] })].join("\n") + "\n" });
      submit = [`mkdir -p ${logs}`,
        `# one task per line of the participant list${maxrun ? `, at most ${maxrun} at once` : ""}`,
        `sbatch --array=1-$(wc -l < ${(v.subjects || "").trim() || FIELDS.subjects.placeholder})${pct} shivai_array.sh`].join("\n");
    } else {
      files.push({ name: "shivai_stage1.sh", text: [...header("shivai_prep", {
        title: "SHiVAi stage 1: preprocessing on CPU, one participant per array task",
        gpu: false, partition: v.cpupartition }),
        ...body({ outVar: "$PREPROC_ROOT", cpu: true, extra: ["--preproc_only"], vars: ["RUN_SHIVA", "DATASET", "PREPROC_ROOT", "CONFIG", "SUBJECTS"] })].join("\n") + "\n" });
      files.push({ name: "shivai_stage2.sh", text: [...header("shivai_pred", {
        title: "SHiVAi stage 2: predictions and post-processing on GPU, re-using stage 1",
        gpu: true, partition: v.partition }), ...body({ outVar: "$OUT_ROOT", cpu: false,
        extra: ["--use_prev_preproc", '--prev_results "$PREPROC_ROOT/$SUB/results"'],
        vars: ["RUN_SHIVA", "DATASET", "OUT_ROOT", "PREPROC_ROOT", "CONFIG", "SUBJECTS"] })].join("\n") + "\n" });
      const subj = (v.subjects || "").trim() || FIELDS.subjects.placeholder;
      submit = [`mkdir -p ${logs}`,
        `N=$(wc -l < ${subj})`,
        `JOB1=$(sbatch --parsable --array=1-$N${pct} shivai_stage1.sh)`,
        "# each stage-2 task starts when the same participant's stage 1 has succeeded",
        `sbatch --array=1-$N${pct} --dependency=aftercorr:$JOB1 shivai_stage2.sh`].join("\n");
      notes.push("This two-stage recipe is not yet tested end to end: try a few participants first.");
    }
    if (v.seg === "fs_precomp") todos.push("put each participant's aparc+aseg file with its images (see Preparing your data)");
    if (v.seg === "synthseg") todos.push("set synthseg_image (or synthseg_docker_image) in the configuration file");
    if (cpu) notes.push("The help for --use_cpu warns that some models may not support it: test one participant first.");
    notes.push("Use the same configuration file and options for every participant, and one output folder per participant (as here).");
    return { todos, notes, files, submit };
  }

  function download(name, text) {
    const a = el("a", { href: URL.createObjectURL(new Blob([text], { type: "text/x-shellscript" })), download: name });
    document.body.append(a); a.click(); a.remove();
  }

  function codeBlock(name, text) {
    const wrap = el("div", { class: "sg-file" });
    const bar = el("div", { class: "sg-bar" }, [el("strong", { text: name })]);
    const copy = el("button", { type: "button", class: "md-button sg-small", text: "Copy" });
    copy.addEventListener("click", () => navigator.clipboard.writeText(text).then(() => { copy.textContent = "Copied"; setTimeout(() => (copy.textContent = "Copy"), 1500); }));
    bar.append(copy);
    if (name.endsWith(".sh")) {
      const dl = el("button", { type: "button", class: "md-button sg-small", text: "Download" });
      dl.addEventListener("click", () => download(name, text));
      bar.append(dl);
    }
    wrap.append(bar, el("pre", {}, [el("code", { text })]));
    return wrap;
  }

  function mount(root) {
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    const values = {};
    Object.entries(FIELDS).forEach(([k, f]) => (values[k] = f.value !== undefined ? f.value : ""));
    const params = new URLSearchParams(location.search);
    if (["gpu", "cpu", "two"].includes(params.get("mode"))) values.mode = params.get("mode");
    if (FIELDS.seg.options.some(([o]) => o === params.get("seg"))) values.seg = params.get("seg");

    const form = el("form", { class: "sg-form" });
    const out = el("div", { class: "sg-output" });
    const rows = {};
    GROUPS.forEach(([title, keys]) => {
      const fs = el("fieldset", {}, [el("legend", { text: title })]);
      keys.forEach((k) => {
        const f = FIELDS[k];
        const id = "sg-" + k;
        let input;
        if (f.type === "select") {
          input = el("select", { id }, f.options.map(([val, lab]) => el("option", { value: val, text: lab })));
          input.value = values[k];
        } else if (f.type === "checkbox") {
          input = el("input", { id, type: "checkbox" });
          input.checked = values[k];
        } else {
          input = el("input", { id, type: "text", placeholder: f.placeholder || "", spellcheck: "false" });
          input.value = values[k];
        }
        input.addEventListener("input", () => { values[k] = f.type === "checkbox" ? input.checked : input.value; update(); });
        input.addEventListener("change", () => { values[k] = f.type === "checkbox" ? input.checked : input.value; update(); });
        const row = f.type === "checkbox"
          ? el("div", { class: "sg-row sg-check" }, [input, el("label", { for: id, text: f.label })])
          : el("div", { class: "sg-row" }, [el("label", { for: id, text: f.label }), input]);
        rows[k] = row;
        fs.append(row);
      });
      form.append(fs);
    });
    root.replaceChildren(form, out);

    function update() {
      Object.entries(FIELDS).forEach(([k, f]) => { if (f.showIf) rows[k].hidden = !f.showIf(values); });
      const r = generate(values);
      out.replaceChildren();
      if (r.todos.length) {
        const box = el("div", { class: "admonition warning" }, [el("p", { class: "admonition-title", text: "Still to do before submitting" })]);
        box.append(el("ul", {}, r.todos.map((t) => el("li", { text: t }))));
        out.append(box);
      }
      if (r.notes.length) {
        const box = el("div", { class: "admonition note" }, [el("p", { class: "admonition-title", text: "Good to know" })]);
        box.append(el("ul", {}, r.notes.map((t) => el("li", { text: t }))));
        out.append(box);
      }
      r.files.forEach((f) => out.append(codeBlock(f.name, f.text)));
      out.append(el("p", { text: "Submit from the folder containing the script" + (r.files.length > 1 ? "s" : "") + ":" }));
      out.append(codeBlock("Submit commands", r.submit));
    }
    update();
  }

  function init() { mount(document.getElementById("sbatch-generator")); }
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(init);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
