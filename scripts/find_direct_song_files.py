import urllib.request
import urllib.parse
import json

targets = [
    ("chaiyya-chaiyya-dil-se", "Chaiyya Chaiyya"),
    ("KalHoNaaHo-2003", "Kal Ho Naa Ho"),
    ("kal-ho-naa-ho", "Kal Ho Naa Ho alt"),
    ("woh-kaun-thi-lag-ja-gale", "Lag Ja Gale"),
    ("LagJaGaleCoverByAlpanaFeb17", "Lag Ja Gale cover"),
    ("chura-liya-hai-tumne-jo-dil-ko", "Chura Liya Hai Tumne"),
    ("M.S.160k", "Mere Sapno Ki Rani"),
    ("jai-ho", "Jai Ho"),
    ("LaguTumHiHo", "Tum Hi Ho"),
    ("naatu-naatu-pagal-world.com.se", "Naatu Naatu"),
    ("why-this-kolaveri-di-the-soup-of-love-128kbps", "Why This Kolaveri Di")
]

for identifier, label in targets:
    url = f"https://archive.org/metadata/{identifier}/files"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            data = json.loads(r.read().decode())
            mp3s = [f['name'] for f in data.get('result', []) if f['name'].lower().endswith('.mp3')]
            print(f"[{label}] ({identifier}):")
            for m in mp3s[:3]:
                print(f"   -> https://archive.org/download/{identifier}/{urllib.parse.quote(m)}")
    except Exception as e:
        print(f"[{label}] Error:", e)
