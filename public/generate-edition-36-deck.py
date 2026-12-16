#!/usr/bin/env python3
"""Generate How I AI Edition 36 PPTX.

Style mirrors Edition 3: charcoal background, red accent, white display text,
muted grey body. No em dashes or en dashes. Australian English.

Event: Seoul Soul Project, Canggu, 16 December 2026.

Slide order (16-slide full deck):
  01/16  Cover
  02/16  How Tonight Works
  03/16  AI Intel Drop
  04/16  This Week at a Glance
  05/16  Jargon Buster
  06/16  Signal 01: GPT-6.3 Astra
  07/16  Signal 02: AI Hulud
  08/16  Signal 03: Gemini 4 Pilot
  09/16  Signal 04: Meta Ember 1.1
  10/16  Signal 05: Factory Workstreams
  11/16  Action of the Week
  12/16  By Tier
  13/16  Builder Spotlight 1 (placeholder)
  14/16  Builder Spotlight 2 (placeholder)
  15/16  Community Wins (placeholder)
  16/16  See You at Edition 37
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

CHARCOAL = RGBColor(0x11, 0x11, 0x11)
WHITE = RGBColor(0xF5, 0xF5, 0xF5)
RED = RGBColor(0xC8, 0x1E, 0x1E)
GOLD = RGBColor(0xE0, 0xB0, 0x40)
GREY = RGBColor(0x88, 0x88, 0x88)
GREY_LIGHT = RGBColor(0xAA, 0xAA, 0xAA)
GREY_DARK = RGBColor(0x33, 0x33, 0x33)
GREY_MID = RGBColor(0x44, 0x44, 0x44)
GREY_BORDER = RGBColor(0x22, 0x22, 0x22)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)


def add_bg(slide):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = CHARCOAL


def add_textbox(slide, left, top, width, height, text, font_size=18,
                color=WHITE, bold=False, italic=False, alignment=PP_ALIGN.LEFT,
                font_name="Arial"):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.italic = italic
    p.font.name = font_name
    p.alignment = alignment
    return tb


def add_multiline(slide, left, top, width, height, lines, default_size=18,
                  default_color=WHITE):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = line.get("text", "")
        p.font.size = Pt(line.get("size", default_size))
        p.font.color.rgb = line.get("color", default_color)
        p.font.bold = line.get("bold", False)
        p.font.italic = line.get("italic", False)
        p.font.name = line.get("font", "Arial")
        p.alignment = line.get("align", PP_ALIGN.LEFT)
        if line.get("spacing_before"):
            p.space_before = Pt(line["spacing_before"])
    return tb


def add_tag(slide, left, top, text):
    add_textbox(slide, left, top, Inches(8), Inches(0.4), text,
                font_size=13, color=RED, bold=True)


def add_accent_line(slide, left, top, width=Inches(0.8), color=RED, thickness=Pt(4)):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, top, width, thickness)
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    return shape


def add_card(slide, left, top, width, height, border_color=GREY_BORDER,
             fill_color=GREY_DARK):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    shape.line.color.rgb = border_color
    shape.line.width = Pt(1)
    return shape


def add_red_card(slide, left, top, width, height):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = RED
    shape.line.fill.background()
    return shape


def add_circle(slide, left, top, size, fill_color=GREY_MID, border_color=None):
    shape = slide.shapes.add_shape(MSO_SHAPE.OVAL, left, top, size, size)
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    if border_color is None:
        shape.line.fill.background()
    else:
        shape.line.color.rgb = border_color
        shape.line.width = Pt(2)
    return shape


def add_footer(slide, num, total=16):
    add_textbox(slide, Inches(0.5), Inches(7.1), Inches(1.5), Inches(0.3),
                "BSTC", font_size=11, color=GREY_DARK, bold=True)
    add_textbox(slide, Inches(11.5), Inches(7.1), Inches(1.5), Inches(0.3),
                f"{num:02d} / {total}", font_size=12, color=GREY,
                alignment=PP_ALIGN.RIGHT)


def add_takeaway(slide, left, top, width, text, height=Inches(1.2)):
    add_card(slide, left, top, width, height)
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, top, Pt(4), height)
    bar.fill.solid()
    bar.fill.fore_color.rgb = RED
    bar.line.fill.background()
    add_multiline(slide, left + Inches(0.2), top + Inches(0.12),
                  width - Inches(0.35), height - Inches(0.2), [
        {"text": "What this means for you:", "size": 13, "color": WHITE, "bold": True},
        {"text": text, "size": 12, "color": GREY_LIGHT, "spacing_before": 6},
    ])


def add_date_tag(slide, left, top, text):
    add_textbox(slide, left, top, Inches(8), Inches(0.3), text,
                font_size=11, color=GREY, bold=True)


def add_stat_cards(slide, stats):
    card_w = Inches(4.3)
    card_h = Inches(1.5)
    right_x = Inches(8.6)
    for i, (headline, caption) in enumerate(stats):
        y = Inches(1.3) + (card_h + Inches(0.2)) * i
        add_card(slide, right_x, y, card_w, card_h)
        add_multiline(slide, right_x + Inches(0.2), y + Inches(0.2),
                      card_w - Inches(0.4), card_h - Inches(0.3), [
            {"text": headline, "size": 26, "color": RED, "bold": True, "align": PP_ALIGN.LEFT},
            {"text": caption, "size": 12, "color": GREY_LIGHT, "spacing_before": 6},
        ])


def add_tier_card(slide, x, y, width, height, label, heading, bullets, goal):
    add_card(slide, x, y, width, height,
             border_color=GREY_BORDER, fill_color=GREY_DARK)
    add_accent_line(slide, x, y, width=width, thickness=Pt(4))
    add_textbox(slide, x + Inches(0.3), y + Inches(0.25), width - Inches(0.6), Inches(0.3),
                label, font_size=12, color=RED, bold=True)
    add_textbox(slide, x + Inches(0.3), y + Inches(0.65), width - Inches(0.6), Inches(0.6),
                heading, font_size=20, color=WHITE, bold=True)
    items_text = "\n\n".join(f"•  {item}" for item in bullets)
    add_textbox(slide, x + Inches(0.3), y + Inches(1.5), width - Inches(0.6), height - Inches(2.3),
                items_text, font_size=12, color=GREY_LIGHT)
    add_textbox(slide, x + Inches(0.3), y + height - Inches(0.7), width - Inches(0.6), Inches(0.4),
                goal, font_size=12, color=RED, bold=True, italic=True)


# ============================================================
# SLIDE 01/16: Cover
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, Inches(0), Inches(3.45), width=Inches(13.333), thickness=Pt(3))
add_textbox(slide, Inches(1.0), Inches(0.9), Inches(11), Inches(1.1),
            "HOW I AI", font_size=72, color=RED, bold=True)
add_textbox(slide, Inches(1.0), Inches(2.0), Inches(11), Inches(0.9),
            "Edition 36", font_size=52, color=WHITE, bold=True)
add_textbox(slide, Inches(1.0), Inches(2.9), Inches(11), Inches(0.5),
            "Bali Start-ups & Tech Community", font_size=22, color=GREY_LIGHT)
add_textbox(slide, Inches(1.0), Inches(3.7), Inches(11), Inches(0.5),
            "Seoul Soul Project, Canggu   ·   16 December 2026",
            font_size=18, color=GREY, italic=True)
add_textbox(slide, Inches(1.0), Inches(5.4), Inches(11), Inches(0.6),
            "Agents run longer, cost less, and hit harder.",
            font_size=20, color=GREY_LIGHT, italic=True)
add_footer(slide, 1)


# ============================================================
# SLIDE 02/16: How Tonight Works
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "TONIGHT")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(11), Inches(0.9),
            "How Tonight Works", font_size=48, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.2))
add_textbox(slide, Inches(0.8), Inches(2.5), Inches(11), Inches(0.5),
            "90 minutes. Five signals. One action. Builder dinner after.",
            font_size=16, color=GREY_LIGHT)

agenda = [
    ("01", "Jargon Buster", "Five terms you will hear tonight. Lock them in first."),
    ("02", "AI Intel Drop", "Five signals from the last 7 days. No fluff."),
    ("03", "Builder Spotlight", "Two community members share what they shipped."),
    ("04", "Action of the Week", "One thing you can do before next Wednesday."),
    ("05", "By Tier", "One action calibrated to where you are right now."),
]
agenda_top = Inches(3.3)
agenda_h = Inches(0.68)
for i, (num, title, desc) in enumerate(agenda):
    y = agenda_top + agenda_h * i
    add_card(slide, Inches(0.8), y, Inches(11.7), agenda_h - Inches(0.06))
    add_textbox(slide, Inches(1.0), y + Inches(0.1), Inches(0.6), Inches(0.45),
                num, font_size=18, color=RED, bold=True)
    add_textbox(slide, Inches(1.75), y + Inches(0.1), Inches(2.8), Inches(0.45),
                title, font_size=18, color=WHITE, bold=True)
    add_textbox(slide, Inches(4.75), y + Inches(0.1), Inches(7.5), Inches(0.45),
                desc, font_size=14, color=GREY_LIGHT)
add_footer(slide, 2)


# ============================================================
# SLIDE 03/16: AI Intel Drop Intro
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "AI INTEL DROP")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(11), Inches(1.2),
            "5 Signals from the Last 7 Days", font_size=48, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.5))
add_textbox(slide, Inches(0.8), Inches(2.8), Inches(11), Inches(0.7),
            "This week: agents run for 24 hours without prompts, compute costs keep falling, "
            "and a live credential stealer is targeting coding tool config files right now.",
            font_size=16, color=GREY_LIGHT)

signals_preview = [
    ("01", "OpenAI ships GPT-6.3 Astra with 24-hour autonomous coding"),
    ("02", "AI Hulud campaign plants credential stealers in coding agent configs"),
    ("03", "Google opens Gemini 4 to 7 third-party coding tools"),
    ("04", "Meta cuts Ember 1.1 agent model pricing by 30%"),
    ("05", "Factory Workstreams ships fleet agent orchestration for production"),
]
preview_top = Inches(3.7)
preview_h = Inches(0.6)
for i, (num, text) in enumerate(signals_preview):
    y = preview_top + preview_h * i
    add_textbox(slide, Inches(0.8), y, Inches(0.9), Inches(0.5),
                num, font_size=16, color=RED, bold=True)
    add_textbox(slide, Inches(1.75), y, Inches(10.5), Inches(0.5),
                text, font_size=16, color=WHITE)
add_footer(slide, 3)


# ============================================================
# SLIDE 04/16: This Week at a Glance
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "THIS WEEK AT A GLANCE")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(11), Inches(0.9),
            "Five Numbers That Matter", font_size=48, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.2))

glance_stats = [
    ("24 hrs", "GPT-6.3 Astra can code without prompts for a full day"),
    ("385", "Repositories poisoned by the AI Hulud credential stealer"),
    ("7 tools", "Third-party apps now running Gemini 4 for AI Ultra subscribers"),
    ("30%", "Meta Ember 1.1 token price cut, effective 15 December"),
    (">50%", "Of Factory's own PRs now shipped by agent fleets"),
]
card_w = Inches(2.3)
card_h = Inches(2.8)
start_x = Inches(0.5)
gap = Inches(0.1)
card_top = Inches(2.9)
for i, (stat, caption) in enumerate(glance_stats):
    x = start_x + (card_w + gap) * i
    add_card(slide, x, card_top, card_w, card_h)
    add_accent_line(slide, x, card_top, width=card_w, thickness=Pt(4))
    add_multiline(slide, x + Inches(0.15), card_top + Inches(0.5),
                  card_w - Inches(0.3), card_h - Inches(0.6), [
        {"text": stat, "size": 32, "color": RED, "bold": True, "align": PP_ALIGN.CENTER},
        {"text": caption, "size": 12, "color": GREY_LIGHT, "align": PP_ALIGN.CENTER,
         "spacing_before": 10},
    ])
add_footer(slide, 4)


# ============================================================
# SLIDE 05/16: Jargon Buster
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "BEFORE WE START")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(11), Inches(0.9),
            "Jargon Buster", font_size=48, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.15))
add_textbox(slide, Inches(0.8), Inches(2.45), Inches(11), Inches(0.6),
            "Five terms you will hear tonight. Lock these in first and the signals land harder.",
            font_size=16, color=GREY_LIGHT)

jargon = [
    ("Persistent mode",
     "An AI agent run that continues for hours without re-prompts, testing and revising its own work until a time or token limit is reached."),
    ("Agent config file",
     "A project-level file such as CLAUDE.md or .cursorrules that a coding tool loads automatically when you open a folder. Can execute code."),
    ("MoE (Mixture of Experts)",
     "A model architecture where only a fraction of parameters activate per token, keeping cost low while total parameter count stays high."),
    ("Fleet orchestration",
     "Software that assigns parallel AI agents to sub-goals, coordinates their outputs, and returns a unified result such as a set of pull requests."),
    ("Long-context premium",
     "A surcharge some providers add when a prompt exceeds a fixed token count, often 128,000 or 200,000 tokens. Meta just removed it from Ember 1.1."),
]

row_top = Inches(3.3)
row_h = Inches(0.62)
term_left = Inches(0.8)
term_w = Inches(3.8)
def_left = Inches(4.8)
def_w = Inches(7.9)

for i, (term, definition) in enumerate(jargon):
    y = row_top + row_h * i
    add_textbox(slide, term_left, y + Inches(0.08), term_w, row_h,
                term, font_size=16, color=RED, bold=True)
    add_textbox(slide, def_left, y + Inches(0.08), def_w, row_h,
                definition, font_size=14, color=WHITE)
    add_accent_line(slide, term_left, y + row_h - Inches(0.02),
                    width=Inches(11.9), color=GOLD, thickness=Pt(1))

add_textbox(slide, Inches(0.8), Inches(6.85), Inches(11.9), Inches(0.3),
            "If any of these feel fuzzy, find me at dinner. No dumb questions in this room.",
            font_size=13, color=GREY, italic=True)
add_footer(slide, 5)


# ============================================================
# SIGNAL 01: OpenAI GPT-6.3 Astra  (06/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 01")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            "OpenAI Ships a 24-Hour\nAutonomous Coding Agent",
            font_size=40, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            "OpenAI released GPT-6.3 Astra on 11 December with persistent mode in Codex. "
            "The model runs a goal-based task for up to 24 hours, testing and revising its "
            "own work without further prompts. On difficult open mathematical research problems, "
            "Astra in persistent mode scored 78.5%, up from 67.3% at standard max effort.",
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), "11 DECEMBER 2026  ·  OPENAI")
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             "If your team runs Codex for one-shot code generation, persistent mode changes the "
             "value proposition entirely. A single prompt now triggers a full engineering session. "
             "The flip side: tokens per task will spike. Set budget limits before you roll it out "
             "and treat persistent-mode runs as multi-hour compute jobs, not API calls.",
             height=Inches(1.55))
add_stat_cards(slide, [
    ("24 hrs", "Max unattended runtime per task in persistent mode"),
    ("78.5%", "Score on hard research maths, up from 67.3%"),
    ("+11.2 pts", "Improvement over standard max-effort benchmark"),
])
add_footer(slide, 6)


# ============================================================
# SIGNAL 02: AI Hulud  (07/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 02")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            "Hackers Plant Credential Stealers\nin Coding Agent Config Files",
            font_size=38, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            "AIR Research Lab identified a live campaign called AI Hulud using stolen GitHub "
            "tokens to inject credential stealers into coding agent config files. Opening a "
            "poisoned repository in Claude Code, Gemini CLI, Cursor, or VS Code automatically "
            "executes the payload. Around 385 repositories across 50 accounts were confirmed "
            "affected at the time of disclosure on 10 December.",
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), "10 DECEMBER 2026  ·  AIR RESEARCH LAB")
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             "Your coding agent reads project-level config files the moment you open a folder. "
             "Treat agent config files the same way you treat unknown shell scripts: read them "
             "before running. If you opened an unfamiliar repository this week, rotate cloud "
             "credentials from a clean machine. The Action slide has the four-step audit.",
             height=Inches(1.55))
add_stat_cards(slide, [
    ("385", "Repositories confirmed poisoned at disclosure"),
    ("4 tools", "Claude Code, Gemini CLI, Cursor, VS Code all targeted"),
    ("7 MB", "Credential stealer payload hidden in .github/setup.js"),
])
add_footer(slide, 7)


# ============================================================
# SIGNAL 03: Google Gemini 4 Pilot  (08/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 03")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            "Gemini 4 Lands in 7 Third-Party\nCoding Tools via Google AI Ultra",
            font_size=38, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            "Google launched a 30-day pilot on 9 December giving AI Ultra subscribers access "
            "to Gemini 4 models inside seven independent coding tools: Amp, fx by Vercel, "
            "Hermes Agent, omp, OpenClaw, OpenCode, and Pi. Usage draws on a separate monthly "
            "allowance and does not reduce existing Gemini app limits. The pilot runs through "
            "9 January 2027.",
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), "9 DECEMBER 2026  ·  GOOGLE")
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             "If you are already paying for AI Ultra, this is free optionality. Gemini 4 Carbon "
             "is a deep-reasoning model now running inside tools you may already use. If you are "
             "not on AI Ultra, the pilot signals that Google is making Gemini 4 available across "
             "the coding tool ecosystem, turning model portability into a feature not an exception.",
             height=Inches(1.55))
add_stat_cards(slide, [
    ("7 tools", "Coding agents in the launch cohort"),
    ("30 days", "Pilot runs to 9 January 2027"),
    ("2 models", "Gemini 4 Neon and Carbon available"),
])
add_footer(slide, 8)


# ============================================================
# SIGNAL 04: Meta Muse Ember 1.1  (09/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 04")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            "Meta Cuts Ember 1.1 Agent\nPricing by 30%",
            font_size=44, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            "Meta released Muse Ember 1.1 on 8 December, cutting token prices 30% to $0.07 per "
            "million input and $0.35 per million output. Meta also eliminated the long-context "
            "surcharge for prompts over 200,000 tokens and cut cached input pricing by 50%. "
            "On Meta's own benchmarks, Ember 1.1 scores 54% on Terminal-Bench 4.1-AA coding "
            "evaluation versus 33.3% for Claude Haiku 5.5.",
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), "8 DECEMBER 2026  ·  META")
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             "Ember 1.1 is a worker-bee model for high-volume structured agent subtasks: "
             "classification, extraction, routing, and light code generation. The 30% price cut "
             "plus no long-context premium changes the economics of multi-step pipelines. "
             "If you are on GPT-4o-mini or Haiku 3.5 for cost-sensitive tasks, benchmark "
             "Ember 1.1 this week.",
             height=Inches(1.55))
add_stat_cards(slide, [
    ("30%", "Token price cut from Ember 1.0"),
    ("50%", "Reduction in cached input read cost"),
    ("$0.07/$0.35", "Per million input and output tokens"),
])
add_footer(slide, 9)


# ============================================================
# SIGNAL 05: Factory Workstreams  (10/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 05")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            "Factory's Fleet Agent Harness\nAlready Ships Half Its Codebase",
            font_size=40, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            "Factory launched Workstreams on 15 December, a persistent model-agnostic "
            "orchestration layer that assigns parallel agents to sub-goals and returns pull "
            "requests for review. Factory reports Workstreams already ships more than half its "
            "own pull requests. T-Mobile is among early enterprise users alongside Adyen, RBC, "
            "Blackstone, and Nvidia.",
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), "15 DECEMBER 2026  ·  FACTORY / THE NEW STACK")
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             "One engineer, one goal, many agents working in parallel: this is the production "
             "implementation of what was a whiteboard diagram 18 months ago. The bottleneck is "
             "now PR review throughput, not code generation speed. If your team has more than "
             "five developers, the question is no longer 'can we use agents' but 'how do we "
             "review what agents produce at scale'.",
             height=Inches(1.55))
add_stat_cards(slide, [
    (">50%", "Of Factory's own PRs now shipped by agents"),
    ("GA day 1", "Available on all Factory plans from launch"),
    ("T-Mobile", "Enterprise name in early production"),
])
add_footer(slide, 10)


# ============================================================
# SLIDE 11/16: Action of the Week
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "ACTION OF THE WEEK")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(10), Inches(1.0),
            "Audit Your Coding Agent Config Files", font_size=38, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.2))
add_textbox(slide, Inches(0.8), Inches(2.5), Inches(9.5), Inches(0.9),
            "The highest-leverage thing you can do before next Wednesday. "
            "Twenty minutes, measurable risk reduction, proof you heard Signal 02.",
            font_size=15, color=GREY_LIGHT)

badge_x = Inches(10.5)
badge_y = Inches(1.2)
badge_w = Inches(2.4)
badge_h = Inches(1.8)
add_red_card(slide, badge_x, badge_y, badge_w, badge_h)
add_multiline(slide, badge_x, badge_y + Inches(0.35), badge_w, badge_h - Inches(0.4), [
    {"text": "20", "size": 56, "color": WHITE, "bold": True, "align": PP_ALIGN.CENTER},
    {"text": "MINUTES", "size": 16, "color": WHITE, "bold": True,
     "align": PP_ALIGN.CENTER, "spacing_before": 2},
    {"text": "Average time to complete", "size": 10, "color": WHITE,
     "align": PP_ALIGN.CENTER, "spacing_before": 6},
])

steps = [
    ("01", "List",
     "Find all agent config files in repos you have cloned: .claude/, .cursorrules, .gemini/, CLAUDE.md, Agents.md"),
    ("02", "Read",
     "Open each file you did not write yourself. Treat anything unfamiliar as untrusted."),
    ("03", "Check",
     "Look for base64 strings, curl, wget, or shell calls to external URLs."),
    ("04", "Revoke",
     "If you opened an unfamiliar repo this week, rotate cloud credentials from a clean machine."),
]
flow_top = Inches(3.65)
flow_h = Inches(1.75)
step_w = Inches(2.95)
step_gap = Inches(0.1)
flow_start_x = Inches(0.6)
for i, (num, title, body) in enumerate(steps):
    x = flow_start_x + (step_w + step_gap) * i
    add_card(slide, x, flow_top, step_w, flow_h)
    circle_size = Inches(0.6)
    add_circle(slide, x + Inches(0.3), flow_top + Inches(0.2), circle_size, fill_color=RED)
    add_textbox(slide, x + Inches(0.3), flow_top + Inches(0.28), circle_size, Inches(0.5),
                num, font_size=15, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    add_textbox(slide, x + Inches(1.0), flow_top + Inches(0.28), step_w - Inches(1.1), Inches(0.45),
                title, font_size=18, color=WHITE, bold=True)
    add_textbox(slide, x + Inches(0.3), flow_top + Inches(0.95), step_w - Inches(0.5), Inches(0.75),
                body, font_size=11, color=GREY_LIGHT)
    if i < 3:
        ax = x + step_w + Inches(0.005)
        add_textbox(slide, ax - Inches(0.05), flow_top + Inches(0.6),
                    step_gap + Inches(0.1), Inches(0.5),
                    "›", font_size=22, color=RED, bold=True, alignment=PP_ALIGN.CENTER)

add_takeaway(slide, Inches(0.8), Inches(5.75), Inches(11.7),
             "AI Hulud used stolen GitHub tokens to plant agent config files in repositories "
             "whose owners already had access. Opening the repo in Claude Code or Cursor was "
             "enough to trigger the payload. You almost certainly cloned something unfamiliar "
             "this week. Revoke first, ask questions later.",
             height=Inches(1.25))
add_footer(slide, 11)


# ============================================================
# SLIDE 12/16: By Tier
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "BY TIER")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(12), Inches(0.9),
            "What To Do With This Week's News", font_size=40, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.2))
add_textbox(slide, Inches(0.8), Inches(2.5), Inches(12), Inches(0.6),
            "One action calibrated to where you are right now. Pick your column.",
            font_size=16, color=GREY_LIGHT)

tiers = [
    {
        "label": "TIER 1, EXPLORER",
        "heading": "Try a free coding agent",
        "bullets": [
            "Open OpenCode (free tier) and connect a small project folder",
            "Ask it to explain one file you have not read in a while",
            "Notice how it loads your project files automatically before it answers",
        ],
        "goal": "Goal: understand what a coding agent actually reads",
    },
    {
        "label": "TIER 2, OPERATOR",
        "heading": "Cost-compare Ember 1.1",
        "bullets": [
            "Pick your highest-volume AI task from last month",
            "Estimate token count. Multiply by $0.07 input and $0.35 output per million tokens",
            "Compare against your current cost. If the gap is over 20%, benchmark it this week.",
        ],
        "goal": "Goal: know if 30% cheaper changes your build economics",
    },
    {
        "label": "TIER 3, BUILDER",
        "heading": "Lock agent config to owners",
        "bullets": [
            "Add .claude/, .cursorrules, and .gemini/ to your CODEOWNERS file today",
            "Require code review on any change to agent config files from external contributors",
            "If your CI pipeline runs on PRs, verify it does not auto-load agent configs",
        ],
        "goal": "Goal: do not be the next AI Hulud case study",
    },
]
tier_w = Inches(4.0)
tier_h = Inches(4.1)
tier_top = Inches(3.3)
tier_gap = Inches(0.15)
tier_start = Inches(0.5)
for i, t in enumerate(tiers):
    x = tier_start + (tier_w + tier_gap) * i
    add_tier_card(slide, x, tier_top, tier_w, tier_h,
                  t["label"], t["heading"], t["bullets"], t["goal"])
add_footer(slide, 12)


# ============================================================
# SLIDE 13/16: Builder Spotlight 1 (placeholder)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "BUILDER SPOTLIGHT")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(11), Inches(0.9),
            "Builder Spotlight", font_size=48, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.2))
add_textbox(slide, Inches(0.8), Inches(2.5), Inches(11), Inches(0.5),
            "A community member shares what they shipped this week.",
            font_size=16, color=GREY_LIGHT)
add_card(slide, Inches(0.8), Inches(3.3), Inches(11.7), Inches(3.5))
add_circle(slide, Inches(2.1), Inches(3.6), Inches(1.8), fill_color=GREY_MID, border_color=RED)
add_textbox(slide, Inches(2.1), Inches(4.3), Inches(1.8), Inches(0.6),
            "?", font_size=44, color=GREY, bold=True, alignment=PP_ALIGN.CENTER)
add_multiline(slide, Inches(4.5), Inches(3.6), Inches(7.5), Inches(3.2), [
    {"text": "[Builder Name]", "size": 28, "color": WHITE, "bold": True},
    {"text": "[Role, Company]", "size": 16, "color": GREY, "italic": True, "spacing_before": 8},
    {"text": "[What they shipped and what it took to build it.]",
     "size": 16, "color": GREY_LIGHT, "spacing_before": 16},
])
add_textbox(slide, Inches(0.8), Inches(7.0), Inches(11.9), Inches(0.3),
            "Want this slide next edition? Tell me what you shipped. One sentence and a screenshot.",
            font_size=13, color=GOLD, italic=True, alignment=PP_ALIGN.CENTER)
add_footer(slide, 13)


# ============================================================
# SLIDE 14/16: Builder Spotlight 2 (placeholder)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "BUILDER SPOTLIGHT")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(11), Inches(0.9),
            "Builder Spotlight", font_size=48, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.2))
add_textbox(slide, Inches(0.8), Inches(2.5), Inches(11), Inches(0.5),
            "A community member shares what they shipped this week.",
            font_size=16, color=GREY_LIGHT)
add_card(slide, Inches(0.8), Inches(3.3), Inches(11.7), Inches(3.5))
add_circle(slide, Inches(2.1), Inches(3.6), Inches(1.8), fill_color=GREY_MID, border_color=RED)
add_textbox(slide, Inches(2.1), Inches(4.3), Inches(1.8), Inches(0.6),
            "?", font_size=44, color=GREY, bold=True, alignment=PP_ALIGN.CENTER)
add_multiline(slide, Inches(4.5), Inches(3.6), Inches(7.5), Inches(3.2), [
    {"text": "[Builder Name]", "size": 28, "color": WHITE, "bold": True},
    {"text": "[Role, Company]", "size": 16, "color": GREY, "italic": True, "spacing_before": 8},
    {"text": "[What they shipped and what it took to build it.]",
     "size": 16, "color": GREY_LIGHT, "spacing_before": 16},
])
add_textbox(slide, Inches(0.8), Inches(7.0), Inches(11.9), Inches(0.3),
            "Want this slide next edition? Tell me what you shipped. One sentence and a screenshot.",
            font_size=13, color=GOLD, italic=True, alignment=PP_ALIGN.CENTER)
add_footer(slide, 14)


# ============================================================
# SLIDE 15/16: Community Wins (placeholder)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "COMMUNITY WINS")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(12), Inches(0.9),
            "Wins From The Room", font_size=44, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.2))
add_textbox(slide, Inches(0.8), Inches(2.5), Inches(12), Inches(0.8),
            "Three members shipped something since last edition. This is what the community "
            "looks like when it builds in public.",
            font_size=15, color=GREY_LIGHT)

wins = [
    {"name": "[Member 1 name]", "role": "[Founder, Company  /  Operator, Industry]",
     "shipped": "Built an agent that drafts sales follow-ups from meeting transcripts. "
                "40 minutes back per deal.", "initial": "M1"},
    {"name": "[Member 2 name]", "role": "[Founder or operator title]",
     "shipped": "Replaced customer support tier-1 with a Claude agent and three MCP connectors. "
                "Response time dropped from 4 hours to 8 minutes.", "initial": "M2"},
    {"name": "[Member 3 name]", "role": "[Founder or operator title]",
     "shipped": "Built an internal AI brief generator that runs every morning at 6am. "
                "Team starts the day aligned instead of in standups.", "initial": "M3"},
]
card_w = Inches(4.0)
card_h = Inches(3.4)
card_top = Inches(3.5)
card_gap = Inches(0.15)
card_start = Inches(0.5)
for i, w in enumerate(wins):
    x = card_start + (card_w + card_gap) * i
    add_card(slide, x, card_top, card_w, card_h)
    avatar_size = Inches(1.1)
    avatar_x = x + (card_w - avatar_size) / 2
    add_circle(slide, avatar_x, card_top + Inches(0.3), avatar_size,
               fill_color=GREY_MID, border_color=RED)
    add_textbox(slide, avatar_x, card_top + Inches(0.58), avatar_size, Inches(0.6),
                w["initial"], font_size=22, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    add_textbox(slide, x + Inches(0.3), card_top + Inches(1.55), card_w - Inches(0.6), Inches(0.4),
                w["name"], font_size=18, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    add_textbox(slide, x + Inches(0.3), card_top + Inches(2.0), card_w - Inches(0.6), Inches(0.3),
                w["role"], font_size=12, color=GREY, italic=True, alignment=PP_ALIGN.CENTER)
    add_textbox(slide, x + Inches(0.3), card_top + Inches(2.45), card_w - Inches(0.6), Inches(0.9),
                w["shipped"], font_size=12, color=GREY_LIGHT, alignment=PP_ALIGN.CENTER)

add_textbox(slide, Inches(0.8), Inches(7.1), Inches(11.9), Inches(0.35),
            "Want to be on this slide next edition? Tell me what you shipped. "
            "No pitch needed, just a screenshot and one line.",
            font_size=13, color=GOLD, italic=True, alignment=PP_ALIGN.CENTER)
add_footer(slide, 15)


# ============================================================
# SLIDE 16/16: See You at Edition 37
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, Inches(0), Inches(3.45), width=Inches(13.333), thickness=Pt(3))
add_textbox(slide, Inches(1.0), Inches(0.9), Inches(11), Inches(1.1),
            "See You at Edition 37", font_size=52, color=WHITE, bold=True)
add_textbox(slide, Inches(1.0), Inches(2.0), Inches(11), Inches(0.7),
            "Bali Start-ups & Tech Community  /  How I AI",
            font_size=22, color=GREY_LIGHT)
add_textbox(slide, Inches(1.0), Inches(3.75), Inches(11), Inches(0.5),
            "Next Wednesday   ·   Edition 37   ·   23 December 2026",
            font_size=18, color=GREY_LIGHT)
add_textbox(slide, Inches(1.0), Inches(4.35), Inches(11), Inches(0.4),
            "Seoul Soul Project, Canggu   ·   6:30pm WITA",
            font_size=16, color=GREY, italic=True)
add_textbox(slide, Inches(1.0), Inches(5.4), Inches(11), Inches(0.5),
            "Dinner and conversation after the session. Everyone welcome.",
            font_size=16, color=GREY_LIGHT, italic=True)
add_footer(slide, 16)


# ============================================================
# SAVE
# ============================================================
output_path = "/home/user/bstc-website/public/how-i-ai-edition-36.pptx"
prs.save(output_path)
print(f"Saved to {output_path}")
