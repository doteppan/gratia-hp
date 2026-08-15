#!/usr/bin/env python3
# テンプレートからGitHub Pages用の完全なHTML(site/index.html)を生成する
# 画像はbase64ではなく img/ フォルダの相対パス参照にする
import os
import shutil

BASE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(BASE, "gratia-template.html")
SITE = os.path.join(BASE, "site")

MAPPING = {
    "__IMG_RUN__": "img/run.jpg",
    "__IMG_BAR__": "img/bar.jpg",
    "__IMG_ROPE__": "img/rope.jpg",
    "__IMG_BALL__": "img/ball.jpg",
    "__IMG_SWIM__": "img/swim.jpg",
    "__IMG_JUMP__": "img/jump.jpg",
}

with open(TEMPLATE, encoding="utf-8") as f:
    content = f.read()

for token, path in MAPPING.items():
    if token not in content:
        raise SystemExit(f"プレースホルダが見つかりません: {token}")
    content = content.replace(token, path)

# <title>〜</style> をhead、残りをbodyに分ける
head_end = content.index("</style>") + len("</style>")
head_part = content[:head_end]
body_part = content[head_end:]

html = (
    "<!doctype html>\n"
    '<html lang="ja">\n'
    "<head>\n"
    '<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
    '<meta name="robots" content="noindex">\n'
    + head_part
    + "\n</head>\n<body>"
    + body_part
    + "\n</body>\n</html>\n"
)

os.makedirs(os.path.join(SITE, "img"), exist_ok=True)
with open(os.path.join(SITE, "index.html"), "w", encoding="utf-8") as f:
    f.write(html)

for filename in ["run.jpg", "bar.jpg", "rope.jpg", "ball.jpg", "swim.jpg", "jump.jpg"]:
    shutil.copy2(os.path.join(BASE, "img", filename), os.path.join(SITE, "img", filename))

print(f"出力完了: {SITE}")
