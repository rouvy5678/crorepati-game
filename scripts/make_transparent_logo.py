# scripts/make_transparent_logo.py
from PIL import Image
import numpy as np
from collections import deque

input_path = "public/assets/brand/crorepati-logo.png"
output_path = "public/assets/brand/crorepati-logo-transparent.png"

img = Image.open(input_path).convert("RGBA")
width, height = img.size
print(f"Original logo size: {width}x{height}")

# Convert to numpy array
arr = np.array(img)
r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]

# Create visited mask for outer flood-fill
visited = np.zeros((height, width), dtype=bool)
is_outer_bg = np.zeros((height, width), dtype=bool)

# Define white background threshold for outer border
# The outer canvas corners are white/near-white
def is_white_pixel(x, y):
    red = int(r[y, x])
    green = int(g[y, x])
    blue = int(b[y, x])
    # White background threshold
    return red > 220 and green > 220 and blue > 220

# Breadth-first search from all border pixels
queue = deque()
for x in range(width):
    if is_white_pixel(x, 0):
        queue.append((x, 0))
        visited[0, x] = True
    if is_white_pixel(x, height - 1):
        queue.append((x, height - 1))
        visited[height - 1, x] = True

for y in range(height):
    if is_white_pixel(0, y) and not visited[y, 0]:
        queue.append((0, y))
        visited[y, 0] = True
    if is_white_pixel(width - 1, y) and not visited[y, width - 1]:
        queue.append((width - 1, y))
        visited[y, width - 1] = True

while queue:
    cx, cy = queue.popleft()
    is_outer_bg[cy, cx] = True
    for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        nx, ny = cx + dx, cy + dy
        if 0 <= nx < width and 0 <= ny < height:
            if not visited[ny, nx] and is_white_pixel(nx, ny):
                visited[ny, nx] = True
                queue.append((nx, ny))

# Set alpha to 0 for outer background only
arr[is_outer_bg, 3] = 0

# Soften outer edge slightly (anti-aliasing)
for y in range(1, height - 1):
    for x in range(1, width - 1):
        if not is_outer_bg[y, x]:
            # Check if adjacent to outer bg
            neighbors_bg = sum([
                is_outer_bg[y-1, x], is_outer_bg[y+1, x],
                is_outer_bg[y, x-1], is_outer_bg[y, x+1]
            ])
            if neighbors_bg > 0 and r[y, x] > 200 and g[y, x] > 200 and b[y, x] > 200:
                # Feather border pixel
                arr[y, x, 3] = int(255 * (1 - (neighbors_bg / 6.0)))

res = Image.fromarray(arr, "RGBA")
res.save(output_path, "PNG")
print(f"Successfully generated transparent logo: {output_path}")
