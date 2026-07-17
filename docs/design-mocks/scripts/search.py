#!/usr/bin/env python3
"""Toutiao News — Search page (搜索页)."""
import sys, os
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, _HERE)
from common import *

def render(img_path):
    img = new_canvas()
    draw = ImageDraw.Draw(img)

    # ═══ Search header ═══
    draw.rectangle([0, 0, W, 92], fill=WHITE)
    # back arrow
    draw.text((8, 36), "<", fill=INK, font=font_title)
    # search input
    sx = 42
    draw.rounded_rectangle([sx, 30, W-55, 68], radius=20, outline=DIVIDER, width=1)
    draw.text((sx+16, 40), "人工智能最新", fill=INK, font=font_body)
    # cancel button / voice icon
    draw.rounded_rectangle([W-48, 32, W-14, 66], radius=16, fill=BRAND_LIGHT)
    draw.text((W-38, 40), "🎤", fill=WHITE, font=font_label)
    # right action: cancel
    draw.text((W-70, 40), "取消", fill=BRAND, font=font_meta)

    draw.rectangle([0, 91, W, 92], fill=DIVIDER)

    # ═══ Suggest dropdown ═══
    sy = 92
    suggestions = ["人工智能最新突破", "人工智能应用场景", "人工智能伦理", "人工智能芯片"]
    draw.rectangle([0, sy, W, sy + len(suggestions) * 38 + 12], fill=WHITE)
    for i, s in enumerate(suggestions):
        iy = sy + 8 + i * 38
        draw.text((18, iy+8), "🔍", fill=FAINT, font=font_meta)
        draw.text((44, iy+6), s, fill=INK, font=font_body)
        draw.rounded_rectangle([W-80, iy+6, W-22, iy+28], radius=12, outline=DIVIDER, width=1)
        draw.text((W-72, iy+9), "搜索", fill=BRAND, font=font_meta)

    # ═══ Search category chips ═══
    cy = sy + len(suggestions) * 38 + 18
    draw.rectangle([0, sy + len(suggestions) * 38 + 14, W, cy-1], fill=BG)
    chips = [("AI", True), ("iPhone"), ("华为"), ("电动车"), ("房产"), ("教育")]
    cx = 14
    for c in chips:
        label = c[0]
        active = c[1] if len(c) > 1 else False
        w = tlen(label, font_meta) + 20
        if active:
            draw.rounded_rectangle([cx, cy, cx+w, cy+30], radius=15, fill=BRAND)
        else:
            draw.rounded_rectangle([cx, cy, cx+w, cy+30], radius=15, outline=DIVIDER, width=1)
        draw.text((cx+10, cy+7), label, fill=WHITE if active else BODY, font=font_meta)
        cx += w + 8

    # ═══ Results list header ═══
    cy += 50
    draw.text((16, cy), "找到 56 条相关结果", fill=MUTED, font=font_meta)
    draw.text((W-80, cy), "最新 ↓", fill=BRAND, font=font_meta)
    cy += 30

    # ═══ Search result items ──
    def result_item(cy, title, desc, source, time_ago, has_image=True):
        card(draw, [10, cy, W-10, cy+105], radius=10)
        draw.text((22, cy+10), trunc(title, font_body, W-165 if has_image else W-50), fill=INK, font=font_body)
        draw.text((22, cy+34), trunc(desc, font_meta, W-165 if has_image else W-50), fill=MUTED, font=font_meta)
        if has_image:
            tx = W-128
            for yy in range(cy+10, cy+95):
                p = (yy - cy - 10) / 85
                draw.line([(tx, yy), (tx+100, yy)], fill=f"#{int(0+p*40):02x}{int(123-p*30):02x}{int(255-p*20):02x}")
            draw.rounded_rectangle([tx, cy+10, tx+100, cy+95], radius=6)
            draw.text((22, cy+80), f"{source}  {time_ago}  88评论", fill=FAINT, font=font_meta)
        else:
            draw.text((22, cy+80), f"{source}  {time_ago}  88评论", fill=FAINT, font=font_meta)
        return cy + 117

    cy = result_item(cy, "人工智能最新突破：大模型技术迎来革命性进展",
        "国内多家科技巨头相继发布新一代大模型产品..", "科技日报", "1小时前")
    cy = result_item(cy, "人工智能在医疗领域的应用正在快速扩展",
        "从辅助诊断到药物研发，AI正在全面重塑医疗行业..", "健康时报", "3小时前")
    cy = result_item(cy, "专家热议：人工智能将如何改变教育行业",
        "近日一场关于AI与教育的圆桌论坛在京举行..", "教育周刊", "6小时前")
    cy = result_item(cy, "美国拟限制高端AI芯片出口引发全球关注",
        "分析认为这将加速国产AI芯片的研发进程..", "国际观察", "12小时前")

    cy += 10
    draw.text((W//2-50, cy), "没有更多了", fill=FAINT, font=font_meta)

    os.makedirs(os.path.dirname(img_path) or ".", exist_ok=True)
    img.save(img_path, "PNG")
    print(f"Saved {img_path}")

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "search.png")
    render(out)
