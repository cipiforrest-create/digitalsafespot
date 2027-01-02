# Enlarges the flight's landscape photo for desktop screens: sanctuary.webp (1881 px) -> sanctuary-hd.webp (3072 px).
# The camera shows about 84 % of its width, so the original was stretched on a full-HD screen and looked soft.
# Lanczos keeps the photo as it is; the light sharpening brings back the edges. Needs Pillow.
#   python3 tools/flight/photo.py
from pathlib import Path
from PIL import Image, ImageFilter
folder = Path(__file__).parents[2] / 'ai-concierge-preview/media/flight-v1'
photo = Image.open(folder / 'sanctuary.webp').convert('RGB')
size = (3072, round(photo.height * 3072 / photo.width))
photo.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.5, 95, 1)).save(folder / 'sanctuary-hd.webp', quality=82, method=6)
