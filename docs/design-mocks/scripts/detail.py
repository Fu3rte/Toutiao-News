#!/usr/bin/env python3
"""Toutiao News — Article detail page (详情页)."""
import sys, os
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, _HERE)
from common import *

def render(img_path):
    img = new_canvas()
    draw = ImageDraw.Draw(img)

    # ═══ Translucent header overlay on cover ═══
    # Cover image full-bleed at top
    for yy in range(0, 240):
        p = yy / 240
        draw.line([(0, yy), (W, yy)], fill=f"#{int(p*40):02x}{int(p*50+40):02x}{int(40+p*60):02x}")

    # back + share icons
    draw.rounded_rectangle([12, 38, 44, 70], radius=16, fill="#00000066")
    draw.text((20, 43), "<", fill=WHITE, font=font_title)
    draw.rounded_rectangle([W-90, 38, W-12, 70], radius=16, fill="#00000066")
    draw.text((W-75, 43), "...", fill=WHITE, font=font_title)

    # ═══ Author bar ═══
    ay = 252
    draw.rectangle([0, ay, W, H], fill=WHITE, outline=None)
    draw.rounded_rectangle([16, ay+12, 16+40, ay+52], radius=20, fill=BRAND)
    draw.text((26, ay+22), "科", fill=WHITE, font=font_body)
    draw.text((65, ay+14), "科技日报", fill=INK, font=font_body)
    draw.text((65, ay+34), "3小时前 · 1.2万阅读", fill=FAINT, font=font_meta)
    # follow button
    draw.rounded_rectangle([W-90, ay+14, W-20, ay+44], radius=18, outline=BRAND, width=2)
    draw.text((W-76, ay+19), "关注", fill=BRAND, font=font_meta)

    # ═══ Article title ═══
    ty = ay + 68
    draw.text((16, ty), "苹果发布 iOS 26 重磅更新", fill=INK, font=font_title)
    draw.text((16, ty+30), "这些功能值得每一个iPhone用户升级体验", fill=INK, font=font_title)

    # ═══ Article body ═══
    ty += 72
    article_paragraphs = [
        "在今天的WWDC大会上，苹果公司正式发布了iOS 26版本，这是继iOS 18以来最大的一次系统更新。新版本带来了多项令人兴奋的功能升级，包括全新设计的界面、更智能的Siri、以及革命性的AI能力整合。",
        "首先映入眼帘的是全新的界面设计。苹果表示这是自iOS 7以来最彻底的一次视觉革新，采用了大量的半透明毛玻璃效果和更加现代化的图标样式，让整个系统看起来更加精致统一。",
        "Siri 的真正智能化是本次更新的重头戏。基于 Apple Intelligence 框架，Siri 现在能够理解更加复杂的自然语言指令，并且可以在多个应用之间无缝协作完成任务。用户现在可以直接通过 Siri 编辑照片、发送邮件、创建备忘录等等。",
        "此外，iOS 26 还加强了隐私保护。所有 AI 相关的计算都在设备端完成，用户的个人信息永远不会离开自己的设备。苹果强调，隐私是基本人权，人工智能的发展绝不能以牺牲隐私为代价。",
    ]
    for para in article_paragraphs:
        # simulate wrapped text — simple char-break
        line = ""
        for ch in para:
            test = line + ch
            if tlen(test, font_body) > W - 50:
                draw.text((16, ty), line, fill=BODY, font=font_body)
                ty += 22
                line = ch
            else:
                line = test
        if line:
            draw.text((16, ty), line, fill=BODY, font=font_body)
            ty += 22
        ty += 8

    # ═══ Recommended read ═══
    ty += 10
    draw.text((16, ty), "猜你喜欢", fill=INK, font=font_tab_on)
    ty += 30
    # horizontal scroll suggestion cards
    card_w = 155
    suggestions = [
        ("科技", "SpaceX星舰第十次试飞成功"),
        ("财经", "美联储暗示今年可能降息"),
        ("体育", "阿根廷队世预赛再胜一场"),
    ]
    for i, (tag, title) in enumerate(suggestions):
        cx = 14 + i * (card_w + 10)
        card(draw, [cx, ty, cx+card_w, ty+130], radius=10, shadow=False)
        # img placeholder
        for yy in range(ty+8, ty+80):
            p = (yy - ty - 8) / 72
            draw.line([(cx+8, yy), cx+card_w-8, yy], fill=f"#{int(0+p*40):02x}{int(100+p*50):02x}{int(180+p*50):02x}")
        draw.rounded_rectangle([cx+8, ty+8, cx+card_w-8, ty+80], radius=6)
        draw.rounded_rectangle([cx+12, ty+12, cx+36, ty+28], radius=4, fill=BRAND)
        draw.text((cx+15, cy+13 if False else ty+14), tag, fill=WHITE, font=font_label)
        draw.text((cx+12, ty+88), title[:10]+"..", fill=INK, font=font_meta)
        draw.text((cx+12, ty+105), "1.2万阅读", fill=FAINT, font=font_label)

    ty += 145

    # ═══ Comment preview ═══
    draw.line([(16, ty), (W-16, ty)], fill=DIVIDER, width=1)
    ty += 12
    draw.text((16, ty), "热门评论 (856)", fill=INK, font=font_tab_on)
    ty += 28
    # single comment
    draw.rounded_rectangle([16, ty, 16+28, ty+28], radius=14, fill=BRAND_LIGHT)
    draw.text((23, ty+6), "张", fill=BRAND, font=font_meta)
    ty2 = ty + 32
    draw.text((52, ty+3), "科技小王子", fill=INK, font=font_meta)
    draw.text((52, ty+19), "这个功能确实很实用，期待正式版推送！", fill=BODY, font=font_meta)
    draw.text((W-80, ty+3), "3小时前", fill=FAINT, font=font_label)
    draw.text((W-40, ty+3), "👍 238", fill=MUTED, font=font_label)

    ty += 52
    draw.text((W//2-50, ty), "查看更多评论 >", fill=BRAND, font=font_meta)
    ty += 30

    # ═══ Comment favorites bar ═══
    draw.line([(0, ty), (W, ty)], fill=DIVIDER, width=1)
    ty += 1
    draw.rectangle([0, ty, W, ty+54], fill=WHITE)
    # input
    draw.rounded_rectangle([16, ty+10, W-200, ty+42], radius=18, outline=DIVIDER, width=1)
    draw.text((30, ty+17), "说两句..", fill=FAINT, font=font_meta)
    # action icons
    actions = [(BRAND, "♥", "88"), (FAINT, "☆", "收藏"), (FAINT, "↗", "分享")]
    ax = W - 190
    for c, ico, cnt in actions:
        draw.text((ax, ty+15), ico, fill=c, font=font_tab)
        ax += 28
        draw.text((ax, ty+15), cnt, fill=c, font=font_meta)
        ax += 45

    os.makedirs(os.path.dirname(img_path) or ".", exist_ok=True)
    img.save(img_path, "PNG")
    print(f"Saved {img_path}")

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "detail.png")
    render(out)
