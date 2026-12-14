#!/usr/bin/env python3
# Decoupe automatiquement les 48 planches 5x5 (www/assets/articles/) en 1 200 images individuelles
# propres, sans bordures de grille ni numeros dans les coins, recentrees en 128x128 WebP
# dans www/assets/items/p_1.webp a p_1200.webp.
import os
import sys
from PIL import Image, ImageDraw

IN_DIR = os.path.join("www", "assets", "articles")
OUT_DIR = os.path.join("www", "assets", "items")
os.makedirs(OUT_DIR, exist_ok=True)

PLANCHES = [
  "1797187210593.jpg",
  "1797187215655.jpg",
  "1797187218690.jpg",
  "1797187221637.jpg",
  "1797187294836.jpg",
  "1797187297881.jpg",
  "1797187300191.jpg",
  "1797187302487.jpg",
  "1797187377223.jpg",
  "1797187382178.jpg",
  "1797187384871.jpg",
  "1797187387539.jpg",
  "1797187442094.jpg",
  "1797187443874.jpg",
  "1797187447118.jpg",
  "1797187450152.jpg",
  "1797187503494.jpg",
  "1797187505060.jpg",
  "1797187507625.jpg",
  "1797187509556.jpg",
  "1797187665741.jpg",
  "1797187668576.jpg",
  "1797187671136.jpg",
  "1797187673832.jpg",
  "1797187774402.jpg",
  "1797187776137.jpg",
  "1797187779358.jpg",
  "1797187782421.jpg",
  "1797188004753.jpg",
  "1797188008388.jpg",
  "1797188011482.jpg",
  "1797188014710.jpg",
  "1797188101339.jpg",
  "1797188104147.jpg",
  "1797188107817.jpg",
  "1797188110328.jpg",
  "1797188251880.jpg",
  "1797188253613.jpg",
  "1797188256043.jpg",
  "1797188258567.jpg",
  "1797189338092.jpg",
  "1797189340772.jpg",
  "1797189342078.jpg",
  "1797189345000.jpg",
  "1797189495629.jpg",
  "1797189498398.jpg",
  "1797189501342.jpg",
  "1797189503717.jpg"
]

def avg_color(pixels):
    if not pixels:
        return (248, 245, 238)
    n = len(pixels)
    return (
        sum(p[0] for p in pixels) // n,
        sum(p[1] for p in pixels) // n,
        sum(p[2] for p in pixels) // n,
    )

def color_dist(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])

def detect_grid_bounds(im):
    """Detecte automatiquement la zone de grille 5x5 en retirant le bandeau de titre en haut et les marges."""
    w, h = im.size
    # Sample bottom-center margin to estimate page background
    bg = im.getpixel((w // 2, max(0, h - 4)))
    # Header occupies roughly the top 7% to 13% on generated 5x5 sheets
    # Scan from 6% to 16% height for the horizontal grid border or first bright gap below title
    top_y = int(h * 0.095)
    for y in range(int(h * 0.065), int(h * 0.16)):
        # Count dark-ish pixels across middle 70% of width (top border of the 5x5 table)
        dark = 0
        samples = 0
        for x in range(int(w * 0.15), int(w * 0.85), 8):
            px = im.getpixel((x, y))
            lum = (px[0] + px[1] + px[2]) // 3
            if lum < 210:
                dark += 1
            samples += 1
        if samples > 0 and (dark / samples) > 0.55:
            top_y = y + 3
            break

    # Scan bottom up from h-1 to 90% for bottom border
    bot_y = int(h * 0.985)
    for y in range(h - 2, int(h * 0.90), -1):
        dark = 0
        samples = 0
        for x in range(int(w * 0.15), int(w * 0.85), 8):
            px = im.getpixel((x, y))
            lum = (px[0] + px[1] + px[2]) // 3
            if lum < 210:
                dark += 1
            samples += 1
        if samples > 0 and (dark / samples) > 0.55:
            bot_y = y - 2
            break

    left_x = int(w * 0.02)
    right_x = int(w * 0.98)
    for x in range(2, int(w * 0.08)):
        dark = 0
        samples = 0
        for y in range(top_y + 10, bot_y - 10, 10):
            px = im.getpixel((x, y))
            if (px[0] + px[1] + px[2]) // 3 < 210:
                dark += 1
            samples += 1
        if samples > 0 and (dark / samples) > 0.50:
            left_x = x + 3
            break

    for x in range(w - 3, int(w * 0.92), -1):
        dark = 0
        samples = 0
        for y in range(top_y + 10, bot_y - 10, 10):
            px = im.getpixel((x, y))
            if (px[0] + px[1] + px[2]) // 3 < 210:
                dark += 1
            samples += 1
        if samples > 0 and (dark / samples) > 0.50:
            right_x = x - 2
            break

    return left_x, top_y, right_x, bot_y

def extract_clean_cell(sheet_im, gx0, gy0, cell_w, cell_h, col, row):
    # Inner crop inset (9% on each side, 16% on bottom to eliminate bottom text labels & grid borders!)
    x0 = int(gx0 + col * cell_w + cell_w * 0.075)
    x1 = int(gx0 + (col + 1) * cell_w - cell_w * 0.075)
    y0 = int(gy0 + row * cell_h + cell_h * 0.075)
    y1 = int(gy0 + (row + 1) * cell_h - cell_h * 0.165)

    cell = sheet_im.crop((x0, y0, max(x0 + 16, x1), max(y0 + 16, y1))).convert("RGB")
    cw, ch = cell.size

    # Estimate clean cell background from top-right & bottom-right corners (away from top-left printed number)
    bg_samples = [
        cell.getpixel((cw - 3, 3)),
        cell.getpixel((cw - 5, 5)),
        cell.getpixel((cw - 3, ch - 3)),
        cell.getpixel((3, ch - 3)),
        cell.getpixel((cw // 2, 2)),
    ]
    bg = avg_color(bg_samples)

    # Mask out top-left corner where the printed item number (1..1200) sits
    draw = ImageDraw.Draw(cell)
    draw.rectangle([0, 0, int(cw * 0.25), int(ch * 0.23)], fill=bg)

    # Find tight bounding box of the product object (pixels sufficiently different from cell background)
    min_x, min_y, max_x, max_y = cw, ch, 0, 0
    pix = cell.load()
    for y in range(2, ch - 2):
        for x in range(2, cw - 2):
            if color_dist(pix[x, y], bg) > 34:
                if x < min_x: min_x = x
                if y < min_y: min_y = y
                if x > max_x: max_x = x
                if y > max_y: max_y = y

    # Build clean 128x128 square icon with uniform soft background and centered product
    canvas = Image.new("RGB", (128, 128), bg)
    if max_x > min_x + 8 and max_y > min_y + 8:
        pad = 4
        bx0 = max(0, min_x - pad)
        by0 = max(0, min_y - pad)
        bx1 = min(cw, max_x + pad)
        by1 = min(ch, max_y + pad)
        obj = cell.crop((bx0, by0, bx1, by1))
        ow, oh = obj.size
        target = 108
        scale = min(target / float(ow), target / float(oh))
        nw = max(1, int(round(ow * scale)))
        nh = max(1, int(round(oh * scale)))
        obj_resized = obj.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas.paste(obj_resized, ((128 - nw) // 2, (128 - nh) // 2))
    else:
        # Fallback: clean centered square resize of inner cell
        fallback = cell.resize((112, 112), Image.Resampling.LANCZOS)
        canvas.paste(fallback, (8, 8))

    return canvas

def main():
    total_ok = 0
    sheets_found = 0
    for p_idx, fname in enumerate(PLANCHES):
        in_path = os.path.join(IN_DIR, fname)
        if not os.path.exists(in_path) or os.path.getsize(in_path) < 10000:
            continue
        sheets_found += 1
        im = Image.open(in_path).convert("RGB")
        gx0, gy0, gx1, gy1 = detect_grid_bounds(im)
        cell_w = (gx1 - gx0) / 5.0
        cell_h = (gy1 - gy0) / 5.0

        for row in range(5):
            for col in range(5):
                item_num = p_idx * 25 + row * 5 + col + 1
                out_path = os.path.join(OUT_DIR, f"p_{item_num}.webp")
                icon = extract_clean_cell(im, gx0, gy0, cell_w, cell_h, col, row)
                icon.save(out_path, "WEBP", quality=82, method=4)
                total_ok += 1

        print(f"[OK] Planche {p_idx+1:02d}/48 decoupee -> p_{p_idx*25+1}.webp .. p_{(p_idx+1)*25}.webp")

    print(f"Termine : {total_ok} vignettes individuelles propres generees depuis {sheets_found}/48 planches dans {OUT_DIR}.")
    if sheets_found == 0:
        print("Astuce : lancez d'abord scripts/fetch_article_planches.py ou copiez vos 48 .jpg dans www/assets/articles/.")

if __name__ == "__main__":
    main()
