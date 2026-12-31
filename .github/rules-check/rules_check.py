#!/usr/bin/env python3
"""D&G rules checker.

Scans only the added or changed lines of a pull request (or a list of files,
or a unified diff) for breaks of the D&G shared writing and design rules:

  em-dash            U+2014, also as an HTML entity (and a \\u escape in .json)
  en-dash            U+2013 (on when the config sets "en_dash": true)
  vendor-blind       internal wording that must never reach a prospect
  akamai-tailored    "tailored" in Akamai copy
  thick-border       side borders of 3px or more in CSS, inline styles or JSX
  tailwind-thick-border  Tailwind classes such as border-l-4 or border-t-[3px]
  divider-bar        a small fixed height or width with a background colour
  us-spelling        common American spellings in visible copy (suggestion)

Report mode is the default: findings become GitHub Actions annotations and a
Markdown job summary, and the exit code is 0. With --strict the exit code is 1
when any rule break (not a suggestion) is found. A crash exits 2.

Python 3 standard library only. Run with: python3 -I rules_check.py --help
"""

import argparse
import fnmatch
import json
import os
import re
import subprocess
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_CONFIG = os.path.join(SCRIPT_DIR, "rules-check.config.json")

DEFAULTS = {
    "repo": "",
    "en_dash": False,
    "extensions": [".md", ".mdx", ".txt", ".html", ".css", ".tsx", ".jsx",
                   ".ts", ".js", ".json", ".yml", ".yaml"],
    "skip_paths": [
        "node_modules/", "vendor/", ".next/", "dist/", "out/", "coverage/",
        ".vercel/", ".turbo/", "**/node_modules/**", "**/vendor/**",
        "**/.next/**", "**/dist/**", "**/*.min.js", "**/*.min.css",
        "**/*.map",
    ],
    "skip_files": ["package-lock.json", "npm-shrinkwrap.json", "yarn.lock",
                   "pnpm-lock.yaml", "bun.lock", "bun.lockb"],
    "allow": {},
    "akamai_paths": [],
    "akamai_if_file_mentions": True,
    "copy_extensions": [".md", ".mdx", ".txt", ".html", ".tsx", ".jsx"],
    "max_summary_rows": 200,
}

WARNING = "warning"
SUGGESTION = "suggestion"

RULE_INFO = {
    "em-dash": (WARNING, "Em dash. Rewrite with a comma, colon or full stop."),
    "en-dash": (WARNING, "En dash. Rewrite with a comma, colon, full stop or the word 'to'."),
    "vendor-blind": (WARNING, "'Vendor-blind' is internal wording only. It must never appear in anything a prospect or visitor reads."),
    "akamai-tailored": (WARNING, "Akamai copy never uses 'tailored'."),
    "thick-border": (WARNING, "Side border of 3px or more. Use a 1px hairline instead of a thick bar or stripe."),
    "tailwind-thick-border": (WARNING, "Thick Tailwind side border. Use a 1px hairline (border-l, border-t) instead of a bar or stripe."),
    "divider-bar": (WARNING, "Small fixed height or width with a background colour looks like a bar, stripe or card cap. Use a 1px hairline or typography instead."),
    "us-spelling": (SUGGESTION, "American spelling in visible copy. Suggest Australian English."),
}

EM_DASH_RE = re.compile("\u2014|&mdash;|&#0*8212;?|&#[xX]0*2014;?")
EN_DASH_RE = re.compile("\u2013|&ndash;|&#0*8211;?|&#[xX]0*2013;?")
# A \u escape is copy only in data files. In code it is almost always a regex
# or test that looks for dashes, so it is not reported there.
EM_ESCAPE_RE = re.compile(r"\\u2014")
EN_ESCAPE_RE = re.compile(r"\\u2013")
ESCAPE_EXTENSIONS = (".json",)
VENDOR_BLIND_RE = re.compile(r"vendor[\s_\-\u2010\u2011]*blind", re.IGNORECASE)
TAILORED_RE = re.compile(r"(?<![A-Za-z])tailored(?![A-Za-z])", re.IGNORECASE)
AKAMAI_RE = re.compile(r"akamai", re.IGNORECASE)

SIDES = r"(?:left|right|top|bottom|inline-start|inline-end|block-start|block-end)"
SIDES_CAMEL = r"(?:Left|Right|Top|Bottom|InlineStart|InlineEnd|BlockStart|BlockEnd)"
LENGTH = r"(\d+(?:\.\d+)?)\s*(px|rem|em)\b"
# border-left: 4px solid ...; border-top-width: 3px
CSS_SIDE_BORDER_RE = re.compile(
    r"border-" + SIDES + r"(?:-width)?\s*:\s*[^;\"'}{]*?" + LENGTH, re.IGNORECASE)
# borderLeft: '4px solid', borderTopWidth: 3, borderLeftWidth: "4px"
JSX_SIDE_BORDER_RE = re.compile(
    r"border" + SIDES_CAMEL + r"(?:Width)?\s*:\s*['\"`]?\s*(\d+(?:\.\d+)?)\s*(px|rem|em)?\b")
TW_BORDER_RE = re.compile(
    r"(?<![\w-])border-(?:l|r|t|b|x|y|s|e)-(?:(\d+)|\[(\d+(?:\.\d+)?)(px|rem)\])(?![\w\-\[])")
CSS_SIZE_RE = re.compile(r"(?<![\w-])(?:min-|max-)?(height|width)\s*:\s*" + LENGTH, re.IGNORECASE)
JSX_SIZE_RE = re.compile(r"(?<![\w])(height|width)\s*:\s*['\"`]?\s*(\d+(?:\.\d+)?)\s*(px|rem)?['\"`]?\s*[,}]")
CSS_BG_RE = re.compile(r"background(?:-color)?\s*:\s*([^;\"'}]+)", re.IGNORECASE)
JSX_BG_RE = re.compile(r"background(?:Color)?\s*:\s*['\"`]([^'\"`]+)")
TW_SMALL_SIZE_RE = re.compile(
    r"(?<![\w-])(h|w)-(?:(1|1\.5|2|2\.5|3)|\[(\d+(?:\.\d+)?)(px|rem)\])(?![\w\-\[./])")
# Dots, pills, progress tracks and loading skeletons are not bars or card caps.
TW_NOT_A_BAR_RE = re.compile(r"(?<![\w-])(?:rounded-full|animate-pulse|animate-spin)(?![\w-])")
TW_BG_RE = re.compile(r"(?<![\w-])bg-(?!transparent\b|none\b|clip|origin|fixed|local|scroll|repeat|no-repeat|cover|contain|center|top|bottom|left|right|auto\b|opacity|blend|gradient-to|\[url)[\w\-\[\]#/().%,]+")
NO_BG_VALUES = ("none", "transparent", "inherit", "initial", "unset", "url(")

US_WORDS = [
    "organize", "organized", "organizes", "organizing", "organization", "organizations",
    "optimize", "optimized", "optimizes", "optimizing", "optimization", "optimizations",
    "color", "colors", "colored", "colorful",
    "behavior", "behaviors", "behavioral",
    "center", "centers", "centered",
    "favorite", "favorites", "analyze", "analyzed", "analyzing",
    "prioritize", "prioritized", "prioritizing", "realize", "realized",
    "recognize", "recognized", "customize", "customized", "personalize", "personalized",
    "summarize", "summarized", "standardize", "standardized", "minimize", "maximize",
    "catalog", "defense", "labor", "honor", "humor", "neighbor", "flavor", "rumor",
    "traveled", "traveling", "modeling", "canceled", "canceling", "enrollment",
]
US_SPELLING_RE = re.compile(r"(?<![A-Za-z\-_./#])(" + "|".join(US_WORDS) + r")(?![A-Za-z\-_(])", re.IGNORECASE)
AU_SUGGESTIONS = {
    "organiz": "organis", "optimiz": "optimis", "analyz": "analys", "prioritiz": "prioritis",
    "realiz": "realis", "recogniz": "recognis", "customiz": "customis", "personaliz": "personalis",
    "summariz": "summaris", "standardiz": "standardis", "minimiz": "minimis", "maximiz": "maximis",
    "color": "colour", "behavior": "behaviour", "center": "centre", "favorite": "favourite",
    "catalog": "catalogue", "defense": "defence", "labor": "labour", "honor": "honour",
    "humor": "humour", "neighbor": "neighbour", "flavor": "flavour", "rumor": "rumour",
    "traveled": "travelled", "traveling": "travelling", "modeling": "modelling",
    "canceled": "cancelled", "canceling": "cancelling", "enrollment": "enrolment",
}
JSX_TEXT_RE = re.compile(r">([^<>{}]+)<")
CODE_SPAN_RE = re.compile(r"`[^`]*`")
URL_RE = re.compile(r"(?:https?://|www\.)\S+|\]\([^)]*\)|\b[\w.-]+\.(?:com|au|io|ai|org|net)\S*")
TAG_RE = re.compile(r"<[^>]*>")


def to_px(value, unit):
    v = float(value)
    if unit and unit.lower() in ("rem", "em"):
        return v * 16
    return v


def load_config(path):
    cfg = json.loads(json.dumps(DEFAULTS))
    if path and os.path.exists(path):
        with open(path, encoding="utf-8") as fh:
            user = json.load(fh)
        for key, value in user.items():
            if key.startswith("_"):
                continue
            if key.endswith("_extra") and isinstance(cfg.get(key[:-6]), list):
                # "skip_paths_extra" adds to the default "skip_paths" list.
                cfg[key[:-6]] = cfg[key[:-6]] + list(value)
                continue
            cfg[key] = value
    return cfg


def path_matches(path, patterns):
    for pat in patterns:
        if pat.endswith("/"):
            if path.startswith(pat) or ("/" + pat) in ("/" + path):
                return True
        elif fnmatch.fnmatchcase(path, pat) or path == pat:
            return True
        elif pat.startswith("**/") and fnmatch.fnmatchcase(path, pat[3:]):
            return True
    return False


def should_scan(path, cfg):
    name = path.rsplit("/", 1)[-1]
    if name in cfg["skip_files"]:
        return False
    if path_matches(path, cfg["skip_paths"]):
        return False
    return os.path.splitext(path)[1].lower() in cfg["extensions"]


def allowed(rule, path, cfg):
    return path_matches(path, cfg.get("allow", {}).get(rule, []))


def is_akamai_path(path, cfg):
    if AKAMAI_RE.search(path):
        return True
    return path_matches(path, cfg.get("akamai_paths", []))


def visible_copy(path, line):
    """Return the parts of a line a visitor would read, for spelling hints."""
    ext = os.path.splitext(path)[1].lower()
    if ext in (".md", ".mdx", ".txt"):
        text = CODE_SPAN_RE.sub(" ", line)
        if ext == ".mdx" and re.match(r"\s*(import|export)\s", text):
            return ""
        text = TAG_RE.sub(" ", text)
    elif ext in (".html", ".tsx", ".jsx"):
        text = " ".join(JSX_TEXT_RE.findall(line))
    else:
        return ""
    return URL_RE.sub(" ", text)


class Finding:
    __slots__ = ("path", "line", "rule", "severity", "message", "excerpt")

    def __init__(self, path, line, rule, excerpt, message=None):
        severity, default_message = RULE_INFO[rule]
        self.path = path
        self.line = line
        self.rule = rule
        self.severity = severity
        self.message = message or default_message
        excerpt = re.sub(r"\s+", " ", excerpt.strip())
        self.excerpt = excerpt if len(excerpt) <= 140 else excerpt[:137] + "..."


def css_block_bars(lines):
    """Find CSS blocks that pair a small height or width with a background.

    lines is a list of (line_number, text). Yields (line_number, text) for the
    size declaration of each such block.
    """
    depth_start = None
    block = []
    for number, text in lines:
        if "{" in text:
            depth_start = number
            block = []
            text_after = text.split("{", 1)[1]
            block.append((number, text_after))
        elif depth_start is not None:
            block.append((number, text))
        if depth_start is not None and "}" in text:
            size_hit = None
            has_bg = False
            for n, t in block:
                t = t.split("}", 1)[0]
                for m in CSS_SIZE_RE.finditer(t):
                    px = to_px(m.group(2), m.group(3))
                    if 3 <= px <= 12 and size_hit is None:
                        size_hit = (n, t)
                for m in CSS_BG_RE.finditer(t):
                    if not m.group(1).strip().lower().startswith(NO_BG_VALUES):
                        has_bg = True
            if size_hit and has_bg:
                yield size_hit
            depth_start = None
            block = []


def scan_lines(path, lines, changed, cfg, file_mentions_akamai=None):
    """Scan one file. lines: list of (number, text). changed: set of numbers."""
    findings = []
    ext = os.path.splitext(path)[1].lower()
    akamai_path = is_akamai_path(path, cfg)
    if file_mentions_akamai is None:
        file_mentions_akamai = any(AKAMAI_RE.search(t) for _, t in lines)
    akamai_copy = akamai_path or (cfg.get("akamai_if_file_mentions") and file_mentions_akamai)
    copy_ext = ext in cfg["copy_extensions"]

    def add(rule, number, text, message=None):
        if not allowed(rule, path, cfg):
            findings.append(Finding(path, number, rule, text, message))

    for number, text in lines:
        if number not in changed:
            continue
        escapes = ext in ESCAPE_EXTENSIONS
        if EM_DASH_RE.search(text) or (escapes and EM_ESCAPE_RE.search(text)):
            add("em-dash", number, text)
        if cfg.get("en_dash") and (EN_DASH_RE.search(text) or (escapes and EN_ESCAPE_RE.search(text))):
            add("en-dash", number, text)
        if VENDOR_BLIND_RE.search(text):
            add("vendor-blind", number, text)
        if akamai_copy and TAILORED_RE.search(text):
            why = "Akamai path" if akamai_path else "file mentions Akamai"
            add("akamai-tailored", number, text, RULE_INFO["akamai-tailored"][1] + " (" + why + ")")
        thick = False
        for m in CSS_SIDE_BORDER_RE.finditer(text):
            if to_px(m.group(1), m.group(2)) >= 3:
                thick = True
        for m in JSX_SIDE_BORDER_RE.finditer(text):
            if to_px(m.group(1), m.group(2)) >= 3:
                thick = True
        if thick:
            add("thick-border", number, text)
        for m in TW_BORDER_RE.finditer(text):
            if m.group(1) is not None:
                px = float(m.group(1))
            else:
                px = to_px(m.group(2), m.group(3))
            if px >= 3:
                add("tailwind-thick-border", number, text)
                break
        bar = False
        if ext != ".css":
            small = any(3 <= to_px(m.group(2), m.group(3)) <= 12 for m in CSS_SIZE_RE.finditer(text))
            small = small or any(3 <= to_px(m.group(2), m.group(3) or "px") <= 12 for m in JSX_SIZE_RE.finditer(text))
            bg = any(not m.group(1).strip().lower().startswith(NO_BG_VALUES) for m in CSS_BG_RE.finditer(text))
            bg = bg or any(not m.group(1).strip().lower().startswith(NO_BG_VALUES) for m in JSX_BG_RE.finditer(text))
            if small and bg:
                bar = True
            small_axes = set()
            for m in TW_SMALL_SIZE_RE.finditer(text):
                if m.group(2) is not None or 3 <= to_px(m.group(3), m.group(4)) <= 12:
                    small_axes.add(m.group(1))
            # One small side (a thin strip), with a background, and not a dot or skeleton.
            if len(small_axes) == 1 and TW_BG_RE.search(text) and not TW_NOT_A_BAR_RE.search(text):
                bar = True
        if bar:
            add("divider-bar", number, text)
        if copy_ext:
            copy = visible_copy(path, text)
            if copy:
                # Capitalised matches are skipped: they are usually names, such as the
                # Schema.org type Organization, US Centers for Disease Control or Labor.
                m = next((x for x in US_SPELLING_RE.finditer(copy) if x.group(1)[0].islower()), None)
                if m and "@type" not in text:
                    word = m.group(1)
                    lower = word.lower()
                    hint = next((lower.replace(k, v) for k, v in AU_SUGGESTIONS.items() if lower.startswith(k)), None)
                    if hint:
                        hint = hint.replace("centreed", "centred").replace("centreing", "centring")
                    message = RULE_INFO["us-spelling"][1]
                    if hint:
                        message += " '" + word + "' could be '" + hint + "'."
                    add("us-spelling", number, text, message)

    if ext == ".css":
        for number, text in css_block_bars(lines):
            if number in changed:
                add("divider-bar", number, text)
    return findings


# ---------------------------------------------------------------- sources

def git(*args, cwd=None):
    return subprocess.check_output(["git", *args], cwd=cwd)


def parse_unified_diff(diff_text):
    """Yield (path, hunks) where hunks is a list of [(number, text, added)]."""
    path = None
    hunks = []
    hunk = None
    new_line = 0
    for raw in diff_text.splitlines():
        if raw.startswith("diff --git "):
            if path is not None:
                yield path, hunks
            path, hunks, hunk = None, [], None
            continue
        if raw.startswith("+++ "):
            target = raw[4:].strip()
            if target == "/dev/null":
                path = None
            else:
                path = target[2:] if target.startswith("b/") else target
                if path.startswith('"') and path.endswith('"'):
                    path = path[1:-1]
            hunks, hunk = [], None
            continue
        if raw.startswith("--- "):
            continue
        m = re.match(r"^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@", raw)
        if m:
            new_line = int(m.group(1))
            hunk = []
            hunks.append(hunk)
            continue
        if hunk is None or path is None:
            continue
        if raw.startswith("+"):
            hunk.append((new_line, raw[1:], True))
            new_line += 1
        elif raw.startswith(" "):
            hunk.append((new_line, raw[1:], False))
            new_line += 1
        elif raw.startswith("-") or raw.startswith("\\"):
            continue
    if path is not None:
        yield path, hunks


def scan_diff(diff_text, cfg):
    findings = []
    scanned = 0
    for path, hunks in parse_unified_diff(diff_text):
        if not should_scan(path, cfg):
            continue
        scanned += 1
        mentions = any(AKAMAI_RE.search(t) for h in hunks for _, t, _ in h)
        for hunk in hunks:
            lines = [(n, t) for n, t, _ in hunk]
            changed = {n for n, _, added in hunk if added}
            if changed:
                findings.extend(scan_lines(path, lines, changed, cfg, mentions))
    return findings, scanned


def changed_lines_git(merge_base, head, path, cwd):
    raw = git("--literal-pathspecs", "diff", "--no-ext-diff", "--no-textconv", "--no-color",
              "--text", "-U0", merge_base, head, "--", path, cwd=cwd)
    lines = set()
    for m in re.finditer(rb"^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@", raw, re.M):
        start = int(m.group(1))
        count = int(m.group(2)) if m.group(2) is not None else 1
        lines.update(range(start, start + count))
    return lines


def scan_git(base, head, cfg, cwd=None):
    merge_base = git("merge-base", base, head, cwd=cwd).decode().strip()
    raw = git("diff", "--name-status", "-z", "--no-renames", "--diff-filter=AMT",
              merge_base, head, cwd=cwd).decode("utf-8", "surrogateescape")
    parts = [p for p in raw.split("\0") if p]
    findings = []
    scanned = 0
    for status, path in zip(parts[0::2], parts[1::2]):
        if not should_scan(path, cfg):
            continue
        blob = git("cat-file", "blob", head + ":" + path, cwd=cwd)
        if b"\0" in blob[:8000]:
            continue
        text = blob.decode("utf-8", "replace")
        lines = list(enumerate(text.splitlines(), start=1))
        if status == "A":
            changed = {n for n, _ in lines}
        else:
            changed = changed_lines_git(merge_base, head, path, cwd)
        scanned += 1
        findings.extend(scan_lines(path, lines, changed, cfg))
    return findings, scanned


def scan_files(paths, cfg, root=None):
    findings = []
    scanned = 0
    for given in paths:
        full = given if os.path.isabs(given) or root is None else os.path.join(root, given)
        rel = os.path.relpath(full, root) if root else given
        rel = rel.replace(os.sep, "/")
        if not should_scan(rel, cfg) or not os.path.isfile(full):
            continue
        with open(full, "rb") as fh:
            blob = fh.read()
        if b"\0" in blob[:8000]:
            continue
        lines = list(enumerate(blob.decode("utf-8", "replace").splitlines(), start=1))
        scanned += 1
        findings.extend(scan_lines(rel, lines, {n for n, _ in lines}, cfg))
    return findings, scanned


# ---------------------------------------------------------------- output

def escape_data(s):
    return s.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")


def escape_prop(s):
    return escape_data(s).replace(":", "%3A").replace(",", "%2C")


def annotation(f):
    level = "notice" if f.severity == SUGGESTION else "warning"
    title = "Rules check: " + f.rule
    return "::%s file=%s,line=%d,title=%s::%s" % (
        level, escape_prop(f.path), f.line, escape_prop(title), escape_data(f.message + " Line: " + f.excerpt))


def md_cell(s):
    return s.replace("|", "\\|").replace("`", "'").replace("<", "&lt;").replace(">", "&gt;")


def summary_markdown(findings, scanned, cfg, strict):
    warnings = [f for f in findings if f.severity == WARNING]
    hints = [f for f in findings if f.severity == SUGGESTION]
    out = ["## D&G rules check", ""]
    mode = "strict (rule breaks fail the check)" if strict else "report only (this check never fails a pull request)"
    out.append("Mode: %s. Scanned %d changed text file(s)." % (mode, scanned))
    out.append("")
    if not findings:
        out.append("No rule breaks found in the changed lines.")
        return "\n".join(out) + "\n"
    out.append("Found %d rule break(s) and %d spelling suggestion(s)." % (len(warnings), len(hints)))
    out.append("")
    counts = {}
    for f in findings:
        counts[f.rule] = counts.get(f.rule, 0) + 1
    out.append("| Rule | Count |")
    out.append("|---|---|")
    for rule in RULE_INFO:
        if rule in counts:
            out.append("| %s | %d |" % (rule, counts[rule]))
    out.append("")
    out.append("| File | Line | Rule | Excerpt |")
    out.append("|---|---|---|---|")
    limit = int(cfg.get("max_summary_rows", 200))
    for f in (warnings + hints)[:limit]:
        out.append("| %s | %d | %s | %s |" % (md_cell(f.path), f.line, f.rule, md_cell(f.excerpt)))
    if len(findings) > limit:
        out.append("")
        out.append("%d more finding(s) are in the job log." % (len(findings) - limit))
    return "\n".join(out) + "\n"


def main(argv=None):
    ap = argparse.ArgumentParser(description="D&G rules checker (report mode by default).")
    ap.add_argument("--base", help="base ref, for example origin/main or the PR base SHA")
    ap.add_argument("--head", default="HEAD", help="head ref (default HEAD)")
    ap.add_argument("--diff", help="read a unified diff from this file ('-' for stdin), for example gh pr diff output")
    ap.add_argument("--files", nargs="+", help="scan these whole files instead of a diff")
    ap.add_argument("--config", default=DEFAULT_CONFIG, help="path to rules-check.config.json")
    ap.add_argument("--root", default=None, help="repo root (default: git top level or current folder)")
    ap.add_argument("--summary", default=None, help="write the Markdown summary here (default: $GITHUB_STEP_SUMMARY when set)")
    ap.add_argument("--annotations", action="store_true", help="print GitHub Actions annotations (on by default inside GitHub Actions)")
    ap.add_argument("--strict", action="store_true", help="exit 1 when any rule break is found")
    args = ap.parse_args(argv)

    cfg = load_config(args.config)
    root = args.root
    if root is None:
        try:
            root = git("rev-parse", "--show-toplevel").decode().strip()
        except (subprocess.CalledProcessError, OSError):
            root = os.getcwd()

    if args.files:
        findings, scanned = scan_files(args.files, cfg, root)
    elif args.diff:
        if args.diff == "-":
            text = sys.stdin.read()
        else:
            with open(args.diff, encoding="utf-8", errors="replace") as fh:
                text = fh.read()
        findings, scanned = scan_diff(text, cfg)
    elif args.base:
        findings, scanned = scan_git(args.base, args.head, cfg, cwd=root)
    else:
        ap.error("give --base, --diff or --files")

    findings.sort(key=lambda f: (f.path, f.line, f.rule))
    for f in findings:
        print("%s:%d: [%s] %s | %s" % (f.path, f.line, f.rule, f.message, f.excerpt))
    in_actions = os.environ.get("GITHUB_ACTIONS") == "true"
    if args.annotations or in_actions:
        for f in findings[:50]:
            print(annotation(f))
    warnings = sum(1 for f in findings if f.severity == WARNING)
    hints = len(findings) - warnings
    print("Rules check: scanned %d changed text file(s); %d rule break(s), %d suggestion(s)." % (scanned, warnings, hints))

    summary_path = args.summary or os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_path:
        with open(summary_path, "a", encoding="utf-8") as fh:
            fh.write(summary_markdown(findings, scanned, cfg, args.strict))

    if args.strict and warnings:
        return 1
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except SystemExit:
        raise
    except Exception as exc:  # report, never hide, a crash
        print("Rules check crashed: %s: %s" % (type(exc).__name__, exc), file=sys.stderr)
        sys.exit(2)
