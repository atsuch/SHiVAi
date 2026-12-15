"""Compare SHiVAi's clusters of one marker with another label map (a rater or another tool).

Clusters are 26-connected components, as in SHiVAi. A SHiVAi cluster and a cluster of the
other map agree when they share at least ``min_overlap`` voxels. Clusters linked by overlaps
form one item (so a lesion that the two maps cut differently counts once):

    TP  both maps have it         (SHiVAi and the other map)
    FP  only SHiVAi has it        (with the other map as reference)
    FN  only the other map has it

The other map is put on SHiVAi's grid first: used as is when it is already on that grid,
otherwise resampled through the two affines (nearest neighbour), so a label drawn on the
original T1 works too. A label drawn on another image (e.g. the original FLAIR) must first be
registered to the T1.
"""
from __future__ import annotations

import string
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import nibabel as nib
import numpy as np
from scipy import ndimage

from .clusters import cluster_table

STRUCT26 = np.ones((3, 3, 3), dtype=bool)


def _squeeze3d(data: np.ndarray) -> np.ndarray:
    return data.reshape(data.shape[:3]) if data.ndim > 3 else data


def align_to(other: nib.Nifti1Image, ref: nib.Nifti1Image, threshold: float = 0.5) -> Tuple[np.ndarray, str]:
    """Binary mask of ``other`` (values > threshold) on the grid of ``ref``, and a note on how."""
    data = _squeeze3d(np.asanyarray(other.dataobj)).astype(np.float32)
    mask = np.nan_to_num(data) > threshold
    shape = tuple(ref.shape[:3])
    if tuple(mask.shape) == shape and np.allclose(other.affine, ref.affine, atol=1e-3):
        return mask, ''
    # ref voxel -> world -> other voxel
    m = np.linalg.inv(other.affine) @ ref.affine
    out = ndimage.affine_transform(mask.astype(np.uint8), m[:3, :3], offset=m[:3, 3],
                                   output_shape=shape, order=0, mode='constant', cval=0)
    return out.astype(bool), 'resampled to the SHiVAi grid (nearest neighbour)'


def label_clusters(mask: np.ndarray) -> np.ndarray:
    labels, _ = ndimage.label(mask, structure=STRUCT26)
    return labels.astype(np.int32)


def match_clusters(shivai: np.ndarray, other: np.ndarray, min_overlap: int = 1) -> List[dict]:
    """Group overlapping clusters of two labelled maps into TP / FP / FN items.

    Returns ``[{'cls', 'shivai': [labels], 'other': [labels]}]``.
    """
    both = (shivai > 0) & (other > 0)
    pairs: Dict[Tuple[int, int], int] = {}
    if both.any():
        base = int(other.max()) + 1
        key = shivai[both].astype(np.int64) * base + other[both].astype(np.int64)
        uniq, counts = np.unique(key, return_counts=True)
        for k, c in zip(uniq, counts):
            if c >= min_overlap:
                pairs[(int(k // base), int(k % base))] = int(c)

    parent: Dict[tuple, tuple] = {}

    def find(x):
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for lab in np.unique(shivai[shivai > 0]):
        find(('s', int(lab)))
    for lab in np.unique(other[other > 0]):
        find(('o', int(lab)))
    for s, o in pairs:
        a, b = find(('s', s)), find(('o', o))
        if a != b:
            parent[a] = b
    groups: Dict[tuple, dict] = {}
    for node in list(parent):
        g = groups.setdefault(find(node), {'shivai': [], 'other': []})
        g['shivai' if node[0] == 's' else 'other'].append(node[1])
    items = []
    for g in groups.values():
        g['shivai'].sort()
        g['other'].sort()
        g['cls'] = 'TP' if g['shivai'] and g['other'] else ('FP' if g['shivai'] else 'FN')
        items.append(g)
    return items


def compare_marker(shivai_img: nib.Nifti1Image, other_img: nib.Nifti1Image, min_overlap: int = 1,
                   threshold: float = 0.5, shivai_rows: Optional[List[dict]] = None
                   ) -> Tuple[nib.Nifti1Image, List[dict], List[dict], str]:
    """Compare SHiVAi's labelled map of a marker with another map.

    Returns the other map relabelled into clusters on SHiVAi's grid (int32 image), its cluster
    rows, the TP/FP/FN items (with position and volumes, largest first) and a note.
    """
    shivai = np.rint(_squeeze3d(np.asanyarray(shivai_img.dataobj))).astype(np.int64)
    shivai[shivai < 0] = 0
    mask, note = align_to(other_img, shivai_img, threshold)
    other = label_clusters(mask)
    other_img_out = nib.Nifti1Image(other, shivai_img.affine)
    other_img_out.header.set_qform(shivai_img.affine, code=1)
    other_img_out.header.set_sform(shivai_img.affine, code=1)
    other_img_out.header.set_zooms(shivai_img.header.get_zooms()[:3])
    other_rows = cluster_table(other_img_out)

    groups = match_clusters(shivai, other, min_overlap)
    regions = {r['label']: r.get('region', '') for r in (shivai_rows or [])}
    # one label per item, over the voxels of all its clusters, to describe it like a cluster
    item_map = np.zeros(shivai.shape, dtype=np.int32)
    s_index = np.zeros(int(shivai.max()) + 1, dtype=np.int32)
    o_index = np.zeros(int(other.max()) + 1, dtype=np.int32)
    for n, g in enumerate(groups, 1):
        s_index[g['shivai']] = n
        o_index[g['other']] = n
    item_map[other > 0] = o_index[other[other > 0]]
    item_map[shivai > 0] = s_index[shivai[shivai > 0]]
    rows = {r['label']: r for r in cluster_table(nib.Nifti1Image(item_map, shivai_img.affine))}
    other_by_label = {r['label']: r for r in other_rows}
    vox_vol = float(np.prod(shivai_img.header.get_zooms()[:3]))
    s_count = np.bincount(shivai.ravel(), minlength=s_index.size)
    o_count = np.bincount(other.ravel(), minlength=o_index.size)
    both = (shivai > 0) & (other > 0)
    overlap = np.bincount(item_map[both], minlength=len(groups) + 1)

    items = []
    for n, g in enumerate(groups, 1):
        # an item whose voxels all lie in a cluster of another item (overlap below min_overlap)
        r = rows.get(n) or other_by_label.get(g['other'][0] if g['other'] else -1)
        if r is None:
            continue
        vs = int(s_count[g['shivai']].sum()) if g['shivai'] else 0
        vo = int(o_count[g['other']].sum()) if g['other'] else 0
        ov = int(overlap[n])
        items.append({
            **{k: r[k] for k in ('voxels', 'volume_mm3', 'centroid_vox', 'centroid_mm', 'peak_vox',
                                 'peak_mm', 'bbox_vox', 'extent_mm')},
            'cls': g['cls'], 'shivai': g['shivai'], 'other': g['other'],
            'vol_shivai': round(vs * vox_vol, 3), 'vol_other': round(vo * vox_vol, 3),
            'dice': round(2 * ov / (vs + vo), 3) if vs + vo else 0.0,
            'region': next((regions[s] for s in g['shivai'] if regions.get(s)), ''),
        })
    items.sort(key=lambda it: (['TP', 'FP', 'FN'].index(it['cls']), -it['volume_mm3']))
    for n, it in enumerate(items, 1):
        it['label'] = n  # item number, stable for a given pair of maps
    return other_img_out, other_rows, items, note


def resolve_path(pattern: str, subject_id: str) -> Path:
    """Path of a subject's other map from a pattern with {subject}, {sub} and {ses} fields.

    ``{subject}`` is the full SHiVAi id (``sub-01/ses-1`` or ``sub-01``), ``{sub}`` the part
    before the first '/', ``{ses}`` the part after it ('' without sessions). Shell-style
    wildcards are allowed if they match exactly one file.
    """
    sub, _, ses = subject_id.partition('/')
    fields = {name for _, name, _, _ in string.Formatter().parse(pattern) if name}
    unknown = fields - {'subject', 'sub', 'ses'}
    if unknown:
        raise ValueError(f'unknown field(s) in the comparison path: {", ".join(sorted(unknown))}')
    path = Path(pattern.format(subject=subject_id, sub=sub, ses=ses)).expanduser()
    if any(c in str(path) for c in '*?['):
        anchor = Path(path.anchor) if path.is_absolute() else Path('.')
        matches = sorted(anchor.glob(str(path.relative_to(anchor)) if path.is_absolute() else str(path)))
        if len(matches) == 1:
            return matches[0]
        if len(matches) > 1:
            raise ValueError(f'{path} matches {len(matches)} files')
    return path


def summarise_items(items: List[dict]) -> dict:
    """Number of TP, FP and FN items."""
    return {c: sum(1 for it in items if it['cls'] == c) for c in ('TP', 'FP', 'FN')}
