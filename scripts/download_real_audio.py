import os
import urllib.request
import urllib.parse
import subprocess
import json

RAW_DIR = os.path.abspath("scripts/raw_downloads")
SONG_DIR = os.path.abspath("public/assets/questions/audio/song")
FUNNY_DIR = os.path.abspath("public/assets/questions/audio/funny")

os.makedirs(RAW_DIR, exist_ok=True)
os.makedirs(SONG_DIR, exist_ok=True)
os.makedirs(FUNNY_DIR, exist_ok=True)

SONG_SOURCES = [
    {
        "filename": "song_clue_01.mp3",
        "title": "Chaiyya Chaiyya",
        "film": "Dil Se (1998)",
        "composer": "A.R. Rahman",
        "url": "https://archive.org/download/chaiyya-chaiyya-dil-se/Chaiyya%20Chaiyya%20-%20Dil%20Se.mp3",
        "start": "00:00:24",
        "duration": "7"
    },
    {
        "filename": "song_clue_02.mp3",
        "title": "Kal Ho Naa Ho",
        "film": "Kal Ho Naa Ho (2003)",
        "composer": "Shankar-Ehsaan-Loy",
        "url": "https://archive.org/download/kal-ho-naa-ho/Kal%20Ho%20Naa%20Ho.mp3",
        "start": "00:00:10",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_03.mp3",
        "title": "Lag Ja Gale",
        "film": "Woh Kaun Thi? (1964)",
        "composer": "Madan Mohan",
        "url": "https://archive.org/download/woh-kaun-thi-lag-ja-gale/Woh%20Kaun%20Thi%20-%20Lag%20Ja%20Gale.mp3",
        "start": "00:00:15",
        "duration": "7"
    },
    {
        "filename": "song_clue_04.mp3",
        "title": "Chura Liya Hai Tumne Jo Dil Ko",
        "film": "Yaadon Ki Baaraat (1973)",
        "composer": "R.D. Burman",
        "url": "https://archive.org/download/chura-liya-hai-tumne-jo-dil-ko/Chura%20Liya%20Hai%20Tumne%20Jo%20Dil%20Ko.mp3",
        "start": "00:00:01",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_05.mp3",
        "title": "Mere Sapno Ki Rani",
        "film": "Aradhana (1969)",
        "composer": "S.D. Burman",
        "url": "https://archive.org/download/M.S.160k/MereSapnoKiRani.mp3",
        "start": "00:00:06",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_06.mp3",
        "title": "Maa Tujhe Salaam",
        "film": "Vande Mataram (1997)",
        "composer": "A.R. Rahman",
        "url": "https://archive.org/download/ar-rahman-vande-mataram-1997/01.%20A.R.%20Rahman%20-%20Maa%20Tujhe%20Salaam.mp3",
        "start": "00:01:05",
        "duration": "7"
    },
    {
        "filename": "song_clue_07.mp3",
        "title": "Jai Ho",
        "film": "Slumdog Millionaire (2008)",
        "composer": "A.R. Rahman",
        "url": "https://archive.org/download/jai-ho/Jai%20Ho.mp3",
        "start": "00:00:48",
        "duration": "7"
    },
    {
        "filename": "song_clue_08.mp3",
        "title": "Tum Hi Ho",
        "film": "Aashiqui 2 (2013)",
        "composer": "Mithoon",
        "url": "https://archive.org/download/LaguTumHiHo/Arijit%20Singh%20-%20Tum%20Hi%20Ho.mp3",
        "start": "00:00:02",
        "duration": "7.5"
    },
    {
        "filename": "song_clue_09.mp3",
        "title": "Naatu Naatu",
        "film": "RRR (2022)",
        "composer": "M.M. Keeravani",
        "url": "https://archive.org/download/naatu-naatu-pagal-world.com.se/Naatu%20Naatu%28PagalWorld.com.se%29.mp3",
        "start": "00:00:18",
        "duration": "7"
    },
    {
        "filename": "song_clue_10.mp3",
        "title": "Why This Kolaveri Di",
        "film": "3 (2011)",
        "composer": "Anirudh Ravichander",
        "url": "https://archive.org/download/why-this-kolaveri-di-the-soup-of-love-128kbps/Why%20This%20Kolaveri%20Di%20The%20Soup%20of%20Love-128kbps.mp3",
        "start": "00:00:15",
        "duration": "7"
    }
]

FUNNY_SOURCES = [
    {
        "filename": "funny_clue_01.mp3",
        "title": "Surendra Sharma Hasya Kavi Standup",
        "genre": "Hindi Hasya Kavi Sammelan Comedy",
        "creator": "Surendra Sharma",
        "url": "https://archive.org/download/Dadhi/dadhi.mp3",
        "start": "00:00:30",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_02.mp3",
        "title": "Kishore Kumar Comic Dialogue",
        "genre": "Hindi Comedy Scene (Chalti Ka Naam Gaadi)",
        "creator": "Kishore Kumar & Madhubala",
        "url": "https://archive.org/download/haal-kaisa-hai-janab/Haal_Kaisa_Hai_Janab_.mp3",
        "start": "00:00:15",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_03.mp3",
        "title": "Kishore Kumar & Mehmood Comic Duel",
        "genre": "Comedy Jugalbandi (Padosan 1968)",
        "creator": "Kishore Kumar & Mehmood",
        "url": "https://archive.org/download/dc-4484-ek-chatur-naar-kishore-kumar-manna-dey-mehmood-padosan/DC%204484%2C%20ek%20chatur%20naar%2C%20kishore%20kumar%2C%20manna%20dey%20%26%20mehmood%2C%20padosan.mp3",
        "start": "00:01:45",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_04.mp3",
        "title": "Asrani Jailor Classic Comedy",
        "genre": "Bollywood Comedy Scene (Sholay 1975)",
        "creator": "Asrani",
        "url": "https://archive.org/download/sholay-1975/SHOLAY%201975.mp3",
        "start": "00:26:10",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_05.mp3",
        "title": "Funny Character Hindi Comedy Dialogue",
        "genre": "Animated Character Comic Banter",
        "creator": "Talking Tom & Ben News",
        "url": "https://archive.org/download/FunnyJokesInHindiUrduTalkingTomBenNewsEpisode3/Funny%20Jokes%20%20_%20in%20Hindi%20Urdu%20Talking%20Tom%20%26%20Ben%20News%20Episode%203.mp3",
        "start": "00:00:05",
        "duration": "7"
    },
    {
        "filename": "funny_clue_06.mp3",
        "title": "Abbott & Costello: Who's on First (Part 1)",
        "genre": "Classic Comedy Dialogue Routine",
        "creator": "Bud Abbott & Lou Costello",
        "url": "https://archive.org/download/78_whos-on-first-part-a_abbott-costello_gbia0106735a/Who%27s%20on%20First%3F%20-%20Part%20A%20-%20Abbott%20%26%20Costello.mp3",
        "start": "00:00:35",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_07.mp3",
        "title": "Abbott & Costello: Who's on First (Part 2)",
        "genre": "Classic Comedy Dialogue Routine",
        "creator": "Bud Abbott & Lou Costello",
        "url": "https://archive.org/download/78_whos-on-first-part-b_abbott-costello_gbia0106735b/Who%27s%20on%20First%3F%20-%20Part%20B%20-%20Abbott%20%26%20Costello.mp3",
        "start": "00:00:25",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_08.mp3",
        "title": "The Okeh Laughing Record (Infectious Laughter)",
        "genre": "Classic Novelty Laughter Record",
        "creator": "Lucie Bernardo & Otto Rathke (1922)",
        "url": "https://archive.org/download/78_the-okeh-laughing-record_gbia0046783a/The%20Okeh%20Laughing%20Record.mp3",
        "start": "00:00:40",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_09.mp3",
        "title": "Stan Freberg Radio Comedy Parody",
        "genre": "Radio Comedy Sketch",
        "creator": "Stan Freberg Show (CBS Radio)",
        "url": "https://archive.org/download/stan_freberg_show/01_1957-07-14_Musical_Sheep.mp3",
        "start": "00:03:10",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_10.mp3",
        "title": "Cartoon Comedic Rage & Gibberish",
        "genre": "Slapstick Cartoon Voice Performance",
        "creator": "Wikimedia Commons Audio Library",
        "url": "https://upload.wikimedia.org/wikipedia/commons/a/a8/Cartoon_Swearing.wav",
        "start": "00:00:00",
        "duration": "5.5"
    }
]

def download_and_clip(item, dest_dir):
    raw_name = "raw_" + item["filename"]
    if item["url"].endswith(".wav"):
        raw_name = raw_name.replace(".mp3", ".wav")
    raw_path = os.path.join(RAW_DIR, raw_name)
    out_path = os.path.join(dest_dir, item["filename"])

    if not os.path.exists(raw_path) or os.path.getsize(raw_path) == 0:
        print(f"Downloading {item['title']}...")
        req = urllib.request.Request(item["url"], headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
        try:
            with urllib.request.urlopen(req, timeout=40) as resp, open(raw_path, 'wb') as f:
                f.write(resp.read())
            print(f"Downloaded: {raw_name} ({os.path.getsize(raw_path):,} bytes)")
        except Exception as e:
            print(f"Failed to download {item['title']}: {e}")
            return False

    # Trim and normalize with FFmpeg
    cmd = [
        'ffmpeg', '-y',
        '-ss', item["start"],
        '-i', raw_path,
        '-t', item["duration"],
        '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
        '-codec:a', 'libmp3lame', '-b:a', '192k',
        out_path
    ]
    try:
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        size = os.path.getsize(out_path)
        print(f"Processed & verified: {item['filename']} ({size:,} bytes)")
        return True
    except Exception as e:
        print(f"FFmpeg error on {item['filename']}: {e}")
        return False

def main():
    print("=== DOWNLOADING 10 FAMOUS INDIAN SONG CLUES ===")
    for item in SONG_SOURCES:
        download_and_clip(item, SONG_DIR)

    print("\n=== DOWNLOADING 10 REAL FUNNY AUDIO CLIPS ===")
    for item in FUNNY_SOURCES:
        download_and_clip(item, FUNNY_DIR)

    print("\nAll downloads and audio trimming complete!")

if __name__ == "__main__":
    main()
