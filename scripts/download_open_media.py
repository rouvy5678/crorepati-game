"""Download free-licensed Indian musician audio and personality portraits from Commons."""
import html
import json
import re
import subprocess
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36'
API = 'https://commons.wikimedia.org/w/api.php'
_last_request = 0.0

PEOPLE = [
    'Mahatma Gandhi', 'Subhas Chandra Bose', 'Sardar Vallabhbhai Patel',
    'Jawaharlal Nehru', 'A. P. J. Abdul Kalam', 'Kalpana Chawla', 'Ratan Tata',
    'Satyajit Ray', 'Rabindranath Tagore', 'Homi J. Bhabha', 'C. V. Raman',
    'Amartya Sen', 'B. R. Ambedkar', 'Mother Teresa', 'Indira Gandhi',
    'Sarojini Naidu', 'M. S. Subbulakshmi', 'Ravi Shankar', 'Zakir Hussain',
    'Kishore Kumar', 'Mohammed Rafi', 'Bhimsen Joshi', 'M. F. Husain',
    'Raja Ravi Varma', 'Dadasaheb Phalke', 'Madhubala', 'Dev Anand',
    'Dilip Kumar', 'Sridevi', 'Aamir Khan', 'Priyanka Chopra',
    'Deepika Padukone', 'Mary Kom', 'Milkha Singh', 'P. T. Usha',
    'Viswanathan Anand', 'Sania Mirza', 'Neeraj Chopra', 'Vikram Sarabhai',
    'M. S. Swaminathan',
]

def api(params):
    global _last_request
    url = API + '?' + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    for attempt in range(6):
        delay = 2.0 - (time.time() - _last_request)
        if delay > 0:
            time.sleep(delay)
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                payload = json.loads(response.read().decode('utf-8'))
                _last_request = time.time()
                return payload
        except urllib.error.HTTPError as error:
            if error.code != 429 or attempt == 5:
                raise
            wait = int(error.headers.get('Retry-After', 5 + attempt * 5))
            print(f'[Commons rate limit] waiting {wait}s')
            time.sleep(wait)

def clean(value):
    value = re.sub(r'<[^>]+>', '', value or '')
    return html.unescape(re.sub(r'\s+', ' ', value)).strip()

def usable_license(metadata):
    license_name = clean(metadata.get('LicenseShortName', {}).get('value', '')).lower()
    return (license_name.startswith('cc by') or license_name.startswith('cc0') or
            'public domain' in license_name or license_name.startswith('pd'))

def commons_page(title):
    result = api({
        'action': 'query', 'titles': title, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata', 'format': 'json',
    })
    page = next(iter(result['query']['pages'].values()))
    if page.get('missing') is not None or not page.get('imageinfo'):
        raise RuntimeError(f'No media information for {title}')
    return page, page['imageinfo'][0]

def image_candidate(name):
    search = api({
        'action': 'query', 'generator': 'search',
        'gsrsearch': f'"{name}" portrait', 'gsrnamespace': 6,
        'gsrlimit': 12, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata', 'format': 'json',
    })
    pages = list(search.get('query', {}).get('pages', {}).values())
    tokens = [t.lower().strip('.,') for t in name.split() if len(t.strip('.,')) > 2]
    valid = []
    for page in pages:
        if not page.get('imageinfo'):
            continue
        info = page['imageinfo'][0]
        metadata = info.get('extmetadata', {})
        title = page['title'].lower()
        if not usable_license(metadata) or info.get('width', 0) < 300 or info.get('height', 0) < 300:
            continue
        suffix = Path(urllib.parse.urlparse(info.get('url', '')).path).suffix.lower()
        if suffix not in ('.jpg', '.jpeg', '.png', '.webp'):
            continue
        if not any(token in title for token in tokens[-2:]):
            continue
        if any(term in title for term in ('logo', 'poster', 'stamp', 'collage', 'group photo')):
            continue
        score = sum(2 for token in tokens if token in title)
        score += 2 if 'portrait' in title else 0
        score += 1 if 'jpg' in title else 0
        valid.append((score, page, info))
    if not valid:
        return None
    valid.sort(key=lambda x: (x[0], x[2].get('width', 0) * x[2].get('height', 0)), reverse=True)
    _, page, info = valid[0]
    return {'name': name, 'title': page['title'], 'info': info}

def download(url, destination):
    global _last_request
    destination.parent.mkdir(parents=True, exist_ok=True)
    request = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    for attempt in range(6):
        delay = 2.0 - (time.time() - _last_request)
        if delay > 0:
            time.sleep(delay)
        try:
            with urllib.request.urlopen(request, timeout=90) as response, destination.open('wb') as output:
                while True:
                    chunk = response.read(1024 * 256)
                    if not chunk:
                        break
                    output.write(chunk)
                _last_request = time.time()
                return
        except urllib.error.HTTPError as error:
            if error.code != 429 or attempt == 5:
                raise
            wait = int(error.headers.get('Retry-After', 8 + attempt * 8))
            print(f'[Commons file rate limit] waiting {wait}s')
            time.sleep(wait)

def make_portraits():
    output_dir = ROOT / 'public/assets/questions/images/people'
    results = []
    for index, name in enumerate(PEOPLE, start=11):
        try:
            candidate = image_candidate(name)
            if not candidate:
                print(f'[portrait missing] {name}')
                continue
            info = candidate['info']
            suffix = Path(urllib.parse.urlparse(info['url']).path).suffix.lower()
            filename = f'person_{index:02d}{suffix}'
            destination = output_dir / filename
            image_url = info['url'].replace(
                'https://upload.wikimedia.org/',
                'https://i0.wp.com/upload.wikimedia.org/',
            )
            download(image_url, destination)
            metadata = info.get('extmetadata', {})
            results.append({
                'type': 'visual', 'name': name,
                'file': '/assets/questions/images/people/' + filename,
                'commons_file': candidate['title'],
                'source_url': 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(candidate['title'].replace(' ', '_')),
                'license': clean(metadata.get('LicenseShortName', {}).get('value', '')),
                'artist': clean(metadata.get('Artist', {}).get('value', '')),
                'credit': clean(metadata.get('Credit', {}).get('value', '')),
                'attribution': clean(metadata.get('Attribution', {}).get('value', '')),
            })
            print(f'[portrait saved] {name}: {candidate["title"]}')
        except Exception as error:
            print(f'[portrait error] {name}: {error}')
    results.sort(key=lambda x: x['name'])
    return results

def make_raga_audio():
    category = api({
        'action': 'query', 'list': 'categorymembers',
        'cmtitle': 'Category:Audio_files_of_Hindustani_music',
        'cmtype': 'file', 'cmlimit': 500, 'format': 'json',
    })['query']['categorymembers']
    candidates = [x['title'] for x in category if 'NCERT' in x['title'] and 'Rag' in x['title']]
    # Familiar, varied raga names; use only openly licensed Commons recordings.
    preferred = [
        'Rag Ahir Bhairav', 'Rag Adana', 'Rag Bahar', 'Rag Basant', 'Rag Bhimpalasi',
        'Rag Chhayanut', 'Rag Darbari Kanhada', 'Rag Des', 'Rag Deshkar', 'Rag Desi',
        'Rag Durga', 'Rag Gaur Malhar', 'Rag Gaur Sarang', 'Rag Gurjari Todi',
        'Rag Hamir', 'Rag Hans Dhwani', 'Rag Hindol', 'Rag Jaunpuri', 'Rag Kamod',
        'Rag Kedar', 'Rag Khamaj', 'Rag Lalit', 'Rag Malkauns', 'Rag Megh Malhar',
        'Rag Miyan Malhar', 'Rag Multani', 'Rag Peelu', 'Rag Puriya', 'Rag Ramkali',
        'Rag Tilang',
    ]
    selected = []
    for rag in preferred:
        title = next((x for x in candidates if x.split(':', 1)[-1].startswith(rag + ' - NCERT')), None)
        if title:
            selected.append(title)
    output_dir = ROOT / 'public/assets/questions/audio/raga'
    temp_dir = ROOT / 'private/media-downloads'
    manifest = []
    for index, title in enumerate(selected, start=1):
        try:
            _, info = commons_page(title)
            metadata = info.get('extmetadata', {})
            if not usable_license(metadata):
                print(f'[audio license skipped] {title}')
                continue
            suffix = Path(urllib.parse.urlparse(info['url']).path).suffix.lower()
            if suffix not in ('.ogg', '.oga', '.opus', '.wav'):
                print(f'[audio format skipped] {title}')
                continue
            temp_dir.mkdir(parents=True, exist_ok=True)
            source_template = str(temp_dir / f'raga_{index:02d}.%(ext)s')
            destination = output_dir / f'raga_{index:02d}.mp3'
            credit_html = metadata.get('Credit', {}).get('value', '')
            youtube_match = re.search(r'youtube\.com/watch\?v=([A-Za-z0-9_-]+)', credit_html)
            if not youtube_match:
                print(f'[audio source missing] {title}')
                continue
            video_url = 'https://www.youtube.com/watch?v=' + youtube_match.group(1)
            subprocess.run([
                'yt-dlp', '--no-playlist', '--quiet', '--no-warnings',
                '-f', 'bestaudio', '-o', source_template, video_url,
            ], check=True, capture_output=True)
            source = next(temp_dir.glob(f'raga_{index:02d}.*'), None)
            if not source:
                print(f'[audio download missing] {title}')
                continue
            # Keep a short music excerpt instead of shipping long source lessons.
            start = 25 + ((index - 1) % 3) * 5
            command = [
                'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(start),
                '-i', str(source), '-t', '12', '-vn', '-ac', '1', '-b:a', '96k', str(destination),
            ]
            subprocess.run(command, check=True, capture_output=True)
            source.unlink(missing_ok=True)
            manifest.append({
                'type': 'audio', 'name': title.split(':', 1)[-1].replace(' - NCERT', '').replace('.ogg', '').replace('.opus', ''),
                'file': '/assets/questions/audio/raga/' + destination.name,
                'commons_file': title,
                'source_url': 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_')),
                'license': clean(metadata.get('LicenseShortName', {}).get('value', '')),
                'artist': clean(metadata.get('Artist', {}).get('value', '')),
                'credit': clean(metadata.get('Credit', {}).get('value', '')),
                'excerpt_start_seconds': start, 'duration_seconds': 12,
                'recording_url': video_url,
            })
            print(f'[audio saved] {title}')
            time.sleep(1.2)
        except Exception as error:
            print(f'[audio error] {title}: {error}')
    return manifest

if __name__ == '__main__':
    image_items = make_portraits()
    audio_items = make_raga_audio()
    manifest_path = ROOT / 'public/assets/OPEN_MEDIA_ATTRIBUTION.json'
    manifest_path.write_text(json.dumps(image_items + audio_items, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Portraits saved: {len(image_items)}/{len(PEOPLE)}; raga excerpts saved: {len(audio_items)}/30')
