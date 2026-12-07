# Watercolour key visuals (2026-12-07): the three character sheets (assets/promo/references/) painted with the
# "keep the paper white" watercolour technique in D:/0001_App_Dev/GraphicMCP/output/kv02_ref/, plus the title lettering.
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

WIDE = kv.ROOT / 'assets/promo/trio-watercolor-wide.jpg'
TALL = kv.ROOT / 'assets/promo/trio-watercolor-tall.jpg'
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
    draw_line(canvas, kv.TAGLINE, 1706, 1034, 25)
    canvas.convert('RGB').save(out / 'keyvisual-watercolor-16x9.jpg', quality=93)


def portrait(art, out):
    W, H = 1080, 1920
    canvas = kv.cover(art, (W, H))
    draw_title(canvas, (W - title_width(152)) / 2, 130, 152)
    draw_line(canvas, kv.SUBTITLE, W / 2, 358, 46, 80)
    draw_line(canvas, kv.TAGLINE, W / 2, 1816, 34)
    canvas.convert('RGB').save(out / 'keyvisual-watercolor-9x16.jpg', quality=93)


if __name__ == '__main__':
    out = Path(sys.argv[1] if len(sys.argv) > 1 else 'promo/keyvisual')
    out.mkdir(parents=True, exist_ok=True)
    landscape(Image.open(WIDE).convert('RGBA'), out)
    portrait(Image.open(TALL).convert('RGBA'), out)
    print('wrote', out)
