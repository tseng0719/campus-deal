import re
import urllib.request
from pathlib import Path

UA = {"User-Agent": "Mozilla/5.0 CampusDealBot/1.0"}
OUT = Path("public/illustrations")
OUT.mkdir(parents=True, exist_ok=True)

# Curated Girly Sozai material pages (person / lifestyle related)
PAGES = {
    "phone-woman": "https://girlysozai.com/person/1627/",
    "shopping-woman": "https://girlysozai.com/",  # fallback discover
}

# Direct category search listing pages
LISTINGS = [
    "https://girlysozai.com/person/",
    "https://girlysozai.com/item/",
    "https://girlysozai.com/livingthing/",
]


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=40) as res:
        return res.read().decode("utf-8", "ignore")


def find_material_links(html: str):
    return sorted(set(re.findall(r'https://girlysozai.com/(?:person|item|livingthing)/\d+/?', html)))


def find_download_images(html: str):
    # Prefer transparent png/svg under wp-content or assets
    candidates = re.findall(
        r'(https://girlysozai.com/[^\"\'\s>]+\.(?:png|svg|jpg|jpeg|webp))',
        html,
        flags=re.I,
    )
    # Also relative
    relative = re.findall(r'((?:/wp-content|/assets)[^\"\'\s>]+\.(?:png|svg|jpg|jpeg|webp))', html, flags=re.I)
    for r in relative:
        candidates.append("https://girlysozai.com" + r)
    # Prefer png without -150x size variants first
    cleaned = []
    for c in candidates:
        if "ogp" in c or "favicon" in c:
            continue
        cleaned.append(c.split("?")[0])
    return list(dict.fromkeys(cleaned))


def download(url: str, dest: Path):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as res:
        dest.write_bytes(res.read())
    print("saved", dest.name, dest.stat().st_size)


def main():
    material_pages = []
    for listing in LISTINGS:
        try:
            html = fetch(listing)
            material_pages.extend(find_material_links(html))
            print(listing, "materials", len(find_material_links(html)))
        except Exception as e:
            print("listing fail", listing, e)

    # Specific known pages
    material_pages = [
        "https://girlysozai.com/person/1627/",
        *material_pages[:30],
    ]
    material_pages = list(dict.fromkeys(material_pages))

    saved = 0
    for i, page in enumerate(material_pages):
        if saved >= 12:
            break
        try:
            html = fetch(page)
            imgs = find_download_images(html)
            # Prefer larger png
            pngs = [u for u in imgs if u.lower().endswith(".png") and "-150x" not in u and "-300x" not in u]
            svgs = [u for u in imgs if u.lower().endswith(".svg")]
            pick = (pngs or svgs or imgs)
            if not pick:
                print("no img", page)
                continue
            url = pick[0]
            ext = Path(url).suffix.lower() or ".png"
            dest = OUT / f"sozai-{saved+1:02d}{ext}"
            download(url, dest)
            saved += 1
            print("from", page)
        except Exception as e:
            print("fail", page, e)

    print("done saved", saved)


if __name__ == "__main__":
    main()
