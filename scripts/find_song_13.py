import urllib.request
import urllib.parse
import json

for t in ['Yeh Dosti Hum Nahin Todenge', 'Dum Maro Dum', 'Roop Tera Mastana', 'Chaiyya']:
    q = f'title:("{t}") AND mediatype:audio'
    url = f'https://archive.org/advancedsearch.php?q={urllib.parse.quote(q)}&fl[]=identifier,title&rows=3&output=json'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=8) as r:
            docs = json.loads(r.read().decode())['response']['docs']
            for d in docs:
                print(t, "->", d['identifier'], "|", d['title'])
    except Exception as e:
        print(t, "Error:", e)
