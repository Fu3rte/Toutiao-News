#!/usr/bin/env python3
"""Toutiao News — Collections page (收藏页)."""
import sys, os
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, _HERE)
from common import *

def render(img_path):
    img = new_canvas()
    draw = ImageDraw.Draw(img)

    # ═══ Header ═══
    draw.rectangle([0, 0, W, 90], fill=WHITE)
    draw.text((16, 40), "< 返回", fill=INK, font=font_tab)
    draw.text((W//2-25, 40), "我的收藏", fill=INK, font=font_title)
    draw.text((W-70, 40), "管理", fill=BRAND, font=font_tab)
    draw.rectangle([0, 89, W, 90], fill=DIVIDER)

    # ═══ Folder tabs ═══
    fy = 100
    tabs = [("全部", True), ("技术好文", False), ("热点追踪"), ("深度汇总"), ("待阅读")]
    fx = 12
    for label, *rest in tabs:
        active = rest[0] if rest else False
        color = BRAND if active else BODY
        font = font_tab_on if active else font_tab
        w = tlen(label, font) + 18
        if active:
            draw.rounded_rectangle([fx-2, fy, fx+w, fy+32], radius=16, fill=BRAND_LIGHT)
        draw.text((fx+7, fy+8), label, fill=color, font=font)
        fx += w + 6
    draw.rectangle([0, fy+42, W, fy+43], fill=DIVIDER)

    # ── Collection items ──
    cy = fy + 55

    # item 1: compact card
    card(draw, [10, cy, W-10, cy+105], radius=10)
    draw.text((22, cy+10), trunc("多地发布高温红色预警 最高气温可达40度以上", font_body, W-165), fill=INK, font=font_body)
    # thumbnail placeholder (navy)
    tx = W-128
    for yy in range(cy+10, cy+95):
        p = (yy - cy - 10) / 85
        draw.line([(tx, yy), (tx+100, yy)], fill=f"#{int(30+p*30):02x}{int(41+p*40):02x}{int(59+p*40):02x}")
    draw.rounded_rectangle([tx, cy+10, tx+100, cy+95], radius=6)
    draw.text((22, cy+80), "中国气象局 · 3小时前", fill=MUTED, font=font_meta)
    # bookmark active icon
    draw.text((W-55, cy+82), "★", fill=BRAND, font=font_body)

    cy += 117

    # item 2: two-line text
    card(draw, [10, cy, W-10, cy+118], radius=10)
    draw.text((22, cy+10), trunc("苹果发布iOS 26重磅更新，亮点多得数不过来", font_body, W-50), fill=INK, font=font_body)
    draw.text((22, cy+36), trunc("科技日报 · 本文介绍了苹果在WWDC大会上发布的最新 iOS ..", font_meta, W-50), fill=MUTED, font=font_meta)
    draw.text((22, cy+82), "科技日报 · 技术好文收藏夹 · 856评论 · 2天前", fill=FAINT, font=font_meta)
    draw.text((W-55, cy+84), "★", fill=BRAND, font=font_body)

    cy += 130

    # item 3: text only (saved online article)
    card(draw, [10, cy, W-10, cy+100], radius=10)
    draw.text((22, cy+10), trunc("国务院印发《人工智能+行动意见》明确六大领域重点方向", font_body, W-50), fill=INK, font=font_body)
    draw.text((22, cy+36), trunc("国家发改委会同有关部门制定的人工智能发展行动计划..", font_meta, W-50), fill=MUTED, font=font_meta)
    draw.text((22, cy+78), "新华社 · 3天前", fill=FAINT, font=font_meta)
    draw.text((W-55, cy+78), "★", fill=BRAND, font=font_body)

    cy += 112

    # item 4: long image-card
    card(draw, [10, cy, W-10, cy+175], radius=10)
    draw.text((22, cy+8), "深度解读 | 马斯克的星链计划对中国航天意味着什么", fill=INK, font=font_body)
    # huge image area
    for yy in range(cy+42, cy+140):
        p = (yy - cy - 42) / 98
        draw.line([(22, yy), (W-22, yy)], fill=f"#{int(p*50):02x}{int(60+p*30):02x}{int(80+p*40):02x}")
    draw.rounded_rectangle([22, cy+42, W-22, cy+140], radius=6)
    draw.text((22, cy+152), "航天爱好者 · 热点追踪收藏夹 · 1天前", fill=FAINT, font=font_meta)
    draw.text((W-55, cy+152), "★", fill=BRAND, font=font_body)

    # ═══ Add FAB ═══
    draw.ellipse([W-62, H-150, W-18, H-106], fill=BRAND)
    draw.text((W-47, H-135), "+", fill=WHITE, font=font_title)

    # ═══ Bottom nav ═══
    tby = H - 82
    card(draw, [14, tby, W-14, H-4], radius=26, fill="#FFFFFFDD")
    labels = ["首页", "发现", "收藏", "我的"]
    active_idx = 2
    slots = len(labels)
    slot_w = (W - 28) / slots
    for i, label in enumerate(labels):
        cx = 14 + slot_w * (i + 0.5)
        active = i == active_idx
        c = BRAND if active else FAINT
        if active:
            draw.rounded_rectangle([14 + i * slot_w + 6, tby+4, 14 + (i+1) * slot_w - 6, tby+28], radius=12, fill=BRAND_LIGHT)
        draw.rectangle([cx-6, tby+30, cx+6, tby+42], fill=c)
        draw.text((cx-12, tby+46), label, fill=c, font=font_label)
    draw.rounded_rectangle([W//2-50, H-10, W//2+50, H-7], radius=2, fill=FAINT)

    os.makedirs(os.path.dirname(img_path) or ".", exist_ok=True)
    img.save(img_path, "PNG")
    print(f"Saved {img_path}")

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "collections.png")
    render(out)
