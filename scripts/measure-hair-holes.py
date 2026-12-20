from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "public" / "haircuts"
CUTS = ["pixie", "bob", "chin", "lob", "long", "layers", "curtain", "waves"]


def inner_rows(path: Path):
    im = Image.open(path).convert("RGBA")
    px = im.load()
    w, h = im.size
    cx = w // 2
    rows = []
    for y in range(h):
        if px[cx, y][3] > 36:
            continue
        left = cx
        while left > 0 and px[left, y][3] <= 36:
            left -= 1
        right = cx
        while right < w - 1 and px[right, y][3] <= 36:
            right += 1
        if left > 2 and right < w - 3:
            rows.append((y, right - left - 2, (left + right) / 2))
    return rows


for cut in CUTS:
    rows = inner_rows(ROOT / f"{cut}.png")
    open_rows = [row for row in rows if row[1] >= 180]
    hairline = open_rows[0]
    # Alto de cara aproximado a partir del ancho del hueco en la frente.
    face_h = hairline[1] * 1.45
    band = [row for row in open_rows if hairline[0] <= row[0] <= hairline[0] + face_h]
    cheek = max(band, key=lambda row: row[1])
    print(
        f"{cut:8} hairline={hairline[0]} hairW={hairline[1]} "
        f"cheekY={cheek[0]} cheekW={cheek[1]} cheekCx={cheek[2]:.1f} faceH={face_h:.0f}"
    )
