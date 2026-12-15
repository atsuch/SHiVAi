"""MkDocs hook: render the `shiva` command-line options from the real parser, and the version.

Any page containing the marker `<!-- shiva-cli-options -->` gets it replaced by
tables built from `shivai.utils.parsing.shivaParser()`, so the reference never
drifts from the code. Only the parser is imported; heavy dependencies that the
module imports at top level (pandas) are stubbed when not installed.
"""
import argparse
import html
import re
import sys
import types
from pathlib import Path

MARKER = "<!-- shiva-cli-options -->"
SRC = Path(__file__).resolve().parent.parent / "src"


def _parser():
    if str(SRC) not in sys.path:
        sys.path.insert(0, str(SRC))
    try:
        import pandas  # noqa: F401
    except ImportError:
        sys.modules["pandas"] = types.ModuleType("pandas")
    from shivai.utils.parsing import shivaParser
    return shivaParser()


def _cell(text, breaks=False):
    lines = [html.escape(line.strip()) for line in str(text).strip().split("\n")]
    text = ("<br>" if breaks else " ").join(line for line in lines if line)
    return text.replace("|", "\\|")


def _table(actions):
    rows = ["| Option | Description |", "| --- | --- |"]
    for a in actions:
        if a.help == argparse.SUPPRESS or not a.option_strings:
            continue
        cell = "<br>".join(f"`{o}`" for o in a.option_strings)
        if a.required:
            cell += "<br>**required**"
        if a.choices:
            values = " \\| ".join(f"`{c}`" for c in a.choices)
        elif a.nargs == 0:
            values = ""
        else:
            values = f"*{a.type.__name__ if isinstance(a.type, type) else 'value'}*"
        if a.nargs in ("+", "*") or isinstance(a.nargs, int) and a.nargs > 1:
            values += " (one or more)" if a.nargs in ("+", "*") else f" ({a.nargs} values)"
        desc = _cell(a.help or "", breaks=True)
        if values:
            desc = f"{values}<br>{desc}"
        if a.default not in (None, False, argparse.SUPPRESS) and a.nargs != 0:
            desc += f"<br>Default: `{_cell(a.default)}`"
        rows.append(f"| {cell} | {desc} |")
    return "\n".join(rows)


def _render():
    p = _parser()
    hidden_comment = ("swomed",)  # internal options for SWOMed integration
    actions = [a for a in p._actions
               if not isinstance(a, argparse._HelpAction)
               and not any(h in o for o in a.option_strings for h in hidden_comment)]
    groups = {}
    for g in p._mutually_exclusive_groups:
        for a in g._group_actions:
            groups[a] = g
    out = [_table(actions)]
    if groups:
        out.append("\n**Mutually exclusive options** (use at most one of each set):\n")
        seen = []
        for g in p._mutually_exclusive_groups:
            if g in seen:
                continue
            seen.append(g)
            out.append("- " + " · ".join(f"`{a.option_strings[0]}`" for a in g._group_actions))
    return "\n".join(out)


VERSION_MARKER = "<!-- shivai-version -->"


def _version():
    """SHiVAi's version, read from src/shivai/__init__.py without importing it."""
    text = (SRC / "shivai" / "__init__.py").read_text()
    match = re.search(r"__version__\s*=\s*['\"]([^'\"]+)['\"]", text)
    return match.group(1) if match else "unknown"


def on_page_markdown(markdown, page, **kwargs):
    if MARKER in markdown:
        markdown = markdown.replace(MARKER, _render())
    if VERSION_MARKER in markdown:
        markdown = markdown.replace(VERSION_MARKER, _version())
    return markdown
