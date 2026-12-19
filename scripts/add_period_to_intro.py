import re

with open('data/collins_books.js', 'r', encoding='utf-8') as f:
    content = f.read()

count = 0

def add_period(match):
    global count
    text = match.group(1)
    # 用 \\n 分割，第三行（索引2）是简介行
    lines = text.split('\\n')
    if len(lines) >= 3:
        intro = lines[2]
        # 如果简介行不以标点结尾，加句号
        if intro and not intro.rstrip()[-1] in '.!?':
            lines[2] = intro + '.'
            count += 1
            text = '\\n'.join(lines)
    return '"text": "' + text + '"'

content = re.sub(r'"text": "((?:[^"\\]|\\.)*?)"', add_period, content)

with open('data/collins_books.js', 'w', encoding='utf-8') as f:
    f.write(content)

print(f'修改了 {count} 处简介行')
