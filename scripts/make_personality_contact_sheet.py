from pathlib import Path
from PIL import Image, ImageDraw

files = sorted(Path('public/assets/questions/images/people').glob('*'))
sheet = Image.new('RGB', (1000, ((len(files) + 4) // 5) * 210), 'white')
draw = ImageDraw.Draw(sheet)
for index, path in enumerate(files):
    image = Image.open(path).convert('RGB')
    image.thumbnail((180, 175))
    x = (index % 5) * 200 + (200 - image.width) // 2
    y = (index // 5) * 210
    sheet.paste(image, (x, y))
    draw.text(((index % 5) * 200 + 4, y + 177), path.name, fill='black')
sheet.save('private/personality_contact_sheet.jpg')
