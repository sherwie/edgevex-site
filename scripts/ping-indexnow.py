#!/usr/bin/env python3
"""Ping IndexNow (Bing, ChatGPT Search, Yandex, Seznam) for new or updated EdgeVex URLs."""
import json
import sys
import urllib.request

HOST = "edgevex.com"
KEY = "7bc697522e1b4bf9a791d85ea11837bd"
KEY_LOCATION = f"https://{HOST}/{KEY}.txt"
ENDPOINT = "https://api.indexnow.org/indexnow"

DEFAULT_URLS = [
    "https://edgevex.com/",
    "https://edgevex.com/tools/zapier-to-make-calculator/",
    "https://edgevex.com/workflows/",
    "https://edgevex.com/workflows/overdue-invoice-reminders-google-sheets/",
    "https://edgevex.com/workflows/weekly-cash-flow-digest-google-sheets/",
    "https://edgevex.com/vs/make-vs-zapier/",
]


def ping(urls):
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
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        print(f"IndexNow HTTP {resp.status} for {len(urls)} URL(s)")
        for u in urls:
            print(" -", u)


if __name__ == "__main__":
    targets = sys.argv[1:] if len(sys.argv) > 1 else DEFAULT_URLS
    ping(targets)
