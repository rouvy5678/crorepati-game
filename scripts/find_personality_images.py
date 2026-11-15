import urllib.request, urllib.parse, json

headers = {'User-Agent': 'CrorepatiKBCApp/2.0 (Cultural Quiz; contact@kbc.local)'}

personalities = [
    'Amitabh Bachchan',
    'Shah Rukh Khan',
    'Rajinikanth',
    'Lata Mangeshkar',
    'A.R. Rahman',
    'Asha Bhosle',
    'Sachin Tendulkar',
    'M.S. Dhoni',
    'Virat Kohli',
    'P.V. Sindhu',
    'Mary Kom',
    'Mahatma Gandhi',
    'Subhas Chandra Bose',
    'Sardar Vallabhbhai Patel',
    'Jawaharlal Nehru',
    'A.P.J. Abdul Kalam',
    'Kalpana Chawla',
    'Ratan Tata',
    'Satyajit Ray',
    'Rabindranath Tagore'
]

results = []
for name in personalities:
    query = f"{name} portrait filetype:bitmap"
    url = f"https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch={urllib.parse.quote(query)}&gsrnamespace=6&gsrlimit=3&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode())
            if 'query' in data and 'pages' in data['query']:
                pages = list(data['query']['pages'].values())
                # Pick the first page with valid imageinfo
                found = False
                for p in pages:
                    if 'imageinfo' in p and p['imageinfo']:
                        info = p['imageinfo'][0]
                        results.append({
                            'name': name,
                            'title': p['title'],
                            'url': info['url'],
                            'width': info.get('width', 0),
                            'height': info.get('height', 0)
                        })
                        print(f"[FOUND] {name}: {p['title']} ({info.get('width')}x{info.get('height')})")
                        found = True
                        break
                if not found:
                    print(f"[NOT FOUND] {name}")
            else:
                print(f"[NO QUERY] {name}")
    except Exception as e:
        print(f"[ERROR] {name}: {e}")

print(f"\nTotal resolved: {len(results)} of {len(personalities)}")
with open('scripts/personality_urls.json', 'w') as f:
    json.dump(results, f, indent=2)
