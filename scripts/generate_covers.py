#!/usr/bin/env python3
"""为每本书生成专属封面图片"""

from PIL import Image, ImageDraw, ImageFont
import os
import math

# 封面尺寸（微信小程序常用）
WIDTH, HEIGHT = 280, 400

# 颜色方案
COLORS = {
    'beginner': {
        'bg': ['#4CAF50', '#81C784'],      # 绿色渐变
        'accent': '#2E7D32',
        'text': '#FFFFFF',
        'label': '入门'
    },
    'intermediate': {
        'bg': ['#FF9800', '#FFB74D'],       # 橙色渐变
        'accent': '#E65100',
        'text': '#FFFFFF',
        'label': '进阶'
    },
    'advanced': {
        'bg': ['#F44336', '#EF5350'],       # 红色渐变
        'accent': '#B71C1C',
        'text': '#FFFFFF',
        'label': '高级'
    },
    'classic': {
        'bg': ['#9C27B0', '#CE93D8'],       # 紫色渐变
        'accent': '#6A1B9A',
        'text': '#FFFFFF',
        'label': '经典'
    }
}

# 书籍信息
BOOKS = [
    # Collins 入门级
    {
        'id': 'inventors',
        'title': 'Amazing\nInventors',
        'subtitle': 'Silvia Tiberio',
        'level': 'beginner',
        'icon': '💡'
    },
    {
        'id': 'aviators',
        'title': 'Amazing\nAviators',
        'subtitle': 'F. H. Cornish',
        'level': 'beginner',
        'icon': '✈️'
    },
    {
        'id': 'explorers',
        'title': 'Amazing\nExplorers',
        'subtitle': 'Anne Collins',
        'level': 'beginner',
        'icon': '🌍'
    },
    {
        'id': 'philanthropists',
        'title': 'Amazing\nPhilanthropists',
        'subtitle': 'Jane Rollason',
        'level': 'beginner',
        'icon': '❤️'
    },
    {
        'id': 'women',
        'title': 'Amazing\nWomen',
        'subtitle': 'Helen Parker',
        'level': 'beginner',
        'icon': '👩'
    },
    # Collins 进阶级
    {
        'id': 'mathematicians',
        'title': 'Amazing\nMathematicians',
        'subtitle': 'Anna Trewin',
        'level': 'intermediate',
        'icon': '🔢'
    },
    {
        'id': 'scientists',
        'title': 'Amazing\nScientists',
        'subtitle': 'Anne Collins',
        'level': 'intermediate',
        'icon': '🔬'
    },
    {
        'id': 'medical',
        'title': 'Amazing\nMedical People',
        'subtitle': 'F. H. Cornish',
        'level': 'intermediate',
        'icon': '🏥'
    },
    {
        'id': 'performers',
        'title': 'Amazing\nPerformers',
        'subtitle': 'Jane Rollason',
        'level': 'intermediate',
        'icon': '🎭'
    },
    {
        'id': 'writers',
        'title': 'Amazing\nWriters',
        'subtitle': 'Anne Collins',
        'level': 'intermediate',
        'icon': '✍️'
    },
    {
        'id': 'architects',
        'title': 'Amazing\nArchitects\n& Artists',
        'subtitle': 'F. H. Cornish',
        'level': 'intermediate',
        'icon': '🎨'
    },
    # Collins 高级
    {
        'id': 'leaders',
        'title': 'Amazing\nLeaders',
        'subtitle': 'Silvia Tiberio',
        'level': 'advanced',
        'icon': '👑'
    },
    {
        'id': 'entrepreneurs',
        'title': 'Amazing\nEntrepreneurs\n& Business People',
        'subtitle': 'Helen Parker',
        'level': 'advanced',
        'icon': '💼'
    },
    # 经典名著
    {
        'id': 'little-prince',
        'title': 'The Little\nPrince',
        'subtitle': 'Antoine de Saint-Exupéry',
        'level': 'classic',
        'icon': '🌟'
    },
    {
        'id': 'charlotte-web',
        'title': "Charlotte's\nWeb",
        'subtitle': 'E.B. White',
        'level': 'classic',
        'icon': '🕷️'
    },
    {
        'id': 'wizard-oz',
        'title': 'The Wonderful\nWizard of Oz',
        'subtitle': 'L. Frank Baum',
        'level': 'classic',
        'icon': '🌈'
    },
    {
        'id': 'alice',
        'title': "Alice's\nAdventures in\nWonderland",
        'subtitle': 'Lewis Carroll',
        'level': 'classic',
        'icon': '🐰'
    }
]


def create_cover(book):
    """生成单本书的封面"""
    colors = COLORS[book['level']]
    
    # 创建渐变背景
    img = Image.new('RGB', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(img)
    
    # 绘制渐变
    for y in range(HEIGHT):
        ratio = y / HEIGHT
        r1, g1, b1 = tuple(int(colors['bg'][0][i:i+2], 16) for i in (1, 3, 5))
        r2, g2, b2 = tuple(int(colors['bg'][1][i:i+2], 16) for i in (1, 3, 5))
        r = int(r1 + (r2 - r1) * ratio)
        g = int(g1 + (g2 - g1) * ratio)
        b = int(b1 + (b2 - b1) * ratio)
        draw.line([(0, y), (WIDTH, y)], fill=(r, g, b))
    
    # 装饰性圆点
    for i in range(20):
        x = int(20 + (i % 5) * 55 + (i // 5) * 30)
        y = int(20 + (i // 5) * 80)
        alpha = int(30 + (i % 7) * 20)
        draw.ellipse([x, y, x+40, y+40], fill=(255, 255, 255, alpha))
    
    # 装饰性线条
    for i in range(3):
        y = 60 + i * 120
        draw.rectangle([0, y, WIDTH, y+2], fill=(255, 255, 255, 20))
    
    # 尝试加载字体
    font_paths = [
        '/System/Library/Fonts/Helvetica.ttc',
        '/System/Library/Fonts/HelveticaNeue.ttc',
        '/System/Library/Fonts/PingFang.ttc',
    ]
    
    title_font = None
    subtitle_font = None
    label_font = None
    icon_font = None
    
    for fp in font_paths:
        if os.path.exists(fp):
            try:
                title_font = ImageFont.truetype(fp, 36)
                subtitle_font = ImageFont.truetype(fp, 18)
                label_font = ImageFont.truetype(fp, 14)
                icon_font = ImageFont.truetype(fp, 48)
                break
            except:
                pass
    
    if not title_font:
        title_font = ImageFont.load_default()
        subtitle_font = ImageFont.load_default()
        label_font = ImageFont.load_default()
        icon_font = ImageFont.load_default()
    
    # 绘制图标
    icon_text = book['icon']
    bbox = draw.textbbox((0, 0), icon_text, font=icon_font)
    icon_w = bbox[2] - bbox[0]
    icon_x = (WIDTH - icon_w) // 2
    draw.text((icon_x, 30), icon_text, fill='#FFFFFF', font=icon_font)
    
    # 绘制标题
    title_text = book['title']
    lines = title_text.split('\n')
    total_h = len(lines) * 44
    start_y = 100
    
    for i, line in enumerate(lines):
        bbox = draw.textbbox((0, 0), line, font=title_font)
        tw = bbox[2] - bbox[0]
        tx = (WIDTH - tw) // 2
        ty = start_y + i * 44
        # 文字阴影
        draw.text((tx+2, ty+2), line, fill=(0, 0, 0, 60), font=title_font)
        draw.text((tx, ty), line, fill='#FFFFFF', font=title_font)
    
    # 绘制分隔线
    line_y = start_y + len(lines) * 44 + 16
    draw.rectangle([60, line_y, WIDTH-60, line_y+2], fill=(255, 255, 255, 120))
    
    # 绘制作者
    bbox = draw.textbbox((0, 0), book['subtitle'], font=subtitle_font)
    sw = bbox[2] - bbox[0]
    draw.text(((WIDTH - sw) // 2, line_y + 16), book['subtitle'], fill='#FFFFFF', font=subtitle_font)
    
    # 绘制难度标签
    label_text = colors['label']
    bbox = draw.textbbox((0, 0), label_text, font=label_font)
    lw = bbox[2] - bbox[0]
    lx = (WIDTH - lw - 20) // 2
    ly = HEIGHT - 50
    
    # 标签背景
    draw.rounded_rectangle([lx, ly, lx + lw + 20, ly + 30], radius=15, fill=(255, 255, 255, 40))
    draw.text((lx + 10, ly + 6), label_text, fill='#FFFFFF', font=label_font)
    
    # 底部装饰条
    draw.rectangle([0, HEIGHT-8, WIDTH, HEIGHT], fill=(255, 255, 255, 60))
    
    # 保存
    output_path = f'/Users/yaojiangqi/Documents/keke-app/images/books/{book["id"]}.png'
    img.save(output_path, 'PNG')
    print(f'✅ 已生成: {output_path}')
    return output_path


def main():
    print('🎨 开始生成书籍封面...\n')
    
    for book in BOOKS:
        create_cover(book)
    
    print(f'\n🎉 全部完成！共生成 {len(BOOKS)} 张封面')


if __name__ == '__main__':
    main()
