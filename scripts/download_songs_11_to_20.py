import os
import urllib.request
import urllib.parse
import subprocess

SONG_DIR = os.path.abspath("public/assets/questions/audio/song")
RAW_DIR = os.path.abspath("scripts/raw_songs_extra")

os.makedirs(SONG_DIR, exist_ok=True)
os.makedirs(RAW_DIR, exist_ok=True)

EXTRA_SONGS = [
    {
        "filename": "song_clue_11.mp3",
        "title": "Ek Chatur Naar Karke Sringaar",
        "film": "Padosan (1968)",
        "composer": "R.D. Burman",
        "url": "https://archive.org/download/dc-4484-ek-chatur-naar-kishore-kumar-manna-dey-mehmood-padosan/DC%204484%2C%20ek%20chatur%20naar%2C%20kishore%20kumar%2C%20manna%20dey%20%26%20mehmood%2C%20padosan.mp3",
        "start": "00:00:30",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_12.mp3",
        "title": "Haal Kaisa Hai Janab Ka",
        "film": "Chalti Ka Naam Gaadi (1958)",
        "composer": "S.D. Burman",
        "url": "https://archive.org/download/haal-kaisa-hai-janab/Haal_Kaisa_Hai_Janab_.mp3",
        "start": "00:00:20",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_13.mp3",
        "title": "Yeh Dosti Hum Nahin Todenge",
        "film": "Sholay (1975)",
        "composer": "R.D. Burman",
        "url": "https://archive.org/download/sholay-1975/SHOLAY%201975.mp3",
        "start": "00:04:10",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_14.mp3",
        "title": "Tujhe Dekha Toh Yeh Jaana Sanam",
        "film": "Dilwale Dulhania Le Jayenge (1995)",
        "composer": "Jatin-Lalit",
        "url": "https://archive.org/download/tujhe-dekha-to-/Tujhe%20Dekha%20To%20-%20Dilwale%20Dulhania%20Le%20Jayenge%20128%20Kbps.mp3",
        "start": "00:00:15",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_15.mp3",
        "title": "Chinna Chinna Aasai / Dil Hai Chhota Sa",
        "film": "Roja (1992)",
        "composer": "A.R. Rahman",
        "url": "https://archive.org/download/ChinnaChinnaAasai/Chinna%20Chinna%20Aasai.mp3",
        "start": "00:00:10",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_16.mp3",
        "title": "Kehna Hi Kya",
        "film": "Bombay (1995)",
        "composer": "A.R. Rahman",
        "url": "https://archive.org/download/KehnaHiKyaCover-ArpitaBhattacharyaBombayARRahman/Kehna_Hi_Kya_%28Cover%29_%E2%80%93_Arpita_Bhattacharya__Bombay__AR_Rahman.mp3",
        "start": "00:00:05",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_17.mp3",
        "title": "Ajeeb Dastan Hai Yeh",
        "film": "Dil Apna Aur Preet Parai (1960)",
        "composer": "Shankar-Jaikishan",
        "url": "https://archive.org/download/AjeebDastanHaiYeCover2ByAlpana/Ajeeb%20dastan%20hai%20ye%20Cover2%20by%20Alpana.mp3",
        "start": "00:00:12",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_18.mp3",
        "title": "Pardesi Pardesi",
        "film": "Raja Hindustani (1996)",
        "composer": "Nadeem-Shravan",
        "url": "https://archive.org/download/pardesi-pardesi-my-mp-3-song/Pardesi%20Pardesi%28MyMp3Song%29.mp3",
        "start": "00:00:20",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_19.mp3",
        "title": "Sare Jahan Se Acha (National Melody)",
        "film": "Indian National Heritage",
        "composer": "Traditional Folk & All India Radio",
        "url": "https://upload.wikimedia.org/wikipedia/commons/9/90/Sare_Jahan_Se_Acha_-_Music.ogg",
        "start": "00:00:05",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_20.mp3",
        "title": "Vande Mataram (Mohan Veena Instrumental)",
        "film": "Grammy Award Rendition",
        "composer": "Pt. Vishwa Mohan Bhatt",
        "url": "https://upload.wikimedia.org/wikipedia/commons/b/ba/Vande_Mataram_on_Mohan_Veena.ogg",
        "start": "00:00:15",
        "duration": "7.5"
    }
]

for idx, item in enumerate(EXTRA_SONGS, 11):
    ext = ".ogg" if item["url"].endswith(".ogg") else ".mp3"
    raw_path = os.path.join(RAW_DIR, f"raw_{idx}{ext}")
    out_path = os.path.join(SONG_DIR, item["filename"])
    
    print(f"Downloading Song {idx}: {item['title']}...")
    req = urllib.request.Request(item["url"], headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r, open(raw_path, 'wb') as f:
            f.write(r.read())
        
        cmd = [
            'ffmpeg', '-y',
            '-ss', item["start"],
            '-i', raw_path,
            '-t', item["duration"],
            '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
            '-codec:a', 'libmp3lame', '-b:a', '192k',
            out_path
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        print(f"Processed: {item['filename']} ({os.path.getsize(out_path):,} bytes)")
        if os.path.exists(raw_path):
            os.remove(raw_path)
    except Exception as e:
        print(f"Error on Song {idx} ({item['title']}):", e)

print("Downloaded and processed all 10 extra songs.")
