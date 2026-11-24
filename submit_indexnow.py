"""Notify IndexNow about published changes. Run only after the site is live."""
import argparse
import json
from pathlib import Path
import urllib.error
import urllib.request
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
HOST = 'dyskids.app'
ENDPOINT = 'https://api.indexnow.org/indexnow'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('urls', nargs='+', help='Published or deleted https://dyskids.app/ URLs')
    args = parser.parse_args()
    urls = list(dict.fromkeys(args.urls))
    if len(urls) > 10000:
        parser.error('IndexNow accepts at most 10,000 URLs per request')
    for url in urls:
        parsed = urlsplit(url)
        if (parsed.scheme != 'https' or parsed.netloc != HOST
                or parsed.fragment or parsed.username or parsed.password):
            parser.error(f'Only HTTPS URLs on {HOST} without fragments are allowed: {url}')
    key = (ROOT / 'source' / 'indexnow-key.txt').read_text().strip()
    payload = json.dumps({'host': HOST, 'key': key, 'urlList': urls}).encode()
    request = urllib.request.Request(ENDPOINT, data=payload,
                                     headers={'Content-Type': 'application/json; charset=utf-8'},
                                     method='POST')
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            print(f'IndexNow HTTP {response.status}: {len(urls)} URL(s) received.')
            print('Acceptance does not guarantee crawling or indexing.')
    except urllib.error.HTTPError as exc:
        raise SystemExit(f'IndexNow rejected the request: HTTP {exc.code}.') from exc
    except urllib.error.URLError as exc:
        raise SystemExit(f'Could not reach IndexNow: {exc.reason}.') from exc


if __name__ == '__main__':
    main()
