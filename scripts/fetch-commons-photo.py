#!/usr/bin/env python3
"""Fetch a Wikimedia Commons photo at web size, save it as WebP, and print its credit line.

    python3 scripts/fetch-commons-photo.py "File:Some photo.jpg" public/images/destinations/machu-picchu.webp [width]

Width defaults to 1800 px (full-bleed heroes). Use 1200 for in-story photos.
Commons rate-limits quickly (HTTP 429): the script waits and retries, so run files one at a time.
Every photo must carry its credit on the page: author, licence and a link to the file page.
"""
import io, json, re, sys, time, urllib.error, urllib.parse, urllib.request

from PIL import Image

UA = {'User-Agent': 'DiscoverPeruSite/0.1 (photo credits script)'}


def get(url):
    for attempt in range(6):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA)).read()
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            time.sleep(15 * (attempt + 1))
    raise SystemExit('Wikimedia keeps rate-limiting; try again in a few minutes.')


def main():
    title, dest = sys.argv[1], sys.argv[2]
    width = int(sys.argv[3]) if len(sys.argv) > 3 else 1800
    api = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({
        'action': 'query', 'titles': title, 'prop': 'imageinfo', 'format': 'json',
        'iiprop': 'url|extmetadata', 'iiurlwidth': width,
    })
    page = next(iter(json.loads(get(api))['query']['pages'].values()))
    info = page['imageinfo'][0]
    meta = info.get('extmetadata', {})
    strip = lambda k: re.sub(r'<[^>]+>', '', meta.get(k, {}).get('value', '')).strip()
    im = Image.open(io.BytesIO(get(info['thumburl']))).convert('RGB')
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(dest, 'WEBP', quality=70, method=6)
    print(json.dumps({
        'file': dest, 'size': f'{im.width}x{im.height}',
        'author': strip('Artist'), 'license': strip('LicenseShortName'), 'url': info['descriptionurl'],
    }, ensure_ascii=False))


if __name__ == '__main__':
    main()
