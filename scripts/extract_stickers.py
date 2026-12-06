from pathlib import Path

import numpy as np
from PIL import Image

src = Path(
    r"C:\Users\doras\.cursor\projects\c-campus-deal\assets\c__Users_doras_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-42a972ea-4d13-4762-b0ef-eb3d91f4b37c.png"
)
out_dir = Path("public/campus/fju/stickers")
out_dir.mkdir(parents=True, exist_ok=True)

im = Image.open(src).convert("RGBA")
arr = np.array(im)
rgb = arr[:, :, :3]
bg = (rgb[:, :, 0] < 25) & (rgb[:, :, 1] < 25) & (rgb[:, :, 2] < 25)
fg = ~bg

h, w = fg.shape
visited = np.zeros_like(fg, dtype=bool)
boxes = []

for y in range(h):
    for x in range(w):
        if not fg[y, x] or visited[y, x]:
            continue
        stack = [(y, x)]
        visited[y, x] = True
        minx = maxx = x
        miny = maxy = y
        count = 0
        while stack:
            cy, cx = stack.pop()
            count += 1
            minx = min(minx, cx)
            maxx = max(maxx, cx)
            miny = min(miny, cy)
            maxy = max(maxy, cy)
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < h and 0 <= nx < w and fg[ny, nx] and not visited[ny, nx]:
                    visited[ny, nx] = True
                    stack.append((ny, nx))
        if count > 800:
            boxes.append((miny, minx, maxy, maxx, count))

boxes.sort(key=lambda b: (b[0] // 80, b[1]))
print("components", len(boxes))
for i, b in enumerate(boxes):
    print(i, b)

alpha = np.where(bg, 0, 255).astype(np.uint8)
arr[:, :, 3] = alpha
full = Image.fromarray(arr, "RGBA")

for i, (miny, minx, maxy, maxx, count) in enumerate(boxes):
    pad = 6
    crop = full.crop(
        (
            max(0, minx - pad),
            max(0, miny - pad),
            min(w, maxx + 1 + pad),
            min(h, maxy + 1 + pad),
        )
    )
    path = out_dir / f"sticker-{i:02d}.png"
    crop.save(path)
    print("saved", path.name, crop.size, "count", count)
