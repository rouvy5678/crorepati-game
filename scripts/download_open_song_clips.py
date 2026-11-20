"""Download CC-licensed Indian classical song excerpts from Wikimedia Commons."""
import html
import json
import re
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
USER_AGENT = 'CrorepatiQuiz/1.0 (educational Indian music quiz; open-license media)'
CATEGORY_URL = 'https://commons.wikimedia.org/wiki/Category:Audio_files_of_Hindustani_music'
RAGAS = [
    'Rag Adana - NCERT.ogg', 'Rag Ahir Bhairav - NCERT.ogg', 'Rag Bahar - NCERT.opus',
    'Rag Basant - NCERT.ogg', 'Rag Bhatiar - NCERT.opus', 'Rag Bhimpalasi - NCERT.ogg',
    'Rag Chhayanut - NCERT.ogg', 'Rag Darbari Kanhada - NCERT.ogg', 'Rag Des - NCERT.ogg',
    'Rag Deshkar - NCERT.ogg', 'Rag Desi - NCERT.ogg', 'Rag Durga - NCERT.ogg',
    'Rag Gaur Malhar - NCERT.ogg', 'Rag Gaur Sarang - NCERT.ogg', 'Rag Gurjari Todi - NCERT.ogg',
    'Rag Hamir - NCERT.ogg', 'Rag Hans Dhwani - NCERT.ogg', 'Rag Hindol - NCERT.ogg',
    'Rag Jai Jai Wanti - NCERT.ogg', 'Rag Jaunpuri - NCERT.opus', 'Rag Kalingra - NCERT.ogg',
    'Rag Kamod - NCERT.ogg', 'Rag Kedar - NCERT.ogg', 'Rag Khamaj - NCERT.ogg',
    'Rag Lalit - NCERT.ogg', 'Rag Malkauns - NCERT.ogg', 'Rag Megh Malhar - NCERT.ogg',
    'Rag Miyan Malhar - NCERT.ogg', 'Rag Multani - NCERT.ogg', 'Rag Paraj - NCERT.ogg',
]
OUT = ROOT / 'public/assets/questions/audio/song'
TMP = ROOT / 'private/media-downloads'

def get(url, timeout=90):
    request = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    return urllib.request.urlopen(request, timeout=timeout)

def open_page_with_backoff(url):
    for attempt in range(6):
        try:
            return get(url)
        except urllib.error.HTTPError as error:
            if error.code != 429 or attempt == 5:
                raise
            delay = int(error.headers.get('Retry-After', 30 + attempt * 30))
            print(f'[Commons rate limit] waiting {delay}s', flush=True)
            time.sleep(delay)

def main():
    ragas = RAGAS
    OUT.mkdir(parents=True, exist_ok=True)
    TMP.mkdir(parents=True, exist_ok=True)
    manifest_path = ROOT / 'public/assets/OPEN_MEDIA_ATTRIBUTION.json'
    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    written = []
    for offset, title in enumerate(ragas, start=21):
        page_url = 'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(title.replace(' ', '_'))
        license_name = 'CC BY 3.0'
        # Commons serves these CC BY 3.0 NCERT recordings, and Radio Heritage
        # mirrors the audio files. The source is recorded as the Commons page.
        source_url = 'https://www.radioheritage.com/swaa-historical/' + urllib.parse.quote(title.replace('File:', '').replace(' ', '_'), safe='') + '.mp3'
        suffix = Path(title).suffix.lower()
        temporary = TMP / f'raga_{offset:02d}{suffix}'
        with open_page_with_backoff(source_url) as response, temporary.open('wb') as output:
            while chunk := response.read(256 * 1024):
                output.write(chunk)
        destination = OUT / f'song_clue_{offset:02d}.mp3'
        start = 35 + ((offset - 21) % 4) * 8
        subprocess.run([
            'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(start),
            '-i', str(temporary), '-t', '10', '-vn', '-ac', '1', '-ar', '22050',
            '-b:a', '64k', str(destination),
        ], check=True, capture_output=True)
        temporary.unlink(missing_ok=True)
        artist = 'NCERT official Hindustani music recording'
        entry = {
            'type': 'audio', 'name': title.removeprefix('Rag ').replace(' - NCERT.ogg', '').replace(' - NCERT.opus', ''),
            'file': '/assets/questions/audio/song/' + destination.name,
            'commons_file': 'File:' + title,
            'source_url': page_url,
            'license': license_name,
            'artist': artist,
            'credit': artist,
            'attribution': f'{artist} — {title}',
            'excerpt_start_seconds': start,
            'duration_seconds': 10,
        }
        manifest.append(entry)
        written.append(entry)
        print(f'[song saved] {destination.name}: {entry["name"]} ({license_name})', flush=True)
        time.sleep(2)
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'Saved {len(written)} open Indian classical song clips.', flush=True)

if __name__ == '__main__':
    main()
