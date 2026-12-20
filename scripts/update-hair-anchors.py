import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
HAIR = ROOT / "public" / "haircuts"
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
    return im.size, rows


anchors = {}
for cut in CUTS:
    (width, height), rows = inner_rows(HAIR / f"{cut}.png")
    open_rows = [row for row in rows if row[1] >= 180]
    hairline = open_rows[0]
    face_h = hairline[1] * 1.45
    band = [row for row in open_rows if hairline[0] <= row[0] <= hairline[0] + face_h]
    cheek = max(band, key=lambda row: row[1])
    anchors[cut] = {
        "src": f"/haircuts/{cut}.png",
        "width": width,
        "height": height,
        "hole": {
            "cx": round(cheek[2], 1),
            "cy": cheek[0],
            "w": cheek[1],
            "hairline": hairline[0],
            "chin": hairline[0] + int(cheek[1] * 1.28),
        },
    }
    print(cut, anchors[cut]["hole"])

(HAIR / "anchors.json").write_text(json.dumps(anchors, indent=2), encoding="utf-8")
