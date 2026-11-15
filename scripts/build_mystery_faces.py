import os
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageFont

SRC_DIR = os.path.abspath("public/assets/questions/images/full")
MYSTERY_DIR = os.path.abspath("public/assets/questions/images/mystery")
ORIGINAL_DIR = os.path.abspath("private/assets/questions/images/original")
REVEAL_DIR = os.path.abspath("public/assets/questions/images/reveal")

os.makedirs(MYSTERY_DIR, exist_ok=True)
os.makedirs(ORIGINAL_DIR, exist_ok=True)
os.makedirs(REVEAL_DIR, exist_ok=True)

# 20 Personalities and their designated Masking Style
# Image dimensions: (600, 750)
PERSONALITY_STYLES = [
    {
        "idx": 1,
        "name": "Amitabh Bachchan",
        "category": "Bollywood & Cinema",
        "style": "STYLE C — NOSE AND BEARD CLUE",
        # Level 1: Iconic french-cut beard & moustache texture
        "mask_l1": {"type": "ellipse", "box": (210, 370, 390, 580)},
        # Level 2: Expands to reveal glasses frame and cheek
        "mask_l2": {"type": "compound", "boxes": [(200, 340, 400, 600), (160, 260, 290, 350)]}
    },
    {
        "idx": 2,
        "name": "Shah Rukh Khan",
        "category": "Bollywood & Cinema",
        "style": "STYLE B — HAIR AND FOREHEAD CLUE",
        # Level 1: Flowing hairstyle, hairline & forehead
        "mask_l1": {"type": "ellipse", "box": (130, 40, 470, 260)},
        # Level 2: Expands downward to reveal brow and left eye
        "mask_l2": {"type": "ellipse", "box": (120, 30, 480, 340)}
    },
    {
        "idx": 3,
        "name": "Rajinikanth",
        "category": "Cinema & Music",
        "style": "STYLE E — SIDE PROFILE CLUE",
        # Level 1: Left ear, temple, jawline contour
        "mask_l1": {"type": "ellipse", "box": (70, 200, 270, 520)},
        # Level 2: Expands to reveal side of sunglasses & cheek
        "mask_l2": {"type": "ellipse", "box": (60, 180, 340, 550)}
    },
    {
        "idx": 4,
        "name": "Lata Mangeshkar",
        "category": "Indian Music",
        "style": "STYLE A — ONE EYE CLUE",
        # Level 1: Right eye, eyebrow & bindi area
        "mask_l1": {"type": "ellipse", "box": (280, 240, 440, 350)},
        # Level 2: Expands to reveal nose bridge and forehead bindi
        "mask_l2": {"type": "ellipse", "box": (240, 190, 460, 380)}
    },
    {
        "idx": 5,
        "name": "A.R. Rahman",
        "category": "Indian Music",
        "style": "STYLE G — PARTIAL EYE AND SIDE FACE",
        # Level 1: One eye, temple & wavy hair fringe
        "mask_l1": {"type": "ellipse", "box": (140, 200, 310, 380)},
        # Level 2: Expands to reveal cheekbone and hair
        "mask_l2": {"type": "ellipse", "box": (110, 170, 360, 450)}
    },
    {
        "idx": 6,
        "name": "Asha Bhosle",
        "category": "Indian Music",
        "style": "STYLE B — HAIR AND FOREHEAD CLUE",
        # Level 1: Hairstyle, hairline, traditional red bindi
        "mask_l1": {"type": "ellipse", "box": (150, 60, 450, 270)},
        # Level 2: Expands down to eyes
        "mask_l2": {"type": "ellipse", "box": (130, 50, 470, 340)}
    },
    {
        "idx": 7,
        "name": "Sachin Tendulkar",
        "category": "Cricket & Sports",
        "style": "STYLE B — HAIR AND FOREHEAD CLUE",
        # Level 1: Iconic curly mop hair & forehead
        "mask_l1": {"type": "ellipse", "box": (140, 50, 460, 260)},
        # Level 2: Expands to reveal brow & cricket sun marks
        "mask_l2": {"type": "ellipse", "box": (130, 40, 470, 340)}
    },
    {
        "idx": 8,
        "name": "M.S. Dhoni",
        "category": "Cricket & Sports",
        "style": "STYLE D — BEARD AND JAWLINE CLUE",
        # Level 1: Salt-and-pepper beard & athletic jawline
        "mask_l1": {"type": "ellipse", "box": (180, 480, 420, 670)},
        # Level 2: Expands upward to mouth and moustache
        "mask_l2": {"type": "ellipse", "box": (160, 420, 440, 690)}
    },
    {
        "idx": 9,
        "name": "Virat Kohli",
        "category": "Cricket & Sports",
        "style": "STYLE D — BEARD AND JAWLINE CLUE",
        # Level 1: Trimmed athletic beard, chin & lower jaw
        "mask_l1": {"type": "ellipse", "box": (190, 470, 410, 660)},
        # Level 2: Expands to mouth and lower nose
        "mask_l2": {"type": "ellipse", "box": (170, 400, 430, 680)}
    },
    {
        "idx": 10,
        "name": "P.V. Sindhu",
        "category": "Indian Sports",
        "style": "STYLE G — PARTIAL EYE AND SIDE FACE",
        # Level 1: Left eye, athletic brow & temple
        "mask_l1": {"type": "ellipse", "box": (160, 240, 310, 360)},
        # Level 2: Expands to cheekbone and ponytail pull
        "mask_l2": {"type": "ellipse", "box": (130, 200, 350, 430)}
    },
    {
        "idx": 11,
        "name": "Mary Kom",
        "category": "Indian Sports",
        "style": "STYLE H — EXTREME MYSTERY CLUE",
        # Level 1: Intense boxer eye & cheekbone
        "mask_l1": {"type": "ellipse", "box": (180, 260, 320, 360)},
        # Level 2: Adds bridge of nose and forehead
        "mask_l2": {"type": "ellipse", "box": (160, 220, 370, 400)}
    },
    {
        "idx": 12,
        "name": "Mahatma Gandhi",
        "category": "Indian History",
        "style": "STYLE H — EXTREME MYSTERY CLUE",
        # Level 1: Iconic round wireframe spectacle & temple
        "mask_l1": {"type": "ellipse", "box": (160, 240, 310, 360)},
        # Level 2: Expands to bald crown edge & second spectacle lens
        "mask_l2": {"type": "compound", "boxes": [(150, 220, 320, 380), (120, 60, 300, 200)]}
    },
    {
        "idx": 13,
        "name": "Subhas Chandra Bose",
        "category": "Indian History",
        "style": "STYLE B — HAIR AND FOREHEAD CLUE",
        # Level 1: Military INA cap edge & high forehead
        "mask_l1": {"type": "ellipse", "box": (160, 80, 440, 260)},
        # Level 2: Expands down to wireframe glasses top rim
        "mask_l2": {"type": "ellipse", "box": (140, 60, 460, 330)}
    },
    {
        "idx": 14,
        "name": "Sardar Vallabhbhai Patel",
        "category": "Indian History & Public Life",
        "style": "STYLE F — SPLIT FACE CLUE",
        # Level 1: Diagonal curved broadcast split revealing right cheek & jaw
        "mask_l1": {"type": "polygon", "pts": [(300, 0), (600, 0), (600, 750), (220, 750), (280, 400)]},
        # Level 2: Broader diagonal reveal
        "mask_l2": {"type": "polygon", "pts": [(200, 0), (600, 0), (600, 750), (150, 750), (180, 380)]}
    },
    {
        "idx": 15,
        "name": "Jawaharlal Nehru",
        "category": "Indian History & Public Life",
        "style": "STYLE B — HAIR AND FOREHEAD CLUE",
        # Level 1: Iconic white Gandhi topi cap & forehead
        "mask_l1": {"type": "ellipse", "box": (160, 40, 440, 250)},
        # Level 2: Expands down to eyebrows
        "mask_l2": {"type": "ellipse", "box": (140, 30, 460, 320)}
    },
    {
        "idx": 16,
        "name": "A.P.J. Abdul Kalam",
        "category": "Science & Technology",
        "style": "STYLE B — HAIR AND FOREHEAD CLUE",
        # Level 1: Iconic middle-parted silver hair fringe & forehead
        "mask_l1": {"type": "ellipse", "box": (110, 60, 490, 270)},
        # Level 2: Expands to reveal eyes and glasses
        "mask_l2": {"type": "ellipse", "box": (100, 40, 500, 360)}
    },
    {
        "idx": 17,
        "name": "Kalpana Chawla",
        "category": "Science & Space",
        "style": "STYLE G — PARTIAL EYE AND SIDE FACE",
        # Level 1: Left eye, astronaut hair tuck & brow
        "mask_l1": {"type": "ellipse", "box": (170, 240, 320, 360)},
        # Level 2: Expands to smile cheekbone and hair
        "mask_l2": {"type": "ellipse", "box": (140, 200, 360, 430)}
    },
    {
        "idx": 18,
        "name": "Ratan Tata",
        "category": "Public Life & Industry",
        "style": "STYLE E — SIDE PROFILE CLUE",
        # Level 1: Left temple, silver hair & distinguished jaw profile
        "mask_l1": {"type": "ellipse", "box": (90, 160, 290, 480)},
        # Level 2: Expands to side of glasses & cheek
        "mask_l2": {"type": "ellipse", "box": (80, 140, 360, 540)}
    },
    {
        "idx": 19,
        "name": "Satyajit Ray",
        "category": "Cinema & Literature",
        "style": "STYLE H — EXTREME MYSTERY CLUE",
        # Level 1: Deep intellectual brow, high forehead & temple
        "mask_l1": {"type": "ellipse", "box": (180, 140, 380, 280)},
        # Level 2: Adds focused eye and strong nose bridge
        "mask_l2": {"type": "ellipse", "box": (160, 120, 400, 370)}
    },
    {
        "idx": 20,
        "name": "Rabindranath Tagore",
        "category": "Literature & Arts",
        "style": "STYLE D — BEARD AND JAWLINE CLUE",
        # Level 1: Iconic flowing white prophetic beard & moustache
        "mask_l1": {"type": "ellipse", "box": (170, 420, 430, 680)},
        # Level 2: Expands upward to nose and lower eye bags
        "mask_l2": {"type": "ellipse", "box": (150, 340, 450, 710)}
    }
]

def make_studio_background(w=600, h=750):
    bg = Image.new("RGBA", (w, h), (4, 8, 28, 255))
    draw = ImageDraw.Draw(bg)
    # Radial spotlight gradient
    cx, cy = w // 2, h // 2
    for r in range(450, 0, -15):
        alpha = int(45 * (1.0 - r / 450.0))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(12, 28, 75, alpha))
    # Subtle stage grid lines
    for x in range(0, w, 50):
        draw.line([(x, 0), (x, h)], fill=(20, 40, 95, 20), width=1)
    for y in range(0, h, 50):
        draw.line([(0, y), (w, y)], fill=(20, 40, 95, 20), width=1)
    return bg

def create_mask_image(mask_def, w=600, h=750, feather=18):
    mask = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(mask)
    mtype = mask_def.get("type", "ellipse")
    if mtype == "ellipse":
        draw.ellipse(mask_def["box"], fill=255)
    elif mtype == "polygon":
        draw.polygon(mask_def["pts"], fill=255)
    elif mtype == "compound":
        for b in mask_def.get("boxes", []):
            draw.ellipse(b, fill=255)
    # Smooth Gaussian feather for photographic television integration
    return mask.filter(ImageFilter.GaussianBlur(feather))

def draw_accent_rim(base_img, mask_img):
    # Extract edge of mask for subtle television cyan/gold rim light
    edge = mask_img.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(3))
    glow = Image.new("RGBA", base_img.size, (245, 180, 20, 0)) # Gold rim
    draw = ImageDraw.Draw(glow)
    # Blend rim lightly
    rim = Image.new("RGBA", base_img.size, (255, 200, 50, 90))
    return Image.composite(rim, base_img, edge)

def process_mystery_portrait(item):
    idx = item["idx"]
    raw_filename = f"pers_full_{idx:02d}.jpg"
    src_path = os.path.join(SRC_DIR, raw_filename)
    if not os.path.exists(src_path):
        print(f"Missing source: {src_path}")
        return

    orig_img = Image.open(src_path).convert("RGBA")
    
    # Save original to private admin directory
    priv_path = os.path.join(ORIGINAL_DIR, f"orig_face_{idx:02d}.jpg")
    orig_img.convert("RGB").save(priv_path, quality=95)
    
    # Save reveal version for public resolution
    rev_path = os.path.join(REVEAL_DIR, f"pers_rev_{idx:02d}.jpg")
    orig_img.convert("RGB").save(rev_path, quality=95)

    studio_bg = make_studio_background()

    # Level 1: Mystery Mode (Initial Contestant View)
    mask1 = create_mask_image(item["mask_l1"], feather=16)
    myst1 = Image.composite(orig_img, studio_bg, mask1)
    myst1 = draw_accent_rim(myst1, mask1)
    l1_path = os.path.join(MYSTERY_DIR, f"myst_face_{idx:02d}.jpg")
    myst1.convert("RGB").save(l1_path, quality=94)

    # Level 2: Extra Clue Mode (Host Triggered)
    mask2 = create_mask_image(item["mask_l2"], feather=20)
    myst2 = Image.composite(orig_img, studio_bg, mask2)
    myst2 = draw_accent_rim(myst2, mask2)
    l2_path = os.path.join(MYSTERY_DIR, f"myst_clue_{idx:02d}.jpg")
    myst2.convert("RGB").save(l2_path, quality=94)

    print(f"Generated #{idx:02d} [{item['name']}]: {item['style']}")

def generate_contact_sheet():
    cols = 5
    rows = 4
    thumb_w, thumb_h = 180, 225
    margin = 15
    sheet_w = cols * thumb_w + (cols + 1) * margin
    sheet_h = rows * thumb_h + (rows + 1) * margin + 40
    sheet = Image.new("RGB", (sheet_w, sheet_h), (5, 9, 26))
    draw = ImageDraw.Draw(sheet)
    
    # Header
    draw.text((margin, 12), "CROREPATI — 20 ADVANCED MYSTERY FACE PORTRAITS (LEVEL 1 CONCEALMENT)", fill=(245, 180, 20))
    
    for i in range(1, 21):
        idx0 = i - 1
        r = idx0 // cols
        c = idx0 % cols
        x = margin + c * (thumb_w + margin)
        y = 45 + margin + r * (thumb_h + margin)
        
        l1_path = os.path.join(MYSTERY_DIR, f"myst_face_{i:02d}.jpg")
        if os.path.exists(l1_path):
            im = Image.open(l1_path).resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
            sheet.paste(im, (x, y))
            draw.rectangle([x, y, x + thumb_w, y + thumb_h], outline=(245, 180, 20, 160), width=1)
            # Label
            draw.rectangle([x, y + thumb_h - 22, x + thumb_w, y + thumb_h], fill=(0, 0, 0, 200))
            draw.text((x + 6, y + thumb_h - 18), f"#{i:02d} {PERSONALITY_STYLES[i-1]['name'][:14]}", fill=(255, 255, 255))
            
    contact_path = os.path.join(MYSTERY_DIR, "contact_sheet.jpg")
    sheet.save(contact_path, quality=90)
    print(f"Contact sheet saved to: {contact_path}")

def main():
    print("=== BUILDING 20 ADVANCED MYSTERY FACE IDENTIFICATION PORTRAITS ===")
    for item in PERSONALITY_STYLES:
        process_mystery_portrait(item)
    generate_contact_sheet()
    print("Finished building all mystery portraits.")

if __name__ == "__main__":
    main()
