"""Rebuild the small race images from the big journal studies.

When a new race study arrives (site/img/journal/race-<k>-study.webp), run:

    python3 tools/race_art_derive.py swamp            # thumb + head for one race, then the hero collage
    python3 tools/race_art_derive.py swamp --head 0.18,0.04,0.30   # pick the head crop (x, y, size as fractions of the page)
    python3 tools/race_art_derive.py --hero           # only rebuild the home page collage

It writes, next to the study:
    race-<k>-thumb.webp  360 x 450, the race tile on the home page
    race-<k>-head.webp   160 x 160, the face on the globe markers
and rebuilds hero-peoples.webp (1310 x 818), the 4 x 2 grid of all eight studies.

Look at the head crop afterwards: every page is laid out differently, so the default
(the upper left of the page, where the front view's head usually is) may need --head.
Then run python3 build.py as usual.
"""
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.join(HERE, '..', 'site', 'img', 'journal')
ORDER = ['goblin', 'swamp', 'imp', 'fairy', 'dwarf', 'rat', 'bone', 'shroom']
DEFAULT_HEAD = (0.16, 0.03, 0.30)


def study(k):
    return Image.open(os.path.join(ART, 'race-%s-study.webp' % k)).convert('RGB')


def fit(im, w, h):
    """Cover-crop im to w x h, keeping the top (heads matter more than feet)."""
    r = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x = (im.width - w) // 2
    return im.crop((x, 0, x + w, h))


def save(im, name):
    path = os.path.join(ART, name)
    im.save(path, 'WEBP', quality=80, method=6)
    print('wrote', os.path.relpath(path), im.size, '%d KB' % (os.path.getsize(path) // 1024))


def thumb_and_head(k, head):
    im = study(k)
    save(fit(im, 360, 450), 'race-%s-thumb.webp' % k)
    fx, fy, fs = head
    s = round(fs * im.width)
    x, y = round(fx * im.width), round(fy * im.height)
    save(im.crop((x, y, x + s, y + s)).resize((160, 160), Image.LANCZOS), 'race-%s-head.webp' % k)


def hero():
    tw, th, gap = 325, 406, 2
    out = Image.new('RGB', (4 * tw + 5 * gap, 2 * th + 3 * gap), (26, 18, 22))
    for i, k in enumerate(ORDER):
        x = gap + (i % 4) * (tw + gap)
        y = gap + (i // 4) * (th + gap)
        out.paste(fit(study(k), tw, th), (x, y))
    save(out, 'hero-peoples.webp')


def main(args):
    head = DEFAULT_HEAD
    if '--head' in args:
        i = args.index('--head')
        head = tuple(float(v) for v in args[i + 1].split(','))
        del args[i:i + 2]
    only_hero = '--hero' in args
    races = [a for a in args if not a.startswith('--')]
    bad = [k for k in races if k not in ORDER]
    if bad:
        sys.exit('unknown race: %s (use %s)' % (', '.join(bad), ', '.join(ORDER)))
    if not only_hero:
        for k in races:
            thumb_and_head(k, head)
    hero()


if __name__ == '__main__':
    main(sys.argv[1:])
