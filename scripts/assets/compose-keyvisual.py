# B4-3 key visuals (drafts 2026-11-25, finished 2026-12-07). No image generation: composes the existing promo art
# (assets/promo/three-soldiers.png, world-awakening.png) with the title lettering redrawn in Noto Serif JP
# (SIL Open Font License),
# coloured like the title screen (assets/ui/title/title-main.png): white letters, a yellow-green-to-sky-blue
# offset shadow, and the "Planet of New Growth" subtitle between two thin rules.
# Usage: python scripts/assets/compose-keyvisual.py <out_dir>
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SOLDIERS = ROOT / 'assets/promo/three-soldiers.png'
WORLD = ROOT / 'assets/promo/world-awakening.png'
FONT = 'C:/Windows/Fonts/NotoSerifJP-VF.ttf'
TITLE_WEIGHT = 600
SUB_WEIGHT = 500
TITLE = '芽吹きの惑星'
SUBTITLE = 'Planet of New Growth'
TAGLINE = '見下ろし型サバイバル　開発中'  # factual line, not story copy (story lines need the user's OK)
# Shadow colours sampled from the title screen lettering, left (芽) to right (星).
SHADOW_STOPS = [(201, 176, 18), (126, 170, 96), (98, 178, 214)]


def load_font(size, weight):
    font = ImageFont.truetype(FONT, size)
    font.set_variation_by_axes([weight])
    return font


def cover(img, size):
    w, h = size
    scale = max(w / img.width, h / img.height)
    resized = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    left = (resized.width - w) // 2
    top = (resized.height - h) // 2
    return resized.crop((left, top, left + w, top + h))


def lerp_colour(t):
    t = max(0.0, min(1.0, t)) * (len(SHADOW_STOPS) - 1)
    i = min(int(t), len(SHADOW_STOPS) - 2)
    f = t - i
    a, b = SHADOW_STOPS[i], SHADOW_STOPS[i + 1]
    return tuple(round(a[k] + (b[k] - a[k]) * f) for k in range(3))


def draw_title(canvas, x, y, size):
    """Title with a per-character gradient offset shadow and a soft dark glow for legibility."""
    font = load_font(size, TITLE_WEIGHT)
    layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    glow = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    g = ImageDraw.Draw(glow)
    widths = [font.getlength(ch) for ch in TITLE]
    total = sum(widths)
    off = max(3, size // 16)
    cx = x
    for i, ch in enumerate(TITLE):
        colour = lerp_colour((cx - x + widths[i] / 2) / total)
        g.text((cx, y), ch, font=font, fill=(20, 30, 30, 150))
        d.text((cx + off, y + off), ch, font=font, fill=colour + (255,))
        d.text((cx, y), ch, font=font, fill=(255, 255, 255, 255))
        cx += widths[i]
    glow = glow.filter(ImageFilter.GaussianBlur(size / 7))
    canvas.alpha_composite(glow)
    canvas.alpha_composite(layer)
    return total


def draw_subtitle(canvas, centre_x, y, size, rule, colour=(255, 255, 255)):
    """Subtitle between two rules, on a soft halo that contrasts with the letter colour."""
    font = load_font(size, SUB_WEIGHT)
    layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    w = font.getlength(SUBTITLE)
    sx = centre_x - w / 2
    fill = colour + (255,)
    d.text((sx, y), SUBTITLE, font=font, fill=fill)
    mid = y + size * 0.8
    gap = size * 0.9
    d.line((sx - gap - rule, mid, sx - gap, mid), fill=fill, width=3)
    d.line((sx + w + gap, mid, sx + w + gap + rule, mid), fill=fill, width=3)
    halo = Image.new('RGBA', canvas.size, ((20, 30, 30) if sum(colour) > 380 else (250, 252, 248)) + (0,))
    halo.putalpha(layer.getchannel('A').filter(ImageFilter.GaussianBlur(size / 4)))
    canvas.alpha_composite(halo)
    canvas.alpha_composite(layer)


def draw_tagline(canvas, centre_x, y, size):
    font = load_font(size, SUB_WEIGHT)
    d = ImageDraw.Draw(canvas)
    w = font.getlength(TAGLINE)
    x = centre_x - w / 2
    shadow = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).text((x, y), TAGLINE, font=font, fill=(10, 20, 20, 200))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(size / 5)))
    d.text((x, y), TAGLINE, font=font, fill=(255, 255, 255, 255))


def vertical_fade(size, top_alpha, bottom_alpha, start, end, colour=(245, 248, 244)):
    w, h = size
    grad = Image.new('L', (1, h))
    for yy in range(h):
        t = 0 if yy <= start else 1 if yy >= end else (yy - start) / (end - start)
        grad.putpixel((0, yy), round(top_alpha + (bottom_alpha - top_alpha) * t))
    mask = grad.resize((w, h))
    layer = Image.new('RGBA', (w, h), colour + (0,))
    layer.putalpha(mask)
    return layer


def landscape(out):
    W, H = 1920, 1080
    canvas = cover(Image.open(SOLDIERS).convert('RGBA'), (W, H))
    # A pale haze over the sky so the white title reads on the bright clouds.
    canvas.alpha_composite(vertical_fade((W, H), 110, 0, 0, 300))
    # Top left, over the sky, like the title screen: centred lettering covered the middle one's face.
    tw = load_font(118, TITLE_WEIGHT).getlength(TITLE)
    draw_title(canvas, 56, 10, 118)
    # Dark letters: white ones vanished on the bright sky.
    draw_subtitle(canvas, 56 + tw / 2, 182, 38, 80, colour=(34, 62, 66))
    # Tagline in the dark greenery at the lower right, clear of the three figures.
    canvas.alpha_composite(vertical_fade((W, H), 0, 150, H - 260, H, colour=(12, 22, 22)))
    draw_tagline(canvas, 1650, H - 92, 34)
    canvas.convert('RGB').save(out / 'keyvisual-16x9.jpg', quality=92)


def portrait(out):
    W, H = 1080, 1920
    canvas = cover(Image.open(WORLD).convert('RGBA'), (W, H)).filter(ImageFilter.GaussianBlur(3))
    canvas.alpha_composite(Image.new('RGBA', (W, H), (240, 244, 238, 70)))
    # The three, as large as their faces and shoulders allow, standing on the bottom edge (no empty mist below).
    left, right = 385, 1335
    crop = Image.open(SOLDIERS).convert('RGBA').crop((left, 0, right, 941))
    scale = W / crop.width
    crop = crop.resize((W, round(crop.height * scale)), Image.LANCZOS)
    top = H - crop.height
    # The world fades to the same bright mist as the sky behind the three; without it that sky showed as a white dome.
    canvas.alpha_composite(vertical_fade((W, H), 0, 235, 600, top + 60, colour=(240, 235, 228)))
    # Melt the top edge into the world behind: a long fade, but a short one around the middle one's hair,
    # which starts almost at the edge of the art.
    head_x, head_half = (810 - left) * scale, 150 * scale
    mask = Image.new('L', crop.size, 255)
    px = mask.load()
    for xx in range(crop.width):
        t = min(1.0, max(0.0, (abs(xx - head_x) - head_half * 0.5) / (head_half * 1.6)))
        t = t * t * (3 - 2 * t)
        feather = round(40 + 300 * t)
        for yy in range(feather):
            f = yy / feather
            px[xx, yy] = round(255 * f * f * (3 - 2 * f))
    crop.putalpha(mask)
    canvas.alpha_composite(crop, (0, top))
    canvas.alpha_composite(vertical_fade((W, H), 0, 150, H - 420, H, colour=(12, 22, 22)))
    # All lettering sits between the top 200 px and the figures: short-video apps cover the bottom with their own UI.
    tw = load_font(150, TITLE_WEIGHT).getlength(TITLE)
    draw_title(canvas, (W - tw) / 2, 210, 150)
    draw_subtitle(canvas, W / 2, 430, 44, 70)
    draw_tagline(canvas, W / 2, 540, 42)
    canvas.convert('RGB').save(out / 'keyvisual-9x16.jpg', quality=92)


if __name__ == '__main__':
    out = Path(sys.argv[1] if len(sys.argv) > 1 else 'promo/keyvisual')
    out.mkdir(parents=True, exist_ok=True)
    landscape(out)
    portrait(out)
    print('wrote', out)
