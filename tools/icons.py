"""Draws src/icons: a piece of a ruler. Needs Pillow."""
from pathlib import Path

from PIL import Image, ImageDraw

S = 1024
image = Image.new("RGBA", (S, S))
draw = ImageDraw.Draw(image)
draw.rounded_rectangle((32, 32, S - 32, S - 32), radius=200, fill="#f4c24d")
# Inch marks from the top, centimetre marks from the bottom.
for x, length in ((200, 400), (408, 240), (616, 320), (824, 240)):
    draw.rounded_rectangle((x - 34, 32, x + 34, 32 + length), radius=20, fill="#14171a")
for x, length in ((200, 180), (356, 180), (512, 290), (668, 180), (824, 180)):
    draw.rounded_rectangle((x - 26, S - 32 - length, x + 26, S - 32), radius=16, fill="#14171a")
out = Path(__file__).resolve().parent.parent / "src" / "icons"
for size in (32, 64, 128):
    image.resize((size, size), Image.LANCZOS).save(out / f"icon-{size}.png", optimize=True)
