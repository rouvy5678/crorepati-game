import urllib.request
import urllib.parse
import json

candidates = [
    ('Amitabh Bachchan', ['Amitabh Bachchan 2013', 'Amitabh Bachchan at 63rd Filmfare Awards', 'Amitabh Bachchan']),
    ('Shah Rukh Khan', ['Shah Rukh Khan in 2023', 'Shah Rukh Khan at 63rd Filmfare Awards', 'Shah Rukh Khan']),
    ('Rajinikanth', ['Rajinikanth in 2013', 'Rajinikanth at 60th Britannia Filmfare Awards', 'Rajinikanth']),
    ('Lata Mangeshkar', ['Lata Mangeshkar in 2008', 'Lata Mangeshkar 2', 'Lata Mangeshkar']),
    ('A.R. Rahman', ['A. R. Rahman at the 2018 Toronto International Film Festival', 'A. R. Rahman (2018)', 'A.R. Rahman']),
    ('Asha Bhosle', ['Asha Bhosle in 2014', 'Asha Bhosle at an event', 'Asha Bhosle']),
    ('Sachin Tendulkar', ['Sachin Tendulkar 2012', 'Sachin Tendulkar in 2014', 'Sachin Tendulkar']),
    ('M.S. Dhoni', ['MS Dhoni in 2011', 'MS Dhoni at an event', 'Mahendra Singh Dhoni']),
    ('Virat Kohli', ['Virat Kohli in 2016', 'Virat Kohli in 2017', 'Virat Kohli']),
    ('P.V. Sindhu', ['PV Sindhu in 2019', 'P. V. Sindhu in 2016', 'PV Sindhu']),
    ('Mary Kom', ['Mary Kom in 2018', 'Mary Kom at an event', 'Mary Kom']),
    ('Mahatma Gandhi', ['Mahatma-Gandhi, studio, 1931', 'Portrait of Mahatma Gandhi', 'Mahatma Gandhi in 1942']),
    ('Subhas Chandra Bose', ['Subhash Chandra Bose 1938', 'Subhas Chandra Bose in 1943', 'Netaji Subhash Chandra Bose']),
    ('Sardar Vallabhbhai Patel', ['Sardar Vallabhbhai Patel', 'Sardar Patel in 1949', 'Vallabhbhai Patel']),
    ('Jawaharlal Nehru', ['Jawaharlal Nehru, circa 1925', 'Jawaharlal Nehru 1947', 'Jawaharlal Nehru in 1942']),
    ('A.P.J. Abdul Kalam', ['A. P. J. Abdul Kalam in 2008', 'APJ Abdul Kalam 2015', 'A. P. J. Abdul Kalam']),
    ('Kalpana Chawla', ['Kalpana Chawla, NASA photo portrait in orange suit', 'Kalpana Chawla']),
    ('Ratan Tata', ['Ratan Tata 2011 (cropped)', 'Ratan Tata in 2012', 'Ratan Tata']),
    ('Satyajit Ray', ['Satyajit Ray in 1980s', 'Satyajit Ray 1989', 'Satyajit Ray with camera']),
    ('Rabindranath Tagore', ['Rabindranath Tagore', 'Rabindranath Tagore in 1915', 'Tagore 1930'])
]

headers = {'User-Agent': 'CrorepatiKBCApp/2.0 (Cultural Quiz; contact@kbc.local)'}

resolved = {}

for name, titles in candidates:
    found = False
    for t in titles:
        fname = f"File:{t}.jpg"
        url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(fname)}&prop=imageinfo&iiprop=url|size&format=json"
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req) as resp:
                data = json.loads(resp.read().decode())
                p = list(data['query']['pages'].values())[0]
                if 'imageinfo' in p and p['imageinfo']:
                    info = p['imageinfo'][0]
                    resolved[name] = {
                        'title': p['title'],
                        'url': info['url'],
                        'width': info.get('width'),
                        'height': info.get('height')
                    }
                    print(f"[EXACT] {name}: {t}.jpg ({info.get('width')}x{info.get('height')})")
                    found = True
                    break
        except Exception:
            pass

    if not found:
        # Fallback to search query
        search_q = f'"{name}" portrait filetype:bitmap'
        url = f"https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch={urllib.parse.quote(search_q)}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|size&format=json"
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req) as resp:
                data = json.loads(resp.read().decode())
                if 'query' in data and 'pages' in data['query']:
                    pages = list(data['query']['pages'].values())
                    for p in pages:
                        if 'imageinfo' in p and p['imageinfo']:
                            info = p['imageinfo'][0]
                            resolved[name] = {
                                'title': p['title'],
                                'url': info['url'],
                                'width': info.get('width'),
                                'height': info.get('height')
                            }
                            print(f"[SEARCH] {name}: {p['title']} ({info.get('width')}x{info.get('height')})")
                            found = True
                            break
        except Exception as e:
            print(f"[ERROR] {name}: {e}")

print(f"\nResolved {len(resolved)} of {len(candidates)} personalities.")
with open('scripts/resolved_personality_photos.json', 'w') as f:
    json.dump(resolved, f, indent=2)
