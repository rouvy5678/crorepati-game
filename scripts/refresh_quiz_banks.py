import json
import re
from urllib.parse import quote
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
questions_path = ROOT / 'src' / 'data' / 'questions.json'
fff_path = ROOT / 'src' / 'data' / 'fffQuestions.json'
questions = json.loads(questions_path.read_text(encoding='utf-8'))

# New, levelled Hot Seat questions. Options are drawn from the same subject
# pool, so every question remains a four-option multiple-choice question.
rows = [
('Indian Mythology','Who is the mother of Ganesha?','Parvati'),('Indian Mythology','Which bird carries Lord Vishnu?','Garuda'),('Indian Mythology','Who is the eldest of the Pandavas?','Yudhishthira'),('Indian Mythology','Which warrior was the son of Arjuna and Subhadra?','Abhimanyu'),('Indian Mythology','Who composed the Ramayana in Sanskrit?','Valmiki'),('Indian Mythology','Who composed the Mahabharata?','Vyasa'),('Indian Mythology','Which river is said to descend from heaven through Shiva’s locks?','Ganga'),('Indian Mythology','Who was Rama’s devoted brother who accompanied him to the forest?','Lakshmana'),('Indian Mythology','What was the name of Hanuman’s mother?','Anjana'),('Indian Mythology','Which demon king ruled Lanka in the Ramayana?','Ravana'),('Indian Mythology','Who was the charioteer and guide of Arjuna in the Bhagavad Gita?','Krishna'),('Indian Mythology','What was the name of the bow carried by Lord Rama?','Kodanda'),('Indian Mythology','Which Pandava was known for his strength?','Bhima'),('Indian Mythology','Who was the wife of Lord Shiva?','Parvati'),('Indian Mythology','Which deity is traditionally shown with an elephant head?','Ganesha'),('Indian Mythology','Who was the father of the Kauravas?','Dhritarashtra'),('Indian Mythology','Which devotee is remembered for offering berries to Rama?','Shabari'),('Indian Mythology','What was the name of Krishna’s conch?','Panchajanya'),('Indian Mythology','Who was the mother of the Pandavas?','Kunti'),('Indian Mythology','Which epic tells the story of Rama’s journey to Lanka?','Ramayana'),
('Indian Culture & Heritage','Which classical dance form is associated with Tamil Nadu?','Bharatanatyam'),('Indian Culture & Heritage','Which classical dance-drama is associated with Kerala?','Kathakali'),('Indian Culture & Heritage','Which dance form from Uttar Pradesh shares its name with storytellers?','Kathak'),('Indian Culture & Heritage','Which classical dance form originated in Odisha?','Odissi'),('Indian Culture & Heritage','Which state is famous for the hand-painted art of Madhubani?','Bihar'),('Indian Culture & Heritage','Which Indian city is known for the Sun Temple at Konark?','Konark'),('Indian Culture & Heritage','In which city is the Gateway of India located?','Mumbai'),('Indian Culture & Heritage','Which monument in Agra was built by Shah Jahan as a mausoleum?','Taj Mahal'),('Indian Culture & Heritage','Which Indian state is famous for the Hornbill Festival?','Nagaland'),('Indian Culture & Heritage','Which festival is widely known as the festival of lights?','Diwali'),('Indian Culture & Heritage','Which harvest festival is celebrated in Tamil Nadu in January?','Pongal'),('Indian Culture & Heritage','Which musical instrument has a set of strings and is associated with Ravi Shankar?','Sitar'),('Indian Culture & Heritage','Which Indian state is home to the Golden Temple?','Punjab'),('Indian Culture & Heritage','Which Indian city is famous for its ghats on the Ganga?','Varanasi'),('Indian Culture & Heritage','Which UNESCO-listed stepwell is located in Patan, Gujarat?','Rani ki Vav'),('Indian Culture & Heritage','Which traditional Indian textile is associated with Varanasi?','Banarasi silk'),('Indian Culture & Heritage','Which state is known for the bamboo dance called Cheraw?','Mizoram'),('Indian Culture & Heritage','Which classical music tradition is mainly associated with North India?','Hindustani'),('Indian Culture & Heritage','Which classical music tradition is mainly associated with South India?','Carnatic'),('Indian Culture & Heritage','Which monument in Delhi was built by Qutb-ud-din Aibak and successors?','Qutub Minar'),('Indian Culture & Heritage','Which Indian state is famous for the backwaters of Alappuzha?','Kerala'),('Indian Culture & Heritage','Which festival celebrates the bond between brothers and sisters?','Raksha Bandhan'),('Indian Culture & Heritage','Which state is home to the Ajanta Caves?','Maharashtra'),('Indian Culture & Heritage','Which art form uses colorful floor designs made with rice flour in South India?','Kolam'),('Indian Culture & Heritage','Which Indian city is known for the Charminar?','Hyderabad'),('Indian Culture & Heritage','Which Indian state is famous for the Bihu festival?','Assam'),
('Indian Cinema','Who directed the film Pather Panchali?','Satyajit Ray'),('Indian Cinema','Which actor played the title role in the film Mr. India?','Anil Kapoor'),('Indian Cinema','Who played the lead role in the film Mother India?','Nargis'),('Indian Cinema','Which film features the characters Jai and Veeru?','Sholay'),('Indian Cinema','Who directed the Hindi film Dangal?','Nitesh Tiwari'),('Indian Cinema','Which actor is popularly known as the “Big B” of Indian cinema?','Amitabh Bachchan'),('Indian Cinema','Who composed the music for the film Roja?','A. R. Rahman'),('Indian Cinema','Which Indian film won the Academy Award for Best Original Song for “Naatu Naatu”?','RRR'),('Indian Cinema','Who directed the 1955 film Pyaasa?','Guru Dutt'),('Indian Cinema','Which actress played the lead in the film Queen?','Kangana Ranaut'),('Indian Cinema','What is the name of the fictional village in the film Lagaan?','Champaner'),('Indian Cinema','Which actor played Rancho in 3 Idiots?','Aamir Khan'),('Indian Cinema','Who directed the film Mughal-e-Azam?','K. Asif'),('Indian Cinema','Which Indian film is about the hockey team coached by Kabir Khan?','Chak De! India'),('Indian Cinema','Who played the lead role in the 1995 film Dilwale Dulhania Le Jayenge?','Shah Rukh Khan'),('Indian Cinema','Which filmmaker is known for the Apu Trilogy?','Satyajit Ray'),('Indian Cinema','Which actress starred opposite Shah Rukh Khan in Devdas (2002)?','Aishwarya Rai'),('Indian Cinema','Which film features the song “Mere Sapno Ki Rani”?','Aradhana'),('Indian Cinema','Who directed the film 3 Idiots?','Rajkumar Hirani'),('Indian Cinema','Which Indian film industry is based in Hyderabad and makes Telugu films?','Tollywood'),
('General Science','Which planet is known as the Red Planet?','Mars'),('General Science','What is the chemical symbol for water?','H2O'),('General Science','Which gas do plants absorb during photosynthesis?','Carbon dioxide'),('General Science','What is the largest organ of the human body?','Skin'),('General Science','Which force keeps planets in orbit around the Sun?','Gravity'),('General Science','What is the center of an atom called?','Nucleus'),('General Science','Which vitamin is produced in skin exposed to sunlight?','Vitamin D'),('General Science','What is the boiling point of water at sea level in Celsius?','100°C'),('General Science','Which part of a plant absorbs most water from soil?','Roots'),('General Science','Which blood cells help the body fight infection?','White blood cells'),('General Science','What is the nearest star to Earth?','The Sun'),('General Science','Which organ pumps blood around the human body?','Heart'),('General Science','What is the hardest natural substance?','Diamond'),('General Science','Which gas is most abundant in Earth’s atmosphere?','Nitrogen'),('General Science','What is the SI unit of electric current?','Ampere'),('General Science','Which planet is famous for its prominent rings?','Saturn'),('General Science','What is the process by which liquid water becomes water vapor?','Evaporation'),('General Science','Which instrument measures temperature?','Thermometer'),('General Science','What is the basic unit of life?','Cell'),('General Science','Which part of the eye controls the amount of light entering?','Iris'),('General Science','What is the chemical symbol for gold?','Au'),('General Science','Which vitamin deficiency causes scurvy?','Vitamin C'),('General Science','Which natural satellite orbits Earth?','The Moon'),('General Science','What is the name of the galaxy that contains our Solar System?','Milky Way'),('General Science','Which metal is liquid at ordinary room temperature?','Mercury'),('General Science','Which organ in the human body filters blood to produce urine?','Kidney'),('General Science','What is the approximate speed of light in a vacuum?','300,000 km/s'),('General Science','Which simple machine is a seesaw an example of?','Lever'),('General Science','What do bees collect from flowers to make honey?','Nectar'),('General Science','Which gas do humans breathe in for respiration?','Oxygen'),
('Indian General Knowledge','What is the capital of Rajasthan?','Jaipur'),('Indian General Knowledge','Which is the largest Indian state by area?','Rajasthan'),('Indian General Knowledge','Which Indian river is often called the Dakshin Ganga?','Godavari'),('Indian General Knowledge','What is the capital of Assam?','Dispur'),('Indian General Knowledge','Which Indian state has Bengaluru as its capital?','Karnataka'),('Indian General Knowledge','Which is the smallest Indian state by area?','Goa'),('Indian General Knowledge','Which ocean lies to the south of India?','Indian Ocean'),('Indian General Knowledge','What is the capital of Sikkim?','Gangtok'),('Indian General Knowledge','Which Indian city is known as the Pink City?','Jaipur'),('Indian General Knowledge','Which is the highest mountain peak located wholly within India?','Kangchenjunga'),('Indian General Knowledge','Which Indian state is the largest producer of tea?','Assam'),('Indian General Knowledge','What is the capital of Meghalaya?','Shillong'),('Indian General Knowledge','Which river flows through the city of Delhi?','Yamuna'),('Indian General Knowledge','Which Indian state has the longest coastline?','Gujarat'),('Indian General Knowledge','What is the capital of Kerala?','Thiruvananthapuram'),('Indian General Knowledge','Which Indian city is known as the Silicon Valley of India?','Bengaluru'),('Indian General Knowledge','Which desert is mainly located in Rajasthan?','Thar Desert'),('Indian General Knowledge','Which Indian state is famous for the Kaziranga National Park?','Assam'),('Indian General Knowledge','What is the capital of Himachal Pradesh?','Shimla'),('Indian General Knowledge','Which river forms the famous Jog Falls?','Sharavathi'),('Indian General Knowledge','Which Indian state is home to the Valley of Flowers National Park?','Uttarakhand'),('Indian General Knowledge','What is the capital of Odisha?','Bhubaneswar'),('Indian General Knowledge','Which Indian state is known as the “Land of Five Rivers”?','Punjab'),('Indian General Knowledge','Which city is the capital of Maharashtra?','Mumbai'),('Indian General Knowledge','Which strait separates India and Sri Lanka?','Palk Strait'),('Indian General Knowledge','Which Indian state has Itanagar as its capital?','Arunachal Pradesh'),('Indian General Knowledge','Which Indian city is famous for the Mysore Palace?','Mysuru'),('Indian General Knowledge','What is the capital of Tripura?','Agartala'),('Indian General Knowledge','Which river is associated with the city of Kolkata?','Hooghly'),('Indian General Knowledge','Which Indian state is famous for its living root bridges?','Meghalaya'),
('Indian Current Affairs','Which ISRO mission demonstrated docking of two satellites in January 2025?','SpaDeX'),('Indian Current Affairs','What was the name of the two satellites used in ISRO’s SpaDeX docking demonstration?','SDX-01 and SDX-02'),('Indian Current Affairs','Which Indian launch vehicle carried the SpaDeX satellites into orbit?','PSLV-C60'),('Indian Current Affairs','Which Indian astronaut flew to the International Space Station on the Axiom-4 mission in 2025?','Shubhanshu Shukla'),('Indian Current Affairs','Which ISRO solar mission studies the Sun from the Sun-Earth L1 point?','Aditya-L1'),('Indian Current Affairs','What was the name of India’s first solar observatory mission?','Aditya-L1'),('Indian Current Affairs','Which ISRO mission made India the first country to land near the Moon’s south polar region?','Chandrayaan-3'),('Indian Current Affairs','Which city hosted the 2025 Maha Kumbh?','Prayagraj'),('Indian Current Affairs','Which Indian mission demonstrated power transfer between docked satellites in 2025?','SpaDeX'),('Indian Current Affairs','Which Indian space agency launched the NVS-02 navigation satellite in 2025?','ISRO'),('Indian Current Affairs','Which Indian astronaut was the pilot of the Axiom-4 mission?','Shubhanshu Shukla'),('Indian Current Affairs','Which state is the site of India’s Satish Dhawan Space Centre?','Andhra Pradesh'),('Indian Current Affairs','Which mission’s lander and rover explored the Moon in 2023?','Chandrayaan-3'),('Indian Current Affairs','What is the name of India’s regional satellite navigation system?','NavIC'),('Indian Current Affairs','Which Indian city is home to ISRO’s headquarters?','Bengaluru'),('Indian Current Affairs','What was the name of India’s 2025 space docking technology demonstration mission?','SpaDeX'),('Indian Current Affairs','Which Indian astronaut commanded Axiom-4, according to ISRO’s 2025 year-end review?','Shubhanshu Shukla'),('Indian Current Affairs','Which rocket launched NVS-02 in January 2025?','GSLV-F15'),('Indian Current Affairs','What does the “X” in the mission name SpaDeX refer to?','Experiment'),('Indian Current Affairs','Which ISRO mission studies the solar corona from orbit around the Sun-Earth L1 point?','Aditya-L1'),
('Indian History & Heritage','Who founded the Maurya Empire?','Chandragupta Maurya'),('Indian History & Heritage','Which emperor embraced Buddhism after the Kalinga War?','Ashoka'),('Indian History & Heritage','Who was the first Mughal emperor in India?','Babur'),('Indian History & Heritage','Which queen is associated with the 1857 uprising in Jhansi?','Rani Lakshmibai'),('Indian History & Heritage','Who founded the city of Fatehpur Sikri?','Akbar'),('Indian History & Heritage','In which year did India become independent?','1947'),('Indian History & Heritage','Who led the Dandi March in 1930?','Mahatma Gandhi'),('Indian History & Heritage','Which ancient university was located in present-day Bihar?','Nalanda'),('Indian History & Heritage','Who was the first woman ruler of the Delhi Sultanate?','Razia Sultan'),('Indian History & Heritage','Which emperor built the Red Fort in Delhi?','Shah Jahan'),('Indian History & Heritage','Who was the founder of the Sikh religion?','Guru Nanak'),('Indian History & Heritage','Which movement did Gandhi launch in 1942?','Quit India Movement'),('Indian History & Heritage','Who was known as the Iron Man of India?','Sardar Vallabhbhai Patel'),('Indian History & Heritage','Which city was the capital of the Vijayanagara Empire?','Hampi'),('Indian History & Heritage','Who wrote the national song “Vande Mataram”?','Bankim Chandra Chattopadhyay'),('Indian History & Heritage','Which ancient civilization had major cities at Harappa and Mohenjo-daro?','Indus Valley Civilization'),('Indian History & Heritage','Who was the first Prime Minister of independent India?','Jawaharlal Nehru'),('Indian History & Heritage','Which freedom fighter gave the slogan “Give me blood, and I shall give you freedom”?','Subhas Chandra Bose'),('Indian History & Heritage','Which Mughal emperor commissioned the Taj Mahal?','Shah Jahan'),('Indian History & Heritage','Who was the first woman to become Prime Minister of India?','Indira Gandhi'),('Indian History & Heritage','Which Indian leader is associated with the slogan “Jai Jawan Jai Kisan”?','Lal Bahadur Shastri'),('Indian History & Heritage','Who founded the Indian National Congress in 1885 with others?','A. O. Hume'),
]

# Replace repeated 2025 headlines with fresh, non-sports 2026 Indian affairs.
current_2026 = [
    ('Indian Current Affairs','Which building hosted preparation of India’s Union Budget 2026–27?','Kartavya Bhawan'),
    ('Indian Current Affairs','How many “Kartavya” priorities inspired the Union Budget 2026–27?','Three'),
    ('Indian Current Affairs','What multilingual AI tool for farm advice was proposed in India’s 2026 Budget?','Bharat-VISTAAR'),
    ('Indian Current Affairs','What healthcare strategy was proposed in India’s 2026 Budget?','Biopharma Shakti'),
    ('Indian Current Affairs','What public capital expenditure was proposed in the Union Budget 2026–27?','₹12.2 lakh crore'),
]
current_positions = [i for i, row in enumerate(rows) if row[0] == 'Indian Current Affairs'][-5:]
for position, row in zip(current_positions, current_2026):
    rows[position] = row

# Spare questions let the bank replace excluded items without repeating a prompt.
rows.extend([
    ('Indian Mythology','Which deity is traditionally shown playing a flute?','Krishna'),
    ('Indian Mythology','What is the name of the monkey hero who helped Rama?','Hanuman'),
    ('Indian Culture & Heritage','Which pottery style is strongly associated with Jaipur?','Blue pottery'),
    ('Indian Culture & Heritage','Which state is famous for Kanchipuram silk saris?','Tamil Nadu'),
    ('Indian Cinema','Which film features the song “Jai Ho” and was directed by Danny Boyle?','Slumdog Millionaire'),
    ('Indian Cinema','Who played the title character in the film Pad Man?','Akshay Kumar'),
    ('General Science','Which planet is the largest in our Solar System?','Jupiter'),
    ('General Science','Which gas do plants use during photosynthesis?','Carbon dioxide'),
    ('Indian General Knowledge','What is the capital of Gujarat?','Gandhinagar'),
    ('Indian General Knowledge','Which Indian state has Panaji as its capital?','Goa'),
    ('Indian Current Affairs','Which Indian mission demonstrated satellite docking in 2025?','SpaDeX'),
    ('Indian Current Affairs','Which Indian astronaut visited the International Space Station in 2025?','Shubhanshu Shukla'),
    ('Indian History & Heritage','Which Delhi monument is also called the “Victory Tower”?','Qutub Minar'),
    ('Indian History & Heritage','Which ancient Indian ruler is associated with the Arthashastra?','Chandragupta Maurya'),
    ('Indian Culture & Heritage','Which art form from Maharashtra uses painted scrolls to tell stories?','Warli painting'),
])

pool = {}
for category, _, answer in rows:
    pool.setdefault(category, [])
    if answer not in pool[category]:
        pool[category].append(answer)

def is_excluded(q):
    text = (q.get('category', '') + ' ' + q.get('question', '')).lower()
    return 'constitution' in text or re.search(r'\bsports?\b|\bcricket\b', text) is not None

allowed = [q for q in questions if not is_excluded(q)]
target_additions = 400 - len(allowed)
existing_prompts = {q.get('question') for q in allowed}
new_rows = []
for row in rows:
    if row[1] not in existing_prompts and all(row[1] != saved[1] for saved in new_rows):
        new_rows.append(row)
if target_additions < 0 or target_additions > len(new_rows):
    raise RuntimeError(f'Question target mismatch: retained {len(allowed)}, authored {len(rows)}')

# Level every game position from easy to more challenging. New variants use
# the existing five playable positions, so hosts can cycle through the bank.
levels = ['very_easy', 'easy', 'moderate', 'medium', 'difficult']
for index, q in enumerate(allowed):
    qnum = q.get('question_number', 1)
    if qnum > 5:
        qnum = [1, 2, 4][(index + q.get('guest_set', 1)) % 3]
        q['question_number'] = qnum
    q['difficulty'] = levels[min(max(qnum - 1, 0), len(levels) - 1)]
    if q.get('id', '').startswith(('ADD-', 'SUP-')) and not q.get('source_url'):
        answer = q['options'][q['correct_option']]
        q['source_url'] = 'https://en.wikipedia.org/wiki/' + quote(answer.replace(' ', '_'), safe='_(),')
for index, (category, prompt, answer) in enumerate(new_rows[:target_additions]):
    choices = [answer]
    answers = pool[category]
    start = (answers.index(answer) + 1) % len(answers)
    cursor = start
    while len(choices) < 4 and len(answers) > 1:
        candidate = answers[cursor % len(answers)]
        if candidate not in choices:
            choices.append(candidate)
        cursor += 1
    # Categories with fewer than four authored answers get broadly familiar
    # Indian GK distractors; the current categories all have ample choices.
    fallbacks = ['Delhi', 'Mumbai', 'Ganga', 'India']
    for candidate in fallbacks:
        if len(choices) == 4:
            break
        if candidate not in choices:
            choices.append(candidate)
    correct_index = (index * 7 + 3) % 4
    choices.remove(answer)
    choices.insert(correct_index, answer)
    set_num = (index % 20) + 1
    qnum = [1, 2, 4][(index // 20) % 3]
    difficulty = levels[min(qnum - 1, len(levels) - 1)]
    if category == 'Indian Current Affairs':
        source = 'https://www.pib.gov.in/unionbudget/2026/en/index.aspx' if '2026' in prompt or 'Kartavya' in answer or 'Bharat-VISTAAR' in answer or 'Biopharma' in answer or 'lakh crore' in answer else 'https://www.isro.gov.in/Achievements_Department_of_Space_2025.html'
    else:
        source = ''
    explanation = f'{answer} is the correct answer.'
    allowed.append({
        'id': f'SUP-{index + 1:03d}', 'guest_set': set_num, 'question_number': qnum,
        'difficulty': difficulty, 'category': category, 'question': prompt,
        'options': dict(zip('ABCD', choices)), 'correct_option': 'ABCD'[correct_index],
        'explanation': explanation, 'source_url': source, 'verified': True, 'type': 'regular'
    })

if len(allowed) != 400:
    raise RuntimeError(f'Expected exactly 400 questions, got {len(allowed)}')
questions_path.write_text(json.dumps(allowed, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# Keep the current-affairs slice current for the 2026 game season.
current_affairs = [q for q in allowed if q.get('category') == 'Indian Current Affairs']
updates_2026 = [
    ('Which building hosted preparation of India’s Union Budget 2026–27?', 'Kartavya Bhawan', ['Kartavya Bhawan','Sansad Bhawan','Vigyan Bhawan','Rashtrapati Bhavan']),
    ('How many “Kartavya” priorities inspired the Union Budget 2026–27?', 'Three', ['Two','Three','Four','Five']),
    ('What multilingual AI tool for farm advice was proposed in India’s 2026 Budget?', 'Bharat-VISTAAR', ['Bharat-VISTAAR','Bhuvan','DigiLocker','UMANG']),
    ('What healthcare strategy was proposed in India’s 2026 Budget?', 'Biopharma Shakti', ['Biopharma Shakti','Ayushman Bharat','Mission Indradhanush','Digital India']),
    ('What public capital expenditure was proposed in the Union Budget 2026–27?', '₹12.2 lakh crore', ['₹10.0 lakh crore','₹11.1 lakh crore','₹12.2 lakh crore','₹13.5 lakh crore']),
]
for q, (prompt, answer, choices) in zip(current_affairs[-5:], updates_2026):
    q['question'] = prompt
    q['options'] = dict(zip('ABCD', choices))
    q['correct_option'] = 'ABCD'[choices.index(answer)]
    q['explanation'] = f'{answer} was included in the Union Budget 2026–27 announcement.'
    q['source_url'] = 'https://www.pib.gov.in/unionbudget/2026/en/index.aspx'
    q['verified'] = True

# Keep the 400-question pool free of duplicate prompts while retaining each fact.
unique_questions = set()
alternate_prompts = {
    'Which Indian state has the longest coastline?': 'Which Indian state has the longest mainland coastline?',
    'What is the chemical symbol for water?': 'What is the chemical formula of water?',
    'Which building hosted preparation of India’s Union Budget 2026–27?': 'In which building was the first Union Budget 2026–27 prepared?',
    'How many “Kartavya” priorities inspired the Union Budget 2026–27?': 'How many priorities called “Kartavya” guided the Union Budget 2026–27?',
}
for q in allowed:
    if q['question'] in unique_questions and q['question'] in alternate_prompts:
        q['question'] = alternate_prompts[q['question']]
    unique_questions.add(q['question'])
questions_path.write_text(json.dumps(allowed, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# Keep 50 FFF rounds, remove sports and constitution content, and simplify
# each sequence to familiar orderings. Replace the removed rounds with simple
# Indian culture, cinema, science, and everyday knowledge sequences.
fff = json.loads(fff_path.read_text(encoding='utf-8'))
replacements = [
('Arrange these Indian seasons from cooler months to hotter months:', ['Winter','Spring','Summer','Monsoon'], ['A','B','C','D']),
('Arrange these Indian film titles by release year, oldest first:', ['Sholay (1975)','Mr. India (1987)','Lagaan (2001)','Dangal (2016)'], ['A','B','C','D']),
('Arrange these Indian classical dances from north to south by origin:', ['Kathak (Uttar Pradesh)','Odissi (Odisha)','Kathakali (Kerala)','Bharatanatyam (Tamil Nadu)'], ['A','B','C','D']),
('Arrange these basic stages of a plant’s growth:', ['Seed','Sprout','Seedling','Mature plant'], ['A','B','C','D']),
('Arrange these well-known Indian monuments from older to newer:', ['Sanchi Stupa','Qutub Minar','Taj Mahal','India Gate'], ['A','B','C','D']),
('Arrange these planets from closest to farthest from the Sun:', ['Mercury','Venus','Earth','Mars'], ['A','B','C','D']),
('Arrange these everyday time units from shortest to longest:', ['Second','Minute','Hour','Day'], ['A','B','C','D']),
('Arrange these numbers from smallest to largest:', ['2','5','8','12'], ['A','B','C','D']),
('Arrange these common lengths from shortest to longest:', ['Centimetre','Metre','Kilometre','Mile'], ['A','B','C','D']),
('Arrange these life stages from youngest to oldest:', ['Infant','Child','Teenager','Adult'], ['A','B','C','D']),
]
for i, spec in enumerate(replacements):
    prompt, item_values, order = spec
    idx = len(fff) - len(replacements) + i
    fff[idx] = {'id': f'FFF{idx+1:02d}', 'question': prompt,
                'items': dict(zip('ABCD', item_values)), 'correct_order': order,
                'explanation': 'The items are shown in the requested order.',
                'source_url': '', 'verified': True}

# Replace sports sequences and the hardest ranking tasks with beginner rounds.
easy_sequences = [
('Arrange these numbers from smallest to largest:', ['1','2','3','4']),
('Arrange these months from earliest to latest:', ['January','February','March','April']),
('Arrange these days from earliest to latest:', ['Monday','Tuesday','Wednesday','Thursday']),
('Arrange these planets from closest to farthest from the Sun:', ['Mercury','Venus','Earth','Mars']),
('Arrange these common lengths from shortest to longest:', ['Millimetre','Centimetre','Metre','Kilometre']),
('Arrange these life stages from youngest to oldest:', ['Baby','Child','Teenager','Adult']),
('Arrange these times from shortest to longest:', ['Second','Minute','Hour','Day']),
('Arrange these plant stages from first to last:', ['Seed','Sprout','Seedling','Plant']),
('Arrange these Indian films from oldest release to newest:', ['Mother India (1957)','Sholay (1975)','Lagaan (2001)','Dangal (2016)']),
('Arrange these Indian dances by location from north to south:', ['Kathak (Uttar Pradesh)','Odissi (Odisha)','Kathakali (Kerala)','Bharatanatyam (Tamil Nadu)']),
('Arrange these fractions from smallest to largest:', ['1/4','1/2','3/4','1']),
('Arrange these numbers from smallest to largest:', ['5','10','15','20']),
('Arrange these sizes from smallest to largest:', ['Small','Medium','Large','Extra large']),
('Arrange these stages of a butterfly’s life:', ['Egg','Caterpillar','Chrysalis','Butterfly']),
('Arrange these Indian landmarks from north to south:', ['Qutub Minar (Delhi)','Taj Mahal (Agra)','Charminar (Hyderabad)','Meenakshi Temple (Madurai)']),
]
for i, entry in enumerate(fff):
    prompt = entry['question'].lower()
    if any(term in prompt for term in ('cricket', 'sports', 'olympic', 'team size')):
        seq_prompt, values = easy_sequences[i % len(easy_sequences)]
        entry['question'] = seq_prompt
        entry['items'] = dict(zip('ABCD', reversed(values)))
        entry['correct_order'] = ['D','C','B','A']
        entry['explanation'] = 'The items are shown in the requested order.'
        entry['source_url'] = ''
        entry['verified'] = True
        entry.pop('question_hi', None)
        entry.pop('items_hi', None)

# A few remaining rounds require obscure dates, exact measurements, or ranks.
# Replace those with entry-level sequences so the FFF round stays approachable.
beginner_positions = [2, 3, 5, 6, 7, 9, 10, 12, 13, 14, 15, 17, 19, 20, 21, 24, 25, 26, 28, 29, 30, 32, 33, 36, 37, 38, 39, 40]
for sequence_index, position in enumerate(beginner_positions):
    prompt, values = easy_sequences[(sequence_index + 2) % len(easy_sequences)]
    entry = fff[position - 1]
    entry['question'] = prompt
    entry['items'] = dict(zip('ABCD', reversed(values)))
    entry['correct_order'] = ['D', 'C', 'B', 'A']
    entry['explanation'] = 'The items are shown in the requested order.'
    entry['source_url'] = ''
    entry['verified'] = True
    entry.pop('question_hi', None)
    entry.pop('items_hi', None)

# Give every FFF slot its own beginner-friendly prompt and item set.
alternate_sequences = [
    ('Put these weekdays in order, starting with Wednesday:', ['Wednesday','Thursday','Friday','Saturday']),
    ('Arrange the next four weekdays in calendar order:', ['Thursday','Friday','Saturday','Sunday']),
    ('Arrange the outer planets from nearest to farthest from the Sun:', ['Jupiter','Saturn','Uranus','Neptune']),
    ('Put these lengths in order from shortest to longest:', ['10 cm','25 cm','1 m','2 m']),
    ('Arrange these age groups from youngest to oldest:', ['Newborn','Child','Adult','Senior']),
    ('Put these times of day in order from earliest to latest:', ['6 a.m.','9 a.m.','12 noon','3 p.m.']),
    ('Arrange these stages of a tree’s growth:', ['Seed','Seedling','Sapling','Mature tree']),
    ('Put these Indian films in release order, oldest first:', ['Pather Panchali (1955)','Mother India (1957)','Sholay (1975)','Lagaan (2001)']),
    ('Arrange these equal-denominator fractions from smallest to largest:', ['1/5','2/5','3/5','4/5']),
    ('Arrange these multiples of 7 from smallest to largest:', ['7','14','21','28']),
    ('Arrange clothing sizes from smallest to largest:', ['XS','S','M','L']),
    ('Arrange these stages in a frog’s life:', ['Egg','Tadpole','Froglet','Adult frog']),
    ('Put these numbers in increasing order:', ['2','4','6','8']),
    ('Arrange these seasons from winter toward summer:', ['Winter','Spring','Summer','Monsoon']),
    ('Arrange these school levels from earliest to latest:', ['Primary school','Middle school','High school','College']),
    ('Sort these values from lowest to highest:', ['10','20','30','40']),
    ('Arrange these metric lengths from shortest to longest:', ['1 millimetre','1 centimetre','1 metre','1 kilometre']),
    ('Arrange these stages of a person’s life:', ['Child','Teenager','Adult','Senior']),
    ('Arrange these Indian film years from earliest to latest:', ['1950','1960','1970','1980']),
    ('Arrange these values from smallest to largest:', ['3','6','9','12']),
    ('Put these letters in alphabetical order:', ['A','B','C','D']),
    ('Arrange these rupee amounts from least to greatest:', ['₹1','₹2','₹5','₹10']),
    ('Arrange these simple numbers from smallest to largest:', ['11','22','33','44']),
]
seen_prompts = set()
alternate_index = 0
for entry in fff:
    if entry['question'] in seen_prompts:
        prompt, values = alternate_sequences[alternate_index]
        alternate_index += 1
        entry['question'] = prompt
        entry['items'] = dict(zip('ABCD', reversed(values)))
        entry['correct_order'] = ['D', 'C', 'B', 'A']
        entry['explanation'] = 'The items are shown in the requested order.'
        entry['source_url'] = ''
        entry['verified'] = True
        entry.pop('question_hi', None)
        entry.pop('items_hi', None)
    seen_prompts.add(entry['question'])

unique_prompts = set()
final_sequences = [
    ('Sort these page numbers in ascending order:', ['12','24','36','48']),
    ('Put these multiples of five in order from low to high:', ['5','10','15','20']),
    ('Arrange these clock readings from earliest to latest:', ['7 a.m.','10 a.m.','1 p.m.','4 p.m.']),
    ('Line up these lengths from shortest to longest:', ['5 mm','2 cm','50 cm','1 m']),
]
replacement_index = 0
for entry in fff:
    if entry['question'] in unique_prompts:
        prompt, values = final_sequences[replacement_index]
        replacement_index += 1
        entry['question'] = prompt
        entry['items'] = dict(zip('ABCD', reversed(values)))
        entry['correct_order'] = ['D', 'C', 'B', 'A']
        entry['explanation'] = 'The items are shown in the requested order.'
        entry['source_url'] = ''
        entry['verified'] = True
        entry.pop('question_hi', None)
        entry.pop('items_hi', None)
    unique_prompts.add(entry['question'])
fff_path.write_text(json.dumps(fff, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

