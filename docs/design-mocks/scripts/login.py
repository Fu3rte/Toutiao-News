#!/usr/bin/env python3
"""Toutiao News — Login page."""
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
    draw.text((W//2-25, 40), "账号登录", fill=INK, font=font_title)
    draw.rectangle([0, 89, W, 90], fill=DIVIDER)

    # ═══ Logo block ═══
    cy = 140
    draw.ellipse([W//2-38, cy, W//2+38, cy+76], fill=BRAND)
    draw.text((W//2-9, cy+24), "T", fill=WHITE, font=font_logo)
    draw.text((W//2-75, cy+95), "欢迎回来，请登录您的账号", fill=INK, font=font_body)

    # ═══ Username input ═══
    iy = 305
    draw.text((40, iy), "手机号码 / 邮箱", fill=INK, font=font_body)
    iy += 26
    draw.rounded_rectangle([40, iy, W-40, iy+46], radius=10, outline=DIVIDER, width=1)
    draw.text((55, iy+13), "请输入手机号或邮箱", fill=FAINT, font=font_tab)
    # verification code login link
    draw.text((W-135, iy+14), "验证码登录", fill=BRAND, font=font_meta)

    # ═══ Password input ═══
    iy += 72
    draw.text((40, iy), "登录密码", fill=INK, font=font_body)
    iy += 26
    draw.rounded_rectangle([40, iy, W-40, iy+46], radius=10, outline=DIVIDER, width=1)
    draw.text((55, iy+13), "请输入密码", fill=FAINT, font=font_tab)
    # show/hide eye
    draw.text((W-90, iy+14), "显示", fill=FAINT, font=font_meta)
    # forgot
    draw.text((W-110, iy+52), "忘记密码？", fill=BRAND, font=font_meta)

    # ═══ Primary login button ═══
    iy += 118
    draw.rounded_rectangle([40, iy, W-40, iy+50], radius=25, fill=BRAND)
    draw.text((W//2-20, iy+14), "登 录", fill=WHITE, font=font_title)

    # ═══ SMS login ═══
    iy += 68
    draw.rounded_rectangle([40, iy, W-40, iy+46], radius=23, outline=BRAND, width=1)
    draw.text((W//2-50, iy+13), "短信验证码登录", fill=BRAND, font=font_body)

    # ═══ Social login ═══
    iy += 85
    draw.text((W//2-42, iy), "其他登录方式", fill=FAINT, font=font_meta)
    draw.line([(40, iy+8), (W//2-72, iy+8)], fill=DIVIDER, width=1)
    draw.line([(W//2+72, iy+8), (W-40, iy+8)], fill=DIVIDER, width=1)

    iy += 45
    socials = [("#1AAD19", "微信"), ("#E6162D", "微博"), ("#12B7F5", "QQ")]
    for i, (c, label) in enumerate(socials):
        ix = 80 + i * 80
        draw.ellipse([ix-24, iy, ix+24, iy+48], outline=c, width=2)
        draw.text((ix-14, iy+52), label, fill=c, font=font_label)

    # ═══ Register link ═══
    iy += 105
    draw.text((W//2-75, iy), "还没有账号？", fill=MUTED, font=font_body)
    draw.text((W//2+15, iy), "立即注册", fill=BRAND, font=font_body)

    # ═══ TOS ═══
    draw.text((W//2-105, H-55), "登录即表示同意《用户协议》和《隐私政策》", fill=FAINT, font=font_meta)

    os.makedirs(os.path.dirname(img_path) or ".", exist_ok=True)
    img.save(img_path, "PNG")
    print(f"Saved {img_path}")

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "login.png")
    render(out)
