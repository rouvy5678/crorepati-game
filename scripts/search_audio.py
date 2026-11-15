import urllib.request
import urllib.parse
import json

songs = [
    'Chaiyya Chaiyya',
    'Kal Ho Naa Ho',
    'Lag Ja Gale',
    'Chura Liya Hai Tumne',
    'Mere Sapno Ki Rani',
    'Maa Tujhe Salaam',
    'Jai Ho',
    'Tum Hi Ho',
    'Naatu Naatu',
    'Why This Kolaveri Di'
]

def search_exact(title):
    q = f'title:("{title}") AND mediatype:audio'
    url = f'https://archive.org/advancedsearch.php?q={urllib.parse.quote(q)}&fl[]=identifier,title,downloads&rows=10&sort[]=downloads+desc&output=json'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            docs = json.loads(r.read().decode()).get('response', {}).get('docs', [])
            print(f'=== {title} ({len(docs)} found) ===')
            for d in docs[:5]:
                print('  ', d.get('identifier'), '|', d.get('title'))
    except Exception as e:
        print(title, 'Error:', e)

for s in songs:
    search_exact(s)
