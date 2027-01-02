#!/usr/bin/env python3
"""Builds the game and the map builder from kit/, maps/, games/ and builder/.

docs/play/index.html     the game
docs/builder/index.html  the map builder
docs/index.html          the website home page, copied from site/
build/rabblings-all.html one file holding both, used by tests and previews
"""
import hashlib, html, json, os, re, shutil

GAME = 'games/rabblings/'
COMMON = ['kit/core.js', 'kit/input.js', GAME + 'art.js', GAME + 'art48.js', GAME + 'art48-goblin.js',GAME + 'art48-swamp.js',GAME + 'art48-imp.js',GAME + 'art48-fairy.js',GAME + 'art48-dwarf.js',GAME + 'art48-rat.js',GAME + 'art48-shroom.js', 'maps/terrain.js', 'maps/sculpt.js', GAME + 'world.js', GAME + 'levels.js', GAME + 'levels-more.js', GAME + 'freeplay.js', GAME + 'freeplay-living.js',
          GAME + 'profile.js', GAME + 'mapdata.js', 'maps/format.js', 'maps/terrain-gen.js', GAME + 'generate.js',
          GAME + 'foe-art.js', GAME + 'map-art.js', GAME + 'decor-art.js', 'maps/decor.js', 'maps/namida-data.js', 'maps/import.js', GAME + 'homes.js', GAME + 'races.js', 'maps/check.js', GAME + 'game.js',
          'kit/dialog.js', GAME + 'my-maps.js']
BUILDER = ['builder/solver.js', 'builder/editor.js', 'builder/import-ui.js']
BOOT = [GAME + 'boot.js']
TARGETS = {'play': COMMON + BOOT, 'builder': COMMON + BUILDER + BOOT, 'all': COMMON + BUILDER + BOOT}
TITLES = {'play': 'Rabblings: Marching Orders', 'builder': 'Rabblings Map Builder', 'all': 'Rabblings: Marching Orders'}
PAGE = open('page.html').read()


def bundle(target):
    js = "const BUILD='%s';\n" % target + '\n'.join(open(f).read() for f in TARGETS[target])
    return '<title>%s</title>\n%s<script>\n%s\n</script>\n' % (TITLES[target], PAGE, js)


def full_page(body, title, desc):
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<title>' + html.escape(title) + '</title><meta name="description" content="' + html.escape(desc, quote=True) + '">'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            '<link rel="manifest" href="../manifest.webmanifest"><meta name="theme-color" content="#120a18">'
            '<link rel="icon" href="../img/icon-192.png"><link rel="apple-touch-icon" href="../img/apple-touch-icon.png">'
            '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-title" content="Rabblings"></head><body>'
            + re.sub(r'<title>.*?</title>', '', body, count=1) + '<script src="../count.js" defer></script></body></html>\n')


def file_list():
    files = ['./', 'play/', 'builder/', 'manifest.webmanifest', 'freeplay-maps.json', 'img/journal/list.json']
    for root, _, names in os.walk('site'):
        for n in names:
            rel = os.path.relpath(os.path.join(root, n), 'site').replace(os.sep, '/')
            if rel not in ('CNAME', 'index.html', 'sw.js', 'mapview.html', 'mapview-ai-guide.md') and 'LICENSE' not in rel and not rel.startswith('vendor/') and not rel.startswith('mud/') and not rel.startswith('engine/') and rel not in ('stats.html', 'stats.js') \
                    and not (rel.startswith('img/journal/') and not re.search(r'-(thumb|head)\.webp$|hero-peoples\.webp$', rel)) and not rel.startswith('img/shot-') and not rel.startswith('img/engine-shots/'):
                files.append(rel)
    return sorted(set(files))


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w').write(text)
    print(path, len(text))


write('build/rabblings-all.html', bundle('all'))
write('docs/play/index.html', full_page(bundle('play'), 'Rabblings: Marching Orders', 'Play Rabblings: Marching Orders free in your browser. Dig, bridge and bicker a goblin rabble through grim, darkly funny levels. No download.'))
write('docs/builder/index.html', full_page(bundle('builder'), 'Rabblings Map Builder', 'Build your own Rabblings maps in the browser and share them with other players.'))
shutil.copytree('site', 'docs', dirs_exist_ok=True)
# Which ink drawings exist yet, so pages only ask for files that are there (see ARTWORK_NEEDED.md)
write('docs/img/journal/list.json', json.dumps(sorted(n for n in os.listdir('site/img/journal') if not n.startswith('.') and n != 'list.json')))
# Free Play map names for the website's account page (id -> name), read from the game's map list
_free = open(GAME + 'freeplay.js').read() + open(GAME + 'freeplay-living.js').read()
write('docs/freeplay-maps.json', json.dumps(dict(re.findall(r"\{id:'([^']+)'[^{}]*?name:'((?:[^'\\]|\\.)*)'", _free))))
# The visitor counter on every page that does not carry it yet: the engine's pages and games come from their own repository without it
_cv = hashlib.sha1(open('site/count.js', 'rb').read()).hexdigest()[:8]
for _root, _, _names in os.walk('docs'):
    for _n in _names:
        if not _n.endswith('.html'):
            continue
        _p = os.path.join(_root, _n)
        _s = open(_p, encoding='utf-8').read()
        if len(_s) < 500 or '</body>' not in _s or re.search(r'src="[./]*count\.js', _s):
            continue
        _up = '../' * (os.path.relpath(_p, 'docs').count(os.sep))
        _i = _s.rindex('</body>')
        open(_p, 'w', encoding='utf-8').write(_s[:_i] + '<script src="%scount.js?v=%s" defer></script>' % (_up, _cv) + _s[_i:])
stamp = hashlib.sha1(''.join(open(f).read() for f in ('docs/play/index.html', 'docs/builder/index.html', 'docs/index.html')).encode()).hexdigest()[:10]
# Search engines: a sitemap of the public pages and a robots.txt pointing to it
SITE = 'https://rabblings.com/'
_pages = ['', 'play/', 'mud.html', 'mud/', 'lore.html', 'globe.html', 'builder/', 'engine/', 'engine/progress.html'] + \
    ['journal/' + n for n in sorted(os.listdir('site/journal')) if n.endswith('.html')] + ['privacy.html', 'credits.html']
write('docs/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + ''.join('  <url><loc>' + SITE + p + '</loc></url>\n' for p in _pages) + '</urlset>\n')
write('docs/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE + 'sitemap.xml\n')
write('docs/sw.js', open('site/sw.js').read().replace('__VERSION__', stamp).replace('__FILES__', json.dumps(file_list())))
