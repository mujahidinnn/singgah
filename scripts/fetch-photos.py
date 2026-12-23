import io, pathlib, re, urllib.request
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
WIDTHS = [400, 640, 960, 1600]
ids = sorted({m for f in (ROOT / 'src').rglob('*.ts') for m in re.findall(r"'(\d{10,13}-[0-9a-f]{12})'", f.read_text())})
out = ROOT / 'public' / 'photos'
out.mkdir(exist_ok=True)
for i in ids:
    if all((out / f'{i}-{w}.webp').exists() for w in WIDTHS):
        continue
    req = urllib.request.Request(f'https://images.unsplash.com/photo-{i}?fm=jpg&w=1600&q=85', headers={'User-Agent': 'Mozilla/5.0'})
    try:
        im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=30).read())).convert('RGB')
    except Exception as e:
        print('GAGAL', i, e)
        continue
    if im.height > im.width * 0.75:
        top = (im.height - round(im.width * 0.75)) // 2
        im = im.crop((0, top, im.width, top + round(im.width * 0.75)))
    for w in WIDTHS:
        r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(out / f'{i}-{w}.webp', 'WEBP', quality=72 if w < 1600 else 62, method=6)
    print('ok', i, im.size)
