"""Shared render utilities for Toutiao News mobile pages v2 (blue brand)."""
from PIL import Image, ImageDraw, ImageFont
import os

# ── Canvas ──
W, H = 390, 844
BG = "#F8FAFC"

# ── Colors ──
BRAND       = "#007BFF"
BRAND_DARK  = "#0069D9"
BRAND_LIGHT = "#E8F0FE"
WHITE       = "#FFFFFF"
INK         = "#1E293B"
BODY        = "#334155"
MUTED       = "#64748B"
FAINT       = "#94A3B8"
DIVIDER     = "#E2E8F0"
SHADOW      = "#E2E8F8"

# ── Fonts ──
_WIN = "/mnt/c/Windows/Fonts"
def _font(size, bold=False):
    for p in [
        f"{_WIN}/msyhbd.ttc" if bold else f"{_WIN}/msyh.ttc",
        f"{_WIN}/NotoSansSC-VF.ttf",
        f"{_WIN}/simsun.ttc",
        f"{_WIN}/arial.ttf",
    ]:
        if os.path.exists(p):
            try: return ImageFont.truetype(p, size)
            except Exception: pass
    return ImageFont.load_default()

font_logo   = _font(18, True)
font_title  = _font(16, True)
font_tab_on = _font(15, True)
font_tab    = _font(15)
font_body   = _font(15)
font_meta   = _font(11)
font_label  = _font(10)

# module-level dummy draw & font for text length measurement
_dummy = ImageDraw.Draw(Image.new("RGB", (1, 1)))
def tlen(text, font):
    return _dummy.textlength(text, font=font)

def new_canvas():
    return Image.new("RGB", (W, H), BG)

def card(draw, xy, fill=WHITE, radius=12, outline=None, width=0, shadow=True):
    x0, y0, x1, y1 = xy
    if shadow and fill == WHITE:
        draw.rounded_rectangle([x0+2, y0+5, x1+2, y1+5], radius=radius, fill=SHADOW)
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)

def trunc(text, font, max_w):
    """Truncate text to fit max_w, appending '..'"""
    if tlen(text, font) <= max_w:
        return text
    while text and tlen(text + "..", font) > max_w:
        text = text[:-1]
    return text + ".."
