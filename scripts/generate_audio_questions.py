import os
import subprocess
import asyncio
import numpy as np
import scipy.io.wavfile as wavfile
import edge_tts

SONG_DIR = os.path.abspath("public/assets/questions/audio/song")
FUNNY_DIR = os.path.abspath("public/assets/questions/audio/funny")
TEMP_DIR = os.path.abspath("scripts/audio_temp")

os.makedirs(SONG_DIR, exist_ok=True)
os.makedirs(FUNNY_DIR, exist_ok=True)
os.makedirs(TEMP_DIR, exist_ok=True)

SR = 44100

def note_freq(note_name):
    notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    name = note_name[:-1].upper()
    octave = int(note_name[-1])
    semitone = notes.index(name)
    midi = 12 + octave * 12 + semitone
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))

def synth_instrument(freq, duration, instrument="piano", sr=SR):
    t = np.linspace(0, duration, int(sr * duration), False)
    if freq <= 0 or len(t) == 0:
        return np.zeros_like(t)
    
    if instrument == "piano":
        envelope = np.exp(-t * 3.5) + 0.25 * np.exp(-t * 1.0)
        wave = np.sin(2 * np.pi * freq * t) + \
               0.5 * np.sin(2 * np.pi * 2 * freq * t) + \
               0.25 * np.sin(2 * np.pi * 3 * freq * t) + \
               0.1 * np.sin(2 * np.pi * 4 * freq * t)
        return wave * envelope * 0.7
    
    elif instrument == "flute":
        attack = np.minimum(1.0, t / 0.05)
        release = np.minimum(1.0, (duration - t) / 0.05)
        envelope = attack * release
        vibrato = 1.0 + 0.015 * np.sin(2 * np.pi * 5.5 * t)
        wave = np.sin(2 * np.pi * freq * vibrato * t) + \
               0.25 * np.sin(2 * np.pi * 2 * freq * t) + \
               0.08 * np.sin(2 * np.pi * 3 * freq * t)
        noise = (np.random.rand(len(t)) * 2 - 1) * 0.02
        return (wave + noise) * envelope * 0.75
        
    elif instrument == "sitar":
        envelope = np.exp(-t * 2.8) * (1.0 + 0.6 * np.exp(-t * 12.0))
        wave = np.sin(2 * np.pi * freq * t) + \
               0.85 * np.sin(2 * np.pi * 2 * freq * t) + \
               0.65 * np.sin(2 * np.pi * 3 * freq * t) + \
               0.45 * np.sin(2 * np.pi * 4 * freq * t) + \
               0.3 * np.sin(2 * np.pi * 5 * freq * t) + \
               0.2 * np.sin(2 * np.pi * 6 * freq * t)
        # Jawari buzzing modulation
        buzz = 1.0 + 0.15 * np.sin(2 * np.pi * 60 * t)
        return wave * envelope * buzz * 0.6
        
    elif instrument == "guitar":
        envelope = np.exp(-t * 4.2)
        wave = np.sin(2 * np.pi * freq * t) + \
               0.6 * np.sin(2 * np.pi * 2 * freq * t) + \
               0.3 * np.sin(2 * np.pi * 3 * freq * t) + \
               0.15 * np.sin(2 * np.pi * 4 * freq * t)
        return wave * envelope * 0.75

    elif instrument == "harmonica":
        attack = np.minimum(1.0, t / 0.04)
        release = np.minimum(1.0, (duration - t) / 0.04)
        envelope = attack * release
        wave = np.sin(2 * np.pi * freq * t) + \
               0.7 * np.sin(2 * np.pi * 3 * freq * t) + \
               0.5 * np.sin(2 * np.pi * 5 * freq * t) + \
               0.3 * np.sin(2 * np.pi * 2 * freq * t)
        tremolo = 1.0 + 0.12 * np.sin(2 * np.pi * 6.5 * t)
        return wave * envelope * tremolo * 0.65

    elif instrument == "brass":
        attack = np.minimum(1.0, t / 0.05)
        release = np.minimum(1.0, (duration - t) / 0.07)
        envelope = attack * release
        wave = np.sin(2 * np.pi * freq * t) + \
               0.8 * np.sin(2 * np.pi * 2 * freq * t) + \
               0.6 * np.sin(2 * np.pi * 3 * freq * t) + \
               0.4 * np.sin(2 * np.pi * 4 * freq * t) + \
               0.2 * np.sin(2 * np.pi * 5 * freq * t)
        return wave * envelope * 0.7

    elif instrument == "strings":
        attack = np.minimum(1.0, t / 0.12)
        release = np.minimum(1.0, (duration - t) / 0.12)
        envelope = attack * release
        vibrato = 1.0 + 0.012 * np.sin(2 * np.pi * 5.0 * t)
        wave = np.sin(2 * np.pi * freq * vibrato * t) + \
               0.5 * np.sin(2 * np.pi * 2 * freq * t) + \
               0.3 * np.sin(2 * np.pi * 3 * freq * t)
        return wave * envelope * 0.6
        
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 2)

def synth_percussion(sound_type, duration=0.25, sr=SR):
    t = np.linspace(0, duration, int(sr * duration), False)
    if sound_type == "dhol_bass":
        f = 95.0 * np.exp(-t * 22.0) + 40.0
        env = np.exp(-t * 12.0)
        return np.sin(2 * np.pi * f * t) * env * 0.95
    elif sound_type == "dhol_slap":
        noise = (np.random.rand(len(t)) * 2 - 1) * np.exp(-t * 35.0)
        tone = np.sin(2 * np.pi * 340 * t) * np.exp(-t * 28.0)
        return (noise * 0.7 + tone * 0.3) * 0.8
    elif sound_type == "tabla_tin":
        f = 293.66 # D4
        env = np.exp(-t * 16.0)
        return (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * 2 * f * t)) * env * 0.8
    elif sound_type == "glass_clink":
        f1, f2, f3 = 2489.0, 3729.0, 5274.0
        env = np.exp(-t * 20.0)
        return (np.sin(2 * np.pi * f1 * t) + 0.6 * np.sin(2 * np.pi * f2 * t) + 0.3 * np.sin(2 * np.pi * f3 * t)) * env * 0.65
    elif sound_type == "train_chug":
        noise = (np.random.rand(len(t)) * 2 - 1) * np.exp(-t * 28.0)
        f = 110.0 * np.exp(-t * 16.0)
        return (noise * 0.85 + np.sin(2 * np.pi * f * t) * 0.25) * 0.75
    elif sound_type == "comic_boing":
        f = 150.0 + 400.0 * np.sin(2 * np.pi * 12.0 * t)
        env = np.exp(-t * 6.0)
        return np.sin(2 * np.pi * f * t) * env * 0.8
    elif sound_type == "comic_horn":
        f = 440.0
        env = np.minimum(1.0, t / 0.02) * np.minimum(1.0, (duration - t) / 0.02)
        wave = np.sin(2 * np.pi * f * t) + 0.8 * np.sin(2 * np.pi * 2 * f * t) + 0.5 * np.sin(2 * np.pi * 3 * f * t)
        return wave * env * 0.8
    elif sound_type == "whistle_slide":
        f = 800.0 + 800.0 * (t / duration)
        env = np.minimum(1.0, t / 0.03) * np.minimum(1.0, (duration - t) / 0.03)
        return np.sin(2 * np.pi * f * t) * env * 0.7
    return np.zeros_like(t)

def render_sequence(notes_data, instrument, total_dur, sr=SR):
    audio = np.zeros(int(total_dur * sr), dtype=np.float32)
    for start, dur, note in notes_data:
        freq = note_freq(note)
        sig = synth_instrument(freq, dur, instrument, sr)
        idx = int(start * sr)
        end_idx = min(len(audio), idx + len(sig))
        audio[idx:end_idx] += sig[:end_idx - idx]
    return audio

def render_percussion_track(events, total_dur, sr=SR):
    audio = np.zeros(int(total_dur * sr), dtype=np.float32)
    for start, stype in events:
        dur = 0.4 if "comic" in stype or "whistle" in stype else 0.25
        sig = synth_percussion(stype, dur, sr)
        idx = int(start * sr)
        end_idx = min(len(audio), idx + len(sig))
        audio[idx:end_idx] += sig[:end_idx - idx]
    return audio

def save_and_convert(audio_array, wav_name, mp3_path):
    # Normalize with gentle headroom
    peak = np.max(np.abs(audio_array))
    if peak > 0:
        audio_array = (audio_array / peak) * 0.88
    audio_int16 = (audio_array * 32767).astype(np.int16)
    wav_path = os.path.join(TEMP_DIR, wav_name)
    wavfile.write(wav_path, SR, audio_int16)
    subprocess.run([
        'ffmpeg', '-y', '-i', wav_path,
        '-codec:a', 'libmp3lame', '-b:a', '192k',
        mp3_path
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    print(f"Exported: {os.path.basename(mp3_path)}")

# ----------------- 10 FAMOUS INDIAN SONG CLUES -----------------

def build_song_01_chaiyya_chaiyya():
    # 128 BPM, galloping train dholak + flute hook: D4 E4 F#4 G4 A4 A4 B4 A4 G4 F#4 E4
    dur = 6.5
    beat = 60.0 / 128.0
    perc = []
    for b in np.arange(0, dur - 0.2, beat / 2.0):
        if int(b / (beat / 2)) % 4 == 0:
            perc.append((b, "dhol_bass"))
        elif int(b / (beat / 2)) % 4 in [1, 3]:
            perc.append((b, "train_chug"))
        else:
            perc.append((b, "dhol_slap"))
            
    notes = [
        (0.6, beat * 0.8, "D4"),
        (0.6 + beat, beat * 0.8, "E4"),
        (0.6 + 2*beat, beat * 0.8, "F#4"),
        (0.6 + 3*beat, beat * 0.8, "G4"),
        (0.6 + 4*beat, beat * 1.5, "A4"),
        (0.6 + 6*beat, beat * 0.8, "A4"),
        (0.6 + 7*beat, beat * 0.8, "B4"),
        (0.6 + 8*beat, beat * 0.8, "A4"),
        (0.6 + 9*beat, beat * 0.8, "G4"),
        (0.6 + 10*beat, beat * 0.8, "F#4"),
        (0.6 + 11*beat, beat * 1.8, "E4")
    ]
    flute = render_sequence(notes, "flute", dur)
    drums = render_percussion_track(perc, dur)
    mixed = flute + drums * 0.85
    save_and_convert(mixed, "song_01.wav", os.path.join(SONG_DIR, "song_clue_01.mp3"))

def build_song_02_kal_ho_naa_ho():
    # 84 BPM, gentle piano theme + strings pad: E4 G#4 B4 C#5 B4 A4 G#4 F#4 E4
    dur = 6.8
    beat = 60.0 / 84.0
    notes = [
        (0.4, beat * 0.9, "E4"),
        (0.4 + beat, beat * 0.9, "G#4"),
        (0.4 + 2*beat, beat * 0.9, "B4"),
        (0.4 + 3*beat, beat * 1.8, "C#5"),
        (0.4 + 5*beat, beat * 0.9, "B4"),
        (0.4 + 6*beat, beat * 0.9, "A4"),
        (0.4 + 7*beat, beat * 0.9, "G#4"),
        (0.4 + 8*beat, beat * 1.6, "F#4")
    ]
    pad_notes = [
        (0.2, 3.2, "E3"), (0.2, 3.2, "B3"), (0.2, 3.2, "G#3"),
        (3.4, 3.2, "A2"), (3.4, 3.2, "E3"), (3.4, 3.2, "C#4")
    ]
    piano = render_sequence(notes, "piano", dur)
    strings = render_sequence(pad_notes, "strings", dur)
    mixed = piano + strings * 0.6
    save_and_convert(mixed, "song_02.wav", os.path.join(SONG_DIR, "song_clue_02.mp3"))

def build_song_03_lag_ja_gale():
    # 72 BPM, vintage sitar + warm violin strings (Woh Kaun Thi)
    dur = 6.5
    beat = 60.0 / 72.0
    notes = [
        (0.3, beat * 1.2, "D4"),
        (0.3 + 1.2*beat, beat * 0.8, "F4"),
        (0.3 + 2.0*beat, beat * 1.2, "G4"),
        (0.3 + 3.2*beat, beat * 1.6, "A4"),
        (0.3 + 4.8*beat, beat * 0.8, "G4"),
        (0.3 + 5.6*beat, beat * 0.8, "F4"),
        (0.3 + 6.4*beat, beat * 1.5, "E4")
    ]
    pad = [(0.2, 6.0, "D3"), (0.2, 6.0, "A3")]
    sitar = render_sequence(notes, "sitar", dur)
    strings = render_sequence(pad, "strings", dur)
    save_and_convert(sitar + strings * 0.5, "song_03.wav", os.path.join(SONG_DIR, "song_clue_03.mp3"))

def build_song_04_chura_liya_hai():
    # 104 BPM, glass clink percussion + acoustic guitar hook (Yaadon Ki Baaraat)
    dur = 6.5
    beat = 60.0 / 104.0
    perc = [
        (0.2, "glass_clink"),
        (0.5, "glass_clink"),
        (0.8, "glass_clink"),
        (1.1, "glass_clink"),
        (1.4, "glass_clink")
    ]
    notes = [
        (1.8, beat * 0.8, "C4"),
        (1.8 + beat, beat * 0.8, "E4"),
        (1.8 + 2*beat, beat * 0.8, "G4"),
        (1.8 + 3*beat, beat * 1.5, "B4"),
        (1.8 + 4.5*beat, beat * 0.8, "A4"),
        (1.8 + 5.3*beat, beat * 0.8, "G4"),
        (1.8 + 6.1*beat, beat * 1.5, "F4")
    ]
    clinks = render_percussion_track(perc, dur)
    guitar = render_sequence(notes, "guitar", dur)
    save_and_convert(clinks + guitar, "song_04.wav", os.path.join(SONG_DIR, "song_clue_04.mp3"))

def build_song_05_mere_sapno_ki_rani():
    # 136 BPM, train chug rhythm + acoustic harmonica hook (Aradhana)
    dur = 6.5
    beat = 60.0 / 136.0
    perc = []
    for b in np.arange(0, dur - 0.2, beat / 2.0):
        perc.append((b, "train_chug"))
    notes = [
        (0.4, beat * 0.8, "C4"),
        (0.4 + beat, beat * 0.8, "D4"),
        (0.4 + 2*beat, beat * 0.8, "E4"),
        (0.4 + 3*beat, beat * 1.4, "G4"),
        (0.4 + 4.5*beat, beat * 0.8, "A4"),
        (0.4 + 5.3*beat, beat * 0.8, "G4"),
        (0.4 + 6.1*beat, beat * 1.4, "E4"),
        (0.4 + 7.5*beat, beat * 0.8, "D4"),
        (0.4 + 8.3*beat, beat * 1.8, "C4")
    ]
    chugs = render_percussion_track(perc, dur)
    harmonica = render_sequence(notes, "harmonica", dur)
    save_and_convert(chugs * 0.65 + harmonica, "song_05.wav", os.path.join(SONG_DIR, "song_clue_05.mp3"))

def build_song_06_maa_tujhe_salaam():
    # 92 BPM, anthemic brass + synth choir + marching drum (Vande Mataram)
    dur = 6.6
    beat = 60.0 / 92.0
    perc = []
    for b in np.arange(0, dur - 0.2, beat):
        perc.append((b, "dhol_bass"))
        perc.append((b + beat/2, "dhol_slap"))
    notes = [
        (0.3, beat * 0.9, "C4"),
        (0.3 + beat, beat * 0.9, "D4"),
        (0.3 + 2*beat, beat * 0.9, "E4"),
        (0.3 + 3*beat, beat * 1.8, "G4"),
        (0.3 + 5*beat, beat * 0.9, "A4"),
        (0.3 + 6*beat, beat * 1.2, "C5"),
        (0.3 + 7.2*beat, beat * 0.8, "B4"),
        (0.3 + 8.0*beat, beat * 1.8, "A4")
    ]
    brass = render_sequence(notes, "brass", dur)
    drums = render_percussion_track(perc, dur)
    save_and_convert(brass + drums * 0.7, "song_06.wav", os.path.join(SONG_DIR, "song_clue_06.mp3"))

def build_song_07_jai_ho():
    # 130 BPM, flamenco guitar + dhol groove + brass hook (Slumdog Millionaire)
    dur = 6.5
    beat = 60.0 / 130.0
    perc = []
    for b in np.arange(0, dur - 0.2, beat / 2):
        if int(b / (beat / 2)) % 4 in [0, 2]:
            perc.append((b, "dhol_bass"))
        else:
            perc.append((b, "dhol_slap"))
    notes = [
        (0.4, beat * 0.8, "E4"),
        (0.4 + beat, beat * 0.8, "G4"),
        (0.4 + 2*beat, beat * 0.8, "A4"),
        (0.4 + 3*beat, beat * 1.5, "B4"),
        (0.4 + 5*beat, beat * 0.8, "A4"),
        (0.4 + 6*beat, beat * 0.8, "G4"),
        (0.4 + 7*beat, beat * 1.8, "E4")
    ]
    brass = render_sequence(notes, "brass", dur)
    drums = render_percussion_track(perc, dur)
    save_and_convert(brass + drums * 0.8, "song_07.wav", os.path.join(SONG_DIR, "song_clue_07.mp3"))

def build_song_08_tum_hi_ho():
    # 85 BPM, piano arpeggios + emotional cello/strings (Aashiqui 2)
    dur = 6.8
    beat = 60.0 / 85.0
    notes = [
        (0.3, beat * 0.8, "F4"),
        (0.3 + beat, beat * 0.8, "G#4"),
        (0.3 + 2*beat, beat * 0.8, "C5"),
        (0.3 + 3*beat, beat * 1.6, "F5"),
        (0.3 + 5*beat, beat * 0.9, "D#5"),
        (0.3 + 6*beat, beat * 0.9, "C#5"),
        (0.3 + 7*beat, beat * 1.8, "C5")
    ]
    pad = [(0.2, 6.0, "F3"), (0.2, 6.0, "C4")]
    piano = render_sequence(notes, "piano", dur)
    strings = render_sequence(pad, "strings", dur)
    save_and_convert(piano + strings * 0.55, "song_08.wav", os.path.join(SONG_DIR, "song_clue_08.mp3"))

def build_song_09_naatu_naatu():
    # 152 BPM, hyper-energetic Telugu folk dholak + nadaswaram/brass (RRR)
    dur = 6.5
    beat = 60.0 / 152.0
    perc = []
    for b in np.arange(0, dur - 0.2, beat / 2):
        if int(b / (beat / 2)) % 3 == 0:
            perc.append((b, "dhol_bass"))
        else:
            perc.append((b, "dhol_slap"))
    notes = [
        (0.3, beat * 0.7, "D4"),
        (0.3 + beat, beat * 0.7, "F#4"),
        (0.3 + 2*beat, beat * 0.7, "A4"),
        (0.3 + 3*beat, beat * 1.2, "B4"),
        (0.3 + 4.5*beat, beat * 0.7, "A4"),
        (0.3 + 5.5*beat, beat * 0.7, "F#4"),
        (0.3 + 6.5*beat, beat * 0.7, "D4"),
        (0.3 + 7.5*beat, beat * 1.5, "E4")
    ]
    brass = render_sequence(notes, "brass", dur)
    drums = render_percussion_track(perc, dur)
    save_and_convert(brass + drums * 0.9, "song_09.wav", os.path.join(SONG_DIR, "song_clue_09.mp3"))

def build_song_10_why_this_kolaveri():
    # 110 BPM, acoustic guitar strumming + folk hook (Film: 3)
    dur = 6.5
    beat = 60.0 / 110.0
    perc = []
    for b in np.arange(0, dur - 0.2, beat):
        perc.append((b, "tabla_tin"))
    notes = [
        (0.3, beat * 0.8, "E4"),
        (0.3 + beat, beat * 0.8, "G#4"),
        (0.3 + 2*beat, beat * 0.8, "B4"),
        (0.3 + 3*beat, beat * 1.4, "C#5"),
        (0.3 + 4.5*beat, beat * 0.8, "B4"),
        (0.3 + 5.3*beat, beat * 0.8, "G#4"),
        (0.3 + 6.1*beat, beat * 1.5, "E4")
    ]
    guitar = render_sequence(notes, "guitar", dur)
    drums = render_percussion_track(perc, dur)
    save_and_convert(guitar + drums * 0.7, "song_10.wav", os.path.join(SONG_DIR, "song_clue_10.mp3"))

# ----------------- 10 ORIGINAL FUNNY AUDIO CLUES -----------------

FUNNY_SCRIPTS = [
    (
        "funny_01.mp3",
        "Aalu lelo, pyaaz lelo... arre Sharma ji, aapka remote bhi saste mein le jao!",
        "hi-IN-MadhurNeural",
        "+15%",
        "comic_horn",
        0.2
    ),
    (
        "funny_02.mp3",
        "Sir, computer ji ko boliye thoda aasaan sawaal dein! Dil dhak-dhak kar raha hai, BP badh gaya hai mera!",
        "hi-IN-MadhurNeural",
        "+10%",
        "whistle_slide",
        4.2
    ),
    (
        "funny_03.mp3",
        "Dekh le Sharma ji ke bete ko! Subah chaar baje uthkar yoga karta hai aur tu abhi tak so raha hai nalayak!",
        "hi-IN-SwaraNeural",
        "+10%",
        "comic_boing",
        4.5
    ),
    (
        "funny_04.mp3",
        "Aur ye gend hawa mein! Kya ye chhakka hoga? Arrey nahi! Gend to stadium ke bahar samosa waale ke tel mein gir gayi!",
        "hi-IN-MadhurNeural",
        "+20%",
        "comic_boing",
        5.0
    ),
    (
        "funny_05.mp3",
        "Bhaiya, station chaloge? 'Haan sau rupaye.' Meter to chaalis dikha raha hai! 'Arre madam, AC chal raha hai auto mein, hawa free nahi aati!'",
        "hi-IN-MadhurNeural",
        "+10%",
        "comic_horn",
        1.0
    ),
    (
        "funny_06.mp3",
        "Ab aayega maza! Saare daulat ab meri hogi! Hahahahaha! Arre khansi aa gayi, paani do koi!",
        "hi-IN-MadhurNeural",
        "+5%",
        "whistle_slide",
        3.5
    ),
    (
        "funny_07.mp3",
        "Question number ek: Agar ek train Delhi se nikal kar dhoop mein chalti hai, to batao driver ki umar kya hai? Yeh kya syllabus hai bhagwan!",
        "hi-IN-MadhurNeural",
        "+15%",
        "comic_boing",
        4.5
    ),
    (
        "funny_08.mp3",
        "Swagat hai dulhan ki bua ji ka! Kripya rasgulle ki plate par aapas mein ladaai na karein, dulha abhi bhi stage par intezar kar raha hai!",
        "hi-IN-MadhurNeural",
        "+10%",
        "comic_horn",
        4.2
    ),
    (
        "funny_09.mp3",
        "Sir, aapka computer theek karne ke liye monitor ko ulta kijiye aur jor se do baar thappad maariye! Haan sir, desi jugad hai!",
        "hi-IN-MadhurNeural",
        "+15%",
        "comic_boing",
        3.8
    ),
    (
        "funny_10.mp3",
        "Subah ke chhe baj gaye! 'Bas paanch minute aur...' Arre paanch minute bolte bolte doopahar ke barah baj gaye!",
        "hi-IN-SwaraNeural",
        "+15%",
        "whistle_slide",
        3.8
    )
]

async def build_funny_audio():
    for idx, (filename, text, voice, rate, sfx_type, sfx_time) in enumerate(FUNNY_SCRIPTS, 1):
        raw_tts_file = os.path.join(TEMP_DIR, f"tts_{idx}.mp3")
        tts = edge_tts.Communicate(text, voice, rate=rate)
        await tts.save(raw_tts_file)
        
        # Overlay sound effect using ffmpeg filter
        out_mp3 = os.path.join(FUNNY_DIR, f"funny_clue_{idx:02d}.mp3")
        # Synthesize sfx wav
        sfx_wav = os.path.join(TEMP_DIR, f"sfx_{idx}.wav")
        sfx_audio = synth_percussion(sfx_type, 0.4, SR)
        save_and_convert(sfx_audio, f"sfx_{idx}.wav", os.path.join(TEMP_DIR, f"sfx_{idx}.mp3"))
        
        # Mix TTS and SFX with ffmpeg
        subprocess.run([
            'ffmpeg', '-y',
            '-i', raw_tts_file,
            '-i', os.path.join(TEMP_DIR, f"sfx_{idx}.mp3"),
            '-filter_complex', f'[1:a]adelay={int(sfx_time*1000)}|{int(sfx_time*1000)}[sfx];[0:a][sfx]amix=inputs=2:duration=first:dropout_transition=2[aout]',
            '-map', '[aout]',
            '-codec:a', 'libmp3lame', '-b:a', '192k',
            out_mp3
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        print(f"Generated funny clue {idx:02d}: {os.path.basename(out_mp3)}")

def main():
    print("Building 10 famous Indian song clues...")
    build_song_01_chaiyya_chaiyya()
    build_song_02_kal_ho_naa_ho()
    build_song_03_lag_ja_gale()
    build_song_04_chura_liya_hai()
    build_song_05_mere_sapno_ki_rani()
    build_song_06_maa_tujhe_salaam()
    build_song_07_jai_ho()
    build_song_08_tum_hi_ho()
    build_song_09_naatu_naatu()
    build_song_10_why_this_kolaveri()
    
    print("\nBuilding 10 funny Hindi audio clues...")
    asyncio.run(build_funny_audio())
    print("\nAll 20 audio clues generated successfully!")

if __name__ == "__main__":
    main()
