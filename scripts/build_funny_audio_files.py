import os
import urllib.request
import subprocess

FUNNY_DIR = os.path.abspath("public/assets/questions/audio/funny")
RAW_DIR = os.path.abspath("scripts/funny_raw")

os.makedirs(FUNNY_DIR, exist_ok=True)
os.makedirs(RAW_DIR, exist_ok=True)

FUNNY_SOURCES = [
    {
        "filename": "funny_clue_01.mp3",
        "title": "Surendra Sharma Hasya Kavi Standup",
        "url": "https://archive.org/download/Dadhi/dadhi.mp3",
        "start": "00:00:30",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_02.mp3",
        "title": "Kishore Kumar Comic Dialogue",
        "url": "https://archive.org/download/haal-kaisa-hai-janab/Haal_Kaisa_Hai_Janab_.mp3",
        "start": "00:00:15",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_03.mp3",
        "title": "Kishore Kumar & Mehmood Comic Duel",
        "url": "https://archive.org/download/dc-4484-ek-chatur-naar-kishore-kumar-manna-dey-mehmood-padosan/DC%204484%2C%20ek%20chatur%20naar%2C%20kishore%20kumar%2C%20manna%20dey%20%26%20mehmood%2C%20padosan.mp3",
        "start": "00:01:45",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_04.mp3",
        "title": "Asrani Jailor Classic Comedy",
        "url": "https://archive.org/download/sholay-1975/SHOLAY%201975.mp3",
        "start": "00:26:10",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_05.mp3",
        "title": "Funny Character Hindi Comedy Dialogue",
        "url": "https://archive.org/download/FunnyJokesInHindiUrduTalkingTomBenNewsEpisode3/Funny%20Jokes%20%20_%20in%20Hindi%20Urdu%20Talking%20Tom%20%26%20Ben%20News%20Episode%203.mp3",
        "start": "00:00:05",
        "duration": "7"
    },
    {
        "filename": "funny_clue_06.mp3",
        "title": "Abbott & Costello: Who's on First (Part 1)",
        "url": "https://archive.org/download/78_whos-on-first-part-a_abbott-costello_gbia0106735a/Who%27s%20on%20First%3F%20-%20Part%20A%20-%20Abbott%20%26%20Costello.mp3",
        "start": "00:00:35",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_07.mp3",
        "title": "Abbott & Costello: Who's on First (Part 2)",
        "url": "https://archive.org/download/78_whos-on-first-part-b_abbott-costello_gbia0106735b/Who%27s%20on%20First%3F%20-%20Part%20B%20-%20Abbott%20%26%20Costello.mp3",
        "start": "00:00:25",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_08.mp3",
        "title": "The Okeh Laughing Record (Infectious Laughter)",
        "url": "https://archive.org/download/78_the-okeh-laughing-record_gbia0046783a/The%20Okeh%20Laughing%20Record.mp3",
        "start": "00:00:40",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_09.mp3",
        "title": "Stan Freberg Radio Comedy Parody",
        "url": "https://archive.org/download/stan_freberg_show/01_1957-07-14_Musical_Sheep.mp3",
        "start": "00:03:10",
        "duration": "7.5"
    },
    {
        "filename": "funny_clue_10.mp3",
        "title": "Cartoon Comedic Rage & Gibberish",
        "url": "https://upload.wikimedia.org/wikipedia/commons/a/a8/Cartoon_Swearing.wav",
        "start": "00:00:00",
        "duration": "5.5"
    }
]

for idx, item in enumerate(FUNNY_SOURCES, 1):
    out_file = os.path.join(FUNNY_DIR, item["filename"])
    ext = ".wav" if item["url"].endswith(".wav") else ".mp3"
    raw_file = os.path.join(RAW_DIR, f"raw_{idx}{ext}")
    
    print(f"Downloading {item['title']}...")
    req = urllib.request.Request(item["url"], headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=30) as r, open(raw_file, 'wb') as f:
        f.write(r.read())
    
    print(f"Trimming {item['filename']}...")
    cmd = [
        'ffmpeg', '-y',
        '-ss', item["start"],
        '-i', raw_file,
        '-t', item["duration"],
        '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
        '-codec:a', 'libmp3lame', '-b:a', '192k',
        out_file
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    print(f"Created: {item['filename']} ({os.path.getsize(out_file):,} bytes)")
    if os.path.exists(raw_file):
        os.remove(raw_file)

print("All 10 funny clips built.")
