# Watercolour key visuals (2026-12-07): the "keep the paper white" watercolour of assets/promo/three-soldiers.png,
# painted by the WaterColor simulator (D:/0001_App_Dev/GraphicMCP/output/kv01_three/), plus the title lettering.
# The paper is white, so the lettering is dark slate with the title screen's yellow-green-to-sky-blue shadow as a pale wash.
# Usage: python scripts/assets/compose-keyvisual-watercolor.py <out_dir>
import importlib.util
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('keyvisual', HERE / 'compose-keyvisual.py')
kv = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kv)

ART = kv.ROOT / 'assets/promo/three-soldiers-watercolor.jpg'
INK = (58, 62, 80)
PAPER = (251, 251, 251)


def draw_title(canvas, x, y, size):
    font = kv.load_font(size, kv.TITLE_WEIGHT)
    widths = [font.getlength(ch) for ch in kv.TITLE]
    total = sum(widths)
    wash = Image.new('RGBA', canvas.size, PAPER + (0,))
    ink = Image.new('RGBA', canvas.size, INK + (0,))
    off = max(3, size // 18)
    cx = x
    for ch, w in zip(kv.TITLE, widths):
        colour = tuple(round(c + (255 - c) * 0.3) for c in kv.lerp_colour((cx - x + w / 2) / total))
        ImageDraw.Draw(wash).text((cx + off, y + off), ch, font=font, fill=colour + (255,))
        ImageDraw.Draw(ink).text((cx, y), ch, font=font, fill=INK + (255,))
        cx += w
    soft = wash.filter(ImageFilter.GaussianBlur(size / 9))
    soft.putalpha(soft.getchannel('A').point(lambda a: round(a * 0.45)))
    canvas.alpha_composite(soft)
    canvas.alpha_composite(wash)
    canvas.alpha_composite(ink)


def draw_line(canvas, text, centre_x, y, size, rule=0):
    font = kv.load_font(size, kv.SUB_WEIGHT)
    d = ImageDraw.Draw(canvas)
    w = font.getlength(text)
    x = centre_x - w / 2
    d.text((x, y), text, font=font, fill=INK + (255,))
    if rule:
        mid, gap = y + size * 0.78, size * 0.7
        d.line((x - gap - rule, mid, x - gap, mid), fill=INK + (255,), width=2)
        d.line((x + w + gap, mid, x + w + gap + rule, mid), fill=INK + (255,), width=2)


def title_width(size):
    return kv.load_font(size, kv.TITLE_WEIGHT).getlength(kv.TITLE)


def landscape(art, out):
    canvas = kv.cover(art, (1920, 1080))
    tw = title_width(112)
    draw_title(canvas, 70, 10, 112)
    draw_line(canvas, kv.SUBTITLE, 70 + tw / 2, 170, 34, 70)
    draw_line(canvas, kv.TAGLINE, 1706, 1004, 25)
    canvas.convert('RGB').save(out / 'keyvisual-watercolor-16x9.jpg', quality=93)


def portrait(art, out):
    W, H = 1080, 1920
    k = art.width / 1672
    crop = art.crop((round(332 * k), 0, round(1392 * k), art.height))
    crop = crop.resize((W, round(crop.height * W / crop.width)), Image.LANCZOS)
    # Melt the top edge into plain paper; the art already fades to paper at the feet.
    mask = Image.new('L', crop.size, 255)
    for yy in range(30):
        ImageDraw.Draw(mask).line((0, yy, W, yy), fill=round(255 * yy / 30))
        ImageDraw.Draw(mask).line((0, crop.height - 1 - yy, W, crop.height - 1 - yy), fill=round(255 * yy / 30))
    crop.putalpha(mask)
    canvas = Image.new('RGBA', (W, H), PAPER + (255,))
    # Same paper grain above and below: tile the blank top-left corner of the sheet.
    tile = art.crop((20, 20, 620, 420))
    tile = tile.resize((round(600 * W / (1060 * k)), round(400 * W / (1060 * k))), Image.LANCZOS)
    for j, ty in enumerate(range(0, H, tile.height)):
        for i, tx in enumerate(range(0, W, tile.width)):
            t = tile.transpose(Image.FLIP_LEFT_RIGHT) if i % 2 else tile
            canvas.paste(t.transpose(Image.FLIP_TOP_BOTTOM) if j % 2 else t, (tx, ty))
    canvas.alpha_composite(crop, (0, 620))
    draw_title(canvas, (W - title_width(152)) / 2, 180, 152)
    draw_line(canvas, kv.SUBTITLE, W / 2, 412, 46, 80)
    draw_line(canvas, kv.TAGLINE, W / 2, 1680, 40)
    canvas.convert('RGB').save(out / 'keyvisual-watercolor-9x16.jpg', quality=93)


if __name__ == '__main__':
    out = Path(sys.argv[1] if len(sys.argv) > 1 else 'promo/keyvisual')
    out.mkdir(parents=True, exist_ok=True)
    art = Image.open(ART).convert('RGBA')
    landscape(art, out)
    portrait(art, out)
    print('wrote', out)
