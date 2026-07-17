#!/usr/bin/env python3
"""Toutiao News mobile UI v2 — blue #007bff + Chinese fonts."""

from PIL import Image, ImageDraw, ImageFont
import os

W, H = 390, 844
BG_PAGE = "#F8FAFC"
img = Image.new("RGB", (W, H), BG_PAGE)
draw = ImageDraw.Draw(img)

# ── Fonts: Windows fonts via WSL path ──
WIN = "/mnt/c/Windows/Fonts"

def load_font(size, bold=False):
    candidates = [
        f"{WIN}/msyhbd.ttc" if bold else f"{WIN}/msyh.ttc",
        f"{WIN}/NotoSansSC-VF.ttf",
        f"{WIN}/simsun.ttc",
        f"{WIN}/NotoSerifSC-VF.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    try:
        return ImageFont.truetype(f"{WIN}/arial.ttf", size)
    except Exception:
        return ImageFont.load_default()

font_logo   = load_font(18, bold=True)
font_tab_on = load_font(15, bold=True)
font_tab    = load_font(15)
font_title  = load_font(16, bold=True)
font_title_s= load_font(15, bold=True)
font_body   = load_font(15)
font_meta   = load_font(11)
font_label  = load_font(10)

# ── Colors — blue brand ──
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

def card(xy, fill=WHITE, radius=12):
    x0, y0, x1, y1 = xy
    draw.rounded_rectangle([x0+2, y0+5, x1+2, y1+5], radius=radius, fill=SHADOW)
    draw.rounded_rectangle(xy, radius=radius, fill=fill)

def trunc(text, font, max_w):
    if draw.textlength(text, font=font) <= max_w:
        return text
    while text and draw.textlength(text + "..", font=font) > max_w:
        text = text[:-1]
    return text + ".."

# ═══ 1. Status bar ═══
draw.rectangle([0, 0, W, 28], fill=WHITE)
draw.text((10, 7), "9:41", fill=INK, font=font_meta)
for i in range(4):
    draw.rectangle([W-62+i*5, 14-i*2, W-59+i*5, 19], fill=INK)
draw.rectangle([W-52, 10, W-18, 19], outline=INK, width=1)
draw.rectangle([W-50, 12, W-22, 17], fill=INK)
draw.rectangle([W-18, 13, W-16, 16], fill=INK)

# ═══ 2. Header — blue ═══
hy = 28
draw.rectangle([0, hy, W, hy+52], fill=BRAND)
draw.ellipse([16, hy+14, 34, hy+32], fill=WHITE)
draw.text((38, hy+13), "头条新闻", fill=WHITE, font=font_logo)
# search icon
draw.ellipse([W-92, hy+12, W-64, hy+40], outline=WHITE, width=2)
draw.line([W-67, hy+37, W-59, hy+45], fill=WHITE, width=2)
# avatar
draw.ellipse([W-48, hy+12, W-24, hy+40], fill=WHITE+"80")

# ═══ 3. Channel tabs ═══
ty = hy + 52
tab_h = 42
draw.rectangle([0, ty, W, ty+tab_h], fill=WHITE)
tabs = ["推荐", "热点", "视频", "科技", "体育", "财经", "娱乐", "国际"]
tw = 54
for i, t in enumerate(tabs):
    tx = 10 + i * tw
    c = BRAND if i == 0 else BODY
    f = font_tab_on if i == 0 else font_tab
    draw.text((tx, ty+12), t, fill=c, font=f)
    if i == 0:
        w = draw.textlength(t, font=f)
        draw.rounded_rectangle([tx+2, ty+tab_h-5, tx+w-2, ty+tab_h-3], radius=1, fill=BRAND)
draw.rectangle([0, ty+tab_h, W, ty+tab_h+1], fill=DIVIDER)

# ═══ 4. Pinned card ═══
cy = ty + tab_h + 6
card([10, cy, W-10, cy+68], radius=10)
draw.text((22, cy+8), trunc("多地发布高温红色预警 最高气温可达40度以上", font_title, W-50), fill=INK, font=font_title)
draw.text((22, cy+34), "中国气象局  12评论  3分钟前", fill=MUTED, font=font_meta)
draw.rounded_rectangle([22, cy+50, 48, cy+65], radius=3, fill=BRAND)
draw.text((26, cy+51), "置顶", fill=WHITE, font=font_label)

# ═══ 5. Large image card ═══
cy += 78
card([10, cy, W-10, cy+215], radius=12)
for yy in range(cy+8, cy+148):
    p = (yy - cy - 8) / 140
    draw.line([(18, yy), (W-18, yy)], fill=f"#{int(p*40):02x}{int(123-p*30):02x}{int(255-p*20):02x}")
draw.rounded_rectangle([18, cy+8, W-18, cy+148], radius=8)
draw.rounded_rectangle([28, cy+16, 68, cy+33], radius=4, fill=BRAND)
draw.text((34, cy+17), "国际", fill=WHITE, font=font_label)
draw.text((18, cy+158), trunc("俄乌局势最新进展：双方就停火谈判释放不同信号", font_title_s, W-40), fill=INK, font=font_title_s)
draw.text((18, cy+185), "央视新闻  1.2万评论  1小时前", fill=MUTED, font=font_meta)

# ═══ 6. Left-text-right-image card ═══
cy += 226
card([10, cy, W-10, cy+110], radius=10)
draw.text((20, cy+10), trunc("苹果发布iOS 26重磅更新，这些亮点值得升级体验", font_body, W-160), fill=INK, font=font_body)
draw.text((20, cy+56), "科技日报  856评论  2小时前", fill=MUTED, font=font_meta)
tx = W-128
draw.rounded_rectangle([tx, cy+10, tx+100, cy+98], radius=6, outline=DIVIDER)
for yy in range(cy+10, cy+98):
    draw.line([(tx, yy), (tx+100, yy)], fill=f"#{int(50+(yy-cy-10)/88*30):02x}{int(100+(yy-cy-10)/88*40):02x}ff")

# ═══ 7. Text-only card ═══
cy += 122
card([10, cy, W-10, cy+76], radius=10)
draw.text((20, cy+8), trunc("国务院印发人工智能行动意见 明确六大领域重点方向", font_body, W-40), fill=INK, font=font_body)
draw.text((20, cy+32), "新华社  2341评论  3小时前", fill=MUTED, font=font_meta)
draw.rounded_rectangle([20, cy+52, 52, cy+70], radius=3, fill=BRAND_LIGHT)
draw.text((24, cy+53), "科技", fill=BRAND_DARK, font=font_label)

# ═══ 8. Three-image gallery card ═══
cy += 86
card([10, cy, W-10, cy+198], radius=10)
draw.text((18, cy+8), "明星红毯造型盘点：这几位赢得很大", fill=INK, font=font_body)
iy = cy + 40
iw = (W - 48) // 3
palettes = [("#007BFF", "#0056B3"), ("#00B894", "#009B7D"), ("#E17055", "#C0392B")]
for i, (c1, c2) in enumerate(palettes):
    ix = 16 + i * (iw + 8)
    for yy in range(iy, iy + 105):
        draw.line([(ix, yy), (ix+iw-2, yy)], fill=c1 if (yy-iy) < 52 else c2)
    draw.rounded_rectangle([ix, iy, ix+iw-2, iy+105], radius=6)

draw.text((18, cy+155), "娱乐  5623评论  5小时前", fill=MUTED, font=font_meta)

# ═══ 9. Bottom floating tab bar ═══
tby = H - 82
card([14, tby, W-14, H-4], radius=26, fill="#FFFFFFDD")
item_labels = ["首页", "发现", "收藏", "我的"]
n = len(item_labels)
slot_w = (W - 28) / n
for i, label in enumerate(item_labels):
    active = i == 0
    c = BRAND if active else FAINT
    if active:
        px = 14 + i * slot_w + 6
        draw.rounded_rectangle([px, tby+4, px+slot_w-12, tby+28], radius=12, fill=BRAND_LIGHT)
    cx = 14 + slot_w * (i + 0.5)
    # simple icon placeholders
    draw.rectangle([cx-6, tby+30, cx+6, tby+42], fill=c)
    draw.text((cx-12, tby+46), label, fill=c, font=font_label)

draw.rounded_rectangle([W//2-50, H-10, W//2+50, H-7], radius=2, fill=FAINT)

# ═══ Save ═══
script_dir = os.path.dirname(os.path.abspath(__file__))
out = "/mnt/d/CODE/agent/py-langchain-projects/Toutiao-News/frontend/toutiao-v2.png"
img.save(out, "PNG")
print(f"Saved {out}  size={img.size}")
