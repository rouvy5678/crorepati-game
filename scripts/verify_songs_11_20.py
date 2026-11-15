import urllib.request
import urllib.parse
import json

checks = [
    ("tujhe-dekha-to-", "DDLJ"),
    ("ChinnaChinnaAasai", "Roja"),
    ("KehnaHiKyaCover-ArpitaBhattacharyaBombayARRahman", "Bombay"),
    ("ajeeb-dastan-hai-yeh", "Ajeeb Dastan"),
    ("pardesi-pardesi-my-mp-3-song", "Pardesi Pardesi")
]

for it, label in checks:
    url = f"https://archive.org/metadata/{it}/files"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            data = json.loads(r.read().decode())
            mp3s = [f['name'] for f in data.get('result', []) if f['name'].endswith('.mp3')]
            print(f"[{label}] ({it}):", mp3s[:2])
    except Exception as e:
        print(f"[{label}] Error:", e)
