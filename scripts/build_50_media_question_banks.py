"""Create exactly 50 unique-file personality and Indian-song media questions."""
import ast
import json
import random
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
randomizer = random.Random(5072026)

def extract_assignment(path, name, next_name):
    text = path.read_text(encoding='utf-8')
    match = re.search(rf'{name} = (\[.*?\n\])\n\n{next_name}', text, re.S)
    if not match:
        raise RuntimeError(f'Could not read {name} from {path}')
    return ast.literal_eval(match.group(1))

def options_for(answer, pool, seed):
    distractors = [item for item in dict.fromkeys(pool) if item != answer]
    randomizer.shuffle(distractors)
    choices = distractors[:3] + [answer]
    randomizer.seed(seed)
    randomizer.shuffle(choices)
    correct = 'ABCD'[choices.index(answer)]
    return dict(zip('ABCD', choices)), correct

def assign_sets(records):
    capacities = {number: (3 if number <= 10 else 2) for number in range(1, 21)}
    chosen = {number: [] for number in range(1, 21)}
    # Distribute into the least-filled available set; avoid duplicate answers inside one set.
    for record in records:
        candidates = sorted(
            (number for number in chosen if len(chosen[number]) < capacities[number]
             and all(existing.get('_answer') != record.get('_answer') for existing in chosen[number])),
            key=lambda number: (len(chosen[number]) / capacities[number], number),
        )
        if not candidates:
            candidates = [number for number in chosen if len(chosen[number]) < capacities[number]]
        number = candidates[0]
        record['guest_set'] = number
        chosen[number].append(record)
    if any(len(chosen[number]) != capacities[number] for number in chosen):
        raise RuntimeError('Media questions did not distribute evenly across the 20 sets')
    for rows in chosen.values():
        rows.sort(key=lambda row: row['id'])
    return sorted(records, key=lambda row: (row['guest_set'], row['id']))

def main():
    source_script = ROOT / 'scripts/update_all_questions_and_manifest.py'
    personality_data = extract_assignment(source_script, 'PERSONALITY_DATA', 'visual_questions')
    song_data = extract_assignment(source_script, 'SONG_DATA', 'audio_questions')
    people_script = (ROOT / 'scripts/download_open_media.py').read_text(encoding='utf-8')
    people = ast.literal_eval(re.search(r'PEOPLE = (\[.*?\n\])\n\ndef api', people_script, re.S).group(1))
    public_dir = ROOT / 'public/assets/questions/images'
    manifest = json.loads((ROOT / 'public/assets/OPEN_MEDIA_ATTRIBUTION.json').read_text(encoding='utf-8'))
    attribution_by_file = {entry['file']: entry for entry in manifest}

    visual_records = []
    for row in personality_data:
        index = row['set']
        answer = row['name']
        image = f'/assets/questions/images/reveal/pers_rev_{index:02d}.jpg'
        visual_records.append({
            '_answer': answer, 'image_file': image, 'image_full_file': image,
            'category': row['category'], 'explanation': row['explanation'],
            'question': 'Identify this Indian personality from the photograph.',
            'question_hi': 'तस्वीर में दिख रही भारतीय हस्ती को पहचानिए।',
            'source_info': row.get('source', ''),
        })
    for index, name in enumerate(people, start=11):
        prefix = f'person_{index:02d}'
        image_path = next((path for path in (public_dir / 'people').glob(prefix + '.*')), None)
        if not image_path:
            continue
        image = '/assets/questions/images/people/' + image_path.name
        metadata = attribution_by_file.get(image, {})
        visual_records.append({
            '_answer': name, 'image_file': image, 'image_full_file': image,
            'category': 'Indian Personalities',
            'explanation': f'{name} is a notable Indian personality.',
            'question': 'Identify this Indian personality from the photograph.',
            'question_hi': 'तस्वीर में दिख रही भारतीय हस्ती को पहचानिए।',
            'source_info': f"{metadata.get('license', 'Open image')} — {metadata.get('source_url', 'Wikimedia Commons')}",
        })
    for index, name in [(54, 'Rani Lakshmibai'), (61, 'Bal Gangadhar Tilak'), (62, 'Dadabhai Naoroji')]:
        image_path = next((path for path in (public_dir / 'people').glob(f'person_{index:02d}.*')), None)
        if not image_path:
            continue
        image = '/assets/questions/images/people/' + image_path.name
        metadata = attribution_by_file.get(image, {})
        visual_records.append({
            '_answer': name, 'image_file': image, 'image_full_file': image,
            'category': 'Indian Personalities',
            'explanation': f'{name} is a notable Indian personality.',
            'question': 'Identify this Indian personality from the photograph.',
            'question_hi': 'तस्वीर में दिख रही भारतीय हस्ती को पहचानिए।',
            'source_info': f"{metadata.get('license', 'Open image')} — {metadata.get('source_url', 'Wikimedia Commons')}",
        })
    # Keep one question per file. The revealed portrait images and separate portraits are unique files.
    unique_visual = []
    seen_images = set()
    for row in visual_records:
        if row['image_file'] in seen_images:
            continue
        seen_images.add(row['image_file'])
        unique_visual.append(row)
    if len(unique_visual) < 50:
        raise RuntimeError(f'Only {len(unique_visual)} distinct personality image files are available')
    visual_records = unique_visual[:50]
    answer_pool = [row['_answer'] for row in visual_records]
    for index, row in enumerate(visual_records, start=1):
        row.update({
            'id': f'VIS_{index:03d}', 'type': 'visual', 'visual_category': 'personality_identification',
            'question_number': 3, 'difficulty': 'moderate', 'verified': True,
        })
        row['options'], row['correct_option'] = options_for(row['_answer'], answer_pool, index)
        row['options_hi'] = row['options'].copy()
        del row['_answer']
    visual_records = assign_sets(visual_records)

    # Use the audio files the user placed in the song folder as the source of truth.
    # Filenames are the answer labels, so each prompt always points at its matching clip.
    song_dir = ROOT / 'public/assets/questions/audio/song'
    song_files = sorted(
        (path for path in song_dir.iterdir() if path.is_file() and path.suffix.lower() in {'.mp3', '.ogg', '.wav', '.m4a'}),
        key=lambda path: path.stem.casefold(),
    )
    if len(song_files) != 50:
        raise RuntimeError(f'Expected exactly 50 song audio files, found {len(song_files)}')
    audio_records = []
    for index, path in enumerate(song_files, start=1):
        audio = '/assets/questions/audio/song/' + path.name
        answer = path.stem.strip()
        if not answer:
            raise RuntimeError(f'Audio filename has no song title: {path.name}')
        audio_records.append({
            '_answer': answer, 'id': f'AUD_{index:03d}', 'type': 'audio',
            'audio_category': 'indian_song', 'question_number': 5,
            'difficulty': 'moderate', 'category': 'Indian Music & Cinema',
            'question': 'Listen to this Indian song excerpt. Which song is playing?',
            'question_hi': 'इस भारतीय गाने के अंश को सुनें और गाने का नाम पहचानिए।',
            'audio_file': audio, 'audio_description': answer, 'replay_limit': 2,
            'clue_style': 'Indian song excerpt', 'verified': True,
            'source_info': 'User-provided Indian song audio.',
            'explanation': f'The song in this audio clip is “{answer}”.',
        })
    if len(audio_records) != 50 or len({row['audio_file'] for row in audio_records}) != 50:
        raise RuntimeError('Audio question bank must contain 50 different playable files')
    all_song_titles = [row['_answer'] for row in audio_records]
    if len(set(all_song_titles)) != 50:
        raise RuntimeError('Song answer titles must be unique across the 50 question records')
    for index, row in enumerate(audio_records, start=1):
        row['options'], row['correct_option'] = options_for(row['_answer'], all_song_titles, index)
        row['options_hi'] = row['options'].copy()
    audio_records = assign_sets(audio_records)

    for row in visual_records + audio_records:
        row['options_hi'] = row.get('options_hi', row['options'].copy())
        row['source_url'] = row.get('source_url') or (row.get('source_info', '').split(' — ')[-1] if row.get('source_info', '').startswith('http') else '')
    (ROOT / 'src/data/visualQuestions.json').write_text(json.dumps(visual_records, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    (ROOT / 'src/data/audioQuestions.json').write_text(json.dumps(audio_records, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')

    questions = json.loads((ROOT / 'src/data/questions.json').read_text(encoding='utf-8'))
    questions = [row for row in questions if row.get('type') not in ('visual', 'audio')]
    questions.extend(visual_records)
    questions.extend(audio_records)
    if len(questions) != 500:
        raise RuntimeError(f'Expected 500 Hot Seat questions, found {len(questions)}')
    (ROOT / 'src/data/questions.json').write_text(json.dumps(questions, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'Wrote Hot Seat media banks: {len(visual_records)} image, {len(audio_records)} audio; 50 unique paths each.')

if __name__ == '__main__':
    main()
