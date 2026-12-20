from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "public" / "haircuts"
CUTS = ["pixie", "bob", "chin", "lob", "long", "layers", "curtain", "waves"]


def despill(path: Path) -> None:
    image = Image.open(path).convert("RGBA")
    pixels = image.load()
    width, height = image.size
    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            if g > max(r, b):
                g = max(r, b)
            near_clear = False
            if 0 < x < width - 1 and 0 < y < height - 1:
                near_clear = any(
                    pixels[x + dx, y + dy][3] < 18
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1))
                )
            if near_clear and a < 240:
                a = int(a * 0.72)
            pixels[x, y] = (r, g, b, a)
    image.save(path)


for cut in CUTS:
    despill(ROOT / f"{cut}.png")
    print("despilled", cut)
