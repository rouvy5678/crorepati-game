import os
import urllib.request
from PIL import Image, ImageDraw

headers = {'User-Agent': 'CrorepatiKBCApp/2.0 (Cultural Quiz; contact@kbc-game.org)'}

FULL_DIR = 'public/assets/questions/images/full'
HALF_DIR = 'public/assets/questions/images/half-face'

os.makedirs(FULL_DIR, exist_ok=True)
os.makedirs(HALF_DIR, exist_ok=True)

personalities = [
    {
        'set': 1,
        'name': 'Amitabh Bachchan',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/c/c6/Indian_actor_Amitabh_Bachchan.jpg',
        'category': 'Cinema and Music',
        'options': {'A': 'Amitabh Bachchan', 'B': 'Dharmendra', 'C': 'Vinod Khanna', 'D': 'Shatrughan Sinha'},
        'correct': 'A',
        'explanation': 'Amitabh Bachchan, often referred to as the Shahenshah of Bollywood and iconic host of Kaun Banega Crorepati.',
        'attribution': 'Bollywood Hungama • CC BY 3.0'
    },
    {
        'set': 2,
        'name': 'Shah Rukh Khan',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/6/6e/Shah_Rukh_Khan_graces_the_launch_of_the_new_Santro.jpg',
        'category': 'Cinema and Music',
        'options': {'A': 'Salman Khan', 'B': 'Shah Rukh Khan', 'C': 'Aamir Khan', 'D': 'Saif Ali Khan'},
        'correct': 'B',
        'explanation': 'Shah Rukh Khan, known as the "Baadshah of Bollywood" and "King Khan", has starred in more than 90 films.',
        'attribution': 'Bollywood Hungama • CC BY 3.0'
    },
    {
        'set': 3,
        'name': 'Rajinikanth',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/d/d2/Rajinikanth_in_2019.jpg',
        'category': 'Cinema and Music',
        'options': {'A': 'Kamal Haasan', 'B': 'Rajinikanth', 'C': 'Mammootty', 'D': 'Chiranjeevi'},
        'correct': 'B',
        'explanation': 'Rajinikanth, celebrated as "Superstar", is one of the most influential actors in Indian cinema history and recipient of the Dadasaheb Phalke Award.',
        'attribution': 'Kalaignanam felicitation • CC BY 3.0'
    },
    {
        'set': 4,
        'name': 'Lata Mangeshkar',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/e/e4/Lata_Mangeshkar_-_still_29065_crop.jpg',
        'category': 'Cinema and Music',
        'options': {'A': 'Asha Bhosle', 'B': 'Lata Mangeshkar', 'C': 'M.S. Subbulakshmi', 'D': 'Geeta Dutt'},
        'correct': 'B',
        'explanation': 'Lata Mangeshkar, the "Nightingale of India", recorded songs across over thirty-six Indian languages and received the Bharat Ratna in 2001.',
        'attribution': 'Films Division of India • Public Domain'
    },
    {
        'set': 5,
        'name': 'A.R. Rahman',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/1/10/AR_Rahman_at_Premier_Futsal_Press_Meet_%28cropped%29.jpg',
        'category': 'Cinema and Music',
        'options': {'A': 'A.R. Rahman', 'B': 'Ilaiyaraaja', 'C': 'Pritam', 'D': 'M.M. Keeravani'},
        'correct': 'A',
        'explanation': 'A.R. Rahman, the "Mozart of Madras", won two Academy Awards, two Grammys, and a BAFTA for his ground-breaking musical scores.',
        'attribution': 'Bollywood Hungama • CC BY 3.0'
    },
    {
        'set': 6,
        'name': 'Asha Bhosle',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Ashaji.jpg',
        'category': 'Cinema and Music',
        'options': {'A': 'Anuradha Paudwal', 'B': 'Alka Yagnik', 'C': 'Asha Bhosle', 'D': 'Kavita Krishnamurthy'},
        'correct': 'C',
        'explanation': 'Asha Bhosle is officially recognized by Guinness World Records as the most recorded musical artist in music history, with a career spanning 8 decades.',
        'attribution': 'Bollywood Hungama • CC BY 3.0'
    },
    {
        'set': 7,
        'name': 'Sachin Tendulkar',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/3/3e/The_cricket_legend_Sachin_Tendulkar_at_the_Oval_Maidan_in_Mumbai_During_the_Duke_and_Duchess_of_Cambridge_Visit%2826271019082%29.jpg',
        'category': 'Sports Legends',
        'options': {'A': 'Rahul Dravid', 'B': 'Sachin Tendulkar', 'C': 'Sourav Ganguly', 'D': 'VVS Laxman'},
        'correct': 'B',
        'explanation': 'Sachin Tendulkar, the "Master Blaster", is the all-time highest run-scorer in international cricket and the only player to score 100 international centuries.',
        'attribution': 'British High Commission New Delhi • CC BY 2.0'
    },
    {
        'set': 8,
        'name': 'M.S. Dhoni',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/d/d5/MS_Dhoni_%28Prabhav_%2723_-_RiGI_2023%29.jpg',
        'category': 'Sports Legends',
        'options': {'A': 'M.S. Dhoni', 'B': 'Rohit Sharma', 'C': 'Yuvraj Singh', 'D': 'Gautam Gambhir'},
        'correct': 'A',
        'explanation': 'Mahendra Singh Dhoni is the only cricket captain in history to win all three ICC white-ball trophies: 2007 T20 World Cup, 2011 Cricket World Cup, and 2013 Champions Trophy.',
        'attribution': 'Prabhav 2023 • CC BY-SA 4.0'
    },
    {
        'set': 9,
        'name': 'Virat Kohli',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/9/9b/Virat_Kohli_in_PMO_New_Delhi.jpg',
        'category': 'Sports Legends',
        'options': {'A': 'KL Rahul', 'B': 'Shikhar Dhawan', 'C': 'Virat Kohli', 'D': 'Hardik Pandya'},
        'correct': 'C',
        'explanation': 'Virat Kohli holds the world record for the most centuries in One Day Internationals (50 ODI centuries), surpassing Sachin Tendulkar during the 2023 World Cup.',
        'attribution': 'Prime Minister\'s Office, Government of India • GODL-India'
    },
    {
        'set': 10,
        'name': 'P.V. Sindhu',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/b/bc/NAC_Jewellers_Honors_Olympic_Silver_Medalist_PV_Sindhu.jpg',
        'category': 'Sports Legends',
        'options': {'A': 'Saina Nehwal', 'B': 'P.V. Sindhu', 'C': 'Ashwini Ponnappa', 'D': 'Jwala Gutta'},
        'correct': 'B',
        'explanation': 'P.V. Sindhu is the first Indian woman to win two Olympic medals (Silver in Rio 2016, Bronze in Tokyo 2020) and became Badminton World Champion in 2019.',
        'attribution': 'NAC Jewellers • CC BY 3.0'
    },
    {
        'set': 11,
        'name': 'Mary Kom',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Mary_Kom_with_Pranab_%28cropped%29.jpg',
        'category': 'Sports Legends',
        'options': {'A': 'Nikhat Zareen', 'B': 'Lovlina Borgohain', 'C': 'Mary Kom', 'D': 'Sarita Devi'},
        'correct': 'C',
        'explanation': 'Magnificent Mary Kom from Manipur is the only boxer in history to become World Amateur Boxing Champion six times.',
        'attribution': 'Rashtrapati Bhavan • GODL-India'
    },
    {
        'set': 12,
        'name': 'Mahatma Gandhi',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/7/7a/Mahatma-Gandhi%2C_studio%2C_1931.jpg',
        'category': 'History and Public Life',
        'options': {'A': 'Gopal Krishna Gokhale', 'B': 'Mahatma Gandhi', 'C': 'Dadabhai Naoroji', 'D': 'Bal Gangadhar Tilak'},
        'correct': 'B',
        'explanation': 'Mohandas Karamchand Gandhi, revered as Father of the Nation, pioneered the philosophy of non-violent resistance (Satyagraha) that inspired civil rights movements globally.',
        'attribution': 'Studio portrait, London, 1931 • Public Domain'
    },
    {
        'set': 13,
        'name': 'Subhas Chandra Bose',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/4/44/Subhas_Chandra_Bose_NRB.jpg',
        'category': 'History and Public Life',
        'options': {'A': 'Bhagat Singh', 'B': 'Subhas Chandra Bose', 'C': 'Chandrashekhar Azad', 'D': 'Rash Behari Bose'},
        'correct': 'B',
        'explanation': 'Netaji Subhas Chandra Bose led the Indian National Army (Azad Hind Fauj) with the clarion call "Give me blood, and I shall give you freedom!"',
        'attribution': 'Netaji Research Bureau • Public Domain'
    },
    {
        'set': 14,
        'name': 'Sardar Vallabhbhai Patel',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/f/f2/Sardar_patel_%28cropped%29.jpg',
        'category': 'History and Public Life',
        'options': {'A': 'Sardar Vallabhbhai Patel', 'B': 'C. Rajagopalachari', 'C': 'Govind Ballabh Pant', 'D': 'Abul Kalam Azad'},
        'correct': 'A',
        'explanation': 'Sardar Vallabhbhai Patel, the "Iron Man of India", integrated over 565 princely states into the unified Republic of India.',
        'attribution': 'Government of India • Public Domain'
    },
    {
        'set': 15,
        'name': 'Jawaharlal Nehru',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/9/97/Nehru_in_the_Netherlands%2C_1957.jpg',
        'category': 'History and Public Life',
        'options': {'A': 'Lal Bahadur Shastri', 'B': 'Jawaharlal Nehru', 'C': 'Dr. Rajendra Prasad', 'D': 'S. Radhakrishnan'},
        'correct': 'B',
        'explanation': 'Pandit Jawaharlal Nehru served as the first Prime Minister of independent India from 1947 to 1964 and architect of modern parliamentary democracy.',
        'attribution': 'Anefo / Dutch National Archives • CC0'
    },
    {
        'set': 16,
        'name': 'A.P.J. Abdul Kalam',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/6/6e/A._P._J._Abdul_Kalam.jpg',
        'category': 'Science and Achievements',
        'options': {'A': 'Vikram Sarabhai', 'B': 'Homi Bhabha', 'C': 'A.P.J. Abdul Kalam', 'D': 'Satish Dhawan'},
        'correct': 'C',
        'explanation': 'Dr. A.P.J. Abdul Kalam, the beloved "Missile Man of India", served as the 11th President of India and spearheaded India\'s space launch vehicle and missile technology.',
        'attribution': 'Government of India • GODL-India'
    },
    {
        'set': 17,
        'name': 'Kalpana Chawla',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/9/9c/Kalpana_Chawla%2C_NASA_photo_portrait_in_orange_suit.jpg',
        'category': 'Science and Achievements',
        'options': {'A': 'Sunita Williams', 'B': 'Kalpana Chawla', 'C': 'Rakesh Sharma', 'D': 'Sirisha Bandla'},
        'correct': 'B',
        'explanation': 'Kalpana Chawla was the first woman of Indian origin in space, flying aboard Space Shuttle Columbia in 1997 and STS-107 in 2003.',
        'attribution': 'NASA official photo portrait • Public Domain'
    },
    {
        'set': 18,
        'name': 'Ratan Tata',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/1/18/Shri_Ratan_Naval_Tata.jpg',
        'category': 'Science and Achievements',
        'options': {'A': 'J.R.D. Tata', 'B': 'Ratan Tata', 'C': 'Azim Premji', 'D': 'N.R. Narayana Murthy'},
        'correct': 'B',
        'explanation': 'Ratan Tata led the Tata Group as Chairman from 1990 to 2012, transforming it into a global powerhouse and donating over 65% of his wealth to philanthropic trusts.',
        'attribution': 'Prime Minister\'s Office, Government of India • GODL-India'
    },
    {
        'set': 19,
        'name': 'Satyajit Ray',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/d/dc/Satyajit_Ray_in_New_York_%28cropped%29.jpg',
        'category': 'Science and Achievements',
        'options': {'A': 'Ritwik Ghatak', 'B': 'Mrinal Sen', 'C': 'Satyajit Ray', 'D': 'Guru Dutt'},
        'correct': 'C',
        'explanation': 'Satyajit Ray, director of The Apu Trilogy and recipient of the Academy Honorary Award in 1992, is widely regarded as one of the greatest filmmakers of all time.',
        'attribution': 'Bernard Gotfryd / Library of Congress • Public Domain'
    },
    {
        'set': 20,
        'name': 'Rabindranath Tagore',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/6/62/1926_Rabindrath_Tagore.jpg',
        'category': 'Science and Achievements',
        'options': {'A': 'Bankim Chandra Chattopadhyay', 'B': 'Rabindranath Tagore', 'C': 'Kazi Nazrul Islam', 'D': 'Sri Aurobindo'},
        'correct': 'B',
        'explanation': 'Rabindranath Tagore became the first non-European Nobel laureate in 1913 for Literature (Gitanjali) and composed the national anthems of both India and Bangladesh.',
        'attribution': 'Historical photo 1926 • Public Domain'
    }
]

print("=== DOWNLOADING AND PROCESSING 20 FAMOUS PERSONALITY PORTRAITS ===")

TARGET_W = 600
TARGET_H = 750

visual_questions = []

for p in personalities:
    set_num = p['set']
    idx_str = f"{set_num:02d}"
    print(f"\n[{set_num}/20] Processing {p['name']}...")

    full_filename = f"pers_full_{idx_str}.jpg"
    half_filename = f"pers_half_{idx_str}.jpg"
    hint_filename = f"pers_hint_{idx_str}.jpg"

    full_path = os.path.join(FULL_DIR, full_filename)
    half_path = os.path.join(HALF_DIR, half_filename)
    hint_path = os.path.join(HALF_DIR, hint_filename)

    # 1. Download original photo
    temp_raw = f"scripts/raw_{idx_str}.jpg"
    req = urllib.request.Request(p['url'], headers=headers)
    with urllib.request.urlopen(req) as resp, open(temp_raw, 'wb') as out:
        out.write(resp.read())

    # 2. Open and crop/resize to standard portrait aspect ratio 4:5 (600x750)
    with Image.open(temp_raw) as img:
        img = img.convert('RGB')
        w, h = img.size

        # Smart center-top crop (focusing on the face in the upper 70% of frame)
        target_ratio = TARGET_W / TARGET_H
        current_ratio = w / h

        if current_ratio > target_ratio:
            # Image is wider than target: crop sides
            new_w = int(h * target_ratio)
            left = (w - new_w) // 2
            cropped = img.crop((left, 0, left + new_w, h))
        else:
            # Image is taller than target: crop bottom (keep top/face)
            new_h = int(w / target_ratio)
            cropped = img.crop((0, 0, w, new_h))

        standard_full = cropped.resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)
        standard_full.save(full_path, 'JPEG', quality=95)
        print(f"  ✓ Saved Full Portrait: {full_path}")

        # 3. Create STAGE 1: Half-Face (50% masked)
        # Left half (0 to 300) visible. Right half (300 to 600) covered with dark broadcast mask
        half_img = standard_full.copy()
        draw = ImageDraw.Draw(half_img)

        # Broadcast dark overlay on right 50%
        # Create subtle horizontal gradient fade at the seam (x=290 to 310)
        mask_color = (3, 7, 30) # #03071e deep midnight blue
        draw.rectangle([300, 0, TARGET_W, TARGET_H], fill=mask_color)

        # Draw elegant illuminated seam down the center
        draw.line([(300, 0), (300, TARGET_H)], fill=(245, 158, 11), width=2) # Gold laser seam
        draw.line([(299, 0), (299, TARGET_H)], fill=(6, 182, 212), width=1) # Cyan accent glow

        # Add subtle television grid lines on the masked half
        for y in range(40, TARGET_H, 40):
            draw.line([(305, y), (TARGET_W - 10, y)], fill=(15, 23, 42), width=1)

        half_img.save(half_path, 'JPEG', quality=95)
        print(f"  ✓ Saved Half-Face 50%: {half_path}")

        # 4. Create STAGE 2: 75% Clue Reveal (only rightmost 25% masked)
        hint_img = standard_full.copy()
        draw_hint = ImageDraw.Draw(hint_img)
        draw_hint.rectangle([450, 0, TARGET_W, TARGET_H], fill=mask_color)
        draw_hint.line([(450, 0), (450, TARGET_H)], fill=(245, 158, 11), width=2)
        draw_hint.line([(449, 0), (449, TARGET_H)], fill=(6, 182, 212), width=1)
        hint_img.save(hint_path, 'JPEG', quality=95)
        print(f"  ✓ Saved 75% Hint Portrait: {hint_path}")

    # Remove temporary raw file
    if os.path.exists(temp_raw):
        os.remove(temp_raw)

    # 5. Build question object (no answer names in image filenames!)
    visual_questions.append({
        'id': f"VIS_SET{idx_str}_Q3",
        'type': 'visual',
        'visual_category': 'half_face_personality',
        'guest_set': set_num,
        'question_number': 3,
        'difficulty': 'moderate',
        'category': f"Famous Personalities — {p['category']}",
        'question': "Identify this legendary Indian personality from their half-face broadcast portrait.",
        'options': p['options'],
        'correct_option': p['correct'],
        'explanation': p['explanation'],
        'source_url': p['url'],
        'verified': True,
        'image_file': f"/assets/questions/images/half-face/{half_filename}",
        'image_hint_file': f"/assets/questions/images/half-face/{hint_filename}",
        'image_full_file': f"/assets/questions/images/full/{full_filename}",
        'image_caption': f"Iconic Indian Personality ({p['category']})",
        'source_info': f"{p['attribution']} • Wikimedia Commons"
    })

import json
with open('src/data/visualQuestions.json', 'w') as f:
    json.dump(visual_questions, f, indent=2)

print("\n✓ Successfully written src/data/visualQuestions.json (20 Half-Face Personality Questions)")
