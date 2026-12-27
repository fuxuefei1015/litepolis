#!/usr/bin/env python3
"""Submit all URLs in web/sitemap.xml to IndexNow (Bing, ChatGPT Search, Yandex, etc.)."""
from __future__ import annotations

import json
import pathlib
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

HOST = "litepolis.com"
KEY = "c7e9a4b21f8d4e6093a5c2d8f1b7e409"
KEY_LOCATION = f"https://{HOST}/{KEY}.txt"
ENDPOINT = "https://api.indexnow.org/indexnow"

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITEMAP_PATH = ROOT / "web" / "sitemap.xml"


def collect_urls() -> list[str]:
    tree = ET.parse(SITEMAP_PATH)
    root = tree.getroot()
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    urls = [el.text.strip() for el in root.findall("sm:url/sm:loc", ns) if el.text and el.text.strip()]
    llms_url = f"https://{HOST}/llms.txt"
    if llms_url not in urls:
        urls.append(llms_url)
    return urls


def main() -> int:
    urls = collect_urls()
    payload = {
        "host": HOST,
        "key": KEY,
        "keyLocation": KEY_LOCATION,
        "urlList": urls,
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        ENDPOINT,
        data=data,
        headers={"Content-Type": "application/json; charset=utf-8", "User-Agent": "LitepolisIndexNow/1.0"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            body = resp.read().decode("utf-8", errors="replace").strip()
            print(f"[OK] IndexNow HTTP {resp.status} — submitted {len(urls)} URLs")
            if body:
                print(body)
            return 0
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace").strip()
        print(f"[ERR] IndexNow HTTP {exc.code}: {body}", file=sys.stderr)
        return 1
    except Exception as exc:
        print(f"[ERR] IndexNow request failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
