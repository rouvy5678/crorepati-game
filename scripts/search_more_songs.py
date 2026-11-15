import urllib.request
import urllib.parse
import json

def search_title(title):
    q = f'title:("{title}") AND mediatype:audio'
    url = f'https://archive.org/advancedsearch.php?q={urllib.parse.quote(q)}&fl[]=identifier,title&rows=3&output=json'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            docs = json.loads(r.read().decode())['response']['docs']
            for d in docs:
                print(f"[{title}] ->", d['identifier'], "|", d['title'])
    except Exception as e:
        print(title, "Error:", e)

for t in [
    'Tujhe Dekha To',
    'Dil Hai Chhota Sa',
    'Chinna Chinna Aasai',
    'Khaike Paan',
    'Om Shanti Om',
    'Ghanan Ghanan',
    'Dholi Taro',
    'Pardesi Pardesi',
    'Tere Bina',
    'Ajeeb Dastan'
]:
    search_title(t)
