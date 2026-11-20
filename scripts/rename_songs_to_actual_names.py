import json
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SONG_DIR = ROOT / "public" / "assets" / "questions" / "audio" / "song"

def rename_all():
    # Load audio questions
    aud_path = ROOT / "src" / "data" / "audioQuestions.json"
    with open(aud_path, "r", encoding="utf-8") as f:
        audio_qs = json.load(f)

    # Build mapping from old path/name to new path/name
    mapping = {}
    for q in audio_qs:
        old_file = q["audio_file"].split("/")[-1]
        song_title = q["_answer"]
        new_filename = f"{song_title}.mp3"
        new_audio_file = f"/assets/questions/audio/song/{new_filename}"
        
        mapping[old_file] = {
            "id": q["id"],
            "title": song_title,
            "old_filename": old_file,
            "new_filename": new_filename,
            "new_audio_file": new_audio_file
        }

    print(f"Renaming {len(mapping)} song files in {SONG_DIR}...")
    renamed_count = 0
    for old_filename, meta in mapping.items():
        old_path = SONG_DIR / old_filename
        new_path = SONG_DIR / meta["new_filename"]
        
        if old_path.exists():
            if old_path != new_path:
                shutil.move(str(old_path), str(new_path))
                print(f"  [RENAMED] {old_filename}  -->  {meta['new_filename']}")
                renamed_count += 1
            else:
                print(f"  [EXISTS] {meta['new_filename']}")
        elif new_path.exists():
            print(f"  [ALREADY RENAMED] {meta['new_filename']}")
            renamed_count += 1
        else:
            print(f"  [WARNING] Neither {old_filename} nor {meta['new_filename']} found!")

    # Update audioQuestions.json
    for q in audio_qs:
        old_file = q["audio_file"].split("/")[-1]
        if old_file in mapping:
            q["audio_file"] = mapping[old_file]["new_audio_file"]
        else:
            # Maybe already renamed
            for meta in mapping.values():
                if meta["title"] == q["_answer"]:
                    q["audio_file"] = meta["new_audio_file"]
                    break

    with open(aud_path, "w", encoding="utf-8") as f:
        json.dump(audio_qs, f, indent=2, ensure_ascii=False)
    print(f"\nUpdated {aud_path}")

    # Update questions.json
    q_path = ROOT / "src" / "data" / "questions.json"
    with open(q_path, "r", encoding="utf-8") as f:
        questions_data = json.load(f)

    q_updated = 0
    id_to_new_audio = {meta["id"]: meta["new_audio_file"] for meta in mapping.values()}
    for q in questions_data:
        if q.get("type") == "audio" and q.get("id") in id_to_new_audio:
            q["audio_file"] = id_to_new_audio[q["id"]]
            q_updated += 1

    with open(q_path, "w", encoding="utf-8") as f:
        json.dump(questions_data, f, indent=2, ensure_ascii=False)
    print(f"Updated {q_updated} audio questions in {q_path}")

    # Update HINDI_SONG_ATTRIBUTION.json
    attr_path = ROOT / "public" / "assets" / "HINDI_SONG_ATTRIBUTION.json"
    with open(attr_path, "r", encoding="utf-8") as f:
        attr_data = json.load(f)

    for entry in attr_data:
        for meta in mapping.values():
            if entry.get("title") == meta["title"]:
                entry["file"] = meta["new_audio_file"]
                break

    with open(attr_path, "w", encoding="utf-8") as f:
        json.dump(attr_data, f, indent=2, ensure_ascii=False)
    print(f"Updated attribution in {attr_path}")

    print("\nVERIFYING RENAMED FILES:")
    all_files = sorted(os.listdir(SONG_DIR))
    print(f"Total files in {SONG_DIR}: {len(all_files)}")
    for f in all_files[:10]:
        print(f"  - {f}")
    print(f"  ... and {len(all_files) - 10} more.")

if __name__ == "__main__":
    rename_all()
