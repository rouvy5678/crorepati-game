"""Fetch additional openly licensed Indian personality portraits from Commons."""
import html
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
USER_AGENT = 'KBCQuestionBank/1.0 (open licensed educational quiz media)'

PHOTO_SOURCES = [
    ('Swami Vivekananda', 'File:Swamiji 1-Sapta.jpg'),
    ('Lal Bahadur Shastri', 'File:LB Shastri.jpg'),
    ('Atal Bihari Vajpayee', 'File:A B Vajpayee (cropped).jpg'),
    ('Rani Lakshmibai', 'File:Rani Lakshmibai contemporary portrait.jpg'),
    ('Raja Ram Mohan Roy', 'File:Bust portrait of the Hindu reformer Ram Mohan Roy..jpg'),
    ('Annie Besant', 'File:Annie Besant, half-length portrait, seated, facing slightly right LCCN91786293.jpg'),
    ('Narayana Guru', 'File:NARAYANA GURU-2, - OIL PAINTING BY RAJASEKHARAN.jpg'),
    ('Jagadish Chandra Bose', 'File:Jagadish Chandra Bose - A22267.jpg'),
    ('Rajendra Prasad', 'File:Black and white portrait photograph of Rajendra Prasad presented to the US.jpg'),
    ('Maulana Abul Kalam Azad', 'File:Maulana Abul Kalam Azad.jpg'),
    ('Bal Gangadhar Tilak', 'File:Bal Gangadhar Tilak.jpg'),
    ('Dadabhai Naoroji', 'File:Dadabhai Naoroji, 1892.jpg'),
    ('Gopal Krishna Gokhale', 'File:GKGokhale.jpg'),
]

def main():
    output_dir = ROOT / 'public/assets/questions/images/people'
    manifest_path = ROOT / 'public/assets/OPEN_MEDIA_ATTRIBUTION.json'
    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    new_entries = []
    for index, (name, title) in enumerate(PHOTO_SOURCES, start=51):
        try:
            page_url = 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_'))
            request = urllib.request.Request(page_url, headers={'User-Agent': USER_AGENT})
            page_html = urllib.request.urlopen(request, timeout=45).read().decode('utf-8', 'replace')
            urls = [html.unescape(url) for url in re.findall(r'https://upload\.wikimedia\.org/wikipedia/commons/[^"\\ ]+', page_html)]
            image_url = next((url.split('?')[0] for url in urls if '/thumb/' not in url and Path(urllib.parse.urlparse(url).path).suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')), None)
            if not image_url:
                print(f'[original image missing] {name}: {title}', flush=True)
                continue
            license_match = re.search(r'class="licensetpl(?:&#95;|_)short"[^>]*>([^<]+)', page_html)
            license_name = html.unescape(license_match.group(1)).strip() if license_match else ''
            if not (license_name.lower().startswith(('cc by', 'cc0', 'pd', 'public domain'))):
                print(f'[license rejected] {name}: {title}', flush=True)
                continue
            suffix = Path(urllib.parse.urlparse(image_url).path).suffix.lower()
            if suffix not in ('.jpg', '.jpeg', '.png', '.webp'):
                print(f'[unsupported image] {name}', flush=True)
                continue
            filename = f'person_{index:02d}{suffix}'
            request = urllib.request.Request(image_url, headers={'User-Agent': USER_AGENT})
            with urllib.request.urlopen(request, timeout=90) as response, (output_dir / filename).open('wb') as output:
                output.write(response.read())
            author_match = re.search(r'id="fileinfotpl_aut"[\s\S]*?<td>([\s\S]*?)</td>', page_html)
            author = re.sub(r'<[^>]+>', '', author_match.group(1)).strip() if author_match else ''
            entry = {
                'type': 'visual', 'name': name,
                'file': '/assets/questions/images/people/' + filename,
                'commons_file': title,
                'source_url': page_url,
                'license': license_name,
                'artist': html.unescape(author),
                'credit': html.unescape(author),
                'attribution': f'{author} — {title}' if author else title,
                'note': 'License, creator, and source details retrieved from the Commons file page.',
            }
            new_entries.append(entry)
            print(f'[portrait saved] {name}: {title} ({entry["license"]})', flush=True)
            time.sleep(1.5)
        except Exception as error:
            print(f'[portrait error] {name}: {error}', flush=True)
    manifest.extend(new_entries)
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'Saved {len(new_entries)} additional portraits; attribution manifest now has {len(manifest)} entries.')

if __name__ == '__main__':
    main()
