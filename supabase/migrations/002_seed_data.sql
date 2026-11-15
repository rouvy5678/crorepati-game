-- supabase/migrations/002_seed_data.sql
-- Seed Canonical Data: Game Room '7860', 20 Contestants, 140 Questions, 30 FFF Questions

-- Default Game Room
INSERT INTO game_rooms (room_pin, phase, current_group, version)
VALUES ('7860', 'LOBBY', 1, 1)
ON CONFLICT (room_pin) DO NOTHING;

-- 20 Initial Contestants with High-Entropy Secure Access Codes
INSERT INTO contestants (id, room_pin, name, access_code, group_number, assigned_set, status)
VALUES
  ('GUEST-01', '7860', 'Arjun Sharma', 'KB-KA54-ZYAZ', 1, 1, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-02', '7860', 'Priya Mukherjee', 'KB-S3KR-V4QN', 1, 2, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-03', '7860', 'Rohan Deshmukh', 'KB-HZKK-BR8H', 1, 3, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-04', '7860', 'Ananya Iyer', 'KB-YZYH-V3DY', 1, 4, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-05', '7860', 'Vikramaditya Verma', 'KB-92PE-YTPJ', 1, 5, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-06', '7860', 'Deepika Nair', 'KB-RE9S-BACX', 1, 6, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-07', '7860', 'Kabir Patel', 'KB-PJY3-4ZLL', 2, 7, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-08', '7860', 'Sneha Reddy', 'KB-2LEB-EMKW', 2, 8, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-09', '7860', 'Farhan Akhtar Qureshi', 'KB-KXW4-KT2D', 2, 9, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-10', '7860', 'Meera Chawla', 'KB-V87T-NBA5', 2, 10, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-11', '7860', 'Siddharth Sengupta', 'KB-UBBM-2JZ3', 2, 11, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-12', '7860', 'Kavita Menon', 'KB-X9U6-Q5VM', 2, 12, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-13', '7860', 'Manish Rawat', 'KB-S4S9-DPQC', 3, 13, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-14', '7860', 'Tanvi Agarwal', 'KB-7TYU-JUJP', 3, 14, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-15', '7860', 'Aditya Chauhan', 'KB-3F63-AY6F', 3, 15, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-16', '7860', 'Ritu Bhattacharya', 'KB-VJF3-AK5W', 3, 16, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-17', '7860', 'Gurpreet Singh', 'KBC-305', 3, 17, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-18', '7860', 'Shreya Kulkarni', 'KBC-306', 3, 18, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-19', '7860', 'Devendra Rathore', 'KB-TBPN-RPQC', 4, 19, 'ELIGIBLE_FOR_FFF'),
  ('GUEST-20', '7860', 'Zoya Khan', 'KB-EMSM-7GMW', 4, 20, 'ELIGIBLE_FOR_FFF')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  access_code = EXCLUDED.access_code,
  group_number = EXCLUDED.group_number,
  assigned_set = EXCLUDED.assigned_set;

-- Canonical Questions (140 questions)
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q101', 1, 1, 'very_easy',
  'Indian Culture', 'Which classical dance form originated in the state of Kerala?', '{"A":"Kathak","B":"Kathakali","C":"Bharatanatyam","D":"Odissi"}'::jsonb,
  'B', 'Kathakali is an iconic stylized classical Indian dance-drama that originated in Kerala.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Kathakali', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q102', 1, 2, 'easy',
  'Geography', 'Which is the longest river flowing entirely within India?', '{"A":"Godavari","B":"Ganga","C":"Narmada","D":"Krishna"}'::jsonb,
  'B', 'The Ganga is the longest river in India, flowing over 2,525 km.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Ganges', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET01_Q3', 1, 3, 'moderate',
  'Bollywood & Cinema', 'Identify this legendary Indian film personality shown in the photograph:', '{"A":"Amitabh Bachchan","B":"Dharmendra","C":"Vinod Khanna","D":"Shatrughan Sinha"}'::jsonb,
  'A', 'Amitabh Bachchan, often referred to as the Shahenshah of Bollywood and iconic host of Kaun Banega Crorepati.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_01.jpg',
  '/assets/questions/images/full/pers_full_01.jpg', 'Amitabh Bachchan • Bollywood & Cinema', 'Bollywood Hungama • CC BY 3.0 • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q104', 1, 4, 'medium',
  'General Science', 'Which noble gas is the most abundant in the Earth''s atmosphere?', '{"A":"Helium","B":"Neon","C":"Argon","D":"Krypton"}'::jsonb,
  'C', 'Argon makes up approximately 0.934% of the Earth''s atmosphere by volume, making it the third most abundant gas after nitrogen and oxygen.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Argon', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET01_Q5', 1, 5, 'hard',
  'Indian Music & Cinema', 'Listen carefully to this real opening train rhythm and bamboo flute hook. Which iconic A.R. Rahman composition is this?', '{"A":"Chaiyya Chaiyya","B":"Urvashi Urvashi","C":"Chhaiya Chhaiya","D":"Humma Humma"}'::jsonb,
  'A', 'Composed by A.R. Rahman for Mani Ratnam''s ''Dil Se'' (1998), famously picturized atop the Nilgiri Mountain Railway train.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_01.mp3', 'Chaiyya Chaiyya (Dil Se (1998))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (chaiyya-chaiyya-dil-se) • Authorized Cultural Archive',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q106', 1, 6, 'very_difficult',
  'Literature', 'Who among the following was the first recipient of the prestigious Jnanpith Award in 1965?', '{"A":"K.V. Puttappa","B":"G. Sankara Kurup","C":"Tarasankar Bandyopadhyay","D":"Umashankar Joshi"}'::jsonb,
  'B', 'Malayalam poet G. Sankara Kurup won the first Jnanpith Award in 1965 for his poetry collection ''Odakkuzhal'' (The Bamboo Flute).', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/G._Sankara_Kurup', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q107', 1, 7, 'expert',
  'World History', 'In 1648, which treaty brought an end to the Thirty Years'' War in Europe?', '{"A":"Treaty of Utrecht","B":"Peace of Westphalia","C":"Treaty of Versailles","D":"Treaty of Aix-la-Chapelle"}'::jsonb,
  'B', 'The Peace of Westphalia of 1648 concluded the Thirty Years'' War and established the foundational concepts of sovereign nation-states.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Peace_of_Westphalia', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q201', 2, 1, 'very_easy',
  'Sports', 'How many players are on the field in a standard cricket team?', '{"A":"9","B":"10","C":"11","D":"12"}'::jsonb,
  'C', 'A standard cricket team consists of 11 players on the field.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Cricket', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q202', 2, 2, 'easy',
  'Technology', 'Who is known as the inventor of the World Wide Web in 1989?', '{"A":"Steve Jobs","B":"Tim Berners-Lee","C":"Bill Gates","D":"Alan Turing"}'::jsonb,
  'B', 'Sir Tim Berners-Lee invented the World Wide Web while working at CERN in 1989.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Tim_Berners-Lee', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET02_Q3', 2, 3, 'moderate',
  'Bollywood & Cinema', 'Identify this iconic Bollywood actor shown in the photograph:', '{"A":"Salman Khan","B":"Shah Rukh Khan","C":"Aamir Khan","D":"Saif Ali Khan"}'::jsonb,
  'B', 'Shah Rukh Khan, known as the ''Baadshah of Bollywood'', has starred in more than 90 films.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_02.jpg',
  '/assets/questions/images/full/pers_full_02.jpg', 'Shah Rukh Khan • Bollywood & Cinema', 'Bollywood Hungama • CC BY 3.0 • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q204', 2, 4, 'medium',
  'Indian History', 'Which Mughal Emperor founded the city of Fatehpur Sikri?', '{"A":"Babur","B":"Akbar","C":"Jahangir","D":"Shah Jahan"}'::jsonb,
  'B', 'Mughal Emperor Akbar founded Fatehpur Sikri in 1571 to serve as the capital of the Mughal Empire.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Fatehpur_Sikri', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET02_Q5', 2, 5, 'hard',
  'Indian Music & Cinema', 'Identify this soulful grand piano and strings intro composed by Shankar-Ehsaan-Loy:', '{"A":"Kal Ho Naa Ho (Title Track)","B":"Kuch Kuch Hota Hai","C":"Mitwa (Kabhi Alvida Naa Kehna)","D":"Tere Liye (Veer-Zaara)"}'::jsonb,
  'A', 'Composed by Shankar-Ehsaan-Loy with lyrics by Javed Akhtar, earning Sonu Nigam the National Film Award.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_02.mp3', 'Kal Ho Naa Ho (Kal Ho Naa Ho (2003))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (kal-ho-naa-ho) • Authorized Cultural Archive',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q206', 2, 6, 'very_difficult',
  'Indian Constitution', 'Under which Article can the President of India seek an advisory opinion from the Supreme Court?', '{"A":"Article 124","B":"Article 131","C":"Article 143","D":"Article 148"}'::jsonb,
  'C', 'Article 143 of the Indian Constitution confers advisory jurisdiction on the Supreme Court at the instance of the President.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Article_143_of_the_Constitution_of_India', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q207', 2, 7, 'expert',
  'Famous Personalities', 'Which Indian mathematician discovered the mock theta functions on his deathbed in 1920?', '{"A":"Satyendra Nath Bose","B":"Srinivasa Ramanujan","C":"P.C. Mahalanobis","D":"Harish-Chandra"}'::jsonb,
  'B', 'Srinivasa Ramanujan introduced mock theta functions in his last letter to G.H. Hardy in January 1920.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Mock_modular_form', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q301', 3, 1, 'very_easy',
  'General Science', 'What is the chemical formula for ordinary water?', '{"A":"CO2","B":"H2O","C":"NaCl","D":"O2"}'::jsonb,
  'B', 'Water consists of two hydrogen atoms covalently bonded to one oxygen atom (H2O).', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Water', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q302', 3, 2, 'easy',
  'Indian Culture', 'In which city is the famous Golden Temple (Harmandir Sahib) located?', '{"A":"Ludhiana","B":"Amritsar","C":"Jalandhar","D":"Patiala"}'::jsonb,
  'B', 'Harmandir Sahib is located in the holy city of Amritsar, Punjab.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Golden_Temple', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET03_Q3', 3, 3, 'moderate',
  'Cinema & Public Life', 'Identify this legendary Indian cinema icon shown in the photograph:', '{"A":"Kamal Haasan","B":"Chiranjeevi","C":"Rajinikanth","D":"Mammootty"}'::jsonb,
  'C', 'Rajinikanth, born Shivaji Rao Gaikwad, is an iconic Indian megastar celebrated for his unique style and philanthropy.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_03.jpg',
  '/assets/questions/images/full/pers_full_03.jpg', 'Rajinikanth • Cinema & Public Life', 'Bollywood Hungama • CC BY 3.0 • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q304', 3, 4, 'medium',
  'World History', 'Which ancient civilization constructed the city of Machu Picchu?', '{"A":"Aztec","B":"Maya","C":"Inca","D":"Olmec"}'::jsonb,
  'C', 'Machu Picchu is a 15th-century Inca citadel located in the Eastern Cordillera of southern Peru.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Machu_Picchu', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET03_Q5', 3, 5, 'hard',
  'Indian Music & Cinema', 'Which legendary 1964 classic in Raag Pahadi, sung by Lata Mangeshkar and composed by Madan Mohan, is heard here?', '{"A":"Lag Ja Gale (Woh Kaun Thi?)","B":"Aap Ki Nazron Ne Samjha","C":"Ajeeb Dastan Hai Yeh","D":"Naina Barse Rim Jhim"}'::jsonb,
  'A', 'Composed by Madan Mohan for Raj Khosla''s mystery thriller ''Woh Kaun Thi?'' (1964), widely considered one of the greatest Hindi songs ever.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_03.mp3', 'Lag Ja Gale (Woh Kaun Thi? (1964))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (woh-kaun-thi-lag-ja-gale) • Historical Recording',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q306', 3, 6, 'very_difficult',
  'Mathematics', 'What is the value of Euler''s totient function φ(13)?', '{"A":"11","B":"12","C":"13","D":"14"}'::jsonb,
  'B', 'For any prime p, Euler''s totient function φ(p) = p - 1. Since 13 is prime, φ(13) = 12.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Euler%27s_totient_function', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q307', 3, 7, 'expert',
  'Indian History', 'Which Chola emperor built the Brihadisvara Temple at Thanjavur in 1010 CE?', '{"A":"Rajendra Chola I","B":"Rajaraja Chola I","C":"Parantaka I","D":"Kulothunga I"}'::jsonb,
  'B', 'Rajaraja Chola I completed the Brihadisvara Temple dedicated to Lord Shiva at Thanjavur in 1010 CE.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Brihadisvara_Temple,_Thanjavur', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q401', 4, 1, 'very_easy',
  'Geography', 'Which is the highest mountain peak in the world above sea level?', '{"A":"K2","B":"Mount Everest","C":"Kangchenjunga","D":"Lhotse"}'::jsonb,
  'B', 'Mount Everest has an elevation of 8,848.86 meters above sea level.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Mount_Everest', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q402', 4, 2, 'easy',
  'Indian History', 'In which year did the historic Quit India Movement begin?', '{"A":"1930","B":"1940","C":"1942","D":"1947"}'::jsonb,
  'C', 'Mahatma Gandhi launched the Quit India Movement on August 8, 1942 at the Gowalia Tank Maidan in Bombay.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Quit_India_Movement', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET04_Q3', 4, 3, 'moderate',
  'Indian Music & Arts', 'Identify this legendary Indian playback singer shown in the photograph:', '{"A":"Lata Mangeshkar","B":"Asha Bhosle","C":"M.S. Subbulakshmi","D":"Geeta Dutt"}'::jsonb,
  'A', 'Lata Mangeshkar, the ''Nightingale of India'', recorded songs across over thirty-six Indian languages and received the Bharat Ratna.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_04.jpg',
  '/assets/questions/images/full/pers_full_04.jpg', 'Lata Mangeshkar • Indian Music & Arts', 'Films Division of India • Public Domain • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q404', 4, 4, 'medium',
  'General Science', 'What is the speed of light in a vacuum, rounded to the nearest kilometer per second?', '{"A":"150,000 km/s","B":"200,000 km/s","C":"299,792 km/s","D":"384,400 km/s"}'::jsonb,
  'C', 'The speed of light in vacuum is defined as exactly 299,792,458 m/s, or approximately 299,792 km/s.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Speed_of_light', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET04_Q5', 4, 5, 'hard',
  'Indian Music & Cinema', 'Recognize this famous instrumental hook featuring clinking glasses percussion and acoustic guitar composed by R.D. Burman:', '{"A":"Chura Liya Hai Tumne Jo Dil Ko","B":"Dum Maro Dum","C":"Yeh Dosti Hum Nahi Todenge","D":"O Mere Dil Ke Chain"}'::jsonb,
  'A', 'Composed by R.D. Burman for Nasir Hussain''s ''Yaadon Ki Baaraat'' (1973), famously using struck glass cups in the studio recording.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_04.mp3', 'Chura Liya Hai Tumne Jo Dil Ko (Yaadon Ki Baaraat (1973))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (chura-liya-hai-tumne-jo-dil-ko) • Historical Recording',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q406', 4, 6, 'very_difficult',
  'World History', 'Which battle in 1815 marked the final military defeat of French Emperor Napoleon Bonaparte?', '{"A":"Battle of Austerlitz","B":"Battle of Leipzig","C":"Battle of Waterloo","D":"Battle of Borodino"}'::jsonb,
  'C', 'The Battle of Waterloo was fought on Sunday, June 18, 1815, resulting in Napoleon''s definitive defeat.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Battle_of_Waterloo', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q407', 4, 7, 'expert',
  'Indian Constitution', 'Which landmark Supreme Court judgment in 1973 formulated the ''Basic Structure Doctrine''?', '{"A":"Golaknath v. State of Punjab","B":"Kesavananda Bharati v. State of Kerala","C":"Minerva Mills v. Union of India","D":"Maneka Gandhi v. Union of India"}'::jsonb,
  'B', 'Kesavananda Bharati (1973) held by a 7-6 majority that Parliament cannot alter the basic structure of the Constitution.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Kesavananda_Bharati_v._State_of_Kerala', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q501', 5, 1, 'very_easy',
  'Indian Culture', 'Which festival of lights is celebrated with clay lamps (diyas) across India?', '{"A":"Holi","B":"Diwali","C":"Eid","D":"Navratri"}'::jsonb,
  'B', 'Diwali (Deepavali) is the Hindu festival of lights, symbolizing the victory of light over darkness.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Diwali', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q502', 5, 2, 'easy',
  'General Science', 'Which organ in the human body produces the hormone insulin?', '{"A":"Liver","B":"Pancreas","C":"Kidney","D":"Stomach"}'::jsonb,
  'B', 'The islets of Langerhans in the pancreas secrete insulin to regulate blood glucose levels.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Insulin', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET05_Q3', 5, 3, 'moderate',
  'Indian Music & Arts', 'Identify this Oscar-winning Indian music maestro shown in the photograph:', '{"A":"Ilaiyaraaja","B":"A.R. Rahman","C":"Pritam Chakraborty","D":"M.M. Keeravani"}'::jsonb,
  'B', 'A.R. Rahman, the ''Mozart of Madras'', won two Academy Awards, two Grammys, and a BAFTA for his ground-breaking musical scores.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_05.jpg',
  '/assets/questions/images/full/pers_full_05.jpg', 'A.R. Rahman • Indian Music & Arts', 'Bollywood Hungama • CC BY 3.0 • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q504', 5, 4, 'medium',
  'Geography', 'The Strait of Gibraltar connects the Atlantic Ocean to which sea?', '{"A":"Baltic Sea","B":"Red Sea","C":"Mediterranean Sea","D":"Black Sea"}'::jsonb,
  'C', 'The Strait of Gibraltar connects the Atlantic Ocean to the Mediterranean Sea and separates Europe from Africa.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Strait_of_Gibraltar', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET05_Q5', 5, 5, 'hard',
  'Indian Music & Cinema', 'Which Rajesh Khanna classic from the film ''Aradhana'' (1969) is identified by this famous mouth organ (harmonica) riff and train beat?', '{"A":"Mere Sapno Ki Rani","B":"Roop Tera Mastana","C":"Kora Kagaz Tha Yeh Man Mera","D":"Yeh Shaam Mastani"}'::jsonb,
  'A', 'Composed by S.D. Burman with the legendary harmonica intro played by Kersi Lord, picturized on Sharmila Tagore in the toy train.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_05.mp3', 'Mere Sapno Ki Rani (Aradhana (1969))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (M.S.160k) • Historical Recording',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q506', 5, 6, 'very_difficult',
  'Technology', 'In cryptography, what does the acronym ''RSA'' stand for?', '{"A":"Rivest-Shamir-Adleman","B":"Random Security Algorithm","C":"Recursive Standard Architecture","D":"Rotational Symmetric Array"}'::jsonb,
  'A', 'RSA is named after its creators Ron Rivest, Adi Shamir, and Leonard Adleman, who publicly described it in 1977.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/RSA_(cryptosystem)', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q507', 5, 7, 'expert',
  'Indian Constitution', 'Which Schedule of the Indian Constitution contains provisions concerning the administration of Tribal Areas in Assam, Meghalaya, Tripura, and Mizoram?', '{"A":"Fifth Schedule","B":"Sixth Schedule","C":"Seventh Schedule","D":"Eighth Schedule"}'::jsonb,
  'B', 'The Sixth Schedule governs the administration of autonomous district councils in Assam, Meghalaya, Tripura, and Mizoram.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Sixth_Schedule_to_the_Constitution_of_India', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q601', 6, 1, 'very_easy',
  'Sports', 'In tennis, what is the term used for a score of zero?', '{"A":"Blank","B":"Love","C":"Nil","D":"Fault"}'::jsonb,
  'B', 'In tennis scoring, ''love'' represents a score of zero, likely derived from the French ''l''oeuf'' (the egg).', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Tennis_scoring_system', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q602', 6, 2, 'easy',
  'General Science', 'Which metal is liquid at standard room temperature and pressure?', '{"A":"Mercury","B":"Gallium","C":"Lead","D":"Tin"}'::jsonb,
  'A', 'Mercury (Hg) has a melting point of -38.83 °C, making it liquid at room temperature.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Mercury_(element)', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET06_Q3', 6, 3, 'moderate',
  'Indian Music & Arts', 'Identify this legendary Indian playback singer in the studio portrait:', '{"A":"Anuradha Paudwal","B":"Alka Yagnik","C":"Kavita Krishnamurthy","D":"Asha Bhosle"}'::jsonb,
  'D', 'Asha Bhosle is officially recognized by Guinness World Records as the most recorded musical artist in music history.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_06.jpg',
  '/assets/questions/images/full/pers_full_06.jpg', 'Asha Bhosle • Indian Music & Arts', 'Bollywood Hungama • CC BY 3.0 • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q604', 6, 4, 'medium',
  'Geography', 'Which desert is the largest hot desert in the world?', '{"A":"Gobi Desert","B":"Thar Desert","C":"Sahara Desert","D":"Kalahari Desert"}'::jsonb,
  'C', 'The Sahara Desert in Northern Africa covers an area of roughly 9.2 million square kilometers.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Sahara', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET06_Q5', 6, 5, 'hard',
  'Indian Music & Cinema', 'Which patriotic national anthem composed by A.R. Rahman in 1997 features this triumphant brass and choral climax?', '{"A":"Maa Tujhe Salaam / Vande Mataram","B":"Ae Mere Watan Ke Logon","C":"Kandhon Se Milte Hain Kandhe","D":"Des Rangila"}'::jsonb,
  'A', '''Maa Tujhe Salaam'' was composed and performed by A.R. Rahman for the 50th year of Indian Independence in his landmark album ''Vande Mataram''.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_06.mp3', 'Maa Tujhe Salaam (Vande Mataram (1997))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (ar-rahman-vande-mataram-1997) • Authorized Cultural Archive',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q606', 6, 6, 'very_difficult',
  'World History', 'Who was the ruler of the Aztec Empire when Spanish conquistador Hernan Cortes arrived in 1519?', '{"A":"Atahualpa","B":"Moctezuma II","C":"Pachacuti","D":"Cuauhtemoc"}'::jsonb,
  'B', 'Moctezuma II was the tlatoani (ruler) of Tenochtitlan and the Aztec Empire when the Spanish arrived.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Moctezuma_II', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q607', 6, 7, 'expert',
  'Literature', 'Who composed the epic Tamil poem ''Silappatikaram'', one of the Five Great Epics of Tamil literature?', '{"A":"Ilango Adigal","B":"Sithalai Sathanar","C":"Thiruvalluvar","D":"Kambar"}'::jsonb,
  'A', 'Ilango Adigal, a Jain monk and prince, is attributed with authoring the classic epic Silappatikaram.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Silappatikaram', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q701', 7, 1, 'very_easy',
  'Indian History', 'Who was the first woman Prime Minister of India?', '{"A":"Sarojini Naidu","B":"Indira Gandhi","C":"Pratibha Patil","D":"Sushma Swaraj"}'::jsonb,
  'B', 'Indira Gandhi served as the first and to date only female Prime Minister of India.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Indira_Gandhi', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q702', 7, 2, 'easy',
  'Geography', 'Which planet in our solar system is known as the ''Red Planet''?', '{"A":"Venus","B":"Mars","C":"Jupiter","D":"Saturn"}'::jsonb,
  'B', 'Mars appears reddish due to the prevalence of iron oxide (rust) on its surface.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Mars', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET07_Q3', 7, 3, 'moderate',
  'Cricket & Indian Sports', 'Identify this legendary Indian cricket icon shown in the photograph:', '{"A":"Sachin Tendulkar","B":"Rahul Dravid","C":"Sourav Ganguly","D":"VVS Laxman"}'::jsonb,
  'A', 'Sachin Tendulkar, the ''Master Blaster'', is the all-time highest run-scorer in international cricket and scored 100 international centuries.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_07.jpg',
  '/assets/questions/images/full/pers_full_07.jpg', 'Sachin Tendulkar • Cricket & Indian Sports', 'British High Commission New Delhi • CC BY 2.0 • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q704', 7, 4, 'medium',
  'General Science', 'Which blood group is known as the universal donor in the ABO blood system?', '{"A":"AB positive","B":"O negative","C":"A positive","D":"B negative"}'::jsonb,
  'B', 'O negative blood lacks A, B, and Rh antigens on red blood cells, making it safe for transfusion to any ABO/Rh recipient.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Blood_type', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET07_Q5', 7, 5, 'hard',
  'Indian Music & Cinema', 'Identify this energetic Academy Award and Grammy-winning Indian track composed by A.R. Rahman:', '{"A":"Jai Ho (Slumdog Millionaire)","B":"Ringa Ringa","C":"Ghoomar","D":"Malhari"}'::jsonb,
  'A', '''Jai Ho'' won both the Academy Award for Best Original Song and the Grammy Award, becoming an international anthem.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_07.mp3', 'Jai Ho (Slumdog Millionaire (2008))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (jai-ho) • Authorized Cultural Archive',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q706', 7, 6, 'very_difficult',
  'Indian Constitution', 'Under the Indian Constitution, the institution of Lokpal and Lokayuktas was inspired by the Ombudsman system of which country?', '{"A":"Sweden","B":"United Kingdom","C":"United States","D":"Australia"}'::jsonb,
  'A', 'Sweden established the first modern Parliamentary Ombudsman in 1809, which served as the blueprint for India''s Lokpal.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Ombudsman', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q707', 7, 7, 'expert',
  'World History', 'Which battle fought in 31 BCE established Octavian as the master of the Roman world over Mark Antony and Cleopatra?', '{"A":"Battle of Philippi","B":"Battle of Actium","C":"Battle of Pharsalus","D":"Battle of Cannae"}'::jsonb,
  'B', 'The naval Battle of Actium in 31 BCE led to the fall of the Roman Republic and the establishment of the Roman Empire under Augustus.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Battle_of_Actium', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q801', 8, 1, 'very_easy',
  'Cinema & Arts', 'Who composed the Oscar-winning song ''Naatu Naatu'' from the film RRR?', '{"A":"A.R. Rahman","B":"M.M. Keeravani","C":"Anirudh Ravichander","D":"Ilaiyaraaja"}'::jsonb,
  'B', 'M.M. Keeravani composed ''Naatu Naatu'', which won the Academy Award for Best Original Song in 2023.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Naatu_Naatu', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q802', 8, 2, 'easy',
  'Technology', 'What does ''CPU'' stand for in computer science?', '{"A":"Central Processing Unit","B":"Computer Program Unit","C":"Core Processor Utility","D":"Control Print Unit"}'::jsonb,
  'A', 'CPU stands for Central Processing Unit, the primary component that executes computer instructions.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Central_processing_unit', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET08_Q3', 8, 3, 'moderate',
  'Cricket & Indian Sports', 'Identify this World Cup-winning Indian cricket captain shown in the photograph:', '{"A":"Rohit Sharma","B":"M.S. Dhoni","C":"Yuvraj Singh","D":"Gautam Gambhir"}'::jsonb,
  'B', 'Mahendra Singh Dhoni is the only captain in cricket history to win all three ICC white-ball trophies: T20 World Cup, 50-over World Cup, and Champions Trophy.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_08.jpg',
  '/assets/questions/images/full/pers_full_08.jpg', 'M.S. Dhoni • Cricket & Indian Sports', 'Prabhav 2023 • CC BY-SA 4.0 • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q804', 8, 4, 'medium',
  'Indian History', 'Who was the founder of the Brahmo Samaj in Calcutta in 1828?', '{"A":"Swami Vivekananda","B":"Raja Ram Mohan Roy","C":"Ishwar Chandra Vidyasagar","D":"Debendranath Tagore"}'::jsonb,
  'B', 'Raja Ram Mohan Roy founded Brahmo Samaj to advance social reform and monotheistic worship.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Brahmo_Samaj', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET08_Q5', 8, 5, 'hard',
  'Indian Music & Cinema', 'Identify the 2013 blockbuster romantic anthem composed by Mithoon heard here in its acoustic piano and cello intro:', '{"A":"Tum Hi Ho (Aashiqui 2)","B":"Sunn Raha Hai Na Tu","C":"Galliyan (Ek Villain)","D":"Tera Ban Jaunga"}'::jsonb,
  'A', 'Composed and written by Mithoon and sung by Arijit Singh, ''Tum Hi Ho'' spent months at #1 across Indian music charts.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_08.mp3', 'Tum Hi Ho (Aashiqui 2 (2013))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (LaguTumHiHo) • Authorized Cultural Archive',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q806', 8, 6, 'very_difficult',
  'Indian Constitution', 'Which Article of the Constitution of India provides for the establishment of an Inter-State Council?', '{"A":"Article 263","B":"Article 280","C":"Article 300A","D":"Article 312"}'::jsonb,
  'A', 'Article 263 authorizes the President to establish an Inter-State Council for resolving disputes between States.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Inter-State_Council', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q807', 8, 7, 'expert',
  'Mathematics', 'Who formulated the Four Color Theorem, proved with computer assistance in 1976 by Appel and Haken?', '{"A":"Francis Guthrie","B":"Leonhard Euler","C":"David Hilbert","D":"Carl Friedrich Gauss"}'::jsonb,
  'A', 'Francis Guthrie first posed the Four Color Conjecture in 1852 while coloring a map of the counties of England.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Four_color_theorem', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q901', 9, 1, 'very_easy',
  'Geography', 'Which Indian city is popularly known as the ''Pink City''?', '{"A":"Udaipur","B":"Jaipur","C":"Jodhpur","D":"Jaisalmer"}'::jsonb,
  'B', 'Jaipur was painted terracotta pink in 1876 under Maharaja Ram Singh to welcome the Prince of Wales.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Jaipur', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q902', 9, 2, 'easy',
  'Indian History', 'Who gave the famous slogan ''Give me blood and I will give you freedom''?', '{"A":"Bhagat Singh","B":"Subhas Chandra Bose","C":"Chandrashekhar Azad","D":"Lala Lajpat Rai"}'::jsonb,
  'B', 'Netaji Subhas Chandra Bose gave this inspiring call to soldiers of the Indian National Army in Burma in 1944.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Subhas_Chandra_Bose', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET09_Q3', 9, 3, 'moderate',
  'Cricket & Indian Sports', 'Identify this record-breaking Indian cricket star shown in the photograph:', '{"A":"KL Rahul","B":"Shikhar Dhawan","C":"Virat Kohli","D":"Hardik Pandya"}'::jsonb,
  'C', 'Virat Kohli holds the world record for the most centuries in One Day Internationals (50 ODI centuries), surpassing Sachin Tendulkar.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_09.jpg',
  '/assets/questions/images/full/pers_full_09.jpg', 'Virat Kohli • Cricket & Indian Sports', 'Prime Minister''s Office, Government of India • GODL-India • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q904', 9, 4, 'medium',
  'Sports', 'Which country hosted the first Asian Games in 1951?', '{"A":"Japan","B":"India","C":"Philippines","D":"China"}'::jsonb,
  'B', 'The first Asian Games were held in New Delhi, India from March 4 to 11, 1951.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/1951_Asian_Games', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET09_Q5', 9, 5, 'hard',
  'Indian Music & Cinema', 'Which Oscar and Golden Globe-winning high-tempo Telugu folk track composed by M.M. Keeravani features this unmistakable rhythm and brass hook?', '{"A":"Naatu Naatu (RRR)","B":"Dosti (RRR)","C":"Saami Saami","D":"Oo Antava Mawa"}'::jsonb,
  'A', '''Naatu Naatu'' composed by M.M. Keeravani for S.S. Rajamouli''s ''RRR'' (2022) made history as the first Indian film song to win the Academy Award.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_09.mp3', 'Naatu Naatu (RRR (2022))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (naatu-naatu-pagal-world.com.se) • Authorized Cultural Archive',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q906', 9, 6, 'very_difficult',
  'World History', 'Who was the British Prime Minister at the outbreak of the Second World War in September 1939?', '{"A":"Winston Churchill","B":"Neville Chamberlain","C":"Clement Attlee","D":"Stanley Baldwin"}'::jsonb,
  'B', 'Neville Chamberlain announced the declaration of war against Germany on September 3, 1939.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Neville_Chamberlain', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q907', 9, 7, 'expert',
  'Indian History', 'Which king of Kashmir wrote the historical treatise ''Rajatarangini'' in the 12th century?', '{"A":"Lalitaditya Muktapida","B":"Kalhana","C":"Zain-ul-Abidin","D":"Didda"}'::jsonb,
  'B', 'Kashmiri scholar Kalhana composed Rajatarangini (River of Kings) in Sanskrit verse during 1148-1149 CE.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Rajatarangini', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1001', 10, 1, 'very_easy',
  'General Science', 'Which gas do plants primarily absorb during the process of photosynthesis?', '{"A":"Oxygen","B":"Carbon Dioxide","C":"Nitrogen","D":"Hydrogen"}'::jsonb,
  'B', 'Plants utilize carbon dioxide and water in the presence of sunlight to produce glucose and oxygen.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Photosynthesis', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1002', 10, 2, 'easy',
  'Indian Culture', 'Which Indian classical dance form is historically associated with the temples of Tamil Nadu?', '{"A":"Kathak","B":"Bharatanatyam","C":"Kuchipudi","D":"Manipuri"}'::jsonb,
  'B', 'Bharatanatyam is one of the oldest classical dance traditions in India, nurtured in the temples of Tamil Nadu.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Bharatanatyam', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET10_Q3', 10, 3, 'moderate',
  'Indian Sports', 'Identify this two-time Olympic medalist Indian badminton champion shown in the photograph:', '{"A":"Saina Nehwal","B":"P.V. Sindhu","C":"Ashwini Ponnappa","D":"Jwala Gutta"}'::jsonb,
  'B', 'P.V. Sindhu is the first Indian woman to win two Olympic medals (Silver in Rio 2016, Bronze in Tokyo 2020) and became World Champion in 2019.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/full/pers_full_10.jpg',
  '/assets/questions/images/full/pers_full_10.jpg', 'P.V. Sindhu • Indian Sports', 'NAC Jewellers • CC BY 3.0 • Wikimedia Commons',
  'https://commons.wikimedia.org', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1004', 10, 4, 'medium',
  'Indian History', 'In which year did the Battle of Plassey take place, establishing British East India Company rule in Bengal?', '{"A":"1757","B":"1764","C":"1773","D":"1784"}'::jsonb,
  'A', 'The Battle of Plassey was fought on June 23, 1757, where Robert Clive defeated Siraj-ud-Daulah.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Battle_of_Plassey', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET10_Q5', 10, 5, 'hard',
  'Indian Music & Cinema', 'Identify the viral 2011 Tanglish song composed by Anirudh Ravichander heard here with acoustic guitar strumming and nadaswaram intro:', '{"A":"Why This Kolaveri Di (Film: 3)","B":"Vaathi Coming","C":"Rowdy Baby","D":"Arabic Kuthu"}'::jsonb,
  'A', '''Why This Kolaveri Di'' was composed by 21-year-old debutant Anirudh Ravichander and sung by Dhanush, becoming a global YouTube sensation.', 'audio',
  'indian_song', '/assets/questions/audio/song/song_clue_10.mp3', 'Why This Kolaveri Di (3 (2011))',
  2, 'Instrumental & Vocal Theme Excerpt', NULL,
  NULL, NULL, 'Internet Archive (why-this-kolaveri-di-the-soup-of-love-128kbps) • Authorized Cultural Archive',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1006', 10, 6, 'very_difficult',
  'Indian Constitution', 'Which Article of the Constitution of India provides for the appointment of a Comptroller and Auditor General (CAG)?', '{"A":"Article 76","B":"Article 148","C":"Article 280","D":"Article 324"}'::jsonb,
  'B', 'Article 148 mandates the office of the Comptroller and Auditor General of India, appointed by the President.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Comptroller_and_Auditor_General_of_India', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1007', 10, 7, 'expert',
  'World History', 'The ancient library of Ashurbanipal, famous for clay tablets including the Epic of Gilgamesh, was discovered in which ancient city?', '{"A":"Babylon","B":"Nineveh","C":"Persepolis","D":"Ur"}'::jsonb,
  'B', 'The royal library of King Ashurbanipal was uncovered in the ruins of Nineveh (near modern Mosul, Iraq) in the 1850s.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Library_of_Ashurbanipal', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1101', 11, 1, 'very_easy',
  'Geography', 'What is the capital city of Australia?', '{"A":"Sydney","B":"Canberra","C":"Melbourne","D":"Brisbane"}'::jsonb,
  'B', 'Canberra was chosen as the capital of Australia in 1908 as a compromise between Sydney and Melbourne.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Canberra', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1102', 11, 2, 'easy',
  'Sports', 'With which sport was the legendary Indian sports personality Major Dhyan Chand associated?', '{"A":"Cricket","B":"Field Hockey","C":"Football","D":"Shooting"}'::jsonb,
  'B', 'Major Dhyan Chand was a legendary field hockey forward who led India to three Olympic gold medals (1928, 1932, 1936).', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Dhyan_Chand', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET11_Q3', 11, 3, 'moderate',
  'Indian Heritage & Architecture', 'Identify this 8th-century architectural marvel in Rajasthan featuring 3,500 narrow steps arranged in perfect symmetry over 13 stories:', '{"A":"Chand Baori","B":"Rani ki Vav","C":"Agrasen ki Baoli","D":"Adalaj Stepwell"}'::jsonb,
  'A', 'Chand Baori in Abhaneri, Rajasthan is one of the deepest and largest stepwells in the world, built by King Chanda in the 8th–9th century.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_11.jpg',
  '/assets/questions/images/places/place_11.jpg', 'Chand Baori Stepwell • Abhaneri, Rajasthan', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:Chand_Baori_perspective_panorama_(July_2022).jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1104', 11, 4, 'medium',
  'General Science', 'What is the powerhouse of the eukaryotic cell responsible for ATP generation?', '{"A":"Ribosome","B":"Mitochondrion","C":"Golgi apparatus","D":"Endoplasmic reticulum"}'::jsonb,
  'B', 'Mitochondria produce the cellular chemical energy adenosine triphosphate (ATP) through oxidative phosphorylation.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Mitochondrion', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET11_Q5', 11, 5, 'hard',
  'Stand-Up Comedy & Satire', 'Listen to this witty rustic stand-up monologue in Hindi. Which celebrated Indian Hasya Kavi renowned for his deadpan humor is delivering this?', '{"A":"Surendra Sharma","B":"Ashok Chakradhar","C":"Hariom Panwar","D":"Kumar Vishwas"}'::jsonb,
  'A', 'Padma Shri Surendra Sharma is famous for his deadpan Marwari style and trademark ''Do Chaar Pantiya'' comedy about husband-wife dialogues.', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_01.mp3', 'Surendra Sharma Hasya Kavi live standup satire excerpt.',
  2, 'Live Hasya Kavi Comic Recital', NULL,
  NULL, NULL, 'Internet Archive Cultural Satire Collection • Public Cultural Broadcast',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1106', 11, 6, 'very_difficult',
  'Literature', 'Which Indian author wrote the 1997 Booker Prize-winning novel ''The God of Small Things''?', '{"A":"Kiran Desai","B":"Arundhati Roy","C":"Jhumpa Lahiri","D":"Anita Desai"}'::jsonb,
  'B', 'Arundhati Roy won the Booker Prize in 1997 for her debut novel set in the village of Ayemenem, Kerala.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/The_God_of_Small_Things', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1107', 11, 7, 'expert',
  'Famous Personalities', 'Who developed the Saha Ionization Equation in astrophysics in 1920?', '{"A":"Meghnad Saha","B":"Homi Bhabha","C":"Vikram Sarabhai","D":"Shanti Swaroop Bhatnagar"}'::jsonb,
  'A', 'Indian astrophysicist Meghnad Saha formulated the equation relating chemical ionization state in stars to temperature and pressure.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Saha_ionization_equation', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1201', 12, 1, 'very_easy',
  'Indian History', 'On which date is Republic Day celebrated in India every year?', '{"A":"15th August","B":"26th January","C":"2nd October","D":"14th November"}'::jsonb,
  'B', 'Republic Day marks the date on which the Constitution of India came into effect on 26 January 1950.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Republic_Day_(India)', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1202', 12, 2, 'easy',
  'General Science', 'Which chemical element has the symbol ''Fe'' derived from its Latin name Ferrum?', '{"A":"Fluorine","B":"Iron","C":"Francium","D":"Lead"}'::jsonb,
  'B', 'Iron''s symbol Fe comes from the Latin word ''ferrum''.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Iron', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET12_Q3', 12, 3, 'moderate',
  'Indian Heritage & Sculpture', 'Known for its colossal ancient rock-carved reliefs of Lord Shiva dating back to the 7th–9th centuries, identify this historic pilgrimage site in Tripura:', '{"A":"Elephanta Caves","B":"Unakoti","C":"Badami Caves","D":"Udayagiri Caves"}'::jsonb,
  'B', 'Unakoti in Tripura, meaning ''one less than a crore'', features massive bas-relief rock carvings of Shiva and other deities in the Raghunandan hills.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_12.jpg',
  '/assets/questions/images/places/place_12.jpg', 'Unakoti Rock Reliefs • Kailashahar, Tripura', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:Unakoti_3.jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1204', 12, 4, 'medium',
  'Technology', 'In computer programming, what does the ''SQL'' acronym stand for?', '{"A":"Standard Query Link","B":"Structured Query Language","C":"System Queue Logic","D":"Serial Query List"}'::jsonb,
  'B', 'SQL stands for Structured Query Language, designed for managing data held in relational database management systems.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/SQL', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET12_Q5', 12, 5, 'hard',
  'Classic Comic Radio & Banter', 'Listen to this cheerful, goofy comic dialogue banter. Which versatile legend of Indian cinema is famous for this eccentric vocal humor?', '{"A":"Kishore Kumar","B":"Johnny Walker","C":"Mehmood","D":"Utpal Dutt"}'::jsonb,
  'A', 'Kishore Kumar was iconic not just as a singer, but as an unmatched comic actor known for improvisational yodels, giggles, and spontaneous banter.', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_02.mp3', 'Kishore Kumar comic dialogue banter and comedic laugh.',
  2, 'Classic Comic Banter & Yodel', NULL,
  NULL, NULL, 'Broadcast Archive Archive.org • Historical Radio Archive',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1206', 12, 6, 'very_difficult',
  'World History', 'Which Chinese philosopher wrote the classic military strategy treatise ''The Art of War''?', '{"A":"Confucius","B":"Sun Tzu","C":"Laozi","D":"Han Feizi"}'::jsonb,
  'B', 'Sun Tzu, an ancient Chinese general and strategist, is credited with authoring ''The Art of War''.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/The_Art_of_War', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1207', 12, 7, 'expert',
  'Indian Constitution', 'Which Constitutional Amendment Act granted Constitutional status to the National Commission for Backward Classes (NCBC)?', '{"A":"101st Amendment Act","B":"102nd Amendment Act","C":"103rd Amendment Act","D":"104th Amendment Act"}'::jsonb,
  'B', 'The 102nd Constitutional Amendment Act of 2018 inserted Article 338B, giving constitutional status to the NCBC.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/One_Hundred_and_Second_Amendment_of_the_Constitution_of_India', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1301', 13, 1, 'very_easy',
  'Indian Culture', 'Which Indian musical string instrument was popularized internationally by Pandit Ravi Shankar?', '{"A":"Sarod","B":"Sitar","C":"Veena","D":"Santoor"}'::jsonb,
  'B', 'Pandit Ravi Shankar was a world-renowned virtuoso of the sitar.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Ravi_Shankar', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1302', 13, 2, 'easy',
  'Geography', 'Which Indian union territory comprises an archipelago of 36 coral islands in the Arabian Sea?', '{"A":"Andaman and Nicobar Islands","B":"Lakshadweep","C":"Daman and Diu","D":"Puducherry"}'::jsonb,
  'B', 'Lakshadweep is an archipelago of 36 coral islands covering 32 square kilometers in the Arabian Sea.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Lakshadweep', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET13_Q3', 13, 3, 'moderate',
  'Indian Geography & Landscapes', 'Recognized as the world''s largest inhabited river island situated on the Brahmaputra River, identify this unique cultural hub in Assam:', '{"A":"Majuli","B":"Divar Island","C":"Munroe Island","D":"St. Mary''s Islands"}'::jsonb,
  'A', 'Majuli in Assam is the world largest inhabited river island, formed by the Brahmaputra and Subansiri rivers, and is the hub of Neo-Vaishnavite culture.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_13.jpg',
  '/assets/questions/images/places/place_13.jpg', 'Majuli River Island • Brahmaputra River, Assam', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:Doriya_River_of_Majuli.jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1304', 13, 4, 'medium',
  'General Science', 'Which atmospheric layer contains the ozone layer that protects Earth from harmful UV rays?', '{"A":"Troposphere","B":"Stratosphere","C":"Mesosphere","D":"Thermosphere"}'::jsonb,
  'B', 'The ozone layer is primarily found in the lower portion of the stratosphere, roughly 15 to 35 km above Earth.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Ozone_layer', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET13_Q5', 13, 5, 'hard',
  'Classic Bollywood Comedy Duels', 'Listen to this high-octane musical comedy argument between two classical gurus. Which legendary comedic actor plays Master Pillai here?', '{"A":"Mehmood","B":"Kishore Kumar","C":"Mukri","D":"Om Prakash"}'::jsonb,
  'A', 'Mehmood delivered an iconic comedic performance as Master Pillai in the musical duel ''Ek Chatur Naar'' in Padosan (1968).', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_03.mp3', 'Mehmood & Kishore Kumar comic vocal duel excerpt.',
  2, 'Classic Musical Comic Banter', NULL,
  NULL, NULL, 'Padosan Historical Recording • Internet Archive',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1306', 13, 6, 'very_difficult',
  'Literature', 'Which ancient Greek epic poem attributed to Homer recounts the wrath of Achilles during the siege of Troy?', '{"A":"The Odyssey","B":"The Iliad","C":"The Aeneid","D":"The Theogony"}'::jsonb,
  'B', 'The Iliad is set during the final weeks of the Trojan War and centers on the anger and heroism of Achilles.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Iliad', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1307', 13, 7, 'expert',
  'Indian Constitution', 'Who was appointed the Constitutional Advisor to the Constituent Assembly of India in 1946?', '{"A":"Sir B.N. Rau","B":"K.M. Munshi","C":"Alladi Krishnaswamy Iyer","D":"N. Gopalaswami Ayyangar"}'::jsonb,
  'A', 'Sir Benegal Narsing Rau (B.N. Rau) prepared the initial general draft of the Indian Constitution in 1947.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/B._N._Rau', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1401', 14, 1, 'very_easy',
  'Sports', 'In which year did India win its first Cricket World Cup under Kapil Dev?', '{"A":"1975","B":"1979","C":"1983","D":"1987"}'::jsonb,
  'C', 'India defeated the two-time champion West Indies at Lord''s on June 25, 1983 to win the Prudential World Cup.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/1983_Cricket_World_Cup', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1402', 14, 2, 'easy',
  'General Science', 'Which instrument is used to measure atmospheric pressure?', '{"A":"Thermometer","B":"Barometer","C":"Hygrometer","D":"Anemometer"}'::jsonb,
  'B', 'A barometer measures atmospheric pressure, invented by Evangelista Torricelli in 1643.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Barometer', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET14_Q3', 14, 3, 'moderate',
  'Indian Heritage & Architecture', 'Identify this 16th-century Vijayanagara temple in Andhra Pradesh renowned for its monolithic Nandi and miraculous hanging pillar that does not touch the ground:', '{"A":"Lepakshi Veerabhadra Temple","B":"Simhachalam Temple","C":"Yaganti Temple","D":"Srikalahasti Temple"}'::jsonb,
  'A', 'The Veerabhadra Temple in Lepakshi, Andhra Pradesh is celebrated for its hanging pillar, intricate murals, and the colossal monolithic Lepakshi Nandi.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_14.jpg',
  '/assets/questions/images/places/place_14.jpg', 'Veerabhadra Temple • Lepakshi, Andhra Pradesh', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:Front_side_of_Veerabhadra_Temple,_Lepakshi.jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1404', 14, 4, 'medium',
  'Indian History', 'Which Maratha ruler was formally crowned as Chhatrapati at Raigad fort in 1674?', '{"A":"Sambhaji","B":"Shivaji","C":"Shahaji","D":"Baji Rao I"}'::jsonb,
  'B', 'Chhatrapati Shivaji Maharaj was crowned in a lavish coronation ceremony at Raigad on June 6, 1674.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Shivaji', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET14_Q5', 14, 5, 'hard',
  'Slapstick Sound Effects', 'Listen to this iconic spring sound! In classic television slapstick comedy, this sound effect universally signifies:', '{"A":"A character bouncing off an elastic trampoline or mattress","B":"A door slowly creaking shut","C":"Thunder rumbling in the mountains","D":"A clock ticking midnight"}'::jsonb,
  'A', 'The cartoon ''boing'' spring sound is the universal staple of slapstick comedy, indicating bouncy physical mishaps.', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_04.mp3', 'Classic slapstick physical comedy boing spring sound.',
  2, 'Slapstick Sound Effect', NULL,
  NULL, NULL, 'Wikimedia Commons • CC BY-SA 3.0',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1406', 14, 6, 'very_difficult',
  'World History', 'Which Russian Tsar founded the city of Saint Petersburg as Russia''s ''Window to Europe'' in 1703?', '{"A":"Ivan the Terrible","B":"Peter the Great","C":"Nicholas II","D":"Alexander I"}'::jsonb,
  'B', 'Peter the Great founded Saint Petersburg on May 27, 1703 after conquering the territory from Sweden.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Peter_the_Great', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1407', 14, 7, 'expert',
  'Mathematics', 'Which unsolved Millennium Prize Problem asks whether every non-trivial zero of the Riemann zeta function has real part 1/2?', '{"A":"Poincare Conjecture","B":"Riemann Hypothesis","C":"Birch and Swinnerton-Dyer Conjecture","D":"Hodge Conjecture"}'::jsonb,
  'B', 'The Riemann Hypothesis, conjectured by Bernhard Riemann in 1859, remains one of the deepest open problems in mathematics.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Riemann_hypothesis', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1501', 15, 1, 'very_easy',
  'Indian History', 'Who was the first President of the Republic of India?', '{"A":"Dr. S. Radhakrishnan","B":"Dr. Rajendra Prasad","C":"Dr. Zakir Husain","D":"V.V. Giri"}'::jsonb,
  'B', 'Dr. Rajendra Prasad served as the first President of India from 1950 to 1962.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Rajendra_Prasad', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1502', 15, 2, 'easy',
  'General Science', 'Which gas is primarily filled in electric filament light bulbs to prevent oxidation of the tungsten filament?', '{"A":"Oxygen","B":"Argon","C":"Chlorine","D":"Hydrogen"}'::jsonb,
  'B', 'An inert gas like argon (often mixed with nitrogen) is filled inside incandescent bulbs to prevent evaporation of the tungsten filament.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Incandescent_light_bulb', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET15_Q3', 15, 3, 'moderate',
  'Indian Geography & Wildlife', 'Famous for its unique floating circular biomass islands known as ''phumdis'' and the endangered Sangai deer, identify this freshwater lake in Manipur:', '{"A":"Loktak Lake","B":"Chilika Lake","C":"Wular Lake","D":"Vembanad Lake"}'::jsonb,
  'A', 'Loktak Lake in Manipur is the largest freshwater lake in Northeast India, home to Keibul Lamjao, the world''s only floating national park.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_15.jpg',
  '/assets/questions/images/places/place_15.jpg', 'Loktak Lake & Floating Phumdis • Moirang, Manipur', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:The_Loktak_Lake.jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1504', 15, 4, 'medium',
  'Indian Constitution', 'The concept of ''Directive Principles of State Policy'' (DPSP) in the Indian Constitution was borrowed from which country?', '{"A":"United States","B":"Ireland","C":"Australia","D":"Canada"}'::jsonb,
  'B', 'The framers of the Indian Constitution adopted Directive Principles from the Constitution of Ireland (1937).', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Directive_Principles', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET15_Q5', 15, 5, 'hard',
  'Comedy Foley Effects', 'Listen to this explosive comedic moment! Which involuntary human sound effect just humorously blew away the scene?', '{"A":"A theatrical explosive sneeze","B":"A balloon popping","C":"A tire blowing out","D":"A bottle cork bursting"}'::jsonb,
  'A', 'An exaggerated theatrical sneeze, universally used in comedy sketches to blow off disguises or disrupt formal quiet ceremonies.', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_05.mp3', 'Comedic theatrical sneeze sound effect.',
  2, 'Exaggerated Human Foley Effect', NULL,
  NULL, NULL, 'Wikimedia Commons • CC0 Public Domain',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1506', 15, 6, 'very_difficult',
  'Cinema & Arts', 'Who was the first Indian to win an Academy Award (Oscar), for Best Costume Design in 1983?', '{"A":"Satyajit Ray","B":"Bhanu Athaiya","C":"A.R. Rahman","D":"Resul Pookutty"}'::jsonb,
  'B', 'Bhanu Athaiya won the Oscar for Costume Design for Richard Attenborough''s biographical film ''Gandhi'' in 1983.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Bhanu_Athaiya', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1507', 15, 7, 'expert',
  'Famous Personalities', 'Which Indian scientist founded the Physical Research Laboratory (PRL) in Ahmedabad in 1947?', '{"A":"Homi J. Bhabha","B":"Vikram Sarabhai","C":"Satish Dhawan","D":"A.P.J. Abdul Kalam"}'::jsonb,
  'B', 'Dr. Vikram Sarabhai, widely regarded as the father of the Indian space program, founded PRL on November 11, 1947.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Vikram_Sarabhai', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1601', 16, 1, 'very_easy',
  'Sports', 'How many rings are interlocked in the official Olympic Games symbol?', '{"A":"4","B":"5","C":"6","D":"7"}'::jsonb,
  'B', 'The Olympic symbol consists of five interlaced rings representing the five continents.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Olympic_symbols', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1602', 16, 2, 'easy',
  'Technology', 'Who founded Microsoft Corporation alongside Bill Gates in 1975?', '{"A":"Steve Ballmer","B":"Paul Allen","C":"Larry Ellison","D":"Michael Dell"}'::jsonb,
  'B', 'Bill Gates and childhood friend Paul Allen founded Microsoft on April 4, 1975.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Microsoft', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET16_Q3', 16, 3, 'moderate',
  'Indian Prehistory & Archaeology', 'Identify this UNESCO World Heritage site in Madhya Pradesh containing over 750 prehistoric rock shelters spanning the Paleolithic to Mesolithic eras:', '{"A":"Bhimbetka","B":"Edakkal Caves","C":"Jogimara Caves","D":"Belum Caves"}'::jsonb,
  'A', 'Bhimbetka Rock Shelters in Raisen, Madhya Pradesh preserve some of the earliest traces of human life on the Indian subcontinent, with paintings dating back 30,000 years.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_16.jpg',
  '/assets/questions/images/places/place_16.jpg', 'Prehistoric Rock Shelters • Bhimbetka, Madhya Pradesh', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:Rock_Shelter_8,_Bhimbetka_02.jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1604', 16, 4, 'medium',
  'General Science', 'What is the hardest naturally occurring mineral on Mohs hardness scale?', '{"A":"Quartz","B":"Corundum","C":"Diamond","D":"Topaz"}'::jsonb,
  'C', 'Diamond defines the maximum hardness value of 10 on Mohs scale of mineral hardness.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Mohs_scale_of_mineral_hardness', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET16_Q5', 16, 5, 'hard',
  'Animation & Prank Sounds', 'Listen to this mischievous high-pitched giggle. Which comedy archetype does this infectious laugh depict?', '{"A":"Mischievous cartoon prankster","B":"Solemn newsreader","C":"Military drill instructor","D":"Opera soprano singer"}'::jsonb,
  'A', 'This playful, high-spirited cartoon giggle is the quintessential sound of animated pranksters and comic mischief-makers.', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_06.mp3', 'Mischievous cartoon prankster chuckles and giggles.',
  2, 'Cartoon Vocalization', NULL,
  NULL, NULL, 'Wikimedia Commons • Public Domain',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1606', 16, 6, 'very_difficult',
  'Geography', 'Which country has the greatest number of natural lakes in the world, over 60% of the world''s total?', '{"A":"United States","B":"Russia","C":"Canada","D":"Finland"}'::jsonb,
  'C', 'Canada contains approximately 879,000 lakes, more than all other countries combined.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/List_of_lakes_of_Canada', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1607', 16, 7, 'expert',
  'World History', 'The ancient Persian Royal Road, running over 2,700 km from Susa to Sardis, was built under which Achaemenid king?', '{"A":"Cyrus the Great","B":"Darius the Great","C":"Xerxes I","D":"Cambyses II"}'::jsonb,
  'B', 'Darius I (Darius the Great) commissioned the Royal Road in the 5th century BCE to facilitate imperial communication.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Royal_Road', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1701', 17, 1, 'very_easy',
  'General Science', 'Which component of red blood cells binds and transports oxygen throughout the human body?', '{"A":"Insulin","B":"Hemoglobin","C":"Platelet","D":"Plasma"}'::jsonb,
  'B', 'Hemoglobin is an iron-containing metalloprotein in red blood cells that carries oxygen from the lungs to the tissues.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Hemoglobin', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1702', 17, 2, 'easy',
  'Indian History', 'In which year did India launch its historic First War of Independence, also known as the Sepoy Mutiny?', '{"A":"1847","B":"1857","C":"1885","D":"1905"}'::jsonb,
  'B', 'The rebellion began on May 10, 1857 in Meerut, marking a major uprising against the British East India Company.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Indian_Rebellion_of_1857', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET17_Q3', 17, 3, 'moderate',
  'Geological Wonders of India', 'Formed around 52,000 years ago by a high-velocity extraterrestrial meteorite impact on basalt rock, identify this unique saline lake in Maharashtra:', '{"A":"Lonar Crater Lake","B":"Sambhar Lake","C":"Pangong Tso","D":"Tso Moriri"}'::jsonb,
  'A', 'Lonar Lake in Buldhana, Maharashtra is a National Geo-heritage Monument and one of the only known hypervelocity impact craters in basalt rock on Earth.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_17.jpg',
  '/assets/questions/images/places/place_17.jpg', 'Meteorite Impact Crater Lake • Lonar, Maharashtra', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:Lonar_Crater,_Panorama.jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1704', 17, 4, 'medium',
  'Indian Constitution', 'What is the minimum age required for a citizen to be eligible for election as the President of India?', '{"A":"25 years","B":"30 years","C":"35 years","D":"40 years"}'::jsonb,
  'C', 'Under Article 58(1)(b) of the Constitution, a person must have completed the age of 35 years to be eligible for President.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/President_of_India', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET17_Q5', 17, 5, 'hard',
  'Game Show Soundtracks', 'Listen to this joyous crowd cheer and hurray. What comedy game-show milestone does this sound celebrate?', '{"A":"A hilarious surprise victory","B":"A tragic loss of all points","C":"A boring commercial pause","D":"Reading rules from a handbook"}'::jsonb,
  'A', 'A cheerful, spontaneous crowd burst shouting ''Hurray!'' accompanied by applause to celebrate a humorous win.', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_07.mp3', 'Celebratory game-show crowd hurray and applause.',
  2, 'Audience Celebration Cheer', NULL,
  NULL, NULL, 'Wikimedia Commons • Public Domain',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1706', 17, 6, 'very_difficult',
  'Sports', 'Who was the first track and field athlete to win Olympic gold medals in the 100m and 200m at three consecutive Olympic Games?', '{"A":"Carl Lewis","B":"Usain Bolt","C":"Jesse Owens","D":"Michael Johnson"}'::jsonb,
  'B', 'Jamaican sprinter Usain Bolt achieved the historic sprint double at Beijing 2008, London 2012, and Rio 2016.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Usain_Bolt', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1707', 17, 7, 'expert',
  'World History', 'Which Sumerian king of Uruk in southern Mesopotamia is remembered for the oldest surviving epic poem?', '{"A":"Sargon of Akkad","B":"Gilgamesh","C":"Hammurabi","D":"Ur-Nammu"}'::jsonb,
  'B', 'Gilgamesh was a historical king of the Sumerian city-state of Uruk who became the hero of the Epic of Gilgamesh.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Gilgamesh', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1801', 18, 1, 'very_easy',
  'Technology', 'What does the ''www'' prefix in a website address stand for?', '{"A":"World Wide Web","B":"Wide World Website","C":"Web World Wide","D":"Wireless Wide Web"}'::jsonb,
  'A', 'www stands for the World Wide Web, the global interconnected information system accessed via the Internet.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/World_Wide_Web', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1802', 18, 2, 'easy',
  'Geography', 'Which is the largest state in India by total geographical area?', '{"A":"Madhya Pradesh","B":"Rajasthan","C":"Maharashtra","D":"Uttar Pradesh"}'::jsonb,
  'B', 'Rajasthan covers 342,239 square kilometers, making it the largest Indian state by land area.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Rajasthan', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET18_Q3', 18, 3, 'moderate',
  'Indian Landscapes & Canyons', 'Often dubbed the ''Grand Canyon of India'', this dramatic gorge carved through the Erramala hills by the Pennar River is located at:', '{"A":"Gandikota","B":"Bhedaghat","C":"Araku Valley","D":"Chitrakote"}'::jsonb,
  'A', 'Gandikota in Kadapa, Andhra Pradesh features a breathtaking gorge sculpted by the River Pennar alongside the historic 13th-century Gandikota Fort.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_18.jpg',
  '/assets/questions/images/places/place_18.jpg', 'Grand Canyon of India • Gandikota, Andhra Pradesh', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:Indian_Grand_Canyon_Sudhakar_Bichali.jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1804', 18, 4, 'medium',
  'General Science', 'Which type of mirror is commonly used by dentists to view magnified images of teeth?', '{"A":"Convex mirror","B":"Concave mirror","C":"Plane mirror","D":"Cylindrical mirror"}'::jsonb,
  'B', 'A concave mirror produces an erect, virtual, and magnified image when an object is held close to the mirror.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Curved_mirror', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET18_Q5', 18, 5, 'hard',
  'Melodrama & Parody Reactions', 'Listen to this dramatic voice reaction. Which classic soap-opera over-the-top comic reaction is being exaggerated here?', '{"A":"Dramatic comic gasp of sudden shock","B":"Bored indifference","C":"Calm meditation breathing","D":"Sleepy yawn"}'::jsonb,
  'A', 'The exaggerated sharp intake of breath (dramatic gasp) is a classic comedic parody of daily soap shock reactions.', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_08.mp3', 'Theatrical exaggerated soap opera comedic gasp.',
  2, 'Over-the-Top Vocal Gasp', NULL,
  NULL, NULL, 'Wikimedia Commons • CC BY-SA 4.0',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1806', 18, 6, 'very_difficult',
  'World History', 'The Code of Hammurabi, one of the earliest deciphered legal codes, originated from which ancient empire?', '{"A":"Egyptian Empire","B":"Babylonian Empire","C":"Hittite Empire","D":"Assyrian Empire"}'::jsonb,
  'B', 'The Code of Hammurabi was promulgated by King Hammurabi of the First Babylonian Dynasty around 1754 BCE.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Code_of_Hammurabi', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1807', 18, 7, 'expert',
  'Indian Culture', 'Which school of ancient Indian philosophy, founded by Kapila, is characterized by a dualistic theory of Purusha and Prakriti?', '{"A":"Nyaya","B":"Samkhya","C":"Vaisheshika","D":"Mimamsa"}'::jsonb,
  'B', 'Samkhya is one of the six orthodox (astika) schools of Hindu philosophy, postulating cosmic dualism between pure consciousness (Purusha) and matter (Prakriti).', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Samkhya', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1901', 19, 1, 'very_easy',
  'Indian Culture', 'In which sacred city does the confluence (Sangam) of the Ganga, Yamuna, and mythical Saraswati take place?', '{"A":"Varanasi","B":"Prayagraj","C":"Haridwar","D":"Rishikesh"}'::jsonb,
  'B', 'Triveni Sangam is located at Prayagraj (formerly Allahabad) in Uttar Pradesh.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Triveni_Sangam', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1902', 19, 2, 'easy',
  'Sports', 'Which country is the birthplace of the martial art Taekwondo?', '{"A":"Japan","B":"South Korea","C":"China","D":"Thailand"}'::jsonb,
  'B', 'Taekwondo was developed in Korea during the 1940s and 1950s by martial artists combining indigenous Korean arts with elements of karate.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Taekwondo', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET19_Q3', 19, 3, 'moderate',
  'Himalayan Monasteries & Heritage', 'Built around a natural limestone cliff cave in the rugged Zanskar valley, identify this 12th-century Tibetan Buddhist cave monastery in Ladakh:', '{"A":"Phugtal Monastery","B":"Hemis Monastery","C":"Diskit Monastery","D":"Thiksey Monastery"}'::jsonb,
  'A', 'Phugtal (Phuktal) Gompa in Ladakh was built around a natural cave in the cliffside overlooking the Lungnak River, founded by Gangsem Sherap Sampo.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_19.jpg',
  '/assets/questions/images/places/place_19.jpg', 'Cliffside Cave Monastery • Phugtal, Zanskar, Ladakh', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:Cave_Buildings_Phuktal_Gompa_Oct22_A7C_04465.jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1904', 19, 4, 'medium',
  'General Science', 'Which property allows insects like water striders to walk on the surface of water?', '{"A":"Viscosity","B":"Surface tension","C":"Capillary action","D":"Buoyancy"}'::jsonb,
  'B', 'Surface tension caused by cohesive hydrogen bonds between water molecules creates a film-like elastic surface.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Surface_tension', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET19_Q5', 19, 5, 'hard',
  'Cartoon Sound Effects', 'Listen to this high-pitched rising steam screech! In animated comedies, what emotion does this sound effect symbolize?', '{"A":"A character getting red-faced angry with steam blowing from their ears","B":"A gentle morning birdsong","C":"A soft breeze across the lake","D":"A quiet lullaby"}'::jsonb,
  'A', 'The boiling teakettle whistle is the universal cartoon sound effect used when a character loses their temper and steam blows out of their ears.', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_09.mp3', 'Rising steam kettle anger whistle sound effect.',
  2, 'Cartoon Metaphor Sound Effect', NULL,
  NULL, NULL, 'Wikimedia Commons • CC BY-SA 3.0',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1906', 19, 6, 'very_difficult',
  'Literature', 'Who was awarded the 2021 Nobel Prize in Literature ''for his uncompromising and compassionate penetration of the effects of colonialism''?', '{"A":"Abdulrazak Gurnah","B":"Kazuo Ishiguro","C":"Louise Gluck","D":"Annie Ernaux"}'::jsonb,
  'A', 'Zanzibar-born British novelist Abdulrazak Gurnah received the 2021 Nobel Prize in Literature.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Abdulrazak_Gurnah', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q1907', 19, 7, 'expert',
  'Indian Constitution', 'Which article of the Indian Constitution declares that laws inconsistent with or in derogation of the Fundamental Rights shall be void?', '{"A":"Article 12","B":"Article 13","C":"Article 14","D":"Article 19"}'::jsonb,
  'B', 'Article 13 provides the constitutional basis for judicial review by declaring laws violating fundamental rights void.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Article_13_of_the_Constitution_of_India', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q2001', 20, 1, 'very_easy',
  'General Science', 'Which primary sense organ is used for audition (hearing) in humans?', '{"A":"Eye","B":"Ear","C":"Nose","D":"Tongue"}'::jsonb,
  'B', 'The human ear detects sound waves and converts them into nerve impulses.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Ear', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q2002', 20, 2, 'easy',
  'Indian History', 'Which Mughal Emperor commissioned the construction of the Taj Mahal in Agra as a mausoleum for his wife Mumtaz Mahal?', '{"A":"Akbar","B":"Shah Jahan","C":"Jahangir","D":"Aurangzeb"}'::jsonb,
  'B', 'Shah Jahan commissioned the Taj Mahal in 1632 in memory of his favorite wife Mumtaz Mahal.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Taj_Mahal', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'VIS_SET20_Q3', 20, 3, 'moderate',
  'Heritage & Folklore of India', 'Known as the cursed ''Ghost Village'' of the Thar Desert, abandoned overnight in 1825 by the Paliwal Brahmins, identify this heritage site near Jaisalmer:', '{"A":"Kuldhara","B":"Bhangarh","C":"Dhanushkodi","D":"Lakhpat"}'::jsonb,
  'A', 'Kuldhara, situated 18 km west of Jaisalmer, Rajasthan, is an abandoned historic village left desolate overnight after villagers fled the tyranny of Salim Singh.', 'visual',
  NULL, NULL, NULL,
  2, NULL, '/assets/questions/images/places/place_20.jpg',
  '/assets/questions/images/places/place_20.jpg', 'Abandoned Ghost Village • Kuldhara, Rajasthan', 'Wikimedia Commons • CC BY-SA 4.0',
  'https://commons.wikimedia.org/wiki/File:Kuldhara,_an_abandoned_village_(30738705327).jpg', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q2004', 20, 4, 'medium',
  'Technology', 'Who is recognized as the inventor of the Java programming language at Sun Microsystems?', '{"A":"Bjarne Stroustrup","B":"James Gosling","C":"Guido van Rossum","D":"Brendan Eich"}'::jsonb,
  'B', 'Canadian computer scientist James Gosling created Java while working at Sun Microsystems in the early 1990s.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/James_Gosling', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'AUD_SET20_Q5', 20, 5, 'hard',
  'Animated Comedy Effects', 'Listen to this rapid cartoon gibberish tantrum. What comedic state of mind is being portrayed?', '{"A":"A comical cartoon temper tantrum and furious mumbling","B":"Delivering a formal parliamentary speech","C":"Reciting ancient Sanskrit shlokas","D":"A relaxed telephone greeting"}'::jsonb,
  'A', 'Comedic cartoon gibberish mumbling used when a character has a harmless breakdown of words during a tantrum.', 'audio',
  'funny_audio', '/assets/questions/audio/funny/funny_clue_10.mp3', 'Animated comedy gibberish tantrum sound effect.',
  2, 'Cartoon Comic Gibberish', NULL,
  NULL, NULL, 'Wikimedia Commons • Public Domain',
  NULL, true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q2006', 20, 6, 'very_difficult',
  'World History', 'Which Byzantine Emperor codified Roman law into the famous ''Corpus Juris Civilis'' in the 6th century?', '{"A":"Constantine the Great","B":"Justinian I","C":"Heraclius","D":"Basil II"}'::jsonb,
  'B', 'Emperor Justinian I directed the compilation of Roman legal jurisprudence from 529 to 534 CE.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Corpus_Juris_Civilis', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;
INSERT INTO questions (
  id, guest_set, question_number, difficulty, category, question, options,
  correct_option, explanation, type, audio_category, audio_file, audio_description,
  replay_limit, clue_style, image_file, image_full_file, image_caption, source_info, source_url, verified
) VALUES (
  'Q2007', 20, 7, 'expert',
  'Famous Personalities', 'Which Indian chemist and industrialist established the Bengal Chemical & Pharmaceutical Works, India''s first pharmaceutical company, in 1901?', '{"A":"Prafulla Chandra Ray","B":"Asima Chatterjee","C":"Shanti Swaroop Bhatnagar","D":"C.N.R. Rao"}'::jsonb,
  'A', 'Acharya Sir Prafulla Chandra Ray founded Bengal Chemicals and is honored as the Father of Indian Chemical Science.', 'regular',
  NULL, NULL, NULL,
  2, NULL, NULL,
  NULL, NULL, NULL,
  'https://en.wikipedia.org/wiki/Prafulla_Chandra_Ray', true
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  image_file = EXCLUDED.image_file,
  image_full_file = EXCLUDED.image_full_file;

-- 30 Fastest Finger First Questions
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF01', 'Arrange these Indian historical monuments from North to South geographically:', '{"A":"Charminar (Hyderabad)","B":"Qutub Minar (Delhi)","C":"Meenakshi Temple (Madurai)","D":"Taj Mahal (Agra)"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'Delhi (28.5°N) -> Agra (27.2°N) -> Hyderabad (17.4°N) -> Madurai (9.9°N)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF02', 'Arrange these Mughal Emperors in chronological order of their reign:', '{"A":"Shah Jahan","B":"Akbar","C":"Babur","D":"Jahangir"}'::jsonb,
  '["C","B","D","A"]'::jsonb, 'Babur (1526-1530) -> Akbar (1556-1605) -> Jahangir (1605-1627) -> Shah Jahan (1628-1658)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF03', 'Arrange these planets of our solar system in order of increasing distance from the Sun:', '{"A":"Mars","B":"Venus","C":"Jupiter","D":"Earth"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'Venus -> Earth -> Mars -> Jupiter', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF04', 'Arrange these Indian Presidents in chronological order of their tenure:', '{"A":"Dr. A.P.J. Abdul Kalam","B":"Dr. Rajendra Prasad","C":"Pratibha Patil","D":"Dr. S. Radhakrishnan"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'Rajendra Prasad (1950) -> Radhakrishnan (1962) -> Abdul Kalam (2002) -> Pratibha Patil (2007)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF05', 'Arrange these units of computer storage in ascending order of size:', '{"A":"Gigabyte (GB)","B":"Kilobyte (KB)","C":"Terabyte (TB)","D":"Megabyte (MB)"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'Kilobyte (10^3) -> Megabyte (10^6) -> Gigabyte (10^9) -> Terabyte (10^12)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF06', 'Arrange these historical Indian events in chronological order from earliest to latest:', '{"A":"Quit India Movement","B":"Jallianwala Bagh Massacre","C":"Dandi March","D":"First War of Independence"}'::jsonb,
  '["D","B","C","A"]'::jsonb, '1857 Revolt -> 1919 Jallianwala Bagh -> 1930 Dandi March -> 1942 Quit India Movement', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF07', 'Arrange these mathematical fractions in ascending order of their numerical value:', '{"A":"1/2","B":"1/8","C":"3/4","D":"1/4"}'::jsonb,
  '["B","D","A","C"]'::jsonb, '1/8 (0.125) -> 1/4 (0.25) -> 1/2 (0.50) -> 3/4 (0.75)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF08', 'Arrange these Indian cities from West to East based on their geographical longitudes:', '{"A":"Kolkata","B":"Mumbai","C":"Varanasi","D":"Ahmedabad"}'::jsonb,
  '["D","B","C","A"]'::jsonb, 'Ahmedabad (72.5°E) -> Mumbai (72.8°E) -> Varanasi (82.9°E) -> Kolkata (88.3°E)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF09', 'Arrange these biological classification ranks from broadest to most specific:', '{"A":"Species","B":"Kingdom","C":"Order","D":"Class"}'::jsonb,
  '["B","D","C","A"]'::jsonb, 'Kingdom -> Class -> Order -> Species', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF10', 'Arrange these cricket formats by standard overs per innings in ascending order:', '{"A":"ODI (One Day International)","B":"The Hundred","C":"T20 International","D":"Hong Kong Sixes (5 overs)"}'::jsonb,
  '["D","B","C","A"]'::jsonb, 'Hong Kong Sixes (5 overs) -> The Hundred (16.4 overs / 100 balls) -> T20 (20 overs) -> ODI (50 overs)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF11', 'Arrange these layers of the Earth''s atmosphere starting from closest to the ground moving outward:', '{"A":"Mesosphere","B":"Troposphere","C":"Thermosphere","D":"Stratosphere"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'Troposphere -> Stratosphere -> Mesosphere -> Thermosphere', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF12', 'Arrange these Indian states in ascending order of their geographical area:', '{"A":"Rajasthan","B":"Goa","C":"Sikkim","D":"Kerala"}'::jsonb,
  '["B","C","D","A"]'::jsonb, 'Goa (3,702 sq km) -> Sikkim (7,096 sq km) -> Kerala (38,863 sq km) -> Rajasthan (342,239 sq km)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF13', 'Arrange these global technology companies by the year of their original founding (earliest first):', '{"A":"Google","B":"Apple","C":"Facebook / Meta","D":"Microsoft"}'::jsonb,
  '["D","B","A","C"]'::jsonb, 'Microsoft (1975) -> Apple (1976) -> Google (1998) -> Facebook (2004)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF14', 'Arrange these Olympic Games host cities in chronological order:', '{"A":"Tokyo","B":"London","C":"Paris","D":"Beijing"}'::jsonb,
  '["D","B","A","C"]'::jsonb, 'Beijing (2008) -> London (2012) -> Tokyo (2020/2021) -> Paris (2024)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF15', 'Arrange these Indian classical musical octaves (Swara) in standard ascending pitch order:', '{"A":"Ga (Gandhara)","B":"Sa (Shadja)","C":"Pa (Panchama)","D":"Re (Rishabha)"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'Sa -> Re -> Ga -> Ma -> Pa -> Dha -> Ni', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF16', 'Arrange these standard paper sizes in ascending order of surface area:', '{"A":"A3","B":"A5","C":"A2","D":"A4"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'A5 (half of A4) -> A4 -> A3 (double A4) -> A2 (four times A4)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF17', 'Arrange these prominent stages in a human butterfly life cycle in chronological order:', '{"A":"Caterpillar (Larva)","B":"Egg","C":"Adult Butterfly","D":"Chrysalis (Pupa)"}'::jsonb,
  '["B","A","D","C"]'::jsonb, 'Egg -> Larva (Caterpillar) -> Pupa (Chrysalis) -> Adult (Imago)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF18', 'Arrange these Indian rivers from North to South based on their source or basin coordinates:', '{"A":"Godavari","B":"Indus","C":"Kaveri (Cauvery)","D":"Narmada"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'Indus (Himalayas) -> Narmada (Central India) -> Godavari (Maharashtra/Telangana) -> Kaveri (Karnataka/Tamil Nadu)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF19', 'Arrange these currency denominations of the Indian Rupee in ascending value:', '{"A":"₹500","B":"₹20","C":"₹200","D":"₹50"}'::jsonb,
  '["B","D","C","A"]'::jsonb, '₹20 -> ₹50 -> ₹200 -> ₹500', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF20', 'Arrange these prominent international treaties in chronological order from earliest to latest:', '{"A":"Treaty of Versailles","B":"Geneva Conventions (Modern)","C":"Treaty of Paris (American Revolution)","D":"Kyoto Protocol"}'::jsonb,
  '["C","A","B","D"]'::jsonb, 'Treaty of Paris (1783) -> Treaty of Versailles (1919) -> Geneva Conventions (1949) -> Kyoto Protocol (1997)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF21', 'Arrange these geometric polygons by the number of sides in ascending order:', '{"A":"Octagon","B":"Pentagon","C":"Triangle","D":"Hexagon"}'::jsonb,
  '["C","B","D","A"]'::jsonb, 'Triangle (3) -> Pentagon (5) -> Hexagon (6) -> Octagon (8)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF22', 'Arrange these historic battles of Indian history in chronological order:', '{"A":"Battle of Haldighati","B":"First Battle of Tarain","C":"Battle of Buxar","D":"Battle of Khanwa"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'Tarain (1191) -> Khanwa (1527) -> Haldighati (1576) -> Buxar (1764)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF23', 'Arrange these speed units from slowest to fastest in terms of km/h equivalent:', '{"A":"100 km/h","B":"Mach 1 (Speed of Sound at sea level)","C":"10 meters per second (36 km/h)","D":"Speed of Light in vacuum"}'::jsonb,
  '["C","A","B","D"]'::jsonb, '36 km/h -> 100 km/h -> Mach 1 (~1,235 km/h) -> Speed of light (~1.08 billion km/h)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF24', 'Arrange these cricket fielding positions from closest to furthest relative to the pitch/batsman:', '{"A":"Long-on (Boundary)","B":"Silly point (Bat-pad)","C":"Deep mid-wicket","D":"Short leg"}'::jsonb,
  '["B","D","C","A"]'::jsonb, 'Silly point (<2m) -> Short leg (2-4m) -> Deep mid-wicket (~50m) -> Long-on boundary (~70m)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF25', 'Arrange these Indian Space Research Organisation (ISRO) missions in order of launch:', '{"A":"Chandrayaan-1","B":"Aryabhata","C":"Chandrayaan-3","D":"Mangalyaan (MOM)"}'::jsonb,
  '["B","A","D","C"]'::jsonb, 'Aryabhata (1975) -> Chandrayaan-1 (2008) -> Mangalyaan (2013) -> Chandrayaan-3 (2023)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF26', 'Arrange these chemical elements in ascending order of their Atomic Number:', '{"A":"Carbon","B":"Hydrogen","C":"Oxygen","D":"Helium"}'::jsonb,
  '["B","D","A","C"]'::jsonb, 'Hydrogen (1) -> Helium (2) -> Carbon (6) -> Oxygen (8)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF27', 'Arrange these standard time units in increasing order of duration:', '{"A":"Fortnight","B":"Decade","C":"Millennium","D":"Leap Year"}'::jsonb,
  '["A","D","B","C"]'::jsonb, 'Fortnight (14 days) -> Leap Year (366 days) -> Decade (10 years) -> Millennium (1000 years)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF28', 'Arrange these oceans of the world by surface area from smallest to largest:', '{"A":"Indian Ocean","B":"Arctic Ocean","C":"Pacific Ocean","D":"Atlantic Ocean"}'::jsonb,
  '["B","A","D","C"]'::jsonb, 'Arctic (14M km²) -> Indian (70M km²) -> Atlantic (85M km²) -> Pacific (168M km²)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF29', 'Arrange these ancient Indian literary and religious texts in chronological order of their compilation:', '{"A":"Manusmriti","B":"Rigveda","C":"Arthashastra","D":"Upanishads (Early Principal)"}'::jsonb,
  '["B","D","C","A"]'::jsonb, 'Rigveda (c. 1500 BCE) -> Early Upanishads (c. 800-500 BCE) -> Arthashastra (c. 300 BCE) -> Manusmriti (c. 200 CE)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
INSERT INTO fff_questions (
  id, question, options, correct_order, explanation, category
) VALUES (
  'FFF30', 'Arrange these temperature states from coldest to hottest in degrees Celsius:', '{"A":"Freezing point of water","B":"Absolute Zero","C":"Human body normal temperature","D":"Boiling point of water"}'::jsonb,
  '["B","A","C","D"]'::jsonb, 'Absolute Zero (-273.15°C) -> Freezing of water (0°C) -> Human body (~37°C) -> Boiling of water (100°C)', 'General'
) ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  options = EXCLUDED.options,
  correct_order = EXCLUDED.correct_order,
  explanation = EXCLUDED.explanation,
  category = EXCLUDED.category;
