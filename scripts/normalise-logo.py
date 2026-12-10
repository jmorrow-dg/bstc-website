#!/usr/bin/env python3
"""Turn a downloaded site icon into a square PNG for a perk card.

Reads the input bytes (png, jpeg, webp, gif, ico, or svg) and writes a
192px PNG. Light marks on a transparent ground are set on the site navy
so they stay visible on a white card. Exits 2 when the file is not a
usable logo (blank, tiny, or a wide banner).
"""

import sys
from io import BytesIO

import cairosvg
from PIL import Image, ImageStat

OUT = 192
NAVY = (0x13, 0x21, 0x3C, 255)
WHITE = (255, 255, 255, 255)


def load(path: str) -> Image.Image:
    data = open(path, "rb").read()
    head = data.lstrip()[:800].lower()
    looks_svg = head.startswith(b"<svg") or head.startswith(b"<?xml") or head.startswith(b"<svg") or (
        b"<svg" in head and not head.startswith((b"\x89png", b"\xff\xd8", b"gif8", b"riff"))
    )
    if head.startswith(b"<!doctype") or head.startswith(b"<html") or head.startswith(b"<head"):
        sys.exit(2)
    if looks_svg:
        png = cairosvg.svg2png(bytestring=data, output_width=OUT)
        im = Image.open(BytesIO(png))
    else:
        im = Image.open(BytesIO(data))
        # ICO stores several sizes. Pick the largest before the pixels load.
        sizes = im.info.get("sizes") if im.format == "ICO" else None
        if sizes:
            im.size = max(sizes)
    if getattr(im, "is_animated", False):
        im.seek(0)
    im.load()
    return im.convert("RGBA")


def foreground_bbox(im: Image.Image):
    """Box around the mark, ignoring transparent and near-white padding.

    A coloured tile (black, pink, brand colour) is kept, because that ground
    is part of the icon. Only empty white margin is trimmed, so a small mark
    in a big white favicon still fills the card.
    """
    w, h = im.size
    px = im.load()
    minx, miny, maxx, maxy = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a <= 20 or (r >= 236 and g >= 236 and b >= 236):
                continue
            if x < minx:
                minx = x
            if y < miny:
                miny = y
            if x > maxx:
                maxx = x
            if y > maxy:
                maxy = y
    if maxx < 0:
        return None
    return (minx, miny, maxx + 1, maxy + 1)


def light_ratio(im: Image.Image) -> float:
    opaque = 0
    light = 0
    data = im.get_flattened_data() if hasattr(im, "get_flattened_data") else im.getdata()
    for r, g, b, a in data:
        if a <= 30:
            continue
        opaque += 1
        if (r + g + b) / 3 > 220:
            light += 1
    if opaque < 8:
        return 1.0
    return light / opaque


def contrast_ok(im: Image.Image) -> bool:
    # A flat silhouette (black on transparent, or one brand colour) has no
    # luminance range until it is placed on a contrasting ground.
    alpha = im.getchannel("A")
    white = Image.new("RGB", im.size, (255, 255, 255))
    black = Image.new("RGB", im.size, (0, 0, 0))
    white.paste(im, mask=alpha)
    black.paste(im, mask=alpha)
    spread = max(
        ImageStat.Stat(white.convert("L")).stddev[0],
        ImageStat.Stat(black.convert("L")).stddev[0],
    )
    return spread > 8


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("usage: normalise-logo.py INPUT OUTPUT")
    im = load(sys.argv[1])
    alpha = im.getchannel("A")
    mask = alpha.point(lambda p: 255 if p > 16 else 0)
    bbox = mask.getbbox()
    if not bbox:
        sys.exit(2)
    im = im.crop(bbox)
    source = im.size
    tight = foreground_bbox(im)
    if tight:
        tw, th = tight[2] - tight[0], tight[3] - tight[1]
        if tw * th < im.width * im.height * 0.72 and max(tw, th) / max(1, min(tw, th)) <= 3.2:
            pad = int(max(tw, th) * 0.08)
            im = im.crop(
                (
                    max(0, tight[0] - pad),
                    max(0, tight[1] - pad),
                    min(im.width, tight[2] + pad),
                    min(im.height, tight[3] + pad),
                )
            )
    if max(im.size) < 24:
        sys.exit(2)
    long_side, short_side = max(im.size), min(im.size)
    if long_side / short_side > 3.2:
        sys.exit(2)
    # A wide, large raster is usually a social banner rather than a mark.
    if long_side > 360 and long_side / short_side > 1.7:
        sys.exit(2)
    if not contrast_ok(im):
        sys.exit(2)
    print(f"{source[0]}x{source[1]}")

    bg = NAVY if light_ratio(im) > 0.62 else WHITE
    # thumbnail() only shrinks. A 32px favicon has to be scaled up so it
    # fills the tile instead of sitting as a speck in the middle.
    longest = max(im.size)
    if longest < OUT:
        scale = OUT / longest
        im = im.resize(
            (max(1, round(im.width * scale)), max(1, round(im.height * scale))),
            Image.Resampling.LANCZOS,
        )
    else:
        im.thumbnail((OUT, OUT), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (OUT, OUT), bg)
    canvas.paste(im, ((OUT - im.width) // 2, (OUT - im.height) // 2), im)
    # Flatten so the file has no surprise transparency on the card.
    flat = Image.new("RGB", (OUT, OUT), bg[:3])
    flat.paste(canvas, mask=canvas.getchannel("A"))
    flat.save(sys.argv[2], "PNG", optimize=True)


if __name__ == "__main__":
    main()
