"""python3 previews.py <work dir>  Converts the captures from previews.mjs."""
import sys
from pathlib import Path
from PIL import Image
media = Path(__file__).resolve().parent.parent / 'media'
for f in sorted(Path(sys.argv[1]).glob('*.png')):
    im = Image.open(f).convert('RGB')
    for folder, size, quality in (('gallery', 760, 84), ('thumb', 320, 80)):
        (media / folder).mkdir(exist_ok=True)
        im.resize((size, size), Image.LANCZOS).save(media / folder / (f.stem + '.webp'), quality=quality, method=6)
