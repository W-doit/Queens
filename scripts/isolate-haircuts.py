"""Quita el fondo verde de los cortes y mide el hueco de la cara."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(r"C:\Users\pilar\.cursor\projects\c-Users-pilar-Desktop-WDOIT-Queens\assets")
OUT = ROOT / "public" / "haircuts"
CUTS = ["pixie", "bob", "chin", "lob", "long", "layers", "curtain", "waves"]


def sample_green(image: Image.Image) -> tuple[int, int, int]:
    pixels = image.load()
    width, height = image.size
    samples = []
    for x, y in (
        (8, 8),
        (width - 9, 8),
        (8, height - 9),
        (width - 9, height - 9),
        (width // 2, 8),
        (8, height // 2),
    ):
        samples.append(pixels[x, y][:3])
    samples.sort(key=lambda rgb: rgb[1] - max(rgb[0], rgb[2]), reverse=True)
    return samples[0]


def key_green(image: Image.Image) -> Image.Image:
    image = image.convert("RGBA")
    pixels = image.load()
    width, height = image.size
    key = sample_green(image)
    kr, kg, kb = key

    for y in range(height):
        for x in range(width):
            r, g, b, _ = pixels[x, y]
            dist = ((r - kr) ** 2 + (g - kg) ** 2 + (b - kb) ** 2) ** 0.5
            excess = g - max(r, b)

            if dist < 48 or (g > 90 and excess > 42 and dist < 150):
                pixels[x, y] = (r, g, b, 0)
                continue

            if dist < 92 or (g > 70 and excess > 18):
                # Borde: el verde mezclado se vuelve transparencia y se despinta.
                fade = min(1.0, max(0.0, (dist - 48) / 44 if dist < 92 else (excess - 18) / 28))
                alpha = int(255 * fade)
                spill = max(0, g - max(r, b))
                g2 = g - spill
                pixels[x, y] = (r, g2, b, alpha)
                continue

            if excess > 8:
                pixels[x, y] = (r, g - excess, b, 255)
            else:
                pixels[x, y] = (r, g, b, 255)

    # Quita el halo verde que queda en hebras semitransparentes.
    cleaned = image.copy()
    src = image.load()
    dst = cleaned.load()
    for y in range(1, height - 1):
        for x in range(1, width - 1):
            r, g, b, a = src[x, y]
            if a == 0:
                continue
            near_clear = any(src[x + dx, y + dy][3] < 20 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if near_clear and g > max(r, b) + 4:
                g = max(r, b)
            if near_clear and a < 230:
                a = int(a * 0.8)
            dst[x, y] = (r, min(g, max(r, b) + 2), b, a)
    return cleaned


def clear_ellipse(image: Image.Image, cx: float, cy: float, rx: float, ry: float, y_min: float) -> None:
    pixels = image.load()
    width, height = image.size
    for y in range(max(0, int(y_min)), min(height, int(cy + ry) + 2)):
        for x in range(max(0, int(cx - rx) - 2), min(width, int(cx + rx) + 3)):
            nx = (x - cx) / max(rx, 1)
            ny = (y - cy) / max(ry, 1)
            if nx * nx + ny * ny <= 1:
                r, g, b, _ = pixels[x, y]
                pixels[x, y] = (r, g, b, 0)


def open_try_on_hole(cut: str, image: Image.Image, hole: dict[str, float]) -> dict[str, float]:
    """Deja la cara a la vista: el pixie no tapa el mentón y el largo cae a los lados."""
    if cut == "pixie":
        face_h = hole["w"] * 1.28
        chin = hole["hairline"] + face_h
        clear_ellipse(
            image,
            hole["cx"],
            hole["hairline"] + face_h * 0.52,
            hole["w"] * 0.48,
            face_h * 0.52,
            hole["hairline"] + hole["w"] * 0.18,
        )
        hole = {**hole, "chin": chin, "cy": (hole["hairline"] + chin) / 2}
    return hole


def measure_hole(image: Image.Image) -> dict[str, float]:
    pixels = image.load()
    width, height = image.size
    cx = width // 2

    rows: list[tuple[int, int, int, int]] = []
    for y in range(height):
        if pixels[cx, y][3] > 36:
            continue
        left = cx
        while left > 0 and pixels[left, y][3] <= 36:
            left -= 1
        right = cx
        while right < width - 1 and pixels[right, y][3] <= 36:
            right += 1
        if left > 2 and right < width - 3:
            inner_left = left + 1
            inner_right = right - 1
            rows.append((y, inner_left, inner_right, inner_right - inner_left))

    if not rows:
        return {
            "cx": width / 2,
            "cy": height * 0.42,
            "w": width * 0.34,
            "hairline": height * 0.28,
            "chin": height * 0.62,
        }

    max_w = max(row[3] for row in rows)
    face_rows = [row for row in rows if row[3] >= max_w * 0.58]
    hairline = face_rows[0][0]
    chin = face_rows[-1][0]
    mid = face_rows[len(face_rows) // 2]
    hole_w = sorted(row[3] for row in face_rows)[len(face_rows) // 2]
    hole_cx = (mid[1] + mid[2]) / 2
    hole_cy = (hairline + min(chin, hairline + hole_w * 1.25)) / 2
    return {
        "cx": hole_cx,
        "cy": hole_cy,
        "w": hole_w,
        "hairline": hairline,
        "chin": chin,
    }


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    anchors = {}
    preview = ROOT / "scripts" / "hair-preview"
    preview.mkdir(parents=True, exist_ok=True)

    for cut in CUTS:
        keyed = key_green(Image.open(SRC / f"hair-{cut}.jpg"))
        hole = open_try_on_hole(cut, keyed, measure_hole(keyed))
        keyed.save(OUT / f"{cut}.png")
        anchors[cut] = {
            "src": f"/haircuts/{cut}.png",
            "width": keyed.size[0],
            "height": keyed.size[1],
            "hole": hole,
        }

        board = Image.new("RGBA", keyed.size, (247, 241, 232, 255))
        board.alpha_composite(keyed)
        board.convert("RGB").save(preview / f"{cut}.jpg", quality=88)
        print(cut, keyed.size, {k: round(v, 1) for k, v in hole.items()})

    (OUT / "anchors.json").write_text(json.dumps(anchors, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
