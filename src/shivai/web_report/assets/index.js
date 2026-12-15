/* SHiVAi interactive report: index of subjects (data embedded in index.html as window.SHIVA_INDEX). */
(function () {
  'use strict';
  const D = window.SHIVA_INDEX;
  const $ = (id) => document.getElementById(id);
  const markers = Object.keys(D.markers);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let sortKey = 'subject_id';

  // Edits made on the subject pages (removed and split clusters), remembered by this browser
  function review(s) {
    const key = `shiva_web_report:${D.results || ''}:${s.subject_id}`;
    let removed = 0;
    let split = 0;
    try {
      Object.values(JSON.parse(localStorage.getItem(`${key}:removed`) || '{}')).forEach((l) => { removed += l.length; });
      Object.values(JSON.parse(localStorage.getItem(`${key}:splits`) || '{}')).forEach((l) => { split += l.length; });
    } catch (err) { /* storage unavailable */ }
    return { removed, split, n: removed + split };
  }
  // Comparison decisions (subject pages, comparison tab)
  const C = D.compare || null;
  if (C) {
    // FP in the marker's colour, FN in the other map's (as on the subject pages)
    if (D.markers[C.marker]) document.documentElement.style.setProperty('--cmp-s', D.markers[C.marker].color);
    document.documentElement.style.setProperty('--cmp-o', C.color);
  }
  function reviewed(s) {
    if (!C || !s.compare) return -1;
    try {
      const saved = JSON.parse(localStorage.getItem(`shiva_web_report:${D.results || ''}:${s.subject_id}:compare:${C.marker}:${C.name}`) || 'null');
      return saved && saved.d ? Object.keys(saved.d).length : 0;
    } catch (err) { return 0; }
  }
  let sortDir = 1;

  $('meta').textContent = `${D.subjects.length} subject${D.subjects.length === 1 ? '' : 's'} · generated ${D.generated.replace('T', ' ')} · from ${D.results}`;

  const cols = [{ key: 'subject_id', label: 'Subject' }, { key: 'images', label: 'Images' }];
  markers.forEach((m) => {
    cols.push({ key: `${m}.n_clusters`, label: 'n', num: true, marker: m });
    cols.push({ key: `${m}.total_mm3`, label: 'mm³', num: true, marker: m });
  });
  if (C) {
    [['TP', 'Found by both'], ['FP', 'SHiVAi only'], ['FN', `${C.name} only`]].forEach(([k, t]) => cols.push({ key: `cmp.${k}`, label: k, num: true, cmp: true, title: t, cls: `cls-${k}` }));
    cols.push({ key: 'cmp.reviewed', label: 'Reviewed', num: true, cmp: true, title: 'Items reviewed on the subject page (in this browser)' });
  }
  cols.push({ key: 'failed_qc', label: 'QC' }, { key: 'review', label: 'Review' }, { key: 'pdf', label: 'PDF' });

  const groupRow = '<tr><th colspan="2"></th>'
    + markers.map((m) => `<th class="group" colspan="2" style="--gc:${D.markers[m].color}" title="${esc(D.markers[m].long)}">${esc(D.markers[m].name)}</th>`).join('')
    + (C ? `<th class="group" colspan="4" style="--gc:${C.color}">${esc(D.markers[C.marker] ? D.markers[C.marker].name : C.marker)} vs ${esc(C.name)}</th>` : '')
    + '<th colspan="3"></th></tr>';
  $('subject-head').innerHTML = groupRow + '<tr>' + cols.map((c) => `<th data-key="${c.key}"${c.num || c.cls ? ` class="${[c.num ? 'num' : '', c.cls ? `cls-head ${c.cls}` : ''].join(' ').trim()}"` : ''}${c.title ? ` title="${esc(c.title)}"` : ''}>${c.label}</th>`).join('') + '</tr>';

  function value(s, key) {
    if (key.startsWith('cmp.')) {
      const k = key.slice(4);
      if (!s.compare) return -1;
      return k === 'reviewed' ? reviewed(s) / Math.max(1, s.compare.n) : s.compare[k];
    }
    if (key.includes('.')) {
      const [m, k] = key.split('.');
      return s.markers[m] ? s.markers[m][k] : -1;
    }
    if (key === 'images') return s.images.join(' ');
    if (key === 'failed_qc') return s.qc_checked === false ? -1 : s.failed_qc.length;
    if (key === 'pdf') return s.pdf_report ? 1 : 0;
    if (key === 'review') return review(s).n;
    return s[key];
  }

  const NO_QC = 'Not checked: no preprocessing QC file (results_summary/preproc_qc/failed_qc.json) in the results folder';
  if (D.subjects.length && D.subjects.every((s) => s.qc_checked === false)) {
    $('only-qc').closest('label').hidden = true;  // nothing to filter on
  }

  function render() {
    const q = $('search').value.trim().toLowerCase();
    const onlyQc = $('only-qc').checked;
    const rows = D.subjects.filter((s) => (!q || s.subject_id.toLowerCase().includes(q)) && (!onlyQc || s.failed_qc.length));
    rows.sort((a, b) => {
      const x = value(a, sortKey); const y = value(b, sortKey);
      return typeof x === 'string' ? sortDir * x.localeCompare(y, undefined, { numeric: true }) : sortDir * (x - y);
    });
    $('count').textContent = `${rows.length} shown`;
    $('subject-rows').innerHTML = rows.map((s) => {
      const cells = [`<td><a href="${esc(s.href)}">${esc(s.subject_id)}</a></td>`,
        `<td>${s.images.map((k) => k.toUpperCase()).join(', ')}</td>`];
      markers.forEach((m) => {
        const r = s.markers[m];
        cells.push(r ? `<td class="num">${r.n_clusters}</td><td class="num">${r.total_mm3.toFixed(1)}</td>` : '<td class="num muted">–</td><td class="num muted">–</td>');
      });
      if (C) {
        if (s.compare) {
          const r = reviewed(s);
          cells.push(...['TP', 'FP', 'FN'].map((k) => `<td class="num">${s.compare[k]}</td>`),
            `<td class="num${r ? '' : ' muted'}">${r}/${s.compare.n}</td>`);
        } else {
          cells.push('<td class="num muted" title="No comparison map for this subject" colspan="4">–</td>');
        }
      }
      cells.push(s.failed_qc.length ? `<td><span class="badge warn" title="${esc(s.failed_qc.join(', '))}">Failed</span></td>`
        : (s.qc_checked === false ? `<td class="muted" title="${NO_QC}">–</td>` : '<td class="muted" title="Not flagged by the preprocessing QC">OK</td>'));
      const r = review(s);
      cells.push(r.n ? `<td title="Edits saved in this browser; save the cleaned maps from the subject page">${[r.removed ? `${r.removed} removed` : '', r.split ? `${r.split} split` : ''].filter(Boolean).join(', ')}</td>` : '<td class="muted">–</td>');
      cells.push(s.pdf_report ? `<td><a href="${esc(s.pdf_report)}" target="_blank" rel="noopener">PDF</a></td>` : '<td class="muted">–</td>');
      return `<tr>${cells.join('')}</tr>`;
    }).join('');
    document.querySelectorAll('#subject-head th[data-key]').forEach((th) => {
      th.setAttribute('aria-sort', th.dataset.key === sortKey ? (sortDir > 0 ? 'ascending' : 'descending') : 'none');
    });
  }

  document.querySelectorAll('#subject-head th[data-key]').forEach((th) => th.addEventListener('click', () => {
    const k = th.dataset.key;
    if (k === sortKey) sortDir *= -1; else { sortKey = k; sortDir = th.classList.contains('num') ? -1 : 1; }
    render();
  }));
  $('search').addEventListener('input', render);
  $('only-qc').addEventListener('change', render);
  render();
})();
