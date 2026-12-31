#!/usr/bin/env python3
"""Unit tests for rules_check.py. Standard library only.

Run from the repo root: python3 -I .github/rules-check/test_rules_check.py
"""

import importlib.util
import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stdout

HERE = os.path.dirname(os.path.abspath(__file__))
FIXTURES = os.path.join(HERE, "fixtures")

spec = importlib.util.spec_from_file_location("rules_check", os.path.join(HERE, "rules_check.py"))
rc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rc)

EM = "\u2014"
EN = "\u2013"


def cfg(**overrides):
    c = rc.load_config(None)
    c.update(overrides)
    return c


def scan(name, **overrides):
    findings, scanned = rc.scan_files([name], cfg(**overrides), root=FIXTURES)
    return findings


def rules(findings):
    return sorted({f.rule for f in findings})


class FixtureTests(unittest.TestCase):
    def test_clean_file_has_no_findings(self):
        self.assertEqual(scan("clean.md"), [])

    def test_em_dash(self):
        found = scan("em_dash.md")
        self.assertEqual(rules(found), ["em-dash"])
        self.assertEqual([f.line for f in found], [3, 4])

    def test_en_dash_only_when_enabled(self):
        self.assertEqual(scan("en_dash.md"), [])
        self.assertEqual(rules(scan("en_dash.md", en_dash=True)), ["en-dash"])

    def test_vendor_blind_any_case_with_or_without_hyphen(self):
        found = scan("vendor_blind.md")
        self.assertEqual(rules(found), ["vendor-blind"])
        self.assertEqual([f.line for f in found], [3, 4])

    def test_vendor_blind_allowlist(self):
        self.assertEqual(scan("vendor_blind.md", allow={"vendor-blind": ["vendor_blind.md"]}), [])

    def test_tailored_in_akamai_path(self):
        self.assertEqual(rules(scan("akamai/tailored.md")), ["akamai-tailored"])

    def test_tailored_in_file_that_mentions_akamai(self):
        self.assertEqual(rules(scan("mentions_client.md")), ["akamai-tailored"])
        self.assertEqual(scan("mentions_client.md", akamai_if_file_mentions=False), [])

    def test_tailored_outside_akamai_is_fine(self):
        lines = [(1, "A tailored plan for you.")]
        self.assertEqual(rc.scan_lines("content/page.md", lines, {1}, cfg()), [])

    def test_tailored_in_configured_akamai_path(self):
        lines = [(1, "A tailored plan.")]
        found = rc.scan_lines("content/clients/x/page.md", lines, {1}, cfg(akamai_paths=["content/clients/x/"]))
        self.assertEqual(rules(found), ["akamai-tailored"])

    def test_thick_css_border(self):
        found = scan("thick_border.css")
        self.assertEqual(rules(found), ["thick-border"])
        self.assertEqual([f.line for f in found], [2, 7])

    def test_tailwind_thick_border(self):
        found = scan("tailwind_border.html")
        self.assertEqual(rules(found), ["tailwind-thick-border"])
        self.assertEqual([f.line for f in found], [1, 2])

    def test_inline_style_border(self):
        self.assertEqual(rules(scan("inline_style.html")), ["thick-border"])

    def test_jsx_style_object(self):
        found = scan("style_object.jsx.txt")
        self.assertEqual(rules(found), ["divider-bar", "thick-border"])

    def test_css_divider_bar(self):
        found = scan("divider_bar.css")
        self.assertEqual(rules(found), ["divider-bar"])
        self.assertEqual([f.line for f in found], [2])

    def test_html_divider_bar(self):
        found = scan("divider_bar.html")
        self.assertEqual(rules(found), ["divider-bar"])
        self.assertEqual([f.line for f in found], [1, 2])

    def test_us_spelling_is_a_suggestion(self):
        found = scan("us_spelling.md")
        self.assertEqual(rules(found), ["us-spelling"])
        self.assertTrue(all(f.severity == rc.SUGGESTION for f in found))

    def test_dash_escapes_count_in_json_but_not_in_code(self):
        code = [(1, "expect(copy).not.toMatch(/[\\u2013\\u2014]/);")]
        data = [(1, '{"title": "One \\u2014 two"}')]
        self.assertEqual(rc.scan_lines("tests/a.test.ts", code, {1}, cfg(en_dash=True)), [])
        self.assertEqual(rules(rc.scan_lines("data/a.json", data, {1}, cfg())), ["em-dash"])

    def test_schema_org_organization_is_not_a_spelling_hint(self):
        lines = [(1, '"@type": "Organization",'), (2, "One Organization block per page.")]
        self.assertEqual(rc.scan_lines("drafts/a.md", lines, {1, 2}, cfg()), [])

    def test_dots_pills_and_skeletons_are_not_bars(self):
        lines = [
            (1, '<span className="h-1 w-1 rounded-full bg-gray-400" />'),
            (2, '<div className="h-4 w-2/3 bg-ink/10 animate-pulse" />'),
            (3, '<div className="bg-[#F4F3EF] rounded-full h-2" />'),
        ]
        self.assertEqual(rc.scan_lines("src/a.tsx", lines, {1, 2, 3}, cfg()), [])
        strip = [(1, '<div className="absolute left-0 top-0 h-full w-1 bg-amber-500" />')]
        self.assertEqual(rules(rc.scan_lines("src/a.tsx", strip, {1}, cfg())), ["divider-bar"])

    def test_spelling_hint_text_and_names(self):
        found = rc.scan_lines("a.md", [(1, "Headings are centered.")], {1}, cfg())
        self.assertIn("'centred'", found[0].message)
        names = [(1, "The US Centers for Disease Control and the Department of Labor.")]
        self.assertEqual(rc.scan_lines("a.md", names, {1}, cfg()), [])

    def test_us_spelling_ignores_code(self):
        lines = [(1, '<div className="text-center flex">Hello</div>'), (2, "color: red;")]
        self.assertEqual(rc.scan_lines("src/a.tsx", lines, {1, 2}, cfg()), [])

    def test_lockfiles_and_vendored_paths_are_skipped(self):
        c = cfg()
        self.assertFalse(rc.should_scan("package-lock.json", c))
        self.assertFalse(rc.should_scan("node_modules/x/index.js", c))
        self.assertFalse(rc.should_scan("land-sites/node_modules/x/a.js", c))
        self.assertFalse(rc.should_scan("public/logo.png", c))
        self.assertTrue(rc.should_scan("src/app/page.tsx", c))

    def test_skip_paths_from_config(self):
        self.assertFalse(rc.should_scan(".github/rules-check/fixtures/em_dash.md",
                                        cfg(skip_paths=[".github/rules-check/fixtures/"])))


class DiffTests(unittest.TestCase):
    DIFF = (
        "diff --git a/content/page.md b/content/page.md\n"
        "--- a/content/page.md\n"
        "+++ b/content/page.md\n"
        "@@ -1,2 +1,3 @@\n"
        " Old line with " + EM + " dash that was already there.\n"
        "+New line with " + EM + " dash.\n"
        " Another old line.\n"
        "diff --git a/src/a.css b/src/a.css\n"
        "--- /dev/null\n"
        "+++ b/src/a.css\n"
        "@@ -0,0 +1,4 @@\n"
        "+.cap {\n"
        "+  height: 3px;\n"
        "+  background-color: gold;\n"
        "+}\n"
        "diff --git a/package-lock.json b/package-lock.json\n"
        "--- a/package-lock.json\n"
        "+++ b/package-lock.json\n"
        "@@ -1 +1 @@\n"
        "+\"x\": \"" + EM + "\"\n"
    )

    def test_only_added_lines_are_flagged(self):
        findings, scanned = rc.scan_diff(self.DIFF, cfg())
        self.assertEqual(scanned, 2)
        got = sorted((f.path, f.line, f.rule) for f in findings)
        self.assertEqual(got, [("content/page.md", 2, "em-dash"), ("src/a.css", 2, "divider-bar")])


class GitModeTests(unittest.TestCase):
    def run_git(self, *args):
        subprocess.check_call(["git", *args], cwd=self.repo, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = self.tmp.name
        self.run_git("init", "-q", "-b", "main")
        self.run_git("config", "user.email", "test@example.invalid")
        self.run_git("config", "user.name", "Test")
        with open(os.path.join(self.repo, "page.md"), "w", encoding="utf-8") as fh:
            fh.write("Old " + EM + " line.\nSecond line.\n")
        self.run_git("add", ".")
        self.run_git("commit", "-q", "-m", "base")
        self.run_git("checkout", "-q", "-b", "feature")
        with open(os.path.join(self.repo, "page.md"), "a", encoding="utf-8") as fh:
            fh.write("New " + EM + " line.\n")
        with open(os.path.join(self.repo, "new.html"), "w", encoding="utf-8") as fh:
            fh.write('<div class="border-l-8">x</div>\n')
        self.run_git("add", ".")
        self.run_git("commit", "-q", "-m", "change")

    def tearDown(self):
        self.tmp.cleanup()

    def test_changed_lines_only(self):
        findings, scanned = rc.scan_git("main", "feature", cfg(), cwd=self.repo)
        got = sorted((f.path, f.line, f.rule) for f in findings)
        self.assertEqual(got, [("new.html", 1, "tailwind-thick-border"), ("page.md", 3, "em-dash")])

    def test_report_mode_exits_zero_and_strict_exits_one(self):
        summary = os.path.join(self.repo, "summary.md")
        conf = os.path.join(self.repo, "conf.json")
        with open(conf, "w", encoding="utf-8") as fh:
            json.dump({"repo": "test"}, fh)
        base = ["--base", "main", "--head", "feature", "--root", self.repo, "--config", conf]
        buf = io.StringIO()
        with redirect_stdout(buf):
            self.assertEqual(rc.main(base + ["--summary", summary, "--annotations"]), 0)
            self.assertEqual(rc.main(base + ["--strict"]), 1)
        out = buf.getvalue()
        self.assertIn("::warning file=page.md,line=3,title=Rules check%3A em-dash::", out)
        with open(summary, encoding="utf-8") as fh:
            text = fh.read()
        self.assertIn("report only", text)
        self.assertIn("| em-dash | 1 |", text)


if __name__ == "__main__":
    unittest.main(verbosity=2)
