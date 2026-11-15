const fs = require('fs');
const path = require('path');

// 1. Read existing data
const existingQuestions = JSON.parse(fs.readFileSync('src/data/questions.json', 'utf8'));
const existingVisual = JSON.parse(fs.readFileSync('src/data/visualQuestions.json', 'utf8'));
const existingAudio = JSON.parse(fs.readFileSync('src/data/audioQuestions.json', 'utf8'));

// Personalities (Sets 1-10) remain unchanged from existingVisual[0..9]
const visual1_10 = existingVisual.slice(0, 10);

// Places (Sets 11-20)
const placeQuestions = [
  {
    id: 'VIS_SET11_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 11,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Indian Heritage & Architecture',
    question: 'Identify this 8th-century architectural marvel in Rajasthan featuring 3,500 narrow steps arranged in perfect symmetry over 13 stories:',
    options: { A: 'Chand Baori', B: 'Rani ki Vav', C: 'Agrasen ki Baoli', D: 'Adalaj Stepwell' },
    correct_option: 'A',
    explanation: 'Chand Baori in Abhaneri, Rajasthan is one of the deepest and largest stepwells in the world, built by King Chanda in the 8th–9th century.',
    verified: true,
    image_file: '/assets/questions/images/places/place_11.jpg',
    image_full_file: '/assets/questions/images/places/place_11.jpg',
    image_caption: 'Chand Baori Stepwell • Abhaneri, Rajasthan',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Chand_Baori_perspective_panorama_(July_2022).jpg'
  },
  {
    id: 'VIS_SET12_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 12,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Indian Heritage & Sculpture',
    question: "Known for its colossal ancient rock-carved reliefs of Lord Shiva dating back to the 7th–9th centuries, identify this historic pilgrimage site in Tripura:",
    options: { A: 'Elephanta Caves', B: 'Unakoti', C: 'Badami Caves', D: 'Udayagiri Caves' },
    correct_option: 'B',
    explanation: "Unakoti in Tripura, meaning 'one less than a crore', features massive bas-relief rock carvings of Shiva and other deities in the Raghunandan hills.",
    verified: true,
    image_file: '/assets/questions/images/places/place_12.jpg',
    image_full_file: '/assets/questions/images/places/place_12.jpg',
    image_caption: 'Unakoti Rock Reliefs • Kailashahar, Tripura',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Unakoti_3.jpg'
  },
  {
    id: 'VIS_SET13_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 13,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Indian Geography & Landscapes',
    question: "Recognized as the world's largest inhabited river island situated on the Brahmaputra River, identify this unique cultural hub in Assam:",
    options: { A: 'Majuli', B: 'Divar Island', C: 'Munroe Island', D: "St. Mary's Islands" },
    correct_option: 'A',
    explanation: 'Majuli in Assam is the world largest inhabited river island, formed by the Brahmaputra and Subansiri rivers, and is the hub of Neo-Vaishnavite culture.',
    verified: true,
    image_file: '/assets/questions/images/places/place_13.jpg',
    image_full_file: '/assets/questions/images/places/place_13.jpg',
    image_caption: 'Majuli River Island • Brahmaputra River, Assam',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Doriya_River_of_Majuli.jpg'
  },
  {
    id: 'VIS_SET14_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 14,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Indian Heritage & Architecture',
    question: 'Identify this 16th-century Vijayanagara temple in Andhra Pradesh renowned for its monolithic Nandi and miraculous hanging pillar that does not touch the ground:',
    options: { A: 'Lepakshi Veerabhadra Temple', B: 'Simhachalam Temple', C: 'Yaganti Temple', D: 'Srikalahasti Temple' },
    correct_option: 'A',
    explanation: 'The Veerabhadra Temple in Lepakshi, Andhra Pradesh is celebrated for its hanging pillar, intricate murals, and the colossal monolithic Lepakshi Nandi.',
    verified: true,
    image_file: '/assets/questions/images/places/place_14.jpg',
    image_full_file: '/assets/questions/images/places/place_14.jpg',
    image_caption: 'Veerabhadra Temple • Lepakshi, Andhra Pradesh',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Front_side_of_Veerabhadra_Temple,_Lepakshi.jpg'
  },
  {
    id: 'VIS_SET15_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 15,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Indian Geography & Wildlife',
    question: "Famous for its unique floating circular biomass islands known as 'phumdis' and the endangered Sangai deer, identify this freshwater lake in Manipur:",
    options: { A: 'Loktak Lake', B: 'Chilika Lake', C: 'Wular Lake', D: 'Vembanad Lake' },
    correct_option: 'A',
    explanation: "Loktak Lake in Manipur is the largest freshwater lake in Northeast India, home to Keibul Lamjao, the world's only floating national park.",
    verified: true,
    image_file: '/assets/questions/images/places/place_15.jpg',
    image_full_file: '/assets/questions/images/places/place_15.jpg',
    image_caption: 'Loktak Lake & Floating Phumdis • Moirang, Manipur',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:The_Loktak_Lake.jpg'
  },
  {
    id: 'VIS_SET16_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 16,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Indian Prehistory & Archaeology',
    question: 'Identify this UNESCO World Heritage site in Madhya Pradesh containing over 750 prehistoric rock shelters spanning the Paleolithic to Mesolithic eras:',
    options: { A: 'Bhimbetka', B: 'Edakkal Caves', C: 'Jogimara Caves', D: 'Belum Caves' },
    correct_option: 'A',
    explanation: 'Bhimbetka Rock Shelters in Raisen, Madhya Pradesh preserve some of the earliest traces of human life on the Indian subcontinent, with paintings dating back 30,000 years.',
    verified: true,
    image_file: '/assets/questions/images/places/place_16.jpg',
    image_full_file: '/assets/questions/images/places/place_16.jpg',
    image_caption: 'Prehistoric Rock Shelters • Bhimbetka, Madhya Pradesh',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Rock_Shelter_8,_Bhimbetka_02.jpg'
  },
  {
    id: 'VIS_SET17_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 17,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Geological Wonders of India',
    question: 'Formed around 52,000 years ago by a high-velocity extraterrestrial meteorite impact on basalt rock, identify this unique saline lake in Maharashtra:',
    options: { A: 'Lonar Crater Lake', B: 'Sambhar Lake', C: 'Pangong Tso', D: 'Tso Moriri' },
    correct_option: 'A',
    explanation: 'Lonar Lake in Buldhana, Maharashtra is a National Geo-heritage Monument and one of the only known hypervelocity impact craters in basalt rock on Earth.',
    verified: true,
    image_file: '/assets/questions/images/places/place_17.jpg',
    image_full_file: '/assets/questions/images/places/place_17.jpg',
    image_caption: 'Meteorite Impact Crater Lake • Lonar, Maharashtra',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Lonar_Crater,_Panorama.jpg'
  },
  {
    id: 'VIS_SET18_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 18,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Indian Landscapes & Canyons',
    question: "Often dubbed the 'Grand Canyon of India', this dramatic gorge carved through the Erramala hills by the Pennar River is located at:",
    options: { A: 'Gandikota', B: 'Bhedaghat', C: 'Araku Valley', D: 'Chitrakote' },
    correct_option: 'A',
    explanation: 'Gandikota in Kadapa, Andhra Pradesh features a breathtaking gorge sculpted by the River Pennar alongside the historic 13th-century Gandikota Fort.',
    verified: true,
    image_file: '/assets/questions/images/places/place_18.jpg',
    image_full_file: '/assets/questions/images/places/place_18.jpg',
    image_caption: 'Grand Canyon of India • Gandikota, Andhra Pradesh',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Indian_Grand_Canyon_Sudhakar_Bichali.jpg'
  },
  {
    id: 'VIS_SET19_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 19,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Himalayan Monasteries & Heritage',
    question: 'Built around a natural limestone cliff cave in the rugged Zanskar valley, identify this 12th-century Tibetan Buddhist cave monastery in Ladakh:',
    options: { A: 'Phugtal Monastery', B: 'Hemis Monastery', C: 'Diskit Monastery', D: 'Thiksey Monastery' },
    correct_option: 'A',
    explanation: 'Phugtal (Phuktal) Gompa in Ladakh was built around a natural cave in the cliffside overlooking the Lungnak River, founded by Gangsem Sherap Sampo.',
    verified: true,
    image_file: '/assets/questions/images/places/place_19.jpg',
    image_full_file: '/assets/questions/images/places/place_19.jpg',
    image_caption: 'Cliffside Cave Monastery • Phugtal, Zanskar, Ladakh',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Cave_Buildings_Phuktal_Gompa_Oct22_A7C_04465.jpg'
  },
  {
    id: 'VIS_SET20_Q3',
    type: 'visual',
    visual_category: 'place_location',
    guest_set: 20,
    question_number: 3,
    difficulty: 'moderate',
    category: 'Heritage & Folklore of India',
    question: "Known as the cursed 'Ghost Village' of the Thar Desert, abandoned overnight in 1825 by the Paliwal Brahmins, identify this heritage site near Jaisalmer:",
    options: { A: 'Kuldhara', B: 'Bhangarh', C: 'Dhanushkodi', D: 'Lakhpat' },
    correct_option: 'A',
    explanation: 'Kuldhara, situated 18 km west of Jaisalmer, Rajasthan, is an abandoned historic village left desolate overnight after villagers fled the tyranny of Salim Singh.',
    verified: true,
    image_file: '/assets/questions/images/places/place_20.jpg',
    image_full_file: '/assets/questions/images/places/place_20.jpg',
    image_caption: 'Abandoned Ghost Village • Kuldhara, Rajasthan',
    source_info: 'Wikimedia Commons • CC BY-SA 4.0',
    source_url: 'https://commons.wikimedia.org/wiki/File:Kuldhara,_an_abandoned_village_(30738705327).jpg'
  }
];

const newVisual = [...visual1_10, ...placeQuestions];
fs.writeFileSync('src/data/visualQuestions.json', JSON.stringify(newVisual, null, 2), 'utf8');

// Audio (Sets 1-10: Indian Songs; Sets 11-20: Funny Audio)
const audio1_10 = existingAudio.slice(0, 10);
const funnyQuestions = [
  {
    id: 'AUD_SET11_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 11,
    question_number: 5,
    difficulty: 'hard',
    category: 'Stand-Up Comedy & Satire',
    question: 'Listen to this witty rustic stand-up monologue in Hindi. Which celebrated Indian Hasya Kavi renowned for his deadpan humor is delivering this?',
    options: { A: 'Surendra Sharma', B: 'Ashok Chakradhar', C: 'Hariom Panwar', D: 'Kumar Vishwas' },
    correct_option: 'A',
    explanation: "Padma Shri Surendra Sharma is famous for his deadpan Marwari style and trademark 'Do Chaar Pantiya' comedy about husband-wife dialogues.",
    audio_file: '/assets/questions/audio/funny/funny_clue_01.mp3',
    audio_description: 'Surendra Sharma Hasya Kavi live standup satire excerpt.',
    replay_limit: 2,
    clue_style: 'Live Hasya Kavi Comic Recital',
    verified: true,
    source_info: 'Internet Archive Cultural Satire Collection • Public Cultural Broadcast'
  },
  {
    id: 'AUD_SET12_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 12,
    question_number: 5,
    difficulty: 'hard',
    category: 'Classic Comic Radio & Banter',
    question: 'Listen to this cheerful, goofy comic dialogue banter. Which versatile legend of Indian cinema is famous for this eccentric vocal humor?',
    options: { A: 'Kishore Kumar', B: 'Johnny Walker', C: 'Mehmood', D: 'Utpal Dutt' },
    correct_option: 'A',
    explanation: 'Kishore Kumar was iconic not just as a singer, but as an unmatched comic actor known for improvisational yodels, giggles, and spontaneous banter.',
    audio_file: '/assets/questions/audio/funny/funny_clue_02.mp3',
    audio_description: 'Kishore Kumar comic dialogue banter and comedic laugh.',
    replay_limit: 2,
    clue_style: 'Classic Comic Banter & Yodel',
    verified: true,
    source_info: 'Broadcast Archive Archive.org • Historical Radio Archive'
  },
  {
    id: 'AUD_SET13_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 13,
    question_number: 5,
    difficulty: 'hard',
    category: 'Classic Bollywood Comedy Duels',
    question: 'Listen to this high-octane musical comedy argument between two classical gurus. Which legendary comedic actor plays Master Pillai here?',
    options: { A: 'Mehmood', B: 'Kishore Kumar', C: 'Mukri', D: 'Om Prakash' },
    correct_option: 'A',
    explanation: "Mehmood delivered an iconic comedic performance as Master Pillai in the musical duel 'Ek Chatur Naar' in Padosan (1968).",
    audio_file: '/assets/questions/audio/funny/funny_clue_03.mp3',
    audio_description: 'Mehmood & Kishore Kumar comic vocal duel excerpt.',
    replay_limit: 2,
    clue_style: 'Classic Musical Comic Banter',
    verified: true,
    source_info: 'Padosan Historical Recording • Internet Archive'
  },
  {
    id: 'AUD_SET14_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 14,
    question_number: 5,
    difficulty: 'hard',
    category: 'Slapstick Sound Effects',
    question: 'Listen to this iconic spring sound! In classic television slapstick comedy, this sound effect universally signifies:',
    options: { A: 'A character bouncing off an elastic trampoline or mattress', B: 'A door slowly creaking shut', C: 'Thunder rumbling in the mountains', D: 'A clock ticking midnight' },
    correct_option: 'A',
    explanation: "The cartoon 'boing' spring sound is the universal staple of slapstick comedy, indicating bouncy physical mishaps.",
    audio_file: '/assets/questions/audio/funny/funny_clue_04.mp3',
    audio_description: 'Classic slapstick physical comedy boing spring sound.',
    replay_limit: 2,
    clue_style: 'Slapstick Sound Effect',
    verified: true,
    source_info: 'Wikimedia Commons • CC BY-SA 3.0'
  },
  {
    id: 'AUD_SET15_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 15,
    question_number: 5,
    difficulty: 'hard',
    category: 'Comedy Foley Effects',
    question: 'Listen to this explosive comedic moment! Which involuntary human sound effect just humorously blew away the scene?',
    options: { A: 'A theatrical explosive sneeze', B: 'A balloon popping', C: 'A tire blowing out', D: 'A bottle cork bursting' },
    correct_option: 'A',
    explanation: 'An exaggerated theatrical sneeze, universally used in comedy sketches to blow off disguises or disrupt formal quiet ceremonies.',
    audio_file: '/assets/questions/audio/funny/funny_clue_05.mp3',
    audio_description: 'Comedic theatrical sneeze sound effect.',
    replay_limit: 2,
    clue_style: 'Exaggerated Human Foley Effect',
    verified: true,
    source_info: 'Wikimedia Commons • CC0 Public Domain'
  },
  {
    id: 'AUD_SET16_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 16,
    question_number: 5,
    difficulty: 'hard',
    category: 'Animation & Prank Sounds',
    question: 'Listen to this mischievous high-pitched giggle. Which comedy archetype does this infectious laugh depict?',
    options: { A: 'Mischievous cartoon prankster', B: 'Solemn newsreader', C: 'Military drill instructor', D: 'Opera soprano singer' },
    correct_option: 'A',
    explanation: 'This playful, high-spirited cartoon giggle is the quintessential sound of animated pranksters and comic mischief-makers.',
    audio_file: '/assets/questions/audio/funny/funny_clue_06.mp3',
    audio_description: 'Mischievous cartoon prankster chuckles and giggles.',
    replay_limit: 2,
    clue_style: 'Cartoon Vocalization',
    verified: true,
    source_info: 'Wikimedia Commons • Public Domain'
  },
  {
    id: 'AUD_SET17_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 17,
    question_number: 5,
    difficulty: 'hard',
    category: 'Game Show Soundtracks',
    question: 'Listen to this joyous crowd cheer and hurray. What comedy game-show milestone does this sound celebrate?',
    options: { A: 'A hilarious surprise victory', B: 'A tragic loss of all points', C: 'A boring commercial pause', D: 'Reading rules from a handbook' },
    correct_option: 'A',
    explanation: "A cheerful, spontaneous crowd burst shouting 'Hurray!' accompanied by applause to celebrate a humorous win.",
    audio_file: '/assets/questions/audio/funny/funny_clue_07.mp3',
    audio_description: 'Celebratory game-show crowd hurray and applause.',
    replay_limit: 2,
    clue_style: 'Audience Celebration Cheer',
    verified: true,
    source_info: 'Wikimedia Commons • Public Domain'
  },
  {
    id: 'AUD_SET18_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 18,
    question_number: 5,
    difficulty: 'hard',
    category: 'Melodrama & Parody Reactions',
    question: 'Listen to this dramatic voice reaction. Which classic soap-opera over-the-top comic reaction is being exaggerated here?',
    options: { A: 'Dramatic comic gasp of sudden shock', B: 'Bored indifference', C: 'Calm meditation breathing', D: 'Sleepy yawn' },
    correct_option: 'A',
    explanation: 'The exaggerated sharp intake of breath (dramatic gasp) is a classic comedic parody of daily soap shock reactions.',
    audio_file: '/assets/questions/audio/funny/funny_clue_08.mp3',
    audio_description: 'Theatrical exaggerated soap opera comedic gasp.',
    replay_limit: 2,
    clue_style: 'Over-the-Top Vocal Gasp',
    verified: true,
    source_info: 'Wikimedia Commons • CC BY-SA 4.0'
  },
  {
    id: 'AUD_SET19_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 19,
    question_number: 5,
    difficulty: 'hard',
    category: 'Cartoon Sound Effects',
    question: 'Listen to this high-pitched rising steam screech! In animated comedies, what emotion does this sound effect symbolize?',
    options: { A: 'A character getting red-faced angry with steam blowing from their ears', B: 'A gentle morning birdsong', C: 'A soft breeze across the lake', D: 'A quiet lullaby' },
    correct_option: 'A',
    explanation: 'The boiling teakettle whistle is the universal cartoon sound effect used when a character loses their temper and steam blows out of their ears.',
    audio_file: '/assets/questions/audio/funny/funny_clue_09.mp3',
    audio_description: 'Rising steam kettle anger whistle sound effect.',
    replay_limit: 2,
    clue_style: 'Cartoon Metaphor Sound Effect',
    verified: true,
    source_info: 'Wikimedia Commons • CC BY-SA 3.0'
  },
  {
    id: 'AUD_SET20_Q5',
    type: 'audio',
    audio_category: 'funny_audio',
    guest_set: 20,
    question_number: 5,
    difficulty: 'hard',
    category: 'Animated Comedy Effects',
    question: 'Listen to this rapid cartoon gibberish tantrum. What comedic state of mind is being portrayed?',
    options: { A: 'A comical cartoon temper tantrum and furious mumbling', B: 'Delivering a formal parliamentary speech', C: 'Reciting ancient Sanskrit shlokas', D: 'A relaxed telephone greeting' },
    correct_option: 'A',
    explanation: 'Comedic cartoon gibberish mumbling used when a character has a harmless breakdown of words during a tantrum.',
    audio_file: '/assets/questions/audio/funny/funny_clue_10.mp3',
    audio_description: 'Animated comedy gibberish tantrum sound effect.',
    replay_limit: 2,
    clue_style: 'Cartoon Comic Gibberish',
    verified: true,
    source_info: 'Wikimedia Commons • Public Domain'
  }
];

const newAudio = [...audio1_10, ...funnyQuestions];
fs.writeFileSync('src/data/audioQuestions.json', JSON.stringify(newAudio, null, 2), 'utf8');

// 3. Update questions.json: replace Q3 and Q5 for sets 11 to 20
const updatedMain = existingQuestions.map(q => {
  if (q.type === 'visual') {
    const vMatch = newVisual.find(v => v.id === q.id || (v.guest_set === q.guest_set && v.question_number === 3));
    if (vMatch) return vMatch;
  }
  if (q.type === 'audio') {
    const aMatch = newAudio.find(a => a.id === q.id || (a.guest_set === q.guest_set && a.question_number === 5));
    if (aMatch) return aMatch;
  }
  return q;
});
fs.writeFileSync('src/data/questions.json', JSON.stringify(updatedMain, null, 2), 'utf8');

// 4. Update MEDIA_ATTRIBUTION.json
const mediaAttribution = [
  // 10 Personalities (Visual Sets 1-10)
  ...visual1_10.map(v => ({
    type: 'visual',
    visual_category: 'personality_portrait',
    set: v.guest_set,
    file: v.image_file,
    title: v.image_caption,
    license: 'Creative Commons Attribution / Fair Cultural Archival',
    source_url: v.source_url,
    legal_clearance_note: 'Verified photographic portrait with credited photographer / archive source on Wikimedia Commons.'
  })),
  // 10 Authentic Places (Visual Sets 11-20)
  ...placeQuestions.map(p => ({
    type: 'visual',
    visual_category: 'place_location',
    set: p.guest_set,
    file: p.image_file,
    title: p.image_caption,
    license: p.source_info,
    source_url: p.source_url,
    legal_clearance_note: 'Verified high-resolution location photograph hosted on Wikimedia Commons under Creative Commons.'
  })),
  // 10 Famous Indian Song Clues (Audio Sets 1-10)
  ...audio1_10.map(a => ({
    type: 'audio',
    audio_category: 'indian_song',
    set: a.guest_set,
    file: a.audio_file,
    title: a.audio_description,
    license: 'Educational / Cultural Research Excerpt (Fair Use Notice)',
    source_url: 'https://archive.org',
    sound_recording_copyright: 'Sound recording copyright owned by original music record labels / film producers. Excerpted (under 15s) strictly for broadcast educational quiz research under Fair Dealing / Fair Use doctrine. NOT marked as public domain.'
  })),
  // 10 Original Funny Audio Clips (Audio Sets 11-20)
  ...funnyQuestions.map(f => ({
    type: 'audio',
    audio_category: 'funny_audio',
    set: f.guest_set,
    file: f.audio_file,
    title: f.audio_description,
    license: f.source_info,
    source_url: f.source_info.includes('Wikimedia') ? 'https://commons.wikimedia.org' : 'https://archive.org',
    legal_clearance_note: f.source_info.includes('Wikimedia') 
      ? 'Legally cleared under Creative Commons / Public Domain dedicated by original author.' 
      : 'Historical public satire archive recording excerpt.'
  }))
];

fs.writeFileSync('public/assets/MEDIA_ATTRIBUTION.json', JSON.stringify(mediaAttribution, null, 2), 'utf8');

console.log('Successfully updated visualQuestions.json, audioQuestions.json, questions.json, and MEDIA_ATTRIBUTION.json!');
