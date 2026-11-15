import json
import os

QUESTIONS_PATH = "src/data/questions.json"
VISUAL_QUESTIONS_PATH = "src/data/visualQuestions.json"

UPDATED_Q3_DATA = [
    {
        "set": 1,
        "name": "Amitabh Bachchan",
        "category": "Bollywood & Cinema",
        "question": "Identify this legendary Indian film personality shown in the photograph:",
        "options": {"A": "Amitabh Bachchan", "B": "Dharmendra", "C": "Vinod Khanna", "D": "Shatrughan Sinha"},
        "correct": "A",
        "explanation": "Amitabh Bachchan, often referred to as the Shahenshah of Bollywood and iconic host of Kaun Banega Crorepati.",
        "caption": "Amitabh Bachchan • Bollywood & Cinema",
        "source": "Bollywood Hungama • CC BY 3.0 • Wikimedia Commons"
    },
    {
        "set": 2,
        "name": "Shah Rukh Khan",
        "category": "Bollywood & Cinema",
        "question": "Identify this iconic Bollywood actor shown in the photograph:",
        "options": {"A": "Salman Khan", "B": "Shah Rukh Khan", "C": "Aamir Khan", "D": "Saif Ali Khan"},
        "correct": "B",
        "explanation": "Shah Rukh Khan, known as the 'Baadshah of Bollywood', has starred in more than 90 films.",
        "caption": "Shah Rukh Khan • Bollywood & Cinema",
        "source": "Bollywood Hungama • CC BY 3.0 • Wikimedia Commons"
    },
    {
        "set": 3,
        "name": "Rajinikanth",
        "category": "Cinema & Public Life",
        "question": "Identify this legendary Indian cinema icon shown in the photograph:",
        "options": {"A": "Kamal Haasan", "B": "Chiranjeevi", "C": "Rajinikanth", "D": "Mammootty"},
        "correct": "C",
        "explanation": "Rajinikanth, born Shivaji Rao Gaikwad, is an iconic Indian megastar celebrated for his unique style and philanthropy.",
        "caption": "Rajinikanth • Cinema & Public Life",
        "source": "Bollywood Hungama • CC BY 3.0 • Wikimedia Commons"
    },
    {
        "set": 4,
        "name": "Lata Mangeshkar",
        "category": "Indian Music & Arts",
        "question": "Identify this legendary Indian playback singer shown in the photograph:",
        "options": {"A": "Lata Mangeshkar", "B": "Asha Bhosle", "C": "M.S. Subbulakshmi", "D": "Geeta Dutt"},
        "correct": "A",
        "explanation": "Lata Mangeshkar, the 'Nightingale of India', recorded songs across over thirty-six Indian languages and received the Bharat Ratna.",
        "caption": "Lata Mangeshkar • Indian Music & Arts",
        "source": "Films Division of India • Public Domain • Wikimedia Commons"
    },
    {
        "set": 5,
        "name": "A.R. Rahman",
        "category": "Indian Music & Arts",
        "question": "Identify this Oscar-winning Indian music maestro shown in the photograph:",
        "options": {"A": "Ilaiyaraaja", "B": "A.R. Rahman", "C": "Pritam Chakraborty", "D": "M.M. Keeravani"},
        "correct": "B",
        "explanation": "A.R. Rahman, the 'Mozart of Madras', won two Academy Awards, two Grammys, and a BAFTA for his ground-breaking musical scores.",
        "caption": "A.R. Rahman • Indian Music & Arts",
        "source": "Bollywood Hungama • CC BY 3.0 • Wikimedia Commons"
    },
    {
        "set": 6,
        "name": "Asha Bhosle",
        "category": "Indian Music & Arts",
        "question": "Identify this legendary Indian playback singer shown in the photograph:",
        "options": {"A": "Anuradha Paudwal", "B": "Alka Yagnik", "C": "Kavita Krishnamurthy", "D": "Asha Bhosle"},
        "correct": "D",
        "explanation": "Asha Bhosle is officially recognized by Guinness World Records as the most recorded musical artist in music history.",
        "caption": "Asha Bhosle • Indian Music & Arts",
        "source": "Bollywood Hungama • CC BY 3.0 • Wikimedia Commons"
    },
    {
        "set": 7,
        "name": "Sachin Tendulkar",
        "category": "Cricket & Indian Sports",
        "question": "Identify this legendary Indian cricket icon shown in the photograph:",
        "options": {"A": "Sachin Tendulkar", "B": "Rahul Dravid", "C": "Sourav Ganguly", "D": "VVS Laxman"},
        "correct": "A",
        "explanation": "Sachin Tendulkar, the 'Master Blaster', is the all-time highest run-scorer in international cricket and scored 100 international centuries.",
        "caption": "Sachin Tendulkar • Cricket & Indian Sports",
        "source": "British High Commission New Delhi • CC BY 2.0 • Wikimedia Commons"
    },
    {
        "set": 8,
        "name": "M.S. Dhoni",
        "category": "Cricket & Indian Sports",
        "question": "Identify this World Cup-winning Indian cricket captain shown in the photograph:",
        "options": {"A": "Rohit Sharma", "B": "M.S. Dhoni", "C": "Yuvraj Singh", "D": "Gautam Gambhir"},
        "correct": "B",
        "explanation": "Mahendra Singh Dhoni is the only captain in cricket history to win all three ICC white-ball trophies: T20 World Cup, 50-over World Cup, and Champions Trophy.",
        "caption": "M.S. Dhoni • Cricket & Indian Sports",
        "source": "Prabhav 2023 • CC BY-SA 4.0 • Wikimedia Commons"
    },
    {
        "set": 9,
        "name": "Virat Kohli",
        "category": "Cricket & Indian Sports",
        "question": "Identify this record-breaking Indian cricket star shown in the photograph:",
        "options": {"A": "KL Rahul", "B": "Shikhar Dhawan", "C": "Virat Kohli", "D": "Hardik Pandya"},
        "correct": "C",
        "explanation": "Virat Kohli holds the world record for the most centuries in One Day Internationals (50 ODI centuries), surpassing Sachin Tendulkar.",
        "caption": "Virat Kohli • Cricket & Indian Sports",
        "source": "Prime Minister's Office, Government of India • GODL-India • Wikimedia Commons"
    },
    {
        "set": 10,
        "name": "P.V. Sindhu",
        "category": "Indian Sports",
        "question": "Identify this two-time Olympic medalist Indian badminton champion shown in the photograph:",
        "options": {"A": "Saina Nehwal", "B": "P.V. Sindhu", "C": "Ashwini Ponnappa", "D": "Jwala Gutta"},
        "correct": "B",
        "explanation": "P.V. Sindhu is the first Indian woman to win two Olympic medals (Silver in Rio 2016, Bronze in Tokyo 2020) and became World Champion in 2019.",
        "caption": "P.V. Sindhu • Indian Sports",
        "source": "NAC Jewellers • CC BY 3.0 • Wikimedia Commons"
    },
    {
        "set": 11,
        "name": "Mary Kom",
        "category": "Indian Sports",
        "question": "Identify this six-time World Champion Indian boxer shown in the photograph:",
        "options": {"A": "Mary Kom", "B": "Nikhat Zareen", "C": "Lovlina Borgohain", "D": "Sarita Devi"},
        "correct": "A",
        "explanation": "Magnificent Mary Kom from Manipur is the only boxer in history to become World Amateur Boxing Champion six times.",
        "caption": "Mary Kom • Indian Sports",
        "source": "Rashtrapati Bhavan • GODL-India • Wikimedia Commons"
    },
    {
        "set": 12,
        "name": "Mahatma Gandhi",
        "category": "Indian History",
        "question": "Identify this Father of the Nation and leader of India's independence movement shown in the photograph:",
        "options": {"A": "Mahatma Gandhi", "B": "Gopal Krishna Gokhale", "C": "Dadabhai Naoroji", "D": "Bal Gangadhar Tilak"},
        "correct": "A",
        "explanation": "Mohandas Karamchand Gandhi, revered as Mahatma Gandhi, pioneered non-violent resistance (Satyagraha) that led India to independence.",
        "caption": "Mahatma Gandhi • Indian History",
        "source": "Studio portrait, London, 1931 • Public Domain • Wikimedia Commons"
    },
    {
        "set": 13,
        "name": "Subhas Chandra Bose",
        "category": "Indian History",
        "question": "Identify this revered Indian freedom fighter and leader of the Azad Hind Fauj shown in the photograph:",
        "options": {"A": "Bhagat Singh", "B": "Subhas Chandra Bose", "C": "Chandrashekhar Azad", "D": "Rash Behari Bose"},
        "correct": "B",
        "explanation": "Netaji Subhas Chandra Bose led the Indian National Army (Azad Hind Fauj) with the clarion call 'Give me blood, and I shall give you freedom!'.",
        "caption": "Subhas Chandra Bose • Indian History",
        "source": "Netaji Research Bureau • Public Domain • Wikimedia Commons"
    },
    {
        "set": 14,
        "name": "Sardar Vallabhbhai Patel",
        "category": "Indian History & Public Life",
        "question": "Identify this 'Iron Man of India' who unified the princely states shown in the photograph:",
        "options": {"A": "C. Rajagopalachari", "B": "Sardar Vallabhbhai Patel", "C": "Govind Ballabh Pant", "D": "Maulana Abul Kalam Azad"},
        "correct": "B",
        "explanation": "Sardar Vallabhbhai Patel, India's first Deputy Prime Minister and Home Minister, integrated over 565 princely states into the unified Republic of India.",
        "caption": "Sardar Vallabhbhai Patel • Indian History & Public Life",
        "source": "Government of India • Public Domain • Wikimedia Commons"
    },
    {
        "set": 15,
        "name": "Jawaharlal Nehru",
        "category": "Indian History & Public Life",
        "question": "Identify the first Prime Minister of independent India shown in the photograph:",
        "options": {"A": "Lal Bahadur Shastri", "B": "Jawaharlal Nehru", "C": "Dr. Rajendra Prasad", "D": "Dr. S. Radhakrishnan"},
        "correct": "B",
        "explanation": "Pandit Jawaharlal Nehru served as the first Prime Minister of independent India from 1947 to 1964 and architect of modern parliamentary democracy.",
        "caption": "Jawaharlal Nehru • Indian History & Public Life",
        "source": "Dutch National Archives • CC0 • Wikimedia Commons"
    },
    {
        "set": 16,
        "name": "A.P.J. Abdul Kalam",
        "category": "Science & Technology",
        "question": "Identify this beloved scientist and 11th President of India known as the 'Missile Man' shown in the photograph:",
        "options": {"A": "Vikram Sarabhai", "B": "Homi J. Bhabha", "C": "A.P.J. Abdul Kalam", "D": "Satish Dhawan"},
        "correct": "C",
        "explanation": "Dr. A.P.J. Abdul Kalam, the 'Missile Man of India', served as the 11th President of India and spearheaded India's space launch vehicle and missile technology.",
        "caption": "Dr. A.P.J. Abdul Kalam • Science & Technology",
        "source": "Government of India • GODL-India • Wikimedia Commons"
    },
    {
        "set": 17,
        "name": "Kalpana Chawla",
        "category": "Science & Space",
        "question": "Identify the first woman of Indian origin in space shown in the photograph:",
        "options": {"A": "Sunita Williams", "B": "Kalpana Chawla", "C": "Rakesh Sharma", "D": "Sirisha Bandla"},
        "correct": "B",
        "explanation": "Kalpana Chawla was the first woman of Indian origin in space, flying aboard Space Shuttle Columbia in 1997 and STS-107 in 2003.",
        "caption": "Kalpana Chawla • Science & Space",
        "source": "NASA official portrait • Public Domain • Wikimedia Commons"
    },
    {
        "set": 18,
        "name": "Ratan Tata",
        "category": "Public Life & Industry",
        "question": "Identify this visionary Indian industrialist and philanthropist shown in the photograph:",
        "options": {"A": "J.R.D. Tata", "B": "Ratan Tata", "C": "Azim Premji", "D": "N.R. Narayana Murthy"},
        "correct": "B",
        "explanation": "Ratan Tata served as Chairman of the Tata Group from 1990 to 2012, transforming it into a global enterprise and donating over 65% of his wealth to philanthropy.",
        "caption": "Ratan Tata • Public Life & Industry",
        "source": "Prime Minister's Office, Government of India • GODL-India • Wikimedia Commons"
    },
    {
        "set": 19,
        "name": "Satyajit Ray",
        "category": "Cinema & Literature",
        "question": "Identify this Oscar-winning Indian filmmaker and author shown in the photograph:",
        "options": {"A": "Ritwik Ghatak", "B": "Mrinal Sen", "C": "Satyajit Ray", "D": "Guru Dutt"},
        "correct": "C",
        "explanation": "Satyajit Ray, creator of The Apu Trilogy and recipient of the Academy Honorary Award in 1992, is widely regarded as one of cinema's greatest masters.",
        "caption": "Satyajit Ray • Cinema & Literature",
        "source": "Bernard Gotfryd / Library of Congress • Public Domain • Wikimedia Commons"
    },
    {
        "set": 20,
        "name": "Rabindranath Tagore",
        "category": "Literature & Arts",
        "question": "Identify this Nobel Prize-winning Indian poet and polymath shown in the photograph:",
        "options": {"A": "Bankim Chandra Chattopadhyay", "B": "Kazi Nazrul Islam", "C": "Rabindranath Tagore", "D": "Sri Aurobindo"},
        "correct": "C",
        "explanation": "Rabindranath Tagore became the first non-European to win the Nobel Prize in Literature in 1913 for Gitanjali, and penned the national anthems of India and Bangladesh.",
        "caption": "Rabindranath Tagore • Literature & Arts",
        "source": "Photograph 1926 • Public Domain • Wikimedia Commons"
    }
]

def build_q3_entry(item):
    idx = item["set"]
    return {
        "id": f"VIS_SET{idx:02d}_Q3",
        "type": "visual",
        "visual_category": "personality_portrait",
        "guest_set": idx,
        "question_number": 3,
        "difficulty": "moderate",
        "category": item["category"],
        "question": item["question"],
        "options": item["options"],
        "correct_option": item["correct"],
        "explanation": item["explanation"],
        "verified": True,
        "image_file": f"/assets/questions/images/full/pers_full_{idx:02d}.jpg",
        "image_full_file": f"/assets/questions/images/full/pers_full_{idx:02d}.jpg",
        "image_caption": item["caption"],
        "source_info": item["source"],
        "source_url": "https://commons.wikimedia.org"
    }

# 1. Update visualQuestions.json
visual_questions = [build_q3_entry(item) for item in UPDATED_Q3_DATA]
with open(VISUAL_QUESTIONS_PATH, "w", encoding="utf-8") as f:
    json.dump(visual_questions, f, indent=2, ensure_ascii=False)
print(f"Updated {VISUAL_QUESTIONS_PATH} with {len(visual_questions)} full face personality questions.")

# 2. Update questions.json (replace or update each Q3 in 140-question bank)
with open(QUESTIONS_PATH, "r", encoding="utf-8") as f:
    all_questions = json.load(f)

q3_map = {item["set"]: build_q3_entry(item) for item in UPDATED_Q3_DATA}

updated_all = []
replaced_count = 0
for q in all_questions:
    if q.get("question_number") == 3:
        gset = q.get("guest_set")
        if gset in q3_map:
            updated_all.append(q3_map[gset])
            replaced_count += 1
        else:
            updated_all.append(q)
    else:
        updated_all.append(q)

with open(QUESTIONS_PATH, "w", encoding="utf-8") as f:
    json.dump(updated_all, f, indent=2, ensure_ascii=False)
print(f"Updated {QUESTIONS_PATH}: replaced {replaced_count} Q3 entries with clean full face questions.")
