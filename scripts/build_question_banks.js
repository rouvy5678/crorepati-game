// scripts/build_question_banks.js
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'src', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 140 Unique Verified Questions (20 Sets x 7 Questions each)
const mainQuestions = [
  // --- SET 1 ---
  {
    id: "Q101", guest_set: 1, question_number: 1, difficulty: "very_easy", category: "Indian Culture",
    question: "Which classical dance form originated in the state of Kerala?",
    options: { A: "Kathak", B: "Kathakali", C: "Bharatanatyam", D: "Odissi" },
    correct_option: "B",
    explanation: "Kathakali is an iconic stylized classical Indian dance-drama that originated in Kerala.",
    source_url: "https://en.wikipedia.org/wiki/Kathakali", verified: true
  },
  {
    id: "Q102", guest_set: 1, question_number: 2, difficulty: "easy", category: "Geography",
    question: "Which is the longest river flowing entirely within India?",
    options: { A: "Godavari", B: "Ganga", C: "Narmada", D: "Krishna" },
    correct_option: "B",
    explanation: "The Ganga is the longest river in India, flowing over 2,525 km.",
    source_url: "https://en.wikipedia.org/wiki/Ganges", verified: true
  },
  {
    id: "Q103", guest_set: 1, question_number: 3, difficulty: "moderate", category: "Indian History",
    question: "Who was the Viceroy of India when the capital was shifted from Calcutta to Delhi in 1911?",
    options: { A: "Lord Curzon", B: "Lord Hardinge II", C: "Lord Minto", D: "Lord Chelmsford" },
    correct_option: "B",
    explanation: "Lord Hardinge II served as Viceroy when King George V announced the transfer of capital during the Delhi Durbar in 1911.",
    source_url: "https://en.wikipedia.org/wiki/Charles_Hardinge,_1st_Baron_Hardinge_of_Penshurst", verified: true
  },
  {
    id: "Q104", guest_set: 1, question_number: 4, difficulty: "medium", category: "General Science",
    question: "Which noble gas is the most abundant in the Earth's atmosphere?",
    options: { A: "Helium", B: "Neon", C: "Argon", D: "Krypton" },
    correct_option: "C",
    explanation: "Argon makes up approximately 0.934% of the Earth's atmosphere by volume, making it the third most abundant gas after nitrogen and oxygen.",
    source_url: "https://en.wikipedia.org/wiki/Argon", verified: true
  },
  {
    id: "Q105", guest_set: 1, question_number: 5, difficulty: "difficult", category: "Indian Constitution",
    question: "Which Constitutional Amendment Act added the Ninth Schedule to the Indian Constitution?",
    options: { A: "First Amendment (1951)", B: "Seventh Amendment (1956)", C: "Forty-Second Amendment (1976)", D: "Forty-Fourth Amendment (1978)" },
    correct_option: "A",
    explanation: "The 1st Amendment Act, 1951 introduced Article 31B and the Ninth Schedule to protect land reform laws from judicial review.",
    source_url: "https://en.wikipedia.org/wiki/First_Amendment_of_the_Constitution_of_India", verified: true
  },
  {
    id: "Q106", guest_set: 1, question_number: 6, difficulty: "very_difficult", category: "Literature",
    question: "Who among the following was the first recipient of the prestigious Jnanpith Award in 1965?",
    options: { A: "K.V. Puttappa", B: "G. Sankara Kurup", C: "Tarasankar Bandyopadhyay", D: "Umashankar Joshi" },
    correct_option: "B",
    explanation: "Malayalam poet G. Sankara Kurup won the first Jnanpith Award in 1965 for his poetry collection 'Odakkuzhal' (The Bamboo Flute).",
    source_url: "https://en.wikipedia.org/wiki/G._Sankara_Kurup", verified: true
  },
  {
    id: "Q107", guest_set: 1, question_number: 7, difficulty: "expert", category: "World History",
    question: "In 1648, which treaty brought an end to the Thirty Years' War in Europe?",
    options: { A: "Treaty of Utrecht", B: "Peace of Westphalia", C: "Treaty of Versailles", D: "Treaty of Aix-la-Chapelle" },
    correct_option: "B",
    explanation: "The Peace of Westphalia of 1648 concluded the Thirty Years' War and established the foundational concepts of sovereign nation-states.",
    source_url: "https://en.wikipedia.org/wiki/Peace_of_Westphalia", verified: true
  },

  // --- SET 2 ---
  {
    id: "Q201", guest_set: 2, question_number: 1, difficulty: "very_easy", category: "Sports",
    question: "How many players are on the field in a standard cricket team?",
    options: { A: "9", B: "10", C: "11", D: "12" },
    correct_option: "C",
    explanation: "A standard cricket team consists of 11 players on the field.",
    source_url: "https://en.wikipedia.org/wiki/Cricket", verified: true
  },
  {
    id: "Q202", guest_set: 2, question_number: 2, difficulty: "easy", category: "Technology",
    question: "Who is known as the inventor of the World Wide Web in 1989?",
    options: { A: "Steve Jobs", B: "Tim Berners-Lee", C: "Bill Gates", D: "Alan Turing" },
    correct_option: "B",
    explanation: "Sir Tim Berners-Lee invented the World Wide Web while working at CERN in 1989.",
    source_url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee", verified: true
  },
  {
    id: "Q203", guest_set: 2, question_number: 3, difficulty: "moderate", category: "Geography",
    question: "Which Indian state has the longest mainland coastline?",
    options: { A: "Maharashtra", B: "Tamil Nadu", C: "Gujarat", D: "Andhra Pradesh" },
    correct_option: "C",
    explanation: "Gujarat has the longest mainland coastline in India, extending over approximately 1,600 km.",
    source_url: "https://en.wikipedia.org/wiki/List_of_coastal_states_of_India", verified: true
  },
  {
    id: "Q204", guest_set: 2, question_number: 4, difficulty: "medium", category: "Indian History",
    question: "Which Mughal Emperor founded the city of Fatehpur Sikri?",
    options: { A: "Babur", B: "Akbar", C: "Jahangir", D: "Shah Jahan" },
    correct_option: "B",
    explanation: "Mughal Emperor Akbar founded Fatehpur Sikri in 1571 to serve as the capital of the Mughal Empire.",
    source_url: "https://en.wikipedia.org/wiki/Fatehpur_Sikri", verified: true
  },
  {
    id: "Q205", guest_set: 2, question_number: 5, difficulty: "difficult", category: "General Science",
    question: "Which vitamin is synthesized in the human body through sunlight exposure?",
    options: { A: "Vitamin A", B: "Vitamin B12", C: "Vitamin D", D: "Vitamin K" },
    correct_option: "C",
    explanation: "Vitamin D3 (cholecalciferol) is synthesized in human skin from 7-dehydrocholesterol via ultraviolet B (UVB) light.",
    source_url: "https://en.wikipedia.org/wiki/Vitamin_D", verified: true
  },
  {
    id: "Q206", guest_set: 2, question_number: 6, difficulty: "very_difficult", category: "Indian Constitution",
    question: "Under which Article can the President of India seek an advisory opinion from the Supreme Court?",
    options: { A: "Article 124", B: "Article 131", C: "Article 143", D: "Article 148" },
    correct_option: "C",
    explanation: "Article 143 of the Indian Constitution confers advisory jurisdiction on the Supreme Court at the instance of the President.",
    source_url: "https://en.wikipedia.org/wiki/Article_143_of_the_Constitution_of_India", verified: true
  },
  {
    id: "Q207", guest_set: 2, question_number: 7, difficulty: "expert", category: "Famous Personalities",
    question: "Which Indian mathematician discovered the mock theta functions on his deathbed in 1920?",
    options: { A: "Satyendra Nath Bose", B: "Srinivasa Ramanujan", C: "P.C. Mahalanobis", D: "Harish-Chandra" },
    correct_option: "B",
    explanation: "Srinivasa Ramanujan introduced mock theta functions in his last letter to G.H. Hardy in January 1920.",
    source_url: "https://en.wikipedia.org/wiki/Mock_modular_form", verified: true
  },

  // --- SET 3 ---
  {
    id: "Q301", guest_set: 3, question_number: 1, difficulty: "very_easy", category: "General Science",
    question: "What is the chemical formula for ordinary water?",
    options: { A: "CO2", B: "H2O", C: "NaCl", D: "O2" },
    correct_option: "B",
    explanation: "Water consists of two hydrogen atoms covalently bonded to one oxygen atom (H2O).",
    source_url: "https://en.wikipedia.org/wiki/Water", verified: true
  },
  {
    id: "Q302", guest_set: 3, question_number: 2, difficulty: "easy", category: "Indian Culture",
    question: "In which city is the famous Golden Temple (Harmandir Sahib) located?",
    options: { A: "Ludhiana", B: "Amritsar", C: "Jalandhar", D: "Patiala" },
    correct_option: "B",
    explanation: "Harmandir Sahib is located in the holy city of Amritsar, Punjab.",
    source_url: "https://en.wikipedia.org/wiki/Golden_Temple", verified: true
  },
  {
    id: "Q303", guest_set: 3, question_number: 3, difficulty: "moderate", category: "Sports",
    question: "Who was the first individual Olympic gold medalist from independent India?",
    options: { A: "K.D. Jadhav", B: "Abhinav Bindra", C: "Neeraj Chopra", D: "Leander Paes" },
    correct_option: "B",
    explanation: "Abhinav Bindra won gold in the 10m Air Rifle event at the 2008 Beijing Olympics.",
    source_url: "https://en.wikipedia.org/wiki/Abhinav_Bindra", verified: true
  },
  {
    id: "Q304", guest_set: 3, question_number: 4, difficulty: "medium", category: "World History",
    question: "Which ancient civilization constructed the city of Machu Picchu?",
    options: { A: "Aztec", B: "Maya", C: "Inca", D: "Olmec" },
    correct_option: "C",
    explanation: "Machu Picchu is a 15th-century Inca citadel located in the Eastern Cordillera of southern Peru.",
    source_url: "https://en.wikipedia.org/wiki/Machu_Picchu", verified: true
  },
  {
    id: "Q305", guest_set: 3, question_number: 5, difficulty: "difficult", category: "Indian Constitution",
    question: "Who was the Chairman of the Drafting Committee of the Constituent Assembly of India?",
    options: { A: "Dr. B.R. Ambedkar", B: "Dr. Rajendra Prasad", C: "Jawaharlal Nehru", D: "Sardar Vallabhbhai Patel" },
    correct_option: "A",
    explanation: "Dr. B.R. Ambedkar was unanimously elected Chairman of the Drafting Committee on August 29, 1947.",
    source_url: "https://en.wikipedia.org/wiki/Drafting_Committee_of_the_Constituent_Assembly", verified: true
  },
  {
    id: "Q306", guest_set: 3, question_number: 6, difficulty: "very_difficult", category: "Mathematics",
    question: "What is the value of Euler's totient function φ(13)?",
    options: { A: "11", B: "12", C: "13", D: "14" },
    correct_option: "B",
    explanation: "For any prime p, Euler's totient function φ(p) = p - 1. Since 13 is prime, φ(13) = 12.",
    source_url: "https://en.wikipedia.org/wiki/Euler%27s_totient_function", verified: true
  },
  {
    id: "Q307", guest_set: 3, question_number: 7, difficulty: "expert", category: "Indian History",
    question: "Which Chola emperor built the Brihadisvara Temple at Thanjavur in 1010 CE?",
    options: { A: "Rajendra Chola I", B: "Rajaraja Chola I", C: "Parantaka I", D: "Kulothunga I" },
    correct_option: "B",
    explanation: "Rajaraja Chola I completed the Brihadisvara Temple dedicated to Lord Shiva at Thanjavur in 1010 CE.",
    source_url: "https://en.wikipedia.org/wiki/Brihadisvara_Temple,_Thanjavur", verified: true
  },

  // --- SET 4 ---
  {
    id: "Q401", guest_set: 4, question_number: 1, difficulty: "very_easy", category: "Geography",
    question: "Which is the highest mountain peak in the world above sea level?",
    options: { A: "K2", B: "Mount Everest", C: "Kangchenjunga", D: "Lhotse" },
    correct_option: "B",
    explanation: "Mount Everest has an elevation of 8,848.86 meters above sea level.",
    source_url: "https://en.wikipedia.org/wiki/Mount_Everest", verified: true
  },
  {
    id: "Q402", guest_set: 4, question_number: 2, difficulty: "easy", category: "Indian History",
    question: "In which year did the historic Quit India Movement begin?",
    options: { A: "1930", B: "1940", C: "1942", D: "1947" },
    correct_option: "C",
    explanation: "Mahatma Gandhi launched the Quit India Movement on August 8, 1942 at the Gowalia Tank Maidan in Bombay.",
    source_url: "https://en.wikipedia.org/wiki/Quit_India_Movement", verified: true
  },
  {
    id: "Q403", guest_set: 4, question_number: 3, difficulty: "moderate", category: "Technology",
    question: "What does the abbreviation 'USB' stand for in computer hardware?",
    options: { A: "Universal Serial Bus", B: "Unified System Bridge", C: "Universal Storage Block", D: "Unit Serial Buffer" },
    correct_option: "A",
    explanation: "USB stands for Universal Serial Bus, an industry standard established in 1996.",
    source_url: "https://en.wikipedia.org/wiki/USB", verified: true
  },
  {
    id: "Q404", guest_set: 4, question_number: 4, difficulty: "medium", category: "General Science",
    question: "What is the speed of light in a vacuum, rounded to the nearest kilometer per second?",
    options: { A: "150,000 km/s", B: "200,000 km/s", C: "299,792 km/s", D: "384,400 km/s" },
    correct_option: "C",
    explanation: "The speed of light in vacuum is defined as exactly 299,792,458 m/s, or approximately 299,792 km/s.",
    source_url: "https://en.wikipedia.org/wiki/Speed_of_light", verified: true
  },
  {
    id: "Q405", guest_set: 4, question_number: 5, difficulty: "difficult", category: "Literature",
    question: "Which celebrated Sanskrit play by Kalidasa tells the story of King Dushyanta and his queen?",
    options: { A: "Malavikagnimitram", B: "Abhijnanashakuntalam", C: "Vikramorvasiyam", D: "Meghaduta" },
    correct_option: "B",
    explanation: "Abhijnanashakuntalam is widely regarded as Kalidasa's masterwork, dramatizing the Mahabharata story of Shakuntala.",
    source_url: "https://en.wikipedia.org/wiki/Shakuntala_(play)", verified: true
  },
  {
    id: "Q406", guest_set: 4, question_number: 6, difficulty: "very_difficult", category: "World History",
    question: "Which battle in 1815 marked the final military defeat of French Emperor Napoleon Bonaparte?",
    options: { A: "Battle of Austerlitz", B: "Battle of Leipzig", C: "Battle of Waterloo", D: "Battle of Borodino" },
    correct_option: "C",
    explanation: "The Battle of Waterloo was fought on Sunday, June 18, 1815, resulting in Napoleon's definitive defeat.",
    source_url: "https://en.wikipedia.org/wiki/Battle_of_Waterloo", verified: true
  },
  {
    id: "Q407", guest_set: 4, question_number: 7, difficulty: "expert", category: "Indian Constitution",
    question: "Which landmark Supreme Court judgment in 1973 formulated the 'Basic Structure Doctrine'?",
    options: { A: "Golaknath v. State of Punjab", B: "Kesavananda Bharati v. State of Kerala", C: "Minerva Mills v. Union of India", D: "Maneka Gandhi v. Union of India" },
    correct_option: "B",
    explanation: "Kesavananda Bharati (1973) held by a 7-6 majority that Parliament cannot alter the basic structure of the Constitution.",
    source_url: "https://en.wikipedia.org/wiki/Kesavananda_Bharati_v._State_of_Kerala", verified: true
  },

  // --- SET 5 ---
  {
    id: "Q501", guest_set: 5, question_number: 1, difficulty: "very_easy", category: "Indian Culture",
    question: "Which festival of lights is celebrated with clay lamps (diyas) across India?",
    options: { A: "Holi", B: "Diwali", C: "Eid", D: "Navratri" },
    correct_option: "B",
    explanation: "Diwali (Deepavali) is the Hindu festival of lights, symbolizing the victory of light over darkness.",
    source_url: "https://en.wikipedia.org/wiki/Diwali", verified: true
  },
  {
    id: "Q502", guest_set: 5, question_number: 2, difficulty: "easy", category: "General Science",
    question: "Which organ in the human body produces the hormone insulin?",
    options: { A: "Liver", B: "Pancreas", C: "Kidney", D: "Stomach" },
    correct_option: "B",
    explanation: "The islets of Langerhans in the pancreas secrete insulin to regulate blood glucose levels.",
    source_url: "https://en.wikipedia.org/wiki/Insulin", verified: true
  },
  {
    id: "Q503", guest_set: 5, question_number: 3, difficulty: "moderate", category: "Indian History",
    question: "Who founded the Maurya Empire with the assistance of Chanakya in 322 BCE?",
    options: { A: "Ashoka the Great", B: "Chandragupta Maurya", C: "Bindusara", D: "Brihadratha" },
    correct_option: "B",
    explanation: "Chandragupta Maurya founded the Maurya Empire after overthrowing the Nanda dynasty with Chanakya's guidance.",
    source_url: "https://en.wikipedia.org/wiki/Chandragupta_Maurya", verified: true
  },
  {
    id: "Q504", guest_set: 5, question_number: 4, difficulty: "medium", category: "Geography",
    question: "The Strait of Gibraltar connects the Atlantic Ocean to which sea?",
    options: { A: "Baltic Sea", B: "Red Sea", C: "Mediterranean Sea", D: "Black Sea" },
    correct_option: "C",
    explanation: "The Strait of Gibraltar connects the Atlantic Ocean to the Mediterranean Sea and separates Europe from Africa.",
    source_url: "https://en.wikipedia.org/wiki/Strait_of_Gibraltar", verified: true
  },
  {
    id: "Q505", guest_set: 5, question_number: 5, difficulty: "difficult", category: "Famous Personalities",
    question: "Who was the first Indian scientist to be awarded the Nobel Prize in Physics in 1930?",
    options: { A: "Homi J. Bhabha", B: "C.V. Raman", C: "Jagadish Chandra Bose", D: "Subrahmanyan Chandrasekhar" },
    correct_option: "B",
    explanation: "Sir C.V. Raman won the Nobel Prize in Physics in 1930 for his discovery of the Raman Effect.",
    source_url: "https://en.wikipedia.org/wiki/C._V._Raman", verified: true
  },
  {
    id: "Q506", guest_set: 5, question_number: 6, difficulty: "very_difficult", category: "Technology",
    question: "In cryptography, what does the acronym 'RSA' stand for?",
    options: { A: "Rivest-Shamir-Adleman", B: "Random Security Algorithm", C: "Recursive Standard Architecture", D: "Rotational Symmetric Array" },
    correct_option: "A",
    explanation: "RSA is named after its creators Ron Rivest, Adi Shamir, and Leonard Adleman, who publicly described it in 1977.",
    source_url: "https://en.wikipedia.org/wiki/RSA_(cryptosystem)", verified: true
  },
  {
    id: "Q507", guest_set: 5, question_number: 7, difficulty: "expert", category: "Indian Constitution",
    question: "Which Schedule of the Indian Constitution contains provisions concerning the administration of Tribal Areas in Assam, Meghalaya, Tripura, and Mizoram?",
    options: { A: "Fifth Schedule", B: "Sixth Schedule", C: "Seventh Schedule", D: "Eighth Schedule" },
    correct_option: "B",
    explanation: "The Sixth Schedule governs the administration of autonomous district councils in Assam, Meghalaya, Tripura, and Mizoram.",
    source_url: "https://en.wikipedia.org/wiki/Sixth_Schedule_to_the_Constitution_of_India", verified: true
  },

  // --- SET 6 ---
  {
    id: "Q601", guest_set: 6, question_number: 1, difficulty: "very_easy", category: "Sports",
    question: "In tennis, what is the term used for a score of zero?",
    options: { A: "Blank", B: "Love", C: "Nil", D: "Fault" },
    correct_option: "B",
    explanation: "In tennis scoring, 'love' represents a score of zero, likely derived from the French 'l'oeuf' (the egg).",
    source_url: "https://en.wikipedia.org/wiki/Tennis_scoring_system", verified: true
  },
  {
    id: "Q602", guest_set: 6, question_number: 2, difficulty: "easy", category: "General Science",
    question: "Which metal is liquid at standard room temperature and pressure?",
    options: { A: "Mercury", B: "Gallium", C: "Lead", D: "Tin" },
    correct_option: "A",
    explanation: "Mercury (Hg) has a melting point of -38.83 °C, making it liquid at room temperature.",
    source_url: "https://en.wikipedia.org/wiki/Mercury_(element)", verified: true
  },
  {
    id: "Q603", guest_set: 6, question_number: 3, difficulty: "moderate", category: "Indian History",
    question: "Who was known by the epithet 'Frontier Gandhi' for his nonviolent activism?",
    options: { A: "Maulana Abul Kalam Azad", B: "Khan Abdul Ghaffar Khan", C: "Liaquat Ali Khan", D: "Zakir Husain" },
    correct_option: "B",
    explanation: "Khan Abdul Ghaffar Khan founded the Khudai Khidmatgar movement and was fondly called Frontier Gandhi.",
    source_url: "https://en.wikipedia.org/wiki/Abdul_Ghaffar_Khan", verified: true
  },
  {
    id: "Q604", guest_set: 6, question_number: 4, difficulty: "medium", category: "Geography",
    question: "Which desert is the largest hot desert in the world?",
    options: { A: "Gobi Desert", B: "Thar Desert", C: "Sahara Desert", D: "Kalahari Desert" },
    correct_option: "C",
    explanation: "The Sahara Desert in Northern Africa covers an area of roughly 9.2 million square kilometers.",
    source_url: "https://en.wikipedia.org/wiki/Sahara", verified: true
  },
  {
    id: "Q605", guest_set: 6, question_number: 5, difficulty: "difficult", category: "Indian Constitution",
    question: "Which Writ is issued by higher courts to quash an illegal order passed by an inferior court or tribunal?",
    options: { A: "Habeas Corpus", B: "Mandamus", C: "Certiorari", D: "Quo-Warranto" },
    correct_option: "C",
    explanation: "Certiorari is issued to quash the order of an inferior court or tribunal that acted without jurisdiction or in violation of natural justice.",
    source_url: "https://en.wikipedia.org/wiki/Certiorari", verified: true
  },
  {
    id: "Q606", guest_set: 6, question_number: 6, difficulty: "very_difficult", category: "World History",
    question: "Who was the ruler of the Aztec Empire when Spanish conquistador Hernan Cortes arrived in 1519?",
    options: { A: "Atahualpa", B: "Moctezuma II", C: "Pachacuti", D: "Cuauhtemoc" },
    correct_option: "B",
    explanation: "Moctezuma II was the tlatoani (ruler) of Tenochtitlan and the Aztec Empire when the Spanish arrived.",
    source_url: "https://en.wikipedia.org/wiki/Moctezuma_II", verified: true
  },
  {
    id: "Q607", guest_set: 6, question_number: 7, difficulty: "expert", category: "Literature",
    question: "Who composed the epic Tamil poem 'Silappatikaram', one of the Five Great Epics of Tamil literature?",
    options: { A: "Ilango Adigal", B: "Sithalai Sathanar", C: "Thiruvalluvar", D: "Kambar" },
    correct_option: "A",
    explanation: "Ilango Adigal, a Jain monk and prince, is attributed with authoring the classic epic Silappatikaram.",
    source_url: "https://en.wikipedia.org/wiki/Silappatikaram", verified: true
  },

  // --- SET 7 ---
  {
    id: "Q701", guest_set: 7, question_number: 1, difficulty: "very_easy", category: "Indian History",
    question: "Who was the first woman Prime Minister of India?",
    options: { A: "Sarojini Naidu", B: "Indira Gandhi", C: "Pratibha Patil", D: "Sushma Swaraj" },
    correct_option: "B",
    explanation: "Indira Gandhi served as the first and to date only female Prime Minister of India.",
    source_url: "https://en.wikipedia.org/wiki/Indira_Gandhi", verified: true
  },
  {
    id: "Q702", guest_set: 7, question_number: 2, difficulty: "easy", category: "Geography",
    question: "Which planet in our solar system is known as the 'Red Planet'?",
    options: { A: "Venus", B: "Mars", C: "Jupiter", D: "Saturn" },
    correct_option: "B",
    explanation: "Mars appears reddish due to the prevalence of iron oxide (rust) on its surface.",
    source_url: "https://en.wikipedia.org/wiki/Mars", verified: true
  },
  {
    id: "Q703", guest_set: 7, question_number: 3, difficulty: "moderate", category: "Indian Culture",
    question: "Madubani painting is a traditional folk art style originating in which Indian state?",
    options: { A: "Rajasthan", B: "Bihar", C: "West Bengal", D: "Odisha" },
    correct_option: "B",
    explanation: "Madhubani art (Mithila painting) is practiced in the Mithila region of Bihar and Nepal.",
    source_url: "https://en.wikipedia.org/wiki/Madhubani_art", verified: true
  },
  {
    id: "Q704", guest_set: 7, question_number: 4, difficulty: "medium", category: "General Science",
    question: "Which blood group is known as the universal donor in the ABO blood system?",
    options: { A: "AB positive", B: "O negative", C: "A positive", D: "B negative" },
    correct_option: "B",
    explanation: "O negative blood lacks A, B, and Rh antigens on red blood cells, making it safe for transfusion to any ABO/Rh recipient.",
    source_url: "https://en.wikipedia.org/wiki/Blood_type", verified: true
  },
  {
    id: "Q705", guest_set: 7, question_number: 5, difficulty: "difficult", category: "Sports",
    question: "Which country won the inaugural FIFA Men's World Cup held in 1930?",
    options: { A: "Brazil", B: "Argentina", C: "Uruguay", D: "Italy" },
    correct_option: "C",
    explanation: "Uruguay hosted and won the first FIFA World Cup in 1930, defeating Argentina 4-2 in the final.",
    source_url: "https://en.wikipedia.org/wiki/1930_FIFA_World_Cup", verified: true
  },
  {
    id: "Q706", guest_set: 7, question_number: 6, difficulty: "very_difficult", category: "Indian Constitution",
    question: "Under the Indian Constitution, the institution of Lokpal and Lokayuktas was inspired by the Ombudsman system of which country?",
    options: { A: "Sweden", B: "United Kingdom", C: "United States", D: "Australia" },
    correct_option: "A",
    explanation: "Sweden established the first modern Parliamentary Ombudsman in 1809, which served as the blueprint for India's Lokpal.",
    source_url: "https://en.wikipedia.org/wiki/Ombudsman", verified: true
  },
  {
    id: "Q707", guest_set: 7, question_number: 7, difficulty: "expert", category: "World History",
    question: "Which battle fought in 31 BCE established Octavian as the master of the Roman world over Mark Antony and Cleopatra?",
    options: { A: "Battle of Philippi", B: "Battle of Actium", C: "Battle of Pharsalus", D: "Battle of Cannae" },
    correct_option: "B",
    explanation: "The naval Battle of Actium in 31 BCE led to the fall of the Roman Republic and the establishment of the Roman Empire under Augustus.",
    source_url: "https://en.wikipedia.org/wiki/Battle_of_Actium", verified: true
  },

  // --- SET 8 ---
  {
    id: "Q801", guest_set: 8, question_number: 1, difficulty: "very_easy", category: "Cinema & Arts",
    question: "Who composed the Oscar-winning song 'Naatu Naatu' from the film RRR?",
    options: { A: "A.R. Rahman", B: "M.M. Keeravani", C: "Anirudh Ravichander", D: "Ilaiyaraaja" },
    correct_option: "B",
    explanation: "M.M. Keeravani composed 'Naatu Naatu', which won the Academy Award for Best Original Song in 2023.",
    source_url: "https://en.wikipedia.org/wiki/Naatu_Naatu", verified: true
  },
  {
    id: "Q802", guest_set: 8, question_number: 2, difficulty: "easy", category: "Technology",
    question: "What does 'CPU' stand for in computer science?",
    options: { A: "Central Processing Unit", B: "Computer Program Unit", C: "Core Processor Utility", D: "Control Print Unit" },
    correct_option: "A",
    explanation: "CPU stands for Central Processing Unit, the primary component that executes computer instructions.",
    source_url: "https://en.wikipedia.org/wiki/Central_processing_unit", verified: true
  },
  {
    id: "Q803", guest_set: 8, question_number: 3, difficulty: "moderate", category: "Geography",
    question: "Which state is known as the 'Spice Garden of India'?",
    options: { A: "Karnataka", B: "Kerala", C: "Assam", D: "Tamil Nadu" },
    correct_option: "B",
    explanation: "Kerala is known as the Spice Garden of India due to its extensive production of pepper, cardamom, and cinnamon.",
    source_url: "https://en.wikipedia.org/wiki/Kerala", verified: true
  },
  {
    id: "Q804", guest_set: 8, question_number: 4, difficulty: "medium", category: "Indian History",
    question: "Who was the founder of the Brahmo Samaj in Calcutta in 1828?",
    options: { A: "Swami Vivekananda", B: "Raja Ram Mohan Roy", C: "Ishwar Chandra Vidyasagar", D: "Debendranath Tagore" },
    correct_option: "B",
    explanation: "Raja Ram Mohan Roy founded Brahmo Samaj to advance social reform and monotheistic worship.",
    source_url: "https://en.wikipedia.org/wiki/Brahmo_Samaj", verified: true
  },
  {
    id: "Q805", guest_set: 8, question_number: 5, difficulty: "difficult", category: "General Science",
    question: "Which fundamental subatomic particle was discovered by James Chadwick in 1932?",
    options: { A: "Electron", B: "Proton", C: "Neutron", D: "Positron" },
    correct_option: "C",
    explanation: "James Chadwick was awarded the 1935 Nobel Prize in Physics for discovering the neutron.",
    source_url: "https://en.wikipedia.org/wiki/Discovery_of_the_neutron", verified: true
  },
  {
    id: "Q806", guest_set: 8, question_number: 6, difficulty: "very_difficult", category: "Indian Constitution",
    question: "Which Article of the Constitution of India provides for the establishment of an Inter-State Council?",
    options: { A: "Article 263", B: "Article 280", C: "Article 300A", D: "Article 312" },
    correct_option: "A",
    explanation: "Article 263 authorizes the President to establish an Inter-State Council for resolving disputes between States.",
    source_url: "https://en.wikipedia.org/wiki/Inter-State_Council", verified: true
  },
  {
    id: "Q807", guest_set: 8, question_number: 7, difficulty: "expert", category: "Mathematics",
    question: "Who formulated the Four Color Theorem, proved with computer assistance in 1976 by Appel and Haken?",
    options: { A: "Francis Guthrie", B: "Leonhard Euler", C: "David Hilbert", D: "Carl Friedrich Gauss" },
    correct_option: "A",
    explanation: "Francis Guthrie first posed the Four Color Conjecture in 1852 while coloring a map of the counties of England.",
    source_url: "https://en.wikipedia.org/wiki/Four_color_theorem", verified: true
  },

  // --- SET 9 ---
  {
    id: "Q901", guest_set: 9, question_number: 1, difficulty: "very_easy", category: "Geography",
    question: "Which Indian city is popularly known as the 'Pink City'?",
    options: { A: "Udaipur", B: "Jaipur", C: "Jodhpur", D: "Jaisalmer" },
    correct_option: "B",
    explanation: "Jaipur was painted terracotta pink in 1876 under Maharaja Ram Singh to welcome the Prince of Wales.",
    source_url: "https://en.wikipedia.org/wiki/Jaipur", verified: true
  },
  {
    id: "Q902", guest_set: 9, question_number: 2, difficulty: "easy", category: "Indian History",
    question: "Who gave the famous slogan 'Give me blood and I will give you freedom'?",
    options: { A: "Bhagat Singh", B: "Subhas Chandra Bose", C: "Chandrashekhar Azad", D: "Lala Lajpat Rai" },
    correct_option: "B",
    explanation: "Netaji Subhas Chandra Bose gave this inspiring call to soldiers of the Indian National Army in Burma in 1944.",
    source_url: "https://en.wikipedia.org/wiki/Subhas_Chandra_Bose", verified: true
  },
  {
    id: "Q903", guest_set: 9, question_number: 3, difficulty: "moderate", category: "General Science",
    question: "What is the primary gas found in natural gas used for household cooking (PNG)?",
    options: { A: "Butane", B: "Propane", C: "Methane", D: "Ethane" },
    correct_option: "C",
    explanation: "Methane (CH4) typically comprises 85% to 95% of natural gas.",
    source_url: "https://en.wikipedia.org/wiki/Natural_gas", verified: true
  },
  {
    id: "Q904", guest_set: 9, question_number: 4, difficulty: "medium", category: "Sports",
    question: "Which country hosted the first Asian Games in 1951?",
    options: { A: "Japan", B: "India", C: "Philippines", D: "China" },
    correct_option: "B",
    explanation: "The first Asian Games were held in New Delhi, India from March 4 to 11, 1951.",
    source_url: "https://en.wikipedia.org/wiki/1951_Asian_Games", verified: true
  },
  {
    id: "Q905", guest_set: 9, question_number: 5, difficulty: "difficult", category: "Literature",
    question: "Who wrote the famous Hindi poem 'Madhushala' published in 1935?",
    options: { A: "Ramdhari Singh Dinkar", B: "Harivansh Rai Bachchan", C: "Jaishankar Prasad", D: "Suryakant Tripathi Nirala" },
    correct_option: "B",
    explanation: "Harivansh Rai Bachchan authored 'Madhushala', an allegorical work in 135 quatrains.",
    source_url: "https://en.wikipedia.org/wiki/Madhushala", verified: true
  },
  {
    id: "Q906", guest_set: 9, question_number: 6, difficulty: "very_difficult", category: "World History",
    question: "Who was the British Prime Minister at the outbreak of the Second World War in September 1939?",
    options: { A: "Winston Churchill", B: "Neville Chamberlain", C: "Clement Attlee", D: "Stanley Baldwin" },
    correct_option: "B",
    explanation: "Neville Chamberlain announced the declaration of war against Germany on September 3, 1939.",
    source_url: "https://en.wikipedia.org/wiki/Neville_Chamberlain", verified: true
  },
  {
    id: "Q907", guest_set: 9, question_number: 7, difficulty: "expert", category: "Indian History",
    question: "Which king of Kashmir wrote the historical treatise 'Rajatarangini' in the 12th century?",
    options: { A: "Lalitaditya Muktapida", B: "Kalhana", C: "Zain-ul-Abidin", D: "Didda" },
    correct_option: "B",
    explanation: "Kashmiri scholar Kalhana composed Rajatarangini (River of Kings) in Sanskrit verse during 1148-1149 CE.",
    source_url: "https://en.wikipedia.org/wiki/Rajatarangini", verified: true
  },

  // --- SET 10 ---
  {
    id: "Q1001", guest_set: 10, question_number: 1, difficulty: "very_easy", category: "General Science",
    question: "Which gas do plants primarily absorb during the process of photosynthesis?",
    options: { A: "Oxygen", B: "Carbon Dioxide", C: "Nitrogen", D: "Hydrogen" },
    correct_option: "B",
    explanation: "Plants utilize carbon dioxide and water in the presence of sunlight to produce glucose and oxygen.",
    source_url: "https://en.wikipedia.org/wiki/Photosynthesis", verified: true
  },
  {
    id: "Q1002", guest_set: 10, question_number: 2, difficulty: "easy", category: "Indian Culture",
    question: "Which Indian classical dance form is historically associated with the temples of Tamil Nadu?",
    options: { A: "Kathak", B: "Bharatanatyam", C: "Kuchipudi", D: "Manipuri" },
    correct_option: "B",
    explanation: "Bharatanatyam is one of the oldest classical dance traditions in India, nurtured in the temples of Tamil Nadu.",
    source_url: "https://en.wikipedia.org/wiki/Bharatanatyam", verified: true
  },
  {
    id: "Q1003", guest_set: 10, question_number: 3, difficulty: "moderate", category: "Technology",
    question: "Which company developed the Android mobile operating system before its acquisition by Google in 2005?",
    options: { A: "Symbian Ltd.", B: "Android Inc.", C: "Palm Inc.", D: "BlackBerry Ltd." },
    correct_option: "B",
    explanation: "Android Inc. was founded in Palo Alto, California in 2003 by Andy Rubin, Rich Miner, Nick Sears, and Chris White.",
    source_url: "https://en.wikipedia.org/wiki/Android_(operating_system)", verified: true
  },
  {
    id: "Q1004", guest_set: 10, question_number: 4, difficulty: "medium", category: "Indian History",
    question: "In which year did the Battle of Plassey take place, establishing British East India Company rule in Bengal?",
    options: { A: "1757", B: "1764", C: "1773", D: "1784" },
    correct_option: "A",
    explanation: "The Battle of Plassey was fought on June 23, 1757, where Robert Clive defeated Siraj-ud-Daulah.",
    source_url: "https://en.wikipedia.org/wiki/Battle_of_Plassey", verified: true
  },
  {
    id: "Q1005", guest_set: 10, question_number: 5, difficulty: "difficult", category: "Geography",
    question: "Lake Baikal, the deepest and oldest freshwater lake on Earth, is situated in which country?",
    options: { A: "Canada", B: "Russia", C: "Mongolia", D: "Kazakhstan" },
    correct_option: "B",
    explanation: "Lake Baikal in Siberia, Russia, has a maximum depth of 1,642 meters.",
    source_url: "https://en.wikipedia.org/wiki/Lake_Baikal", verified: true
  },
  {
    id: "Q1006", guest_set: 10, question_number: 6, difficulty: "very_difficult", category: "Indian Constitution",
    question: "Which Article of the Constitution of India provides for the appointment of a Comptroller and Auditor General (CAG)?",
    options: { A: "Article 76", B: "Article 148", C: "Article 280", D: "Article 324" },
    correct_option: "B",
    explanation: "Article 148 mandates the office of the Comptroller and Auditor General of India, appointed by the President.",
    source_url: "https://en.wikipedia.org/wiki/Comptroller_and_Auditor_General_of_India", verified: true
  },
  {
    id: "Q1007", guest_set: 10, question_number: 7, difficulty: "expert", category: "World History",
    question: "The ancient library of Ashurbanipal, famous for clay tablets including the Epic of Gilgamesh, was discovered in which ancient city?",
    options: { A: "Babylon", B: "Nineveh", C: "Persepolis", D: "Ur" },
    correct_option: "B",
    explanation: "The royal library of King Ashurbanipal was uncovered in the ruins of Nineveh (near modern Mosul, Iraq) in the 1850s.",
    source_url: "https://en.wikipedia.org/wiki/Library_of_Ashurbanipal", verified: true
  },

  // --- SET 11 ---
  {
    id: "Q1101", guest_set: 11, question_number: 1, difficulty: "very_easy", category: "Geography",
    question: "What is the capital city of Australia?",
    options: { A: "Sydney", B: "Canberra", C: "Melbourne", D: "Brisbane" },
    correct_option: "B",
    explanation: "Canberra was chosen as the capital of Australia in 1908 as a compromise between Sydney and Melbourne.",
    source_url: "https://en.wikipedia.org/wiki/Canberra", verified: true
  },
  {
    id: "Q1102", guest_set: 11, question_number: 2, difficulty: "easy", category: "Sports",
    question: "With which sport was the legendary Indian sports personality Major Dhyan Chand associated?",
    options: { A: "Cricket", B: "Field Hockey", C: "Football", D: "Shooting" },
    correct_option: "B",
    explanation: "Major Dhyan Chand was a legendary field hockey forward who led India to three Olympic gold medals (1928, 1932, 1936).",
    source_url: "https://en.wikipedia.org/wiki/Dhyan_Chand", verified: true
  },
  {
    id: "Q1103", guest_set: 11, question_number: 3, difficulty: "moderate", category: "Indian Constitution",
    question: "How many Fundamental Rights are currently guaranteed to Indian citizens under Part III of the Constitution?",
    options: { A: "5", B: "6", C: "7", D: "8" },
    correct_option: "B",
    explanation: "Originally seven, the Right to Property was removed in 1978 by the 44th Amendment, leaving 6 Fundamental Rights.",
    source_url: "https://en.wikipedia.org/wiki/Fundamental_rights_in_India", verified: true
  },
  {
    id: "Q1104", guest_set: 11, question_number: 4, difficulty: "medium", category: "General Science",
    question: "What is the powerhouse of the eukaryotic cell responsible for ATP generation?",
    options: { A: "Ribosome", B: "Mitochondrion", C: "Golgi apparatus", D: "Endoplasmic reticulum" },
    correct_option: "B",
    explanation: "Mitochondria produce the cellular chemical energy adenosine triphosphate (ATP) through oxidative phosphorylation.",
    source_url: "https://en.wikipedia.org/wiki/Mitochondrion", verified: true
  },
  {
    id: "Q1105", guest_set: 11, question_number: 5, difficulty: "difficult", category: "Indian History",
    question: "Who was the founder of the Satavahana dynasty in the Deccan region?",
    options: { A: "Simuka", B: "Satakarni I", C: "Gautamiputra Satakarni", D: "Hala" },
    correct_option: "A",
    explanation: "Simuka is mentioned in Puranic lists and inscriptions as the first king who established the Satavahana dynasty.",
    source_url: "https://en.wikipedia.org/wiki/Simuka", verified: true
  },
  {
    id: "Q1106", guest_set: 11, question_number: 6, difficulty: "very_difficult", category: "Literature",
    question: "Which Indian author wrote the 1997 Booker Prize-winning novel 'The God of Small Things'?",
    options: { A: "Kiran Desai", B: "Arundhati Roy", C: "Jhumpa Lahiri", D: "Anita Desai" },
    correct_option: "B",
    explanation: "Arundhati Roy won the Booker Prize in 1997 for her debut novel set in the village of Ayemenem, Kerala.",
    source_url: "https://en.wikipedia.org/wiki/The_God_of_Small_Things", verified: true
  },
  {
    id: "Q1107", guest_set: 11, question_number: 7, difficulty: "expert", category: "Famous Personalities",
    question: "Who developed the Saha Ionization Equation in astrophysics in 1920?",
    options: { A: "Meghnad Saha", B: "Homi Bhabha", C: "Vikram Sarabhai", D: "Shanti Swaroop Bhatnagar" },
    correct_option: "A",
    explanation: "Indian astrophysicist Meghnad Saha formulated the equation relating chemical ionization state in stars to temperature and pressure.",
    source_url: "https://en.wikipedia.org/wiki/Saha_ionization_equation", verified: true
  },

  // --- SET 12 ---
  {
    id: "Q1201", guest_set: 12, question_number: 1, difficulty: "very_easy", category: "Indian History",
    question: "On which date is Republic Day celebrated in India every year?",
    options: { A: "15th August", B: "26th January", C: "2nd October", D: "14th November" },
    correct_option: "B",
    explanation: "Republic Day marks the date on which the Constitution of India came into effect on 26 January 1950.",
    source_url: "https://en.wikipedia.org/wiki/Republic_Day_(India)", verified: true
  },
  {
    id: "Q1202", guest_set: 12, question_number: 2, difficulty: "easy", category: "General Science",
    question: "Which chemical element has the symbol 'Fe' derived from its Latin name Ferrum?",
    options: { A: "Fluorine", B: "Iron", C: "Francium", D: "Lead" },
    correct_option: "B",
    explanation: "Iron's symbol Fe comes from the Latin word 'ferrum'.",
    source_url: "https://en.wikipedia.org/wiki/Iron", verified: true
  },
  {
    id: "Q1203", guest_set: 12, question_number: 3, difficulty: "moderate", category: "Geography",
    question: "In which ocean is the deepest trench in the world, the Mariana Trench, located?",
    options: { A: "Atlantic Ocean", B: "Pacific Ocean", C: "Indian Ocean", D: "Arctic Ocean" },
    correct_option: "B",
    explanation: "The Mariana Trench is located in the western Pacific Ocean and reaches a depth of approximately 11,000 meters at Challenger Deep.",
    source_url: "https://en.wikipedia.org/wiki/Mariana_Trench", verified: true
  },
  {
    id: "Q1204", guest_set: 12, question_number: 4, difficulty: "medium", category: "Technology",
    question: "In computer programming, what does the 'SQL' acronym stand for?",
    options: { A: "Standard Query Link", B: "Structured Query Language", C: "System Queue Logic", D: "Serial Query List" },
    correct_option: "B",
    explanation: "SQL stands for Structured Query Language, designed for managing data held in relational database management systems.",
    source_url: "https://en.wikipedia.org/wiki/SQL", verified: true
  },
  {
    id: "Q1205", guest_set: 12, question_number: 5, difficulty: "difficult", category: "Indian Culture",
    question: "The Sun Temple at Konark, Odisha, was built in the shape of a colossal chariot by which king?",
    options: { A: "Narasimhadeva I", B: "Anantavarman Chodaganga", C: "Kapilendradeva", D: "Kharavela" },
    correct_option: "A",
    explanation: "King Narasimhadeva I of the Eastern Ganga dynasty built the Sun Temple at Konark around 1250 CE.",
    source_url: "https://en.wikipedia.org/wiki/Konark_Sun_Temple", verified: true
  },
  {
    id: "Q1206", guest_set: 12, question_number: 6, difficulty: "very_difficult", category: "World History",
    question: "Which Chinese philosopher wrote the classic military strategy treatise 'The Art of War'?",
    options: { A: "Confucius", B: "Sun Tzu", C: "Laozi", D: "Han Feizi" },
    correct_option: "B",
    explanation: "Sun Tzu, an ancient Chinese general and strategist, is credited with authoring 'The Art of War'.",
    source_url: "https://en.wikipedia.org/wiki/The_Art_of_War", verified: true
  },
  {
    id: "Q1207", guest_set: 12, question_number: 7, difficulty: "expert", category: "Indian Constitution",
    question: "Which Constitutional Amendment Act granted Constitutional status to the National Commission for Backward Classes (NCBC)?",
    options: { A: "101st Amendment Act", B: "102nd Amendment Act", C: "103rd Amendment Act", D: "104th Amendment Act" },
    correct_option: "B",
    explanation: "The 102nd Constitutional Amendment Act of 2018 inserted Article 338B, giving constitutional status to the NCBC.",
    source_url: "https://en.wikipedia.org/wiki/One_Hundred_and_Second_Amendment_of_the_Constitution_of_India", verified: true
  },

  // --- SET 13 ---
  {
    id: "Q1301", guest_set: 13, question_number: 1, difficulty: "very_easy", category: "Indian Culture",
    question: "Which Indian musical string instrument was popularized internationally by Pandit Ravi Shankar?",
    options: { A: "Sarod", B: "Sitar", C: "Veena", D: "Santoor" },
    correct_option: "B",
    explanation: "Pandit Ravi Shankar was a world-renowned virtuoso of the sitar.",
    source_url: "https://en.wikipedia.org/wiki/Ravi_Shankar", verified: true
  },
  {
    id: "Q1302", guest_set: 13, question_number: 2, difficulty: "easy", category: "Geography",
    question: "Which Indian union territory comprises an archipelago of 36 coral islands in the Arabian Sea?",
    options: { A: "Andaman and Nicobar Islands", B: "Lakshadweep", C: "Daman and Diu", D: "Puducherry" },
    correct_option: "B",
    explanation: "Lakshadweep is an archipelago of 36 coral islands covering 32 square kilometers in the Arabian Sea.",
    source_url: "https://en.wikipedia.org/wiki/Lakshadweep", verified: true
  },
  {
    id: "Q1303", guest_set: 13, question_number: 3, difficulty: "moderate", category: "Indian History",
    question: "Which battle in 1526 marked the establishment of the Mughal Empire in India?",
    options: { A: "Second Battle of Panipat", B: "First Battle of Panipat", C: "Battle of Khanwa", D: "Battle of Ghaghra" },
    correct_option: "B",
    explanation: "Babur defeated Ibrahim Lodi at the First Battle of Panipat on April 21, 1526, founding the Mughal Empire.",
    source_url: "https://en.wikipedia.org/wiki/First_Battle_of_Panipat", verified: true
  },
  {
    id: "Q1304", guest_set: 13, question_number: 4, difficulty: "medium", category: "General Science",
    question: "Which atmospheric layer contains the ozone layer that protects Earth from harmful UV rays?",
    options: { A: "Troposphere", B: "Stratosphere", C: "Mesosphere", D: "Thermosphere" },
    correct_option: "B",
    explanation: "The ozone layer is primarily found in the lower portion of the stratosphere, roughly 15 to 35 km above Earth.",
    source_url: "https://en.wikipedia.org/wiki/Ozone_layer", verified: true
  },
  {
    id: "Q1305", guest_set: 13, question_number: 5, difficulty: "difficult", category: "Sports",
    question: "Who holds the record for scoring 100 international centuries in cricket?",
    options: { A: "Ricky Ponting", B: "Sachin Tendulkar", C: "Virat Kohli", D: "Brian Lara" },
    correct_option: "B",
    explanation: "Sachin Tendulkar achieved the unprecedented milestone of 100 international centuries (51 Tests, 49 ODIs) in March 2012.",
    source_url: "https://en.wikipedia.org/wiki/Sachin_Tendulkar", verified: true
  },
  {
    id: "Q1306", guest_set: 13, question_number: 6, difficulty: "very_difficult", category: "Literature",
    question: "Which ancient Greek epic poem attributed to Homer recounts the wrath of Achilles during the siege of Troy?",
    options: { A: "The Odyssey", B: "The Iliad", C: "The Aeneid", D: "The Theogony" },
    correct_option: "B",
    explanation: "The Iliad is set during the final weeks of the Trojan War and centers on the anger and heroism of Achilles.",
    source_url: "https://en.wikipedia.org/wiki/Iliad", verified: true
  },
  {
    id: "Q1307", guest_set: 13, question_number: 7, difficulty: "expert", category: "Indian Constitution",
    question: "Who was appointed the Constitutional Advisor to the Constituent Assembly of India in 1946?",
    options: { A: "Sir B.N. Rau", B: "K.M. Munshi", C: "Alladi Krishnaswamy Iyer", D: "N. Gopalaswami Ayyangar" },
    correct_option: "A",
    explanation: "Sir Benegal Narsing Rau (B.N. Rau) prepared the initial general draft of the Indian Constitution in 1947.",
    source_url: "https://en.wikipedia.org/wiki/B._N._Rau", verified: true
  },

  // --- SET 14 ---
  {
    id: "Q1401", guest_set: 14, question_number: 1, difficulty: "very_easy", category: "Sports",
    question: "In which year did India win its first Cricket World Cup under Kapil Dev?",
    options: { A: "1975", B: "1979", C: "1983", D: "1987" },
    correct_option: "C",
    explanation: "India defeated the two-time champion West Indies at Lord's on June 25, 1983 to win the Prudential World Cup.",
    source_url: "https://en.wikipedia.org/wiki/1983_Cricket_World_Cup", verified: true
  },
  {
    id: "Q1402", guest_set: 14, question_number: 2, difficulty: "easy", category: "General Science",
    question: "Which instrument is used to measure atmospheric pressure?",
    options: { A: "Thermometer", B: "Barometer", C: "Hygrometer", D: "Anemometer" },
    correct_option: "B",
    explanation: "A barometer measures atmospheric pressure, invented by Evangelista Torricelli in 1643.",
    source_url: "https://en.wikipedia.org/wiki/Barometer", verified: true
  },
  {
    id: "Q1403", guest_set: 14, question_number: 3, difficulty: "moderate", category: "Geography",
    question: "Which Indian river forms the majestic Jog Falls in Karnataka?",
    options: { A: "Sharavathi", B: "Cauvery", C: "Tungabhadra", D: "Netravati" },
    correct_option: "A",
    explanation: "Jog Falls (Gerosoppa Falls) is created by the Sharavathi river dropping 253 meters in Sagara taluk, Karnataka.",
    source_url: "https://en.wikipedia.org/wiki/Jog_Falls", verified: true
  },
  {
    id: "Q1404", guest_set: 14, question_number: 4, difficulty: "medium", category: "Indian History",
    question: "Which Maratha ruler was formally crowned as Chhatrapati at Raigad fort in 1674?",
    options: { A: "Sambhaji", B: "Shivaji", C: "Shahaji", D: "Baji Rao I" },
    correct_option: "B",
    explanation: "Chhatrapati Shivaji Maharaj was crowned in a lavish coronation ceremony at Raigad on June 6, 1674.",
    source_url: "https://en.wikipedia.org/wiki/Shivaji", verified: true
  },
  {
    id: "Q1405", guest_set: 14, question_number: 5, difficulty: "difficult", category: "Technology",
    question: "Who created the Linux operating system kernel in 1991?",
    options: { A: "Richard Stallman", B: "Linus Torvalds", C: "Ken Thompson", D: "Dennis Ritchie" },
    correct_option: "B",
    explanation: "Finnish computer science student Linus Torvalds released the Linux kernel source code on September 17, 1991.",
    source_url: "https://en.wikipedia.org/wiki/Linus_Torvalds", verified: true
  },
  {
    id: "Q1406", guest_set: 14, question_number: 6, difficulty: "very_difficult", category: "World History",
    question: "Which Russian Tsar founded the city of Saint Petersburg as Russia's 'Window to Europe' in 1703?",
    options: { A: "Ivan the Terrible", B: "Peter the Great", C: "Nicholas II", D: "Alexander I" },
    correct_option: "B",
    explanation: "Peter the Great founded Saint Petersburg on May 27, 1703 after conquering the territory from Sweden.",
    source_url: "https://en.wikipedia.org/wiki/Peter_the_Great", verified: true
  },
  {
    id: "Q1407", guest_set: 14, question_number: 7, difficulty: "expert", category: "Mathematics",
    question: "Which unsolved Millennium Prize Problem asks whether every non-trivial zero of the Riemann zeta function has real part 1/2?",
    options: { A: "Poincare Conjecture", B: "Riemann Hypothesis", C: "Birch and Swinnerton-Dyer Conjecture", D: "Hodge Conjecture" },
    correct_option: "B",
    explanation: "The Riemann Hypothesis, conjectured by Bernhard Riemann in 1859, remains one of the deepest open problems in mathematics.",
    source_url: "https://en.wikipedia.org/wiki/Riemann_hypothesis", verified: true
  },

  // --- SET 15 ---
  {
    id: "Q1501", guest_set: 15, question_number: 1, difficulty: "very_easy", category: "Indian History",
    question: "Who was the first President of the Republic of India?",
    options: { A: "Dr. S. Radhakrishnan", B: "Dr. Rajendra Prasad", C: "Dr. Zakir Husain", D: "V.V. Giri" },
    correct_option: "B",
    explanation: "Dr. Rajendra Prasad served as the first President of India from 1950 to 1962.",
    source_url: "https://en.wikipedia.org/wiki/Rajendra_Prasad", verified: true
  },
  {
    id: "Q1502", guest_set: 15, question_number: 2, difficulty: "easy", category: "General Science",
    question: "Which gas is primarily filled in electric filament light bulbs to prevent oxidation of the tungsten filament?",
    options: { A: "Oxygen", B: "Argon", C: "Chlorine", D: "Hydrogen" },
    correct_option: "B",
    explanation: "An inert gas like argon (often mixed with nitrogen) is filled inside incandescent bulbs to prevent evaporation of the tungsten filament.",
    source_url: "https://en.wikipedia.org/wiki/Incandescent_light_bulb", verified: true
  },
  {
    id: "Q1503", guest_set: 15, question_number: 3, difficulty: "moderate", category: "Geography",
    question: "Which Indian state shares land borders with three countries: Nepal, Bhutan, and China?",
    options: { A: "Arunachal Pradesh", B: "Sikkim", C: "West Bengal", D: "Assam" },
    correct_option: "B",
    explanation: "Sikkim is bordered by Tibet (China) to the north/northeast, Bhutan to the east, and Nepal to the west.",
    source_url: "https://en.wikipedia.org/wiki/Sikkim", verified: true
  },
  {
    id: "Q1504", guest_set: 15, question_number: 4, difficulty: "medium", category: "Indian Constitution",
    question: "The concept of 'Directive Principles of State Policy' (DPSP) in the Indian Constitution was borrowed from which country?",
    options: { A: "United States", B: "Ireland", C: "Australia", D: "Canada" },
    correct_option: "B",
    explanation: "The framers of the Indian Constitution adopted Directive Principles from the Constitution of Ireland (1937).",
    source_url: "https://en.wikipedia.org/wiki/Directive_Principles", verified: true
  },
  {
    id: "Q1505", guest_set: 15, question_number: 5, difficulty: "difficult", category: "World History",
    question: "In which year did the historic storming of the Bastille take place during the French Revolution?",
    options: { A: "1776", B: "1789", C: "1799", D: "1804" },
    correct_option: "B",
    explanation: "The storming of the Bastille occurred on July 14, 1789, igniting the French Revolution.",
    source_url: "https://en.wikipedia.org/wiki/Storming_of_the_Bastille", verified: true
  },
  {
    id: "Q1506", guest_set: 15, question_number: 6, difficulty: "very_difficult", category: "Cinema & Arts",
    question: "Who was the first Indian to win an Academy Award (Oscar), for Best Costume Design in 1983?",
    options: { A: "Satyajit Ray", B: "Bhanu Athaiya", C: "A.R. Rahman", D: "Resul Pookutty" },
    correct_option: "B",
    explanation: "Bhanu Athaiya won the Oscar for Costume Design for Richard Attenborough's biographical film 'Gandhi' in 1983.",
    source_url: "https://en.wikipedia.org/wiki/Bhanu_Athaiya", verified: true
  },
  {
    id: "Q1507", guest_set: 15, question_number: 7, difficulty: "expert", category: "Famous Personalities",
    question: "Which Indian scientist founded the Physical Research Laboratory (PRL) in Ahmedabad in 1947?",
    options: { A: "Homi J. Bhabha", B: "Vikram Sarabhai", C: "Satish Dhawan", D: "A.P.J. Abdul Kalam" },
    correct_option: "B",
    explanation: "Dr. Vikram Sarabhai, widely regarded as the father of the Indian space program, founded PRL on November 11, 1947.",
    source_url: "https://en.wikipedia.org/wiki/Vikram_Sarabhai", verified: true
  },

  // --- SET 16 ---
  {
    id: "Q1601", guest_set: 16, question_number: 1, difficulty: "very_easy", category: "Sports",
    question: "How many rings are interlocked in the official Olympic Games symbol?",
    options: { A: "4", B: "5", C: "6", D: "7" },
    correct_option: "B",
    explanation: "The Olympic symbol consists of five interlaced rings representing the five continents.",
    source_url: "https://en.wikipedia.org/wiki/Olympic_symbols", verified: true
  },
  {
    id: "Q1602", guest_set: 16, question_number: 2, difficulty: "easy", category: "Technology",
    question: "Who founded Microsoft Corporation alongside Bill Gates in 1975?",
    options: { A: "Steve Ballmer", B: "Paul Allen", C: "Larry Ellison", D: "Michael Dell" },
    correct_option: "B",
    explanation: "Bill Gates and childhood friend Paul Allen founded Microsoft on April 4, 1975.",
    source_url: "https://en.wikipedia.org/wiki/Microsoft", verified: true
  },
  {
    id: "Q1603", guest_set: 16, question_number: 3, difficulty: "moderate", category: "Indian Culture",
    question: "Which grand annual festival celebrated in West Bengal is inscribed on UNESCO's Representative List of Intangible Cultural Heritage?",
    options: { A: "Chhath Puja", B: "Durga Puja", C: "Rath Yatra", D: "Bihu" },
    correct_option: "B",
    explanation: "Durga Puja in Kolkata was inscribed on UNESCO's Intangible Cultural Heritage list in December 2021.",
    source_url: "https://en.wikipedia.org/wiki/Durga_Puja", verified: true
  },
  {
    id: "Q1604", guest_set: 16, question_number: 4, difficulty: "medium", category: "General Science",
    question: "What is the hardest naturally occurring mineral on Mohs hardness scale?",
    options: { A: "Quartz", B: "Corundum", C: "Diamond", D: "Topaz" },
    correct_option: "C",
    explanation: "Diamond defines the maximum hardness value of 10 on Mohs scale of mineral hardness.",
    source_url: "https://en.wikipedia.org/wiki/Mohs_scale_of_mineral_hardness", verified: true
  },
  {
    id: "Q1605", guest_set: 16, question_number: 5, difficulty: "difficult", category: "Indian History",
    question: "Who was the Governor-General of India when the Sati prohibition regulation was enacted in 1829?",
    options: { A: "Lord Dalhousie", B: "Lord William Bentinck", C: "Lord Cornwallis", D: "Lord Wellesley" },
    correct_option: "B",
    explanation: "Lord William Bentinck banned Sati throughout British India under the Bengal Sati Regulation, 1829.",
    source_url: "https://en.wikipedia.org/wiki/Bengal_Sati_Regulation,_1829", verified: true
  },
  {
    id: "Q1606", guest_set: 16, question_number: 6, difficulty: "very_difficult", category: "Geography",
    question: "Which country has the greatest number of natural lakes in the world, over 60% of the world's total?",
    options: { A: "United States", B: "Russia", C: "Canada", D: "Finland" },
    correct_option: "C",
    explanation: "Canada contains approximately 879,000 lakes, more than all other countries combined.",
    source_url: "https://en.wikipedia.org/wiki/List_of_lakes_of_Canada", verified: true
  },
  {
    id: "Q1607", guest_set: 16, question_number: 7, difficulty: "expert", category: "World History",
    question: "The ancient Persian Royal Road, running over 2,700 km from Susa to Sardis, was built under which Achaemenid king?",
    options: { A: "Cyrus the Great", B: "Darius the Great", C: "Xerxes I", D: "Cambyses II" },
    correct_option: "B",
    explanation: "Darius I (Darius the Great) commissioned the Royal Road in the 5th century BCE to facilitate imperial communication.",
    source_url: "https://en.wikipedia.org/wiki/Royal_Road", verified: true
  },

  // --- SET 17 ---
  {
    id: "Q1701", guest_set: 17, question_number: 1, difficulty: "very_easy", category: "General Science",
    question: "Which component of red blood cells binds and transports oxygen throughout the human body?",
    options: { A: "Insulin", B: "Hemoglobin", C: "Platelet", D: "Plasma" },
    correct_option: "B",
    explanation: "Hemoglobin is an iron-containing metalloprotein in red blood cells that carries oxygen from the lungs to the tissues.",
    source_url: "https://en.wikipedia.org/wiki/Hemoglobin", verified: true
  },
  {
    id: "Q1702", guest_set: 17, question_number: 2, difficulty: "easy", category: "Indian History",
    question: "In which year did India launch its historic First War of Independence, also known as the Sepoy Mutiny?",
    options: { A: "1847", B: "1857", C: "1885", D: "1905" },
    correct_option: "B",
    explanation: "The rebellion began on May 10, 1857 in Meerut, marking a major uprising against the British East India Company.",
    source_url: "https://en.wikipedia.org/wiki/Indian_Rebellion_of_1857", verified: true
  },
  {
    id: "Q1703", guest_set: 17, question_number: 3, difficulty: "moderate", category: "Geography",
    question: "Which is the highest plateau in the world, often called the 'Roof of the World'?",
    options: { A: "Deccan Plateau", B: "Tibetan Plateau", C: "Colorado Plateau", D: "Anatolian Plateau" },
    correct_option: "B",
    explanation: "The Tibetan Plateau spans 2.5 million square kilometers with an average elevation exceeding 4,500 meters.",
    source_url: "https://en.wikipedia.org/wiki/Tibetan_Plateau", verified: true
  },
  {
    id: "Q1704", guest_set: 17, question_number: 4, difficulty: "medium", category: "Indian Constitution",
    question: "What is the minimum age required for a citizen to be eligible for election as the President of India?",
    options: { A: "25 years", B: "30 years", C: "35 years", D: "40 years" },
    correct_option: "C",
    explanation: "Under Article 58(1)(b) of the Constitution, a person must have completed the age of 35 years to be eligible for President.",
    source_url: "https://en.wikipedia.org/wiki/President_of_India", verified: true
  },
  {
    id: "Q1705", guest_set: 17, question_number: 5, difficulty: "difficult", category: "Literature",
    question: "Which legendary Russian author penned the epic masterworks 'War and Peace' and 'Anna Karenina'?",
    options: { A: "Fyodor Dostoevsky", B: "Leo Tolstoy", C: "Anton Chekhov", D: "Ivan Turgenev" },
    correct_option: "B",
    explanation: "Count Leo Tolstoy is universally acclaimed for his realistic masterpieces War and Peace (1869) and Anna Karenina (1877).",
    source_url: "https://en.wikipedia.org/wiki/Leo_Tolstoy", verified: true
  },
  {
    id: "Q1706", guest_set: 17, question_number: 6, difficulty: "very_difficult", category: "Sports",
    question: "Who was the first track and field athlete to win Olympic gold medals in the 100m and 200m at three consecutive Olympic Games?",
    options: { A: "Carl Lewis", B: "Usain Bolt", C: "Jesse Owens", D: "Michael Johnson" },
    correct_option: "B",
    explanation: "Jamaican sprinter Usain Bolt achieved the historic sprint double at Beijing 2008, London 2012, and Rio 2016.",
    source_url: "https://en.wikipedia.org/wiki/Usain_Bolt", verified: true
  },
  {
    id: "Q1707", guest_set: 17, question_number: 7, difficulty: "expert", category: "World History",
    question: "Which Sumerian king of Uruk in southern Mesopotamia is remembered for the oldest surviving epic poem?",
    options: { A: "Sargon of Akkad", B: "Gilgamesh", C: "Hammurabi", D: "Ur-Nammu" },
    correct_option: "B",
    explanation: "Gilgamesh was a historical king of the Sumerian city-state of Uruk who became the hero of the Epic of Gilgamesh.",
    source_url: "https://en.wikipedia.org/wiki/Gilgamesh", verified: true
  },

  // --- SET 18 ---
  {
    id: "Q1801", guest_set: 18, question_number: 1, difficulty: "very_easy", category: "Technology",
    question: "What does the 'www' prefix in a website address stand for?",
    options: { A: "World Wide Web", B: "Wide World Website", C: "Web World Wide", D: "Wireless Wide Web" },
    correct_option: "A",
    explanation: "www stands for the World Wide Web, the global interconnected information system accessed via the Internet.",
    source_url: "https://en.wikipedia.org/wiki/World_Wide_Web", verified: true
  },
  {
    id: "Q1802", guest_set: 18, question_number: 2, difficulty: "easy", category: "Geography",
    question: "Which is the largest state in India by total geographical area?",
    options: { A: "Madhya Pradesh", B: "Rajasthan", C: "Maharashtra", D: "Uttar Pradesh" },
    correct_option: "B",
    explanation: "Rajasthan covers 342,239 square kilometers, making it the largest Indian state by land area.",
    source_url: "https://en.wikipedia.org/wiki/Rajasthan", verified: true
  },
  {
    id: "Q1803", guest_set: 18, question_number: 3, difficulty: "moderate", category: "Indian History",
    question: "Who established the famous Khalsa Panth among the Sikhs on Baisakhi day in 1699?",
    options: { A: "Guru Nanak Dev", B: "Guru Gobind Singh", C: "Guru Tegh Bahadur", D: "Guru Arjan Dev" },
    correct_option: "B",
    explanation: "The tenth Sikh Guru, Guru Gobind Singh, founded the Khalsa brotherhood at Anandpur Sahib in 1699.",
    source_url: "https://en.wikipedia.org/wiki/Khalsa", verified: true
  },
  {
    id: "Q1804", guest_set: 18, question_number: 4, difficulty: "medium", category: "General Science",
    question: "Which type of mirror is commonly used by dentists to view magnified images of teeth?",
    options: { A: "Convex mirror", B: "Concave mirror", C: "Plane mirror", D: "Cylindrical mirror" },
    correct_option: "B",
    explanation: "A concave mirror produces an erect, virtual, and magnified image when an object is held close to the mirror.",
    source_url: "https://en.wikipedia.org/wiki/Curved_mirror", verified: true
  },
  {
    id: "Q1805", guest_set: 18, question_number: 5, difficulty: "difficult", category: "Indian Constitution",
    question: "Which Article of the Indian Constitution empowers the Governor of a State to promulgate Ordinances during the recess of the Legislature?",
    options: { A: "Article 123", B: "Article 213", C: "Article 226", D: "Article 243" },
    correct_option: "B",
    explanation: "While Article 123 empowers the President, Article 213 grants ordinance-making power to the Governor of a State.",
    source_url: "https://en.wikipedia.org/wiki/Article_213_of_the_Constitution_of_India", verified: true
  },
  {
    id: "Q1806", guest_set: 18, question_number: 6, difficulty: "very_difficult", category: "World History",
    question: "The Code of Hammurabi, one of the earliest deciphered legal codes, originated from which ancient empire?",
    options: { A: "Egyptian Empire", B: "Babylonian Empire", C: "Hittite Empire", D: "Assyrian Empire" },
    correct_option: "B",
    explanation: "The Code of Hammurabi was promulgated by King Hammurabi of the First Babylonian Dynasty around 1754 BCE.",
    source_url: "https://en.wikipedia.org/wiki/Code_of_Hammurabi", verified: true
  },
  {
    id: "Q1807", guest_set: 18, question_number: 7, difficulty: "expert", category: "Indian Culture",
    question: "Which school of ancient Indian philosophy, founded by Kapila, is characterized by a dualistic theory of Purusha and Prakriti?",
    options: { A: "Nyaya", B: "Samkhya", C: "Vaisheshika", D: "Mimamsa" },
    correct_option: "B",
    explanation: "Samkhya is one of the six orthodox (astika) schools of Hindu philosophy, postulating cosmic dualism between pure consciousness (Purusha) and matter (Prakriti).",
    source_url: "https://en.wikipedia.org/wiki/Samkhya", verified: true
  },

  // --- SET 19 ---
  {
    id: "Q1901", guest_set: 19, question_number: 1, difficulty: "very_easy", category: "Indian Culture",
    question: "In which sacred city does the confluence (Sangam) of the Ganga, Yamuna, and mythical Saraswati take place?",
    options: { A: "Varanasi", B: "Prayagraj", C: "Haridwar", D: "Rishikesh" },
    correct_option: "B",
    explanation: "Triveni Sangam is located at Prayagraj (formerly Allahabad) in Uttar Pradesh.",
    source_url: "https://en.wikipedia.org/wiki/Triveni_Sangam", verified: true
  },
  {
    id: "Q1902", guest_set: 19, question_number: 2, difficulty: "easy", category: "Sports",
    question: "Which country is the birthplace of the martial art Taekwondo?",
    options: { A: "Japan", B: "South Korea", C: "China", D: "Thailand" },
    correct_option: "B",
    explanation: "Taekwondo was developed in Korea during the 1940s and 1950s by martial artists combining indigenous Korean arts with elements of karate.",
    source_url: "https://en.wikipedia.org/wiki/Taekwondo", verified: true
  },
  {
    id: "Q1903", guest_set: 19, question_number: 3, difficulty: "moderate", category: "Geography",
    question: "Which is the largest freshwater lake by surface area in India?",
    options: { A: "Dal Lake", B: "Wular Lake", C: "Chilika Lake", D: "Vembanad Lake" },
    correct_option: "B",
    explanation: "Wular Lake in Jammu and Kashmir is one of the largest freshwater lakes in Asia, fed by the Jhelum river.",
    source_url: "https://en.wikipedia.org/wiki/Wular_Lake", verified: true
  },
  {
    id: "Q1904", guest_set: 19, question_number: 4, difficulty: "medium", category: "General Science",
    question: "Which property allows insects like water striders to walk on the surface of water?",
    options: { A: "Viscosity", B: "Surface tension", C: "Capillary action", D: "Buoyancy" },
    correct_option: "B",
    explanation: "Surface tension caused by cohesive hydrogen bonds between water molecules creates a film-like elastic surface.",
    source_url: "https://en.wikipedia.org/wiki/Surface_tension", verified: true
  },
  {
    id: "Q1905", guest_set: 19, question_number: 5, difficulty: "difficult", category: "Indian History",
    question: "Which Sikh general captured the historic Red Fort in Delhi and established Tis Hazari in 1783?",
    options: { A: "Baba Banda Singh Bahadur", B: "Sardar Baghel Singh", C: "Maharaja Ranjit Singh", D: "Hari Singh Nalwa" },
    correct_option: "B",
    explanation: "Sardar Baghel Singh led the Sikh Karorasinghia Misl to capture Delhi in 1783, establishing historical Gurudwaras across Delhi.",
    source_url: "https://en.wikipedia.org/wiki/Baghel_Singh", verified: true
  },
  {
    id: "Q1906", guest_set: 19, question_number: 6, difficulty: "very_difficult", category: "Literature",
    question: "Who was awarded the 2021 Nobel Prize in Literature 'for his uncompromising and compassionate penetration of the effects of colonialism'?",
    options: { A: "Abdulrazak Gurnah", B: "Kazuo Ishiguro", C: "Louise Gluck", D: "Annie Ernaux" },
    correct_option: "A",
    explanation: "Zanzibar-born British novelist Abdulrazak Gurnah received the 2021 Nobel Prize in Literature.",
    source_url: "https://en.wikipedia.org/wiki/Abdulrazak_Gurnah", verified: true
  },
  {
    id: "Q1907", guest_set: 19, question_number: 7, difficulty: "expert", category: "Indian Constitution",
    question: "Which article of the Indian Constitution declares that laws inconsistent with or in derogation of the Fundamental Rights shall be void?",
    options: { A: "Article 12", B: "Article 13", C: "Article 14", D: "Article 19" },
    correct_option: "B",
    explanation: "Article 13 provides the constitutional basis for judicial review by declaring laws violating fundamental rights void.",
    source_url: "https://en.wikipedia.org/wiki/Article_13_of_the_Constitution_of_India", verified: true
  },

  // --- SET 20 ---
  {
    id: "Q2001", guest_set: 20, question_number: 1, difficulty: "very_easy", category: "General Science",
    question: "Which primary sense organ is used for audition (hearing) in humans?",
    options: { A: "Eye", B: "Ear", C: "Nose", D: "Tongue" },
    correct_option: "B",
    explanation: "The human ear detects sound waves and converts them into nerve impulses.",
    source_url: "https://en.wikipedia.org/wiki/Ear", verified: true
  },
  {
    id: "Q2002", guest_set: 20, question_number: 2, difficulty: "easy", category: "Indian History",
    question: "Which Mughal Emperor commissioned the construction of the Taj Mahal in Agra as a mausoleum for his wife Mumtaz Mahal?",
    options: { A: "Akbar", B: "Shah Jahan", C: "Jahangir", D: "Aurangzeb" },
    correct_option: "B",
    explanation: "Shah Jahan commissioned the Taj Mahal in 1632 in memory of his favorite wife Mumtaz Mahal.",
    source_url: "https://en.wikipedia.org/wiki/Taj_Mahal", verified: true
  },
  {
    id: "Q2003", guest_set: 20, question_number: 3, difficulty: "moderate", category: "Geography",
    question: "Which is the smallest country in the world both by area and population?",
    options: { A: "Monaco", B: "Vatican City", C: "Nauru", D: "San Marino" },
    correct_option: "B",
    explanation: "Vatican City covers an area of just 0.49 square kilometers with a population of under 1,000 residents.",
    source_url: "https://en.wikipedia.org/wiki/Vatican_City", verified: true
  },
  {
    id: "Q2004", guest_set: 20, question_number: 4, difficulty: "medium", category: "Technology",
    question: "Who is recognized as the inventor of the Java programming language at Sun Microsystems?",
    options: { A: "Bjarne Stroustrup", B: "James Gosling", C: "Guido van Rossum", D: "Brendan Eich" },
    correct_option: "B",
    explanation: "Canadian computer scientist James Gosling created Java while working at Sun Microsystems in the early 1990s.",
    source_url: "https://en.wikipedia.org/wiki/James_Gosling", verified: true
  },
  {
    id: "Q2005", guest_set: 20, question_number: 5, difficulty: "difficult", category: "Indian Constitution",
    question: "Under which Article of the Constitution can a National Emergency be proclaimed by the President on grounds of war, external aggression, or armed rebellion?",
    options: { A: "Article 352", B: "Article 356", C: "Article 360", D: "Article 365" },
    correct_option: "A",
    explanation: "Article 352 empowers the President to declare a National Emergency across India or any part thereof.",
    source_url: "https://en.wikipedia.org/wiki/Article_352_of_the_Constitution_of_India", verified: true
  },
  {
    id: "Q2006", guest_set: 20, question_number: 6, difficulty: "very_difficult", category: "World History",
    question: "Which Byzantine Emperor codified Roman law into the famous 'Corpus Juris Civilis' in the 6th century?",
    options: { A: "Constantine the Great", B: "Justinian I", C: "Heraclius", D: "Basil II" },
    correct_option: "B",
    explanation: "Emperor Justinian I directed the compilation of Roman legal jurisprudence from 529 to 534 CE.",
    source_url: "https://en.wikipedia.org/wiki/Corpus_Juris_Civilis", verified: true
  },
  {
    id: "Q2007", guest_set: 20, question_number: 7, difficulty: "expert", category: "Famous Personalities",
    question: "Which Indian chemist and industrialist established the Bengal Chemical & Pharmaceutical Works, India's first pharmaceutical company, in 1901?",
    options: { A: "Prafulla Chandra Ray", B: "Asima Chatterjee", C: "Shanti Swaroop Bhatnagar", D: "C.N.R. Rao" },
    correct_option: "A",
    explanation: "Acharya Sir Prafulla Chandra Ray founded Bengal Chemicals and is honored as the Father of Indian Chemical Science.",
    source_url: "https://en.wikipedia.org/wiki/Prafulla_Chandra_Ray", verified: true
  }
];

// 30 Verified Fastest Finger First (FFF) Ordering Questions
const fffQuestions = [
  {
    id: "FFF01",
    question: "Arrange these Indian historical monuments from North to South geographically:",
    items: { A: "Charminar (Hyderabad)", B: "Qutub Minar (Delhi)", C: "Meenakshi Temple (Madurai)", D: "Taj Mahal (Agra)" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "Delhi (28.5°N) -> Agra (27.2°N) -> Hyderabad (17.4°N) -> Madurai (9.9°N)",
    source_url: "https://en.wikipedia.org/wiki/Geography_of_India", verified: true
  },
  {
    id: "FFF02",
    question: "Arrange these Mughal Emperors in chronological order of their reign:",
    items: { A: "Shah Jahan", B: "Akbar", C: "Babur", D: "Jahangir" },
    correct_order: ["C", "B", "D", "A"],
    explanation: "Babur (1526-1530) -> Akbar (1556-1605) -> Jahangir (1605-1627) -> Shah Jahan (1628-1658)",
    source_url: "https://en.wikipedia.org/wiki/Mughal_emperors", verified: true
  },
  {
    id: "FFF03",
    question: "Arrange these planets of our solar system in order of increasing distance from the Sun:",
    items: { A: "Mars", B: "Venus", C: "Jupiter", D: "Earth" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "Venus -> Earth -> Mars -> Jupiter",
    source_url: "https://en.wikipedia.org/wiki/Solar_System", verified: true
  },
  {
    id: "FFF04",
    question: "Arrange these Indian Presidents in chronological order of their tenure:",
    items: { A: "Dr. A.P.J. Abdul Kalam", B: "Dr. Rajendra Prasad", C: "Pratibha Patil", D: "Dr. S. Radhakrishnan" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "Rajendra Prasad (1950) -> Radhakrishnan (1962) -> Abdul Kalam (2002) -> Pratibha Patil (2007)",
    source_url: "https://en.wikipedia.org/wiki/List_of_presidents_of_India", verified: true
  },
  {
    id: "FFF05",
    question: "Arrange these units of computer storage in ascending order of size:",
    items: { A: "Gigabyte (GB)", B: "Kilobyte (KB)", C: "Terabyte (TB)", D: "Megabyte (MB)" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "Kilobyte (10^3) -> Megabyte (10^6) -> Gigabyte (10^9) -> Terabyte (10^12)",
    source_url: "https://en.wikipedia.org/wiki/Byte", verified: true
  },
  {
    id: "FFF06",
    question: "Arrange these historical Indian events in chronological order from earliest to latest:",
    items: { A: "Quit India Movement", B: "Jallianwala Bagh Massacre", C: "Dandi March", D: "First War of Independence" },
    correct_order: ["D", "B", "C", "A"],
    explanation: "1857 Revolt -> 1919 Jallianwala Bagh -> 1930 Dandi March -> 1942 Quit India Movement",
    source_url: "https://en.wikipedia.org/wiki/Indian_independence_movement", verified: true
  },
  {
    id: "FFF07",
    question: "Arrange these mathematical fractions in ascending order of their numerical value:",
    items: { A: "1/2", B: "1/8", C: "3/4", D: "1/4" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "1/8 (0.125) -> 1/4 (0.25) -> 1/2 (0.50) -> 3/4 (0.75)",
    source_url: "https://en.wikipedia.org/wiki/Fraction", verified: true
  },
  {
    id: "FFF08",
    question: "Arrange these Indian cities from West to East based on their geographical longitudes:",
    items: { A: "Kolkata", B: "Mumbai", C: "Varanasi", D: "Ahmedabad" },
    correct_order: ["D", "B", "C", "A"],
    explanation: "Ahmedabad (72.5°E) -> Mumbai (72.8°E) -> Varanasi (82.9°E) -> Kolkata (88.3°E)",
    source_url: "https://en.wikipedia.org/wiki/Geography_of_India", verified: true
  },
  {
    id: "FFF09",
    question: "Arrange these biological classification ranks from broadest to most specific:",
    items: { A: "Species", B: "Kingdom", C: "Order", D: "Class" },
    correct_order: ["B", "D", "C", "A"],
    explanation: "Kingdom -> Class -> Order -> Species",
    source_url: "https://en.wikipedia.org/wiki/Taxonomic_rank", verified: true
  },
  {
    id: "FFF10",
    question: "Arrange these cricket formats by standard overs per innings in ascending order:",
    items: { A: "ODI (One Day International)", B: "The Hundred", C: "T20 International", D: "Hong Kong Sixes (5 overs)" },
    correct_order: ["D", "B", "C", "A"],
    explanation: "Hong Kong Sixes (5 overs) -> The Hundred (16.4 overs / 100 balls) -> T20 (20 overs) -> ODI (50 overs)",
    source_url: "https://en.wikipedia.org/wiki/Forms_of_cricket", verified: true
  },
  {
    id: "FFF11",
    question: "Arrange these layers of the Earth's atmosphere starting from closest to the ground moving outward:",
    items: { A: "Mesosphere", B: "Troposphere", C: "Thermosphere", D: "Stratosphere" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "Troposphere -> Stratosphere -> Mesosphere -> Thermosphere",
    source_url: "https://en.wikipedia.org/wiki/Atmosphere_of_Earth", verified: true
  },
  {
    id: "FFF12",
    question: "Arrange these Indian states in ascending order of their geographical area:",
    items: { A: "Rajasthan", B: "Goa", C: "Sikkim", D: "Kerala" },
    correct_order: ["B", "C", "D", "A"],
    explanation: "Goa (3,702 sq km) -> Sikkim (7,096 sq km) -> Kerala (38,863 sq km) -> Rajasthan (342,239 sq km)",
    source_url: "https://en.wikipedia.org/wiki/List_of_states_and_union_territories_of_India_by_area", verified: true
  },
  {
    id: "FFF13",
    question: "Arrange these global technology companies by the year of their original founding (earliest first):",
    items: { A: "Google", B: "Apple", C: "Facebook / Meta", D: "Microsoft" },
    correct_order: ["D", "B", "A", "C"],
    explanation: "Microsoft (1975) -> Apple (1976) -> Google (1998) -> Facebook (2004)",
    source_url: "https://en.wikipedia.org/wiki/Big_Tech", verified: true
  },
  {
    id: "FFF14",
    question: "Arrange these Olympic Games host cities in chronological order:",
    items: { A: "Tokyo", B: "London", C: "Paris", D: "Beijing" },
    correct_order: ["D", "B", "A", "C"],
    explanation: "Beijing (2008) -> London (2012) -> Tokyo (2020/2021) -> Paris (2024)",
    source_url: "https://en.wikipedia.org/wiki/Olympic_Games", verified: true
  },
  {
    id: "FFF15",
    question: "Arrange these Indian classical musical octaves (Swara) in standard ascending pitch order:",
    items: { A: "Ga (Gandhara)", B: "Sa (Shadja)", C: "Pa (Panchama)", D: "Re (Rishabha)" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "Sa -> Re -> Ga -> Ma -> Pa -> Dha -> Ni",
    source_url: "https://en.wikipedia.org/wiki/Swara", verified: true
  },
  {
    id: "FFF16",
    question: "Arrange these standard paper sizes in ascending order of surface area:",
    items: { A: "A3", B: "A5", C: "A2", D: "A4" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "A5 (half of A4) -> A4 -> A3 (double A4) -> A2 (four times A4)",
    source_url: "https://en.wikipedia.org/wiki/Paper_size", verified: true
  },
  {
    id: "FFF17",
    question: "Arrange these prominent stages in a human butterfly life cycle in chronological order:",
    items: { A: "Caterpillar (Larva)", B: "Egg", C: "Adult Butterfly", D: "Chrysalis (Pupa)" },
    correct_order: ["B", "A", "D", "C"],
    explanation: "Egg -> Larva (Caterpillar) -> Pupa (Chrysalis) -> Adult (Imago)",
    source_url: "https://en.wikipedia.org/wiki/Lepidoptera", verified: true
  },
  {
    id: "FFF18",
    question: "Arrange these Indian rivers from North to South based on their source or basin coordinates:",
    items: { A: "Godavari", B: "Indus", C: "Kaveri (Cauvery)", D: "Narmada" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "Indus (Himalayas) -> Narmada (Central India) -> Godavari (Maharashtra/Telangana) -> Kaveri (Karnataka/Tamil Nadu)",
    source_url: "https://en.wikipedia.org/wiki/Rivers_of_India", verified: true
  },
  {
    id: "FFF19",
    question: "Arrange these currency denominations of the Indian Rupee in ascending value:",
    items: { A: "₹500", B: "₹20", C: "₹200", D: "₹50" },
    correct_order: ["B", "D", "C", "A"],
    explanation: "₹20 -> ₹50 -> ₹200 -> ₹500",
    source_url: "https://en.wikipedia.org/wiki/Indian_rupee", verified: true
  },
  {
    id: "FFF20",
    question: "Arrange these prominent international treaties in chronological order from earliest to latest:",
    items: { A: "Treaty of Versailles", B: "Geneva Conventions (Modern)", C: "Treaty of Paris (American Revolution)", D: "Kyoto Protocol" },
    correct_order: ["C", "A", "B", "D"],
    explanation: "Treaty of Paris (1783) -> Treaty of Versailles (1919) -> Geneva Conventions (1949) -> Kyoto Protocol (1997)",
    source_url: "https://en.wikipedia.org/wiki/List_of_treaties", verified: true
  },
  {
    id: "FFF21",
    question: "Arrange these geometric polygons by the number of sides in ascending order:",
    items: { A: "Octagon", B: "Pentagon", C: "Triangle", D: "Hexagon" },
    correct_order: ["C", "B", "D", "A"],
    explanation: "Triangle (3) -> Pentagon (5) -> Hexagon (6) -> Octagon (8)",
    source_url: "https://en.wikipedia.org/wiki/Polygon", verified: true
  },
  {
    id: "FFF22",
    question: "Arrange these historic battles of Indian history in chronological order:",
    items: { A: "Battle of Haldighati", B: "First Battle of Tarain", C: "Battle of Buxar", D: "Battle of Khanwa" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "Tarain (1191) -> Khanwa (1527) -> Haldighati (1576) -> Buxar (1764)",
    source_url: "https://en.wikipedia.org/wiki/List_of_battles_involving_India", verified: true
  },
  {
    id: "FFF23",
    question: "Arrange these speed units from slowest to fastest in terms of km/h equivalent:",
    items: { A: "100 km/h", B: "Mach 1 (Speed of Sound at sea level)", C: "10 meters per second (36 km/h)", D: "Speed of Light in vacuum" },
    correct_order: ["C", "A", "B", "D"],
    explanation: "36 km/h -> 100 km/h -> Mach 1 (~1,235 km/h) -> Speed of light (~1.08 billion km/h)",
    source_url: "https://en.wikipedia.org/wiki/Orders_of_magnitude_(speed)", verified: true
  },
  {
    id: "FFF24",
    question: "Arrange these cricket fielding positions from closest to furthest relative to the pitch/batsman:",
    items: { A: "Long-on (Boundary)", B: "Silly point (Bat-pad)", C: "Deep mid-wicket", D: "Short leg" },
    correct_order: ["B", "D", "C", "A"],
    explanation: "Silly point (<2m) -> Short leg (2-4m) -> Deep mid-wicket (~50m) -> Long-on boundary (~70m)",
    source_url: "https://en.wikipedia.org/wiki/Fielding_(cricket)", verified: true
  },
  {
    id: "FFF25",
    question: "Arrange these Indian Space Research Organisation (ISRO) missions in order of launch:",
    items: { A: "Chandrayaan-1", B: "Aryabhata", C: "Chandrayaan-3", D: "Mangalyaan (MOM)" },
    correct_order: ["B", "A", "D", "C"],
    explanation: "Aryabhata (1975) -> Chandrayaan-1 (2008) -> Mangalyaan (2013) -> Chandrayaan-3 (2023)",
    source_url: "https://en.wikipedia.org/wiki/List_of_ISRO_missions", verified: true
  },
  {
    id: "FFF26",
    question: "Arrange these chemical elements in ascending order of their Atomic Number:",
    items: { A: "Carbon", B: "Hydrogen", C: "Oxygen", D: "Helium" },
    correct_order: ["B", "D", "A", "C"],
    explanation: "Hydrogen (1) -> Helium (2) -> Carbon (6) -> Oxygen (8)",
    source_url: "https://en.wikipedia.org/wiki/Atomic_number", verified: true
  },
  {
    id: "FFF27",
    question: "Arrange these standard time units in increasing order of duration:",
    items: { A: "Fortnight", B: "Decade", C: "Millennium", D: "Leap Year" },
    correct_order: ["A", "D", "B", "C"],
    explanation: "Fortnight (14 days) -> Leap Year (366 days) -> Decade (10 years) -> Millennium (1000 years)",
    source_url: "https://en.wikipedia.org/wiki/Unit_of_time", verified: true
  },
  {
    id: "FFF28",
    question: "Arrange these oceans of the world by surface area from smallest to largest:",
    items: { A: "Indian Ocean", B: "Arctic Ocean", C: "Pacific Ocean", D: "Atlantic Ocean" },
    correct_order: ["B", "A", "D", "C"],
    explanation: "Arctic (14M km²) -> Indian (70M km²) -> Atlantic (85M km²) -> Pacific (168M km²)",
    source_url: "https://en.wikipedia.org/wiki/Ocean", verified: true
  },
  {
    id: "FFF29",
    question: "Arrange these ancient Indian literary and religious texts in chronological order of their compilation:",
    items: { A: "Manusmriti", B: "Rigveda", C: "Arthashastra", D: "Upanishads (Early Principal)" },
    correct_order: ["B", "D", "C", "A"],
    explanation: "Rigveda (c. 1500 BCE) -> Early Upanishads (c. 800-500 BCE) -> Arthashastra (c. 300 BCE) -> Manusmriti (c. 200 CE)",
    source_url: "https://en.wikipedia.org/wiki/Sanskrit_literature", verified: true
  },
  {
    id: "FFF30",
    question: "Arrange these temperature states from coldest to hottest in degrees Celsius:",
    items: { A: "Freezing point of water", B: "Absolute Zero", C: "Human body normal temperature", D: "Boiling point of water" },
    correct_order: ["B", "A", "C", "D"],
    explanation: "Absolute Zero (-273.15°C) -> Freezing of water (0°C) -> Human body (~37°C) -> Boiling of water (100°C)",
    source_url: "https://en.wikipedia.org/wiki/Orders_of_magnitude_(temperature)", verified: true
  }
];

fs.writeFileSync(path.join(dataDir, 'questions.json'), JSON.stringify(mainQuestions, null, 2));
fs.writeFileSync(path.join(dataDir, 'fffQuestions.json'), JSON.stringify(fffQuestions, null, 2));

console.log(`Successfully compiled:`);
console.log(`- ${mainQuestions.length} unique main questions (20 sets x 7 progressive levels)`);
console.log(`- ${fffQuestions.length} unique Fastest Finger First 4-item ordering questions`);
