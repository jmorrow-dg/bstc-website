#!/usr/bin/env python3
"""Generate How I AI Edition 37 PPTX.

Style mirrors Edition 7: charcoal background, red accent, white display text,
muted grey body. No em dashes or en dashes. Australian English.

Event: Seoul Soul Project, Canggu, 23 December 2026.

Slide order (16-slide full deck):
  01/16  Cover
  02/16  How Tonight Works
  03/16  AI Intel Drop
  04/16  This Week at a Glance
  05/16  Jargon Buster
  06/16  Signal 01: Gemini Helium
  07/16  Signal 02: Muse Glimmer 1.5
  08/16  Signal 03: Sakana Code
  09/16  Signal 04: Replit and Cline
  10/16  Signal 05: Skill Rotsquatting
  11/16  Action of the Week
  12/16  By Tier
  13/16  Builder Spotlight 1 (placeholder)
  14/16  Builder Spotlight 2 (placeholder)
  15/16  Community Wins (placeholder)
  16/16  See You at Edition 38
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
            "Edition 37", font_size=52, color=WHITE, bold=True)
add_textbox(slide, Inches(1.0), Inches(2.9), Inches(11), Inches(0.5),
            "Bali Start-ups & Tech Community", font_size=22, color=GREY_LIGHT)
add_textbox(slide, Inches(1.0), Inches(3.7), Inches(11), Inches(0.5),
            "Seoul Soul Project, Canggu   ·   23 December 2026",
            font_size=18, color=GREY, italic=True)
add_textbox(slide, Inches(1.0), Inches(5.4), Inches(11), Inches(0.6),
            "Cheaper frontier models, open weights on one GPU, and skills you never vetted.",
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
            "This week: frontier-level scores get cheaper, open weights fit on one GPU, coding "
            "agents consolidate, and agent skills turn out to be an install channel for strangers.",
            font_size=16, color=GREY_LIGHT)

signals_preview = [
    ("01", "Google ships Gemini Helium at Opus 5.5 level for about a third of the cost"),
    ("02", "Meta opens Muse Glimmer 1.5, a 30B Apache 2.0 model for a single GPU"),
    ("03", "Sakana open-sources its Sakana Code agent harness alongside Fugu Max v2"),
    ("04", "Replit acquires Cline, the open-source coding agent with 15M+ downloads"),
    ("05", "Bloom flags skill rotsquatting: agent skills that install names anyone can claim"),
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
    ("55", "Gemini Helium Intelligence Index score, level with Claude Opus 5.5"),
    ("30B", "Muse Glimmer 1.5 open weights under Apache 2.0"),
    ("65.7%", "Sakana Code average with GPT-6.2 Sol, Sakana's own figure"),
    ("15M+", "Cline downloads now inside Replit"),
    ("11,830", "Agent skill references flagged by Bloom Security"),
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
    ("Open weights",
     "A model whose trained parameters you can download and run yourself, here under Apache 2.0. You control the hardware, the data and the cost."),
    ("Intelligence Index",
     "Artificial Analysis's combined score across many benchmarks, used to compare models. Look at its cost per task too, not just the score."),
    ("Agent harness",
     "The loop, tools and interface wrapped around a model so it can act as a coding agent. Sakana Code and Cline are harnesses, not models."),
    ("Agent skill",
     "A packaged instruction file that tells an agent how to do a job, often including steps to install a package, clone a repo or fetch a URL."),
    ("Rotsquatting",
     "Claiming a package, repo or domain name that a shipped file still references but nobody owns any more, so the next install runs your code."),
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
# SIGNAL 01  (06/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 01")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            'Gemini Helium Matches Opus 5.5\nat About a Third of the Cost',
            font_size=38, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            'Google released Gemini Helium, priced at $1.50 per million input tokens and $7.50 per million output, the same as Gemini 4 Hydrogen. Artificial Analysis scores it 55 on its Intelligence Index at top effort, level with Claude Opus 5.5. Running the Index costs $3.80 per task on Helium against $11.99 on Opus 5.5.',
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), '18 DECEMBER 2026  ·  GOOGLE / ARTIFICIAL ANALYSIS')
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             'Price per token is the wrong comparison. Cost per finished task is what lands on your invoice, and a model that scores the same for a third of the spend changes your default. Re-run your own evals on Helium this week before you assume the index carries over to your workload.',
             height=Inches(1.55))
add_stat_cards(slide, [('55', 'Intelligence Index score, level with Claude Opus 5.5'), ('$3.80', 'Cost per Index task, against $11.99 for Opus 5.5'), ('$1.50/$7.50', 'Per million input and output tokens')])
add_footer(slide, 6)


# ============================================================
# SIGNAL 02  (07/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 02")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            'Meta Opens a 30B Model\nBuilt for One GPU',
            font_size=44, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            "Meta released Muse Glimmer 1.5 on 18 December: a dense 30B multimodal open-weight model under Apache 2.0 with a 1M-token context. Meta says it runs locally on a supported Mac or PC with a single consumer GPU, and it works with llama.cpp, vLLM, SGLang and ExecuTorch. Benchmark scores differed across sources, so check Meta's model card.",
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), '18 DECEMBER 2026  ·  META')
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             'A permissive licence and single-GPU footprint make this a real option for private, offline or high-volume agent work where API cost or data residency is the blocker. Pull the quantised weights and test it on one task you currently pay an API for. Judge it on your data, not the leaderboard.',
             height=Inches(1.55))
add_stat_cards(slide, [('30B', 'Dense multimodal open-weight model'), ('1M', 'Token context window'), ('Apache 2.0', 'Permissive licence for commercial use')])
add_footer(slide, 7)


# ============================================================
# SIGNAL 03  (08/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 03")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            'Sakana Open-Sources Its\nCoding Agent Harness',
            font_size=40, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            "Sakana AI released Sakana Code on 15 December, with the core engine and CLI under Apache 2.0 and swappable loop, tool and UI layers. It launched alongside Fugu Max v2 at $1 per million input and $4.50 per million output tokens. Sakana's own figures put it at 65.7% against 64.8% for Codex when both use GPT-6.2 Sol.",
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), '15 DECEMBER 2026  ·  SAKANA AI')
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             'The harness is now a commodity you can fork. If your agent behaviour depends on a closed CLI, you are renting the loop as well as the model. Read the open control loop to see how a serious agent handles tools and retries, then borrow what works. Treat vendor benchmarks as a starting point only.',
             height=Inches(1.55))
add_stat_cards(slide, [('Apache 2.0', 'Open core engine and CLI'), ('$1 / $4.50', 'Fugu Max v2 per million input and output tokens'), ('65.7%', "Sakana's figure, versus 64.8% for Codex")])
add_footer(slide, 8)


# ============================================================
# SIGNAL 04  (09/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 04")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            'Replit Buys Cline, the\nOpen-Source Coding Agent',
            font_size=40, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            'Replit announced on 16 December that it has acquired Cline, its fourth and largest acquisition. Replit reports more than 15 million Cline downloads and more than 100,000 daily active users. Cline stays open source under Apache 2.0, and its on-premises approach lets enterprises run agents on their own infrastructure. The price was not disclosed.',
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), '16 DECEMBER 2026  ·  REPLIT')
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             'Independent coding agents are being absorbed into larger platforms. If your workflow leans on a standalone open-source tool, check who owns it, how it is funded and what happens to hosted accounts. Keep your prompts, rules and config portable so you can switch tools in an afternoon.',
             height=Inches(1.55))
add_stat_cards(slide, [('15M+', 'Cline downloads, per Replit'), ('100K+', 'Daily active users, per Replit'), ('4th', "Replit's fourth and largest acquisition")])
add_footer(slide, 9)


# ============================================================
# SIGNAL 05  (10/16)
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "SIGNAL 05")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(8), Inches(1.8),
            'Agent Skills Can Install\nCode From Names Anyone Can Claim',
            font_size=36, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(3.1))
add_textbox(slide, Inches(0.8), Inches(3.4), Inches(7.5), Inches(1.4),
            'Bloom Security published research on 15 December on skill rotsquatting, which The Hacker News covered on 17 December. Agent skills often tell an agent to install a package, clone a repo or fetch a URL. If that name has lapsed, an attacker can register it. Bloom flagged 11,830 references in agent skills and 276 in instruction files.',
            font_size=14, color=GREY_LIGHT)
add_date_tag(slide, Inches(0.8), Inches(4.95), '15 DECEMBER 2026  ·  BLOOM SECURITY')
add_takeaway(slide, Inches(0.8), Inches(5.4), Inches(7.5),
             'A skill that passed a marketplace scan can still point at a name nobody owns today. Audit the skills and instruction files your agents load, and pin every install to an exact version or commit. Prefer a private registry for anything an agent installs unattended.',
             height=Inches(1.55))
add_stat_cards(slide, [('11,830', 'Flagged references in agent skills'), ('276', 'Flagged references in instruction files'), ('~200,000', "Downloads of Bloom's proof-of-concept packages")])
add_footer(slide, 10)



# ============================================================
# SLIDE 11/16: Action of the Week
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_tag(slide, Inches(0.8), Inches(0.6), "ACTION OF THE WEEK")
add_textbox(slide, Inches(0.8), Inches(1.1), Inches(10), Inches(1.0),
            "Audit What Your Agent Skills Install", font_size=38, color=WHITE, bold=True)
add_accent_line(slide, Inches(0.8), Inches(2.2))
add_textbox(slide, Inches(0.8), Inches(2.5), Inches(9.5), Inches(0.9),
            "The highest-leverage thing you can do before next Wednesday. "
            "Twenty minutes, measurable risk reduction, proof you heard Signal 05.",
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
     "Find every agent skill and instruction file your agents load: .claude/, .cursor/, AGENTS.md, CLAUDE.md"),
    ("02", "Find",
     "Search each for install, pip, npm, git clone, curl and wget lines that name a package, repo or URL."),
    ("03", "Check",
     "Look up every name. If it does not exist, or you do not control it, someone else can claim it."),
    ("04", "Pin",
     "Pin to an exact version or commit, or mirror it in a private registry you own."),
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
             "Bloom found that skills and instruction files reference install names that nobody "
             "owns. An agent running unattended will fetch whatever that name resolves to today. "
             "One lapsed name is enough, so check yours before an attacker does.",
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
        "heading": "Run an open model locally",
        "bullets": [
            "Download the quantised Muse Glimmer 1.5 weights from Meta",
            "Run them with llama.cpp on a Mac or a PC with a single GPU",
            "Ask it to summarise one document you would not paste into a cloud tool",
        ],
        "goal": "Goal: see what open weights can do on your own machine",
    },
    {
        "label": "TIER 2, OPERATOR",
        "heading": "Cost your top task on Helium",
        "bullets": [
            "Pick your highest-volume AI task from last month",
            "Estimate tokens, then price it at $1.50 input and $7.50 output per million",
            "Compare against your current model. If it is over 20% cheaper, test quality this week.",
        ],
        "goal": "Goal: know if cost per task changes your default model",
    },
    {
        "label": "TIER 3, BUILDER",
        "heading": "Pin every agent install",
        "bullets": [
            "List each package, repo and URL your skills and instruction files install",
            "Confirm you control each name, then pin an exact version or commit",
            "Route unattended installs through a private registry or mirror",
        ],
        "goal": "Goal: no agent runs code from a name you do not own",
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
# SLIDE 16/16: See You at Edition 38
# ============================================================
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, Inches(0), Inches(3.45), width=Inches(13.333), thickness=Pt(3))
add_textbox(slide, Inches(1.0), Inches(0.9), Inches(11), Inches(1.1),
            "See You at Edition 38", font_size=52, color=WHITE, bold=True)
add_textbox(slide, Inches(1.0), Inches(2.0), Inches(11), Inches(0.7),
            "Bali Start-ups & Tech Community  /  How I AI",
            font_size=22, color=GREY_LIGHT)
add_textbox(slide, Inches(1.0), Inches(3.75), Inches(11), Inches(0.5),
            "Next Wednesday   ·   Edition 38   ·   30 December 2026",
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
output_path = "/home/user/bstc-website/public/how-i-ai-edition-37.pptx"
prs.save(output_path)
print(f"Saved to {output_path}")
