#!/usr/bin/env python
"""Build an interactive HTML report from a SHiVAi results folder.

Example:
    shiva_web_report --results /myProject/shiva_results/results --out /myProject/shiva_web_report
"""
import argparse
import sys
from pathlib import Path

from shivai.web_report.build import build_report, serve_root
from shivai.web_report.discover import find_results_dir


def build_parser():
    parser = argparse.ArgumentParser(
        prog='shiva_web_report',
        description='Build an interactive HTML report (subject index, synced T1/FLAIR viewers, '
                    'cluster tables) from SHiVAi results. Open <out>/index.html in a browser; '
                    'no server or internet connection is needed.')
    parser.add_argument('--results', required=True, type=Path,
                        help='SHiVAi "results" folder (or the --out folder of the run that contains it)')
    parser.add_argument('--out', required=True, type=Path,
                        help='Folder to write the report to (created if needed)')
    parser.add_argument('--sub_names', nargs='+', metavar='ID',
                        help='Only these subjects, e.g. sub-01 or sub-01/ses-01 (default: all)')
    images = parser.add_mutually_exclusive_group()
    images.add_argument('--no_images', action='store_true',
                        help='Tables only: do not embed images (much smaller report)')
    images.add_argument('--link_images', action='store_true',
                        help='Do not copy the images into the report: the pages read them from the '
                             'results folder. The report then has to be opened through a local web '
                             'server that can see both folders (the command is printed at the end)')
    parser.add_argument('--title', default='SHiVAi results', help='Title of the index page')
    cmp = parser.add_argument_group(
        'comparison with another label map',
        'Compare SHiVAi\'s clusters of one marker with a rater\'s manual label or another tool\'s '
        'output, cluster by cluster (found by both, by SHiVAi only, by the other only), and review '
        'the differences. The other map must be in the space of the subject\'s T1 (the original T1 '
        'or SHiVAi\'s preprocessed one).')
    cmp.add_argument('--compare_marker', choices=['pvs', 'wmh', 'lac', 'cmb'],
                     help='Marker to compare (e.g. lac)')
    cmp.add_argument('--compare_labels', metavar='PATH',
                     help='Path of each subject\'s other label map, with {sub}, {ses} and {subject} '
                          '(the SHiVAi subject id) filled in, e.g. "/data/manual/{sub}/{sub}_lacunes.nii.gz". '
                          'Wildcards (*) are allowed if they match one file')
    cmp.add_argument('--compare_name', default='Rater',
                     help='Name of the other map in the report (default: Rater)')
    cmp.add_argument('--min_overlap', type=int, default=1, metavar='VOXELS',
                     help='Voxels two clusters must share to count as the same lesion (default: 1)')
    cmp.add_argument('--compare_threshold', type=float, default=0.5,
                     help='Voxels of the other map above this value are lesion (default: 0.5; '
                          'works for binary, labelled and probability maps)')
    return parser


def main(argv=None):
    parser = build_parser()
    args = parser.parse_args(argv)
    compare = None
    if bool(args.compare_marker) != bool(args.compare_labels):
        parser.error('--compare_marker and --compare_labels go together')
    if args.compare_marker:
        if args.min_overlap < 1:
            parser.error('--min_overlap must be at least 1')
        compare = {'marker': args.compare_marker, 'pattern': args.compare_labels, 'name': args.compare_name,
                   'min_overlap': args.min_overlap, 'threshold': args.compare_threshold}
    try:
        index = build_report(args.results, args.out, subjects=args.sub_names,
                             with_images=not args.no_images, title=args.title,
                             link_images=args.link_images, compare=compare)
    except (FileNotFoundError, ValueError) as err:
        print(f'shiva_web_report: error: {err}', file=sys.stderr)
        return 1
    print(f'Report written: {index}')
    if args.link_images:
        root = serve_root(find_results_dir(args.results), index.parent)
        page = index.relative_to(root).as_posix()
        if root == Path(root.anchor) or root == Path.home().resolve() or len(root.parts) < 3:
            print(f'Warning: the report and the results only share the folder {root}; serving it would '
                  'expose everything under it. Put the report next to the results instead, e.g. '
                  '--out <run folder>/web_report.', file=sys.stderr)
        print('The images are read from the results folder, so open the report through a local server '
              'that serves both folders, on the computer that holds them:\n'
              f'    python -m http.server 8000 --bind 127.0.0.1 --directory "{root}"\n'
              f'then open http://127.0.0.1:8000/{page}\n'
              'From another computer: ssh -L 8000:127.0.0.1:8000 <server>, then the same address. '
              'Anyone who can reach that server can read every file under the folder.')
        return 0
    print('Open it in a browser (double-click, or: python -m webbrowser -t file://...). '
          'It contains images: share it only as you would share the data.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
