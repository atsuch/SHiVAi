/* "Help me choose" questionnaire on the install page.
 *
 * Asks a few questions, then lists the pages to follow in order and an example command.
 * Page links come from hidden Markdown links with ids `wz-<name>` in the page, so MkDocs
 * resolves (and checks) them; this script only reads their href.
 */
(function () {
  "use strict";

  const QUESTIONS = {
    size: {
      text: "How many participants do you want to process?",
      options: [
        { label: "One or two scans, to see what SHiVAi does", value: "try", next: "cmb" },
        { label: "Up to a few hundred", value: "medium", next: "where" },
        { label: "More than about a thousand", value: "large", next: "where" },
      ],
    },
    cmb: {
      text: "Do you need cerebral microbleeds (CMB, from SWI or T2*-GRE images)?",
      options: [
        { label: "No: PVS, WMH or lacunes are enough", value: "no", next: null },
        { label: "Yes", value: "yes", next: "where" },
      ],
    },
    where: {
      text: "Where will you run SHiVAi?",
      options: [
        { label: "A workstation or a single server (Linux, or Windows with WSL)", value: "workstation", next: "gpu_ws" },
        { label: "An HPC cluster with SLURM", value: "cluster", next: "package" },
      ],
    },
    gpu_ws: {
      text: "Does that computer have an NVIDIA GPU (about 16 GB of memory or more)?",
      options: [
        { label: "Yes", value: "gpu", next: "container" },
        { label: "No, CPU only", value: "none", next: "container" },
      ],
    },
    package: {
      text: "Can you install Python packages on the cluster (a Python 3.11 environment of your own)?",
      options: [
        { label: "Yes", value: "yes", next: "gpu_cluster" },
        { label: "No, or not sure: only containers", value: "no", next: "gpu_cluster" },
      ],
    },
    gpu_cluster: {
      text: "What GPUs can your jobs use on the cluster?",
      options: [
        { label: "None: CPU nodes only", value: "none", next: "container" },
        { label: "A few, shared or rationed", value: "few", next: "container" },
        { label: "Plenty", value: "plenty", next: "container" },
      ],
    },
    container: {
      text: "Which container system can you use?",
      options: [
        { label: "Apptainer (or Singularity)", value: "apptainer", next: "region" },
        { label: "Docker", value: "docker", next: "region" },
        { label: "Neither: I will install every tool myself", value: "none", next: "region", workstationOnly: true },
      ],
    },
    region: {
      text: "Do you want marker counts by brain region?",
      options: [
        { label: "Yes, and I have FreeSurfer parcellations (aparc+aseg)", value: "fs_precomp", next: null },
        { label: "Yes: let SHiVAi compute them with SynthSeg", value: "synthseg", next: null },
        { label: "No, whole-brain results are enough", value: "shiva", next: null },
      ],
    },
  };

  function link(name) {
    const a = document.getElementById("wz-" + name);
    return a ? a.getAttribute("href") : "#";
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v);
    });
    (children || []).forEach((c) => node.append(c));
    return node;
  }

  /* A note, with command-line options shown as code. */
  function noteItem(text) {
    const li = el("li");
    text.split(/(--[a-z_]+)/).forEach((part, i) => li.append(i % 2 ? el("code", { text: part }) : document.createTextNode(part)));
    return li;
  }

  /* A step linking to a page; links open in a new tab so the recommendation stays here. */
  function step(title, href, detail, query) {
    const li = el("li");
    let url = link(href);
    if (query) {
      const u = new URL(url, location.href);
      u.search = new URLSearchParams(query).toString();
      url = u.href;
    }
    li.append(el("a", { href: url, text: title, target: "_blank", rel: "noopener" }));
    if (detail) li.append(document.createTextNode(": " + detail));
    return li;
  }

  /* Decide the route and its steps from the answers. */
  function recommend(a) {
    if (a.size === "try" && a.cmb === "no") {
      return {
        title: "Try it in your browser (SHiVAi-rs)",
        why: "Nothing to install, and your images stay on your computer. It runs PVS from a T1, and WMH and lacunes with a FLAIR, on one participant at a time.",
        steps: [step("Try it in your browser", "browser", "what it runs and how it compares with SHiVAi")],
        command: null,
        notes: ["For a study, or for microbleeds, start the questionnaire again and choose a larger dataset."],
      };
    }

    const cpu = (a.where === "workstation" && a.gpu_ws === "none") || (a.where === "cluster" && a.gpu_cluster === "none");
    let brainSeg = a.region;
    if (brainSeg === "synthseg" && cpu) brainSeg = "synthseg_cpu";
    const large = a.size === "large";
    const steps = [];
    const notes = [];
    let title, why, command, route;

    if (a.where === "workstation") {
      if (a.container === "none") {
        route = "pip";
        title = "Python only, on your workstation";
        why = "Without a container system every tool is installed locally; this takes the most work, especially for TensorFlow and CUDA.";
        steps.push(step("Install SHiVAi and its tools", "pip"));
      } else {
        route = "contained";
        title = (a.container === "docker" ? "Docker" : "Apptainer") + ", fully contained, on your workstation";
        why = "Everything runs inside one container: the simplest set-up. A single run_shiva.py call processes the whole dataset.";
        steps.push(step("Get the image and launcher", a.container));
      }
    } else if (a.package === "yes") {
      route = "mixed";
      title = "Mixed approach with the SLURM plugin";
      why = a.gpu_cluster === "few"
        ? "The best fit for rationed GPUs: SHiVAi submits each step as its own job and requests a GPU only for the model predictions."
        : a.gpu_cluster === "none"
          ? "Each step runs as its own CPU job across the cluster, and the group tables and QC are produced in one place."
          : "Each step runs as its own job (a GPU only for predictions), and the group tables and QC are produced in one place.";
      steps.push(step("Get the container image", a.container === "docker" ? "docker" : "apptainer", "step 1 only"));
      steps.push(step("Install the SHiVAi Python package", "mixed"));
    } else {
      route = a.gpu_cluster === "few" ? "array2" : "array";
      title = route === "array2"
        ? "Two SLURM arrays of run_shiva.py: preprocess on CPU, predict on GPU"
        : "SLURM array of run_shiva.py, one participant per task";
      why = route === "array2"
        ? "Only containers are needed. Splitting each participant in two keeps the scarce GPUs for the predictions."
        : a.gpu_cluster === "none"
          ? "Only containers are needed, and on CPU nodes an array is as efficient as the mixed approach."
          : "Only containers are needed. Each task holds a GPU for a whole participant, which costs little when GPUs are plentiful.";
      steps.push(step("Get the image and launcher", a.container === "docker" ? "docker" : "apptainer"));
      if (a.container === "docker") notes.push("Most clusters offer Apptainer rather than Docker; check with your administrators.");
    }

    if (brainSeg.startsWith("synthseg")) steps.push(step("Set up SynthSeg", "synthseg", "its own container (or local install), same container system as SHiVAi"));
    steps.push(step("Download the models and write the configuration file", "models"));
    steps.push(step("Arrange your images", "inputs", brainSeg === "fs_precomp" ? "with the aparc+aseg files" : null));

    const common = "--in /path/to/dataset --out /path/to/results --input_type BIDS --prediction PVS2 WMH";
    const cpuOpt = cpu ? " --use_cpu" : "";
    if (route === "contained") {
      steps.push(step("Run SHiVAi", "run-contained"));
      command = `python3 run_shiva.py ${common} --brain_seg ${brainSeg} --config /path/to/config.yml${cpuOpt}`;
    } else if (route === "pip") {
      steps.push(step("Run SHiVAi", "run-package"));
      command = `shiva ${common} --brain_seg ${brainSeg} --config /path/to/config.yml${cpuOpt}`;
    } else if (route === "mixed") {
      steps.push(step("Run on the cluster", "hpc-mixed"));
      if (large) steps.push(step("Split into batches of a few hundred", "hpc-batches"));
      command = `shiva ${common} --brain_seg ${brainSeg} --config /path/to/config.yml --containerized_nodes --run_plugin SLURM${cpuOpt}` +
        (large ? " --sub_list batch_00" : "");
    } else if (route === "array") {
      steps.push(step("How the SLURM array works", "hpc-array"));
      steps.push(step("Generate your SLURM script", "hpc-generator", "prefilled with your answers", { mode: cpu ? "cpu" : "gpu", seg: a.region }));
      command = `python3 run_shiva.py ${common.replace("/path/to/results", "/path/to/results/${SUB}")} --sub_names \${SUB} --brain_seg ${brainSeg} --config /path/to/config.yml${cpuOpt}`;
    } else {
      steps.push(step("How the two arrays work", "hpc-two-stage"));
      steps.push(step("Generate your two SLURM scripts", "hpc-generator", "prefilled with your answers", { mode: "two", seg: a.region }));
      const ss = brainSeg === "synthseg" ? "synthseg_cpu" : brainSeg;
      command = `# stage 1 (CPU)\npython3 run_shiva.py ${common.replace("/path/to/results", "/path/to/preproc/${SUB}")} --sub_names \${SUB} --brain_seg ${ss} --config /path/to/config.yml --preproc_only\n` +
        `# stage 2 (GPU)\npython3 run_shiva.py ${common.replace("/path/to/results", "/path/to/results/${SUB}")} --sub_names \${SUB} --brain_seg ${ss} --config /path/to/config.yml --use_prev_preproc --prev_results /path/to/preproc/\${SUB}/results`;
      notes.push("This two-stage recipe has not yet been tested end to end.");
    }

    if (route === "array" || route === "array2" || (route === "mixed" && large)) {
      steps.push(step("Merge the group tables and review QC across the dataset", "hpc-merge"));
    }
    if (large && (route === "contained" || route === "pip")) {
      notes.push("More than a thousand participants on one computer: run batches of a few hundred one after another (--sub_list, one --out folder each), then merge the group tables.");
      steps.push(step("Merge the group tables", "hpc-merge"));
    }
    steps.push(step("Understand the outputs", "outputs"));

    if (cpu) notes.push("Without a GPU the models run on CPU (--use_cpu): much slower, and some models may not support it. Try one participant first.");
    if (route === "contained" && !large && !cpu) notes.push("To process several participants at once on this machine, see the parallel runs page (MultiProc).");
    notes.push("Adjust --prediction to your markers and scans (see the Overview), and --input_type to your layout.");

    return { title, why, steps, command, notes };
  }

  function mount(root) {
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    let answers = {};
    let history = [];

    function render(qid) {
      root.replaceChildren();
      const progress = el("div", { class: "wz-progress" });
      history.forEach((h) => {
        const chip = el("button", { type: "button", class: "wz-chip", title: "Change this answer", text: h.short });
        chip.addEventListener("click", () => {
          const i = history.indexOf(h);
          history = history.slice(0, i);
          answers = Object.fromEntries(history.map((x) => [x.qid, x.value]));
          render(h.qid);
        });
        progress.append(chip);
      });
      if (history.length) root.append(progress);

      if (qid) {
        const q = QUESTIONS[qid];
        root.append(el("p", { class: "wz-question", text: q.text }));
        const opts = el("div", { class: "wz-options" });
        q.options
          .filter((o) => !(o.workstationOnly && answers.where === "cluster"))
          .forEach((o) => {
            const b = el("button", { type: "button", class: "md-button wz-option", text: o.label });
            b.addEventListener("click", () => {
              answers[qid] = o.value;
              history.push({ qid, value: o.value, short: o.label.split(":")[0] });
              render(o.next);
            });
            opts.append(b);
          });
        root.append(opts);
      } else {
        const r = recommend(answers);
        const box = el("div", { class: "admonition success wz-result" });
        box.append(el("p", { class: "admonition-title", text: "Recommended: " + r.title }));
        box.append(el("p", { text: r.why }));
        box.append(el("p", { text: "Follow these pages in order (each opens in a new tab):" }));
        box.append(el("ol", {}, r.steps));
        if (r.command) {
          box.append(el("p", { text: "Your run will look like this:" }));
          box.append(el("pre", {}, [el("code", { text: r.command })]));
        }
        if (r.notes.length) box.append(el("ul", { class: "wz-notes" }, r.notes.map(noteItem)));
        root.append(box);
      }
      if (history.length) {
        const again = el("button", { type: "button", class: "md-button wz-restart", text: "Start again" });
        again.addEventListener("click", () => { answers = {}; history = []; render("size"); });
        root.append(again);
      }
    }
    render("size");
  }

  function init() { mount(document.getElementById("route-wizard")); }
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(init);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
