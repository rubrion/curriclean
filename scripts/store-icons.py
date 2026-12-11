#!/usr/bin/env python3
"""Store icons for docs/store from the brand mark (web-client/public/logo.png,
an alpha mask): the bare mark on transparent, logo red for light composers and
the dark-theme red for dark ones. The tile icon (Claude, ChatGPT logo) is the
existing web-client/public/brand/curriclean-icon-512.png.
Run from the repo root: python3 scripts/store-icons.py"""
import shutil
from PIL import Image

LIGHT, DARK = (0xC4, 0x25, 0x24), (0xE0, 0x50, 0x4A)  # --primary, light and dark (globals.css)
mask = Image.open("web-client/public/logo.png").getchannel("A")
mask = mask.crop(mask.getbbox())

def bare(color, out, px=512, fill=0.9):
    s = px * fill / max(mask.size)
    m = mask.resize((round(mask.width * s), round(mask.height * s)), Image.LANCZOS)
    img = Image.new("RGBA", (px, px), (0, 0, 0, 0))
    img.paste(Image.new("RGBA", m.size, color + (255,)), ((px - m.width) // 2, (px - m.height) // 2), m)
    img.save(out)

bare(LIGHT, "docs/store/chatgpt/assets/icon.png")
bare(DARK, "docs/store/chatgpt/assets/icon-dark.png")
for f in ("docs/store/icon-512.png", "docs/store/chatgpt/assets/logo.png"):
    shutil.copy("web-client/public/brand/curriclean-icon-512.png", f)
print("wrote docs/store icons")
