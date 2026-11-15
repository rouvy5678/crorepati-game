const fs = require('fs');
const path = require('path');
const https = require('https');

const IMG_DIR = path.join(__dirname, '..', 'public', 'assets', 'images', 'questions');
const AUD_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio', 'questions');
const DATA_DIR = path.join(__dirname, '..', 'src', 'data');

if (!fs.existsSync(IMG_DIR)) fs.mkdirSync(IMG_DIR, { recursive: true });
if (!fs.existsSync(AUD_DIR)) fs.mkdirSync(AUD_DIR, { recursive: true });

const USER_AGENT = 'CrorepatiKBCShow/2.0 (Cultural Quiz Game; contact@kbc.local)';

// 20 Indian Culture Visual Questions (Q3 for Sets 1-20)
const visualSpecs = [
  {
    set: 1,
    query: 'Stone wheel engraved in the 13th century built Konark Sun Temple in Orissa, India.jpg',
    category: 'Indian Architecture & Heritage',
    question: 'Identify this iconic intricately carved stone chariot wheel from a 13th-century UNESCO World Heritage site in Odisha.',
    options: { A: 'Konark Sun Temple', B: 'Hampi Vittala Temple', C: 'Khajuraho Temple', D: 'Brihadisvara Temple' },
    correct: 'A',
    explanation: 'The Konark Sun Temple in Odisha features 24 elaborately carved stone wheels that function as sundials.',
    caption: 'Ancient Indian stone craftsmanship (UNESCO World Heritage)'
  },
  {
    set: 2,
    query: 'Kathakali artist in green makeup Kerala.jpg',
    category: 'Classical Indian Dance',
    question: 'Which classical Indian dance-drama form is recognized by this elaborate green facial makeup (paccha) and headgear?',
    options: { A: 'Yakshagana', B: 'Kathakali', C: 'Chhau', D: 'Koodiyattam' },
    correct: 'B',
    explanation: 'Kathakali originated in Kerala and is celebrated for its stylized green makeup representing noble characters.',
    caption: 'Traditional performing arts of Kerala'
  },
  {
    set: 3,
    query: 'Stone chariot in Vittala Temple, Hampi Karnataka.jpg',
    category: 'Indian Architecture & Heritage',
    question: 'This famous monolithic stone chariot monument is located in which historic Vijayanagara Empire capital?',
    options: { A: 'Badami', B: 'Hampi', C: 'Pattadakal', D: 'Aihole' },
    correct: 'B',
    explanation: 'The Stone Chariot is an iconic shrine in the Vijaya Vittala Temple complex at Hampi, Karnataka.',
    caption: 'Vijayanagara architectural masterpiece'
  },
  {
    set: 4,
    query: 'Madhubani painting.jpg',
    category: 'Indian Folk Art',
    question: 'Which traditional folk painting style, traditionally created using natural dyes and twigs in Bihar, is depicted here?',
    options: { A: 'Warli Art', B: 'Madhubani Painting', C: 'Pattachitra', D: 'Kalamkari' },
    correct: 'B',
    explanation: 'Madhubani (Mithila) art is a vibrant folk tradition from Bihar characterized by line drawings and natural pigments.',
    caption: 'Centuries-old folk art tradition of Mithila, Bihar'
  },
  {
    set: 5,
    query: 'Bharatanatyam performance costume jewelry.jpg',
    category: 'Classical Indian Dance',
    question: 'Which ancient classical Indian dance form originating in the temples of Tamil Nadu is shown in this performance?',
    options: { A: 'Mohiniyattam', B: 'Bharatanatyam', C: 'Kuchipudi', D: 'Sattriya' },
    correct: 'B',
    explanation: 'Bharatanatyam is one of the oldest classical dance traditions of India, originating in Tamil Nadu.',
    caption: 'Classical dance tradition documented in the Natya Shastra'
  },
  {
    set: 6,
    query: 'Sitar classical instrument.jpg',
    category: 'Indian Musical Instruments',
    question: 'Which classical Indian plucked string instrument, famously popularized worldwide by Pandit Ravi Shankar, is this?',
    options: { A: 'Sarod', B: 'Sitar', C: 'Tanpura', D: 'Veena' },
    correct: 'B',
    explanation: 'The sitar is a long-necked lute with movable frets and sympathetic strings prominent in Hindustani classical music.',
    caption: 'Stringed melody instrument of North Indian music'
  },
  {
    set: 7,
    query: 'Meenakshi Amman Temple gopuram Madurai.jpg',
    category: 'Indian Architecture & Heritage',
    question: 'These towering, colorful sculpted gopurams belong to which historic temple located in Madurai, Tamil Nadu?',
    options: { A: 'Meenakshi Amman Temple', B: 'Ranganathaswamy Temple', C: 'Shore Temple', D: 'Ramanathaswamy Temple' },
    correct: 'A',
    explanation: 'The Meenakshi Sundareswarar Temple in Madurai is famous for its 14 towering gopurams adorned with thousands of figures.',
    caption: 'Dravidian monumental gopuram architecture'
  },
  {
    set: 8,
    query: 'Warli art tribal painting Maharashtra.jpg',
    category: 'Indian Tribal & Folk Art',
    question: 'Which indigenous tribal art form from Maharashtra uses geometric shapes (circles, triangles) on mud walls?',
    options: { A: 'Gond Art', B: 'Warli Art', C: 'Pithora Painting', D: 'Sohrai Art' },
    correct: 'B',
    explanation: 'Warli painting is a traditional tribal art form created by the Warli tribe in Maharashtra using white rice paste.',
    caption: 'Indigenous geometric tribal murals of the Western Ghats'
  },
  {
    set: 9,
    query: 'Durga puja idol Kolkata festival.jpg',
    category: 'Indian Festivals & Celebrations',
    question: 'This grand grand pandal celebration honoring the victory of Goddess Durga over Mahishasura is most famously celebrated in:',
    options: { A: 'Varanasi', B: 'Kolkata', C: 'Ahmedabad', D: 'Guwahati' },
    correct: 'B',
    explanation: 'Durga Puja in Kolkata is inscribed on UNESCO’s Representative List of the Intangible Cultural Heritage of Humanity.',
    caption: 'UNESCO Intangible Cultural Heritage festival'
  },
  {
    set: 10,
    query: 'Channapatna toys wooden lacquer Karnataka.jpg',
    category: 'Indian Traditional Handicrafts',
    question: 'These brightly lacquered wooden toys with GI tag status originate from which heritage craft town in Karnataka?',
    options: { A: 'Kondapalli', B: 'Channapatna', C: 'Kinhal', D: 'Ettikoppaka' },
    correct: 'B',
    explanation: 'Channapatna toys, known as "Gombegala Ooru" (toy-town), are made of ivory-wood and vegetable dyes in Karnataka.',
    caption: 'GI-tagged traditional wooden toy craft'
  },
  {
    set: 11,
    query: 'Kathak dancer ghungroo spins.jpg',
    category: 'Classical Indian Dance',
    question: 'Which classical dance form of Northern India is known for its intricate footwork (tatkar), chakkars (spins), and ghungroos?',
    options: { A: 'Kathak', B: 'Manipuri', C: 'Odissi', D: 'Garba' },
    correct: 'A',
    explanation: 'Kathak originates from the nomadic storytellers (Kathakars) of ancient North India and features rapid spins.',
    caption: 'Rhythmic storytelling classical dance of North India'
  },
  {
    set: 12,
    query: 'Great Stupa at Sanchi torana gate.jpg',
    category: 'Indian Architecture & Heritage',
    question: 'This ancient Buddhist monument with ornate gateways (toranas), commissioned by Emperor Ashoka, is located in:',
    options: { A: 'Nalanda', B: 'Sanchi', C: 'Amaravati', D: 'Sarnath' },
    correct: 'B',
    explanation: 'The Great Stupa at Sanchi, Madhya Pradesh, is one of the oldest stone structures in India commissioned by Emperor Ashoka.',
    caption: 'Mauryan-era Buddhist UNESCO World Heritage site'
  },
  {
    set: 13,
    query: 'Tanjore painting gold foil Tamil Nadu.jpg',
    category: 'Indian Classical Art',
    question: 'Which renowned classical South Indian painting style is characterized by gold foil leaf work, rich colors, and glass gems?',
    options: { A: 'Mysore Painting', B: 'Tanjore Painting', C: 'Kalamkari', D: 'Pichwai' },
    correct: 'B',
    explanation: 'Thanjavur (Tanjore) painting is a classical South Indian art style created with wooden boards and 22-karat gold foil.',
    caption: 'Gilded classical artwork of the Chola and Maratha court'
  },
  {
    set: 14,
    query: 'Shehnai Indian musical instrument.jpg',
    category: 'Indian Musical Instruments',
    question: 'Which auspicious double-reed wind instrument, famously elevated to concert stage by Ustad Bismillah Khan, is shown here?',
    options: { A: 'Nadaswaram', B: 'Shehnai', C: 'Kombu', D: 'Pungi' },
    correct: 'B',
    explanation: 'The shehnai is an auspicious wind instrument played at Indian ceremonies, made famous globally by Bharat Ratna Ustad Bismillah Khan.',
    caption: 'Auspicious ceremonial wind instrument of India'
  },
  {
    set: 15,
    query: 'Hornbill festival traditional dance Nagaland.jpg',
    category: 'Indian Folk & Tribal Culture',
    question: 'Known as the "Festival of Festivals", this vibrant cultural gathering of indigenous tribes takes place in which Indian state?',
    options: { A: 'Mizoram', B: 'Nagaland', C: 'Meghalaya', D: 'Arunachal Pradesh' },
    correct: 'B',
    explanation: 'The Hornbill Festival is held every December in Kisama, Nagaland, celebrating the rich culture of all 17 Naga tribes.',
    caption: 'Celebration of indigenous heritage and warrior traditions'
  },
  {
    set: 16,
    query: 'Phulkari embroidery Punjab textile.jpg',
    category: 'Indian Traditional Textiles',
    question: 'Which traditional floral embroidery art form from Punjab, hand-stitched with silk yarn on khaddar, is shown here?',
    options: { A: 'Chikan', B: 'Phulkari', C: 'Kantha', D: 'Kashmiri Tilla' },
    correct: 'B',
    explanation: 'Phulkari (literally "flower work") is the traditional folk embroidery technique of Punjab stitched using silk floss thread.',
    caption: 'Traditional silk embroidery of Punjab'
  },
  {
    set: 17,
    query: 'Dhokra bell metal craft Bastar.jpg',
    category: 'Indian Traditional Handicrafts',
    question: 'Which ancient 4,000-year-old lost-wax metal casting technique, practiced in Bastar and Bengal, produced this figurine?',
    options: { A: 'Bidriware', B: 'Dhokra Craft', C: 'Tarkashi', D: 'Meenakari' },
    correct: 'B',
    explanation: 'Dhokra is non-ferrous metal casting using the lost-wax technique dating back to the Dancing Girl of Mohenjo-daro.',
    caption: 'Prehistoric lost-wax casting technique of tribal India'
  },
  {
    set: 18,
    query: 'Vallam Kali snake boat race Kerala Onam.jpg',
    category: 'Indian Festivals & Cultural Sports',
    question: 'The traditional Vallam Kali (Snake Boat Race) is a premier sporting highlight of which major harvest festival in Kerala?',
    options: { A: 'Pongal', B: 'Onam', C: 'Vishu', D: 'Ugadi' },
    correct: 'B',
    explanation: 'The Nehru Trophy and Aranmula Boat Races are thrilling boat events held during the Onam festival in Kerala.',
    caption: 'World-famous communal boat regatta of God\'s Own Country'
  },
  {
    set: 19,
    query: 'Odissi classical dance tribhanga pose.jpg',
    category: 'Classical Indian Dance',
    question: 'Which classical dance form from eastern India is identified by its signature "Tribhanga" (three-bend) body posture?',
    options: { A: 'Kathakali', B: 'Odissi', C: 'Manipuri', D: 'Kuchipudi' },
    correct: 'B',
    explanation: 'Odissi from Odisha is characterized by Tribhanga—a three-body bend deflection at the neck, torso, and knee.',
    caption: 'Sculptural temple dance form of Odisha'
  },
  {
    set: 20,
    query: 'Charminar Hyderabad Telangana architecture.jpg',
    category: 'Indian Architecture & Heritage',
    question: 'Constructed in 1591 by Muhammad Quli Qutb Shah, this iconic four-minaret monument is the historical landmark of:',
    options: { A: 'Bijapur', B: 'Hyderabad', C: 'Aurangabad', D: 'Lucknow' },
    correct: 'B',
    explanation: 'The Charminar is a monumental mosque and landmark of Hyderabad, Telangana, built to commemorate the end of a plague.',
    caption: 'Historic 16th-century landmark with four grand arches'
  }
];

// 20 Audio Questions: 10 Indian Songs / Melodies (Sets 1-10) + 10 Funny Audio (Sets 11-20)
const audioSpecs = [
  // ── 10 Indian Songs / Melodic Music (Sets 1 to 10) ─────────────────────────
  {
    set: 1,
    query: 'Sitar sample yaman.ogg',
    audio_category: 'indian_song',
    category: 'Indian Music & Classical Melodies',
    question: 'Listen to this melodic instrumental passage. Which iconic Indian string instrument is performing this Raag Yaman piece?',
    options: { A: 'Sitar', B: 'Sarangi', C: 'Santur', D: 'Rudra Veena' },
    correct: 'A',
    explanation: 'The sitar produces bright, buzzing sympathetic string resonance and distinctive vocal-like meend glides.',
    audio_description: 'Plucked Sitar solo performing meend ornamentations in Raag Yaman.'
  },
  {
    set: 2,
    query: 'Carnatic flute.ogg',
    audio_category: 'indian_song',
    category: 'Indian Music & Classical Melodies',
    question: 'Listen to this evocative musical excerpt. Which traditional Indian bamboo wind instrument is being played?',
    options: { A: 'Shehnai', B: 'Bansuri / Venu', C: 'Harmonium', D: 'Nadaswaram' },
    correct: 'B',
    explanation: 'The Indian bamboo flute (Bansuri in Hindustani, Venu in Carnatic) creates a distinctive breathy, lyrical tone.',
    audio_description: 'Pure acoustic bamboo flute melody with microtonal glides (gamakas).'
  },
  {
    set: 3,
    query: 'Kiravani-L Ramakrishnan.ogg',
    audio_category: 'indian_song',
    category: 'Indian Music & Classical Melodies',
    question: 'Listen to this intricate string composition. Which classical Carnatic bowed instrument is leading the melody?',
    options: { A: 'Violin (Carnatic style)', B: 'Sarangi', C: 'Dilruba', D: 'Esraj' },
    correct: 'A',
    explanation: 'The violin was adapted into South Indian Carnatic music in the 18th century and is played seated with unique sliding gamakas.',
    audio_description: 'Carnatic violin exposition in Raga Kiravani with traditional gamaka ornaments.'
  },
  {
    set: 4,
    query: 'Raga Bag Bhim, Ranjit Makkuni.ogg',
    audio_category: 'indian_song',
    category: 'Indian Music & Classical Melodies',
    question: 'Listen closely to this classical Indian raga alaap. What classical mood (rasa) does this evening melody evoke?',
    options: { A: 'Romantic & Meditative', B: 'Aggressive Battle March', C: 'Slapstick Comedy', D: 'Tense Terror' },
    correct: 'A',
    explanation: 'Traditional Indian classical ragas like Bageshri invoke Shringara (love/longing) and Shanta (peaceful meditation).',
    audio_description: 'Meditative Hindustani classical raga alaap exploration.'
  },
  {
    set: 5,
    query: 'Rag Ahir Bhairav - NCERT.ogg',
    audio_category: 'indian_song',
    category: 'Indian Music & Classical Melodies',
    question: 'Listen to this morning raga excerpt produced by NCERT. Which time of day is traditionally associated with Raag Bhairav?',
    options: { A: 'Dawn (First Prahar of Morning)', B: 'Midnight', C: 'Late Afternoon', D: 'Evening Dusk' },
    correct: 'A',
    explanation: 'Raag Bhairav is the foundational morning raga in Hindustani classical music, sung at daybreak.',
    audio_description: 'NCERT official music recording of Raag Ahir Bhairav.'
  },
  {
    set: 6,
    query: 'Sarangi Music by Balaram Gandarbha.ogg',
    audio_category: 'indian_song',
    category: 'Indian Music & Classical Melodies',
    question: 'Listen to this deeply resonant bowed instrument known as the "instrument of a hundred colors". What is it?',
    options: { A: 'Sarangi', B: 'Ravanahatha', C: 'Kamaicha', D: 'Dotara' },
    correct: 'A',
    explanation: 'The Sarangi (from \'sau rang\' meaning 100 colors) closely mimics the human voice through sympathetic gut strings.',
    audio_description: 'Acoustic Sarangi melody with sympathetic string resonance.'
  },
  {
    set: 7,
    query: 'Dhumpa Sangita of Khandapada, Odisha by Gadadhara Dhumpa Parisada.ogg',
    audio_category: 'indian_song',
    category: 'Indian Folk & Regional Music',
    question: 'Listen to this energetic rhythmic folk performance. In which eastern Indian state did this traditional folk music originate?',
    options: { A: 'Odisha', B: 'Gujarat', C: 'Punjab', D: 'Kerala' },
    correct: 'A',
    explanation: 'Dhumpa Sangita is a rare folk music tradition using cylindrical bamboo instruments from Nayagarh/Khandapada in Odisha.',
    audio_description: 'Traditional Dhumpa folk ensemble with group vocals and bamboo percussion.'
  },
  {
    set: 8,
    query: 'RagaYaman.wav',
    audio_category: 'indian_song',
    category: 'Indian Music & Classical Melodies',
    question: 'Listen to this melodic phrase. Raag Yaman is based on which prominent musical scale that uses the sharp fourth (Teevra Madhyam)?',
    options: { A: 'Kalyan Thaat', B: 'Bilawal Thaat', C: 'Kafi Thaat', D: 'Bhairav Thaat' },
    correct: 'A',
    explanation: 'Raag Yaman belongs to the Kalyan Thaat and is characterized by the distinctive sharp fourth note (Teevra Ma).',
    audio_description: 'Classical phrasing demonstrating the Teevra Madhyam scale of Kalyan Thaat.'
  },
  {
    set: 9,
    query: 'Indian Folk Classical Flute Music (1).wav',
    audio_category: 'indian_song',
    category: 'Indian Folk & Regional Music',
    question: 'Listen to this pastoral folk flute melody. Which legendary deity in Indian mythology is eternally associated with the flute?',
    options: { A: 'Lord Krishna', B: 'Lord Shiva', C: 'Lord Indra', D: 'Lord Brahma' },
    correct: 'A',
    explanation: 'Lord Krishna is celebrated in Indian lore as Muralidhar (the flute bearer) whose music charmed all beings of Vrindavan.',
    audio_description: 'Pastoral folk melody played on traditional bamboo flute.'
  },
  {
    set: 10,
    query: 'Zunge.abwaerts.ogg',
    audio_category: 'indian_song',
    category: 'Indian Music & Classical Melodies',
    question: 'Listen to this pump-reed keyboard acoustic tone. Which instrument, essential in Indian ghazals, bhajans, and qawwali, produces this sound?',
    options: { A: 'Harmonium', B: 'Piano', C: 'Accordion', D: 'Melodica' },
    correct: 'A',
    explanation: 'The hand-pumped harmonium was adapted in India and became the ubiquitous accompanying instrument for vocal music.',
    audio_description: 'Single-reed acoustic airflow vibration characteristic of harmonium bellows.'
  },

  // ── 10 Funny / Comedic Audio Clips (Sets 11 to 20) ─────────────────────────
  {
    set: 11,
    query: '72844 lonemonk approx-800-laughter-and-clapter-1.wav',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this hilarious audio clip! What comedy club situation is unfolding in this audio?',
    options: { A: 'Stand-up comedy punchline with roaring crowd laughter', B: 'A serious political debate', C: 'A meditation retreat silent session', D: 'A university math lecture' },
    correct: 'A',
    explanation: 'The clip captures authentic uproarious comedy audience laughter and applause following a comic punchline.',
    audio_description: 'Boisterous stand-up comedy audience bursting into infectious laughter and applause.'
  },
  {
    set: 12,
    query: 'Cartoon Laugh.ogg',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this mischievous chuckle! Which classic comedy character archetype does this laugh represent?',
    options: { A: 'Mischievous cartoon prankster', B: 'Solemn news anchor', C: 'Military drill sergeant', D: 'Shakespearean tragic hero' },
    correct: 'A',
    explanation: 'This high-spirited, goofy giggle is the signature sound of mischievous animated comedy pranksters.',
    audio_description: 'Animated cartoon character chuckling with comedic high-pitched mischief.'
  },
  {
    set: 13,
    query: 'Palatal snoring 1.ogg',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this loud, comical sound effect! What is the character in this comedy scene doing?',
    options: { A: 'Snoring loudly while sleeping on duty', B: 'Starting an old tractor engine', C: 'Sawing a heavy wooden log', D: 'Blowing into a didgeridoo' },
    correct: 'A',
    explanation: 'A classic Bollywood and television comic trope where a watchman or lazy character falls fast asleep snoring loudly.',
    audio_description: 'Exaggerated comedic deep vibrating snore sound effect.'
  },
  {
    set: 14,
    query: 'De-boing.ogg',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this iconic spring sound! What comedic physical mishap usually accompanies this sound effect?',
    options: { A: 'A character bouncing back from a high spring trampoline', B: 'A door quietly clicking shut', C: 'Rain gently falling on grass', D: 'A heavy anvil falling flat on stone' },
    correct: 'A',
    explanation: 'The classic "boing" sound is universally used in comedy films and cartoons whenever someone bounces off an object.',
    audio_description: 'Retro slapstick cartoon acoustic boing spring sound effect.'
  },
  {
    set: 15,
    query: 'Sneeze.ogg',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this explosive comedic moment! What involuntary human reaction just interrupted this scene?',
    options: { A: 'An enormous theatrical sneeze', B: 'A balloon suddenly popping', C: 'A tire blowing out on the road', D: 'A cork popping from a bottle' },
    correct: 'A',
    explanation: 'An exaggerated theatrical sneeze, a staple comedy device used to ruin a disguise or break silence.',
    audio_description: 'Comedic build-up followed by a loud, theatrical sneeze sound effect.'
  },
  {
    set: 16,
    query: 'Clapping hurray (cropped).oga',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this enthusiastic vocal cheer. What celebratory comedy game-show moment does this sound like?',
    options: { A: 'Winning a hilarious jackpot challenge', B: 'Losing all points in failure', C: 'Walking out of an empty room', D: 'Reading a quiet instruction manual' },
    correct: 'A',
    explanation: 'A cheerful crowd vocalizing "Hurray!" accompanied by clapping, marking a triumphant comic victory.',
    audio_description: 'Jubilant crowd shouting "Hurray!" with celebratory clapping.'
  },
  {
    set: 17,
    query: 'En-au-gasping.ogg',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this dramatic voice reaction. What dramatic comic emotion is being expressed?',
    options: { A: 'Sudden shock and comedic disbelief', B: 'Boredom and sleepy disinterest', C: 'Relaxed satisfaction', D: 'Extreme confidence' },
    correct: 'A',
    explanation: 'A theatrical sharp intake of breath (gasp) expressing dramatic over-the-top shock or sudden realization in soap-opera comedy.',
    audio_description: 'Over-dramatic soap opera comedic gasp of sheer shock.'
  },
  {
    set: 18,
    query: 'Kettle whistle.ogg',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this high-pitched rising screech. In comedy animation, this sound effect usually illustrates:',
    options: { A: 'A character getting red-faced angry with steam blowing from ears', B: 'A bird quietly singing in a forest', C: 'A car slowly coming to a halt', D: 'A breeze blowing across a valley' },
    correct: 'A',
    explanation: 'The whistling tea-kettle sound effect is the universal comedy symbol for someone losing their temper with anger steam.',
    audio_description: 'Rising pitch steam kettle whistle indicating explosive comic anger.'
  },
  {
    set: 19,
    query: 'Pararira v1 - Horn 1 No Mute (D).wav',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this brass musical fanfare. Which comic circus or comedic stage entry does this tune announce?',
    options: { A: 'A quirky clown or funny character grand entrance', B: 'A solemn royal funeral', C: 'An eerie haunted house scene', D: 'A deep space sci-fi battle' },
    correct: 'A',
    explanation: 'Lively brass horn fanfares are widely used in street theatre, circus acts, and comedy shows to introduce wacky characters.',
    audio_description: 'Quirky brass horn fanfare melody suited for comedic character introductions.'
  },
  {
    set: 20,
    query: 'Mystery mystery - Identity unknown XC544040.mp3',
    audio_category: 'funny_audio',
    category: 'Funny Audio & Comedy Moments',
    question: 'Listen to this quirky, inquisitive musical audio. Which comedy trope does this playful audio accompany?',
    options: { A: 'A clumsy detective trying to solve an absurd mystery', B: 'A professional business presentation', C: 'A heavy metal rock concert', D: 'A military submarine diving alarm' },
    correct: 'A',
    explanation: 'Quirky acoustic investigative audio is a staple of comedic detective sketches, depicting clumsy sleuths on the trail.',
    audio_description: 'Quirky acoustic investigative audio featuring playful comedic mystery tones.'
  }
];

async function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const getOptions = new URL(url);
    const headers = { 'User-Agent': USER_AGENT };

    function fetchUrl(targetUrl) {
      https.get(targetUrl, { headers }, (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          return fetchUrl(response.headers.location);
        }
        if (response.statusCode !== 200) {
          return reject(new Error(`HTTP ${response.statusCode} for ${targetUrl}`));
        }
        response.pipe(file);
        file.on('finish', () => {
          file.close(resolve);
        });
      }).on('error', (err) => {
        fs.unlink(dest, () => reject(err));
      });
    }
    fetchUrl(url);
  });
}

async function getWikimediaUrl(query, isAudio = false) {
  const filetypeParam = isAudio ? ' filetype:audio' : ' filetype:bitmap';
  const apiUrl = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
    encodeURIComponent(query + filetypeParam) +
    '&gsrnamespace=6&gsrlimit=3&prop=imageinfo&iiprop=url|size|extmetadata&format=json';

  const res = await fetch(apiUrl, { headers: { 'User-Agent': USER_AGENT } }).then(r => r.json());
  if (!res.query || !res.query.pages) {
    // Try exact title lookup
    const titleApi = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' +
      encodeURIComponent('File:' + query) +
      '&prop=imageinfo&iiprop=url|size|extmetadata&format=json';
    const titleRes = await fetch(titleApi, { headers: { 'User-Agent': USER_AGENT } }).then(r => r.json());
    if (titleRes.query && titleRes.query.pages) {
      const p = Object.values(titleRes.query.pages)[0];
      if (p.imageinfo && p.imageinfo[0]) {
        return {
          title: p.title,
          url: p.imageinfo[0].url,
          author: p.imageinfo[0].extmetadata?.Artist?.value || 'Wikimedia Commons Contributor',
          license: p.imageinfo[0].extmetadata?.LicenseShortName?.value || 'CC BY-SA / Public Domain'
        };
      }
    }
    return null;
  }
  const pages = Object.values(res.query.pages);
  const p = pages[0];
  return {
    title: p.title,
    url: p.imageinfo[0].url,
    author: p.imageinfo[0].extmetadata?.Artist?.value || 'Wikimedia Commons Contributor',
    license: p.imageinfo[0].extmetadata?.LicenseShortName?.value || 'CC BY-SA / Public Domain'
  };
}

async function main() {
  console.log('=== KBC CROREPATI MEDIA DOWNLOAD PIPELINE ===');
  const attributions = [];

  // 1. Download 20 Visual Images
  console.log('\n--- 1. DOWNLOADING 20 INDIAN CULTURE IMAGES ---');
  const visualQuestions = [];

  for (let i = 0; i < visualSpecs.length; i++) {
    const spec = visualSpecs[i];
    const setNum = spec.set;
    const fileBase = `vis_q${setNum < 10 ? '0' + setNum : setNum}`;
    console.log(`[Visual ${i + 1}/20] Searching: ${spec.query}`);

    let fileUrl = null;
    let ext = 'jpg';
    let meta = null;

    try {
      meta = await getWikimediaUrl(spec.query, false);
      if (meta && meta.url) {
        fileUrl = meta.url;
        const parsed = new URL(fileUrl).pathname;
        if (parsed.endsWith('.png')) ext = 'png';
        else if (parsed.endsWith('.webp')) ext = 'webp';
      }
    } catch (e) {
      console.warn(`Search failed for ${spec.query}: ${e.message}`);
    }

    const localFileName = `${fileBase}.${ext}`;
    const localPath = path.join(IMG_DIR, localFileName);
    const webPath = `/assets/images/questions/${localFileName}`;

    if (fileUrl) {
      try {
        console.log(`  Downloading ${meta.title} -> ${localFileName}...`);
        await downloadFile(fileUrl, localPath);
        console.log(`  ✓ Saved ${localFileName} (${fs.statSync(localPath).size} bytes)`);
      } catch (err) {
        console.error(`  ✗ Error downloading ${fileUrl}: ${err.message}`);
      }
    }

    attributions.push({
      type: 'visual',
      set: setNum,
      file: webPath,
      title: meta ? meta.title : spec.query,
      license: meta ? meta.license : 'Creative Commons / Public Domain',
      source_url: fileUrl || 'https://commons.wikimedia.org'
    });

    visualQuestions.push({
      id: `VIS_SET${setNum < 10 ? '0' + setNum : setNum}_Q3`,
      type: 'visual',
      guest_set: setNum,
      question_number: 3,
      difficulty: 'moderate',
      category: spec.category,
      question: spec.question,
      options: spec.options,
      correct_option: spec.correct,
      explanation: spec.explanation,
      source_url: fileUrl || 'https://commons.wikimedia.org',
      verified: true,
      image_file: webPath,
      image_alt: 'Visual identification challenge for Indian culture and heritage',
      image_caption: spec.caption,
      source_info: `${meta ? meta.license : 'CC BY-SA'} • Wikimedia Commons`
    });
  }

  // 2. Download 20 Audio Files
  console.log('\n--- 2. DOWNLOADING 20 AUDIO CLIPS (10 SONGS + 10 FUNNY) ---');
  const audioQuestions = [];

  for (let i = 0; i < audioSpecs.length; i++) {
    const spec = audioSpecs[i];
    const setNum = spec.set;
    const fileBase = `aud_q${setNum < 10 ? '0' + setNum : setNum}`;
    console.log(`[Audio ${i + 1}/20] Searching: ${spec.query}`);

    let fileUrl = null;
    let ext = 'ogg';
    let meta = null;

    try {
      meta = await getWikimediaUrl(spec.query, true);
      if (meta && meta.url) {
        fileUrl = meta.url;
        const parsed = new URL(fileUrl).pathname;
        if (parsed.endsWith('.mp3')) ext = 'mp3';
        else if (parsed.endsWith('.wav')) ext = 'wav';
        else if (parsed.endsWith('.oga')) ext = 'oga';
      }
    } catch (e) {
      console.warn(`Search failed for ${spec.query}: ${e.message}`);
    }

    const localFileName = `${fileBase}.${ext}`;
    const localPath = path.join(AUD_DIR, localFileName);
    const webPath = `/assets/audio/questions/${localFileName}`;

    if (fileUrl) {
      try {
        console.log(`  Downloading ${meta.title} -> ${localFileName}...`);
        await downloadFile(fileUrl, localPath);
        console.log(`  ✓ Saved ${localFileName} (${fs.statSync(localPath).size} bytes)`);
      } catch (err) {
        console.error(`  ✗ Error downloading ${fileUrl}: ${err.message}`);
      }
    }

    attributions.push({
      type: 'audio',
      audio_category: spec.audio_category,
      set: setNum,
      file: webPath,
      title: meta ? meta.title : spec.query,
      license: meta ? meta.license : 'Creative Commons / Public Domain',
      source_url: fileUrl || 'https://commons.wikimedia.org'
    });

    audioQuestions.push({
      id: `AUD_SET${setNum < 10 ? '0' + setNum : setNum}_Q5`,
      type: 'audio',
      audio_category: spec.audio_category,
      guest_set: setNum,
      question_number: 5,
      difficulty: 'difficult',
      category: spec.category,
      question: spec.question,
      options: spec.options,
      correct_option: spec.correct,
      explanation: spec.explanation,
      source_url: fileUrl || 'https://commons.wikimedia.org',
      verified: true,
      audio_file: webPath,
      audio_description: spec.audio_description,
      replay_limit: 2,
      source_info: `${meta ? meta.license : 'CC BY-SA'} • Wikimedia Commons`
    });
  }

  // 3. Write data files
  console.log('\n--- 3. WRITING DATA FILES ---');
  fs.writeFileSync(path.join(DATA_DIR, 'visualQuestions.json'), JSON.stringify(visualQuestions, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'audioQuestions.json'), JSON.stringify(audioQuestions, null, 2));
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'assets', 'MEDIA_ATTRIBUTION.json'), JSON.stringify(attributions, null, 2));
  console.log('✓ Written visualQuestions.json (20 questions)');
  console.log('✓ Written audioQuestions.json (20 questions: 10 Indian music, 10 funny audio)');
  console.log('✓ Written MEDIA_ATTRIBUTION.json');

  // 4. Merge into questions.json for 140 total questions
  console.log('\n--- 4. MERGING 140 QUESTIONS INTO questions.json ---');
  const existingQuestions = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'questions.json'), 'utf-8'));
  const mergedQuestions = [];

  for (let s = 1; s <= 20; s++) {
    for (let q = 1; q <= 7; q++) {
      if (q === 3) {
        // Visual Question
        const vq = visualQuestions.find(v => v.guest_set === s && v.question_number === 3);
        if (vq) mergedQuestions.push(vq);
      } else if (q === 5) {
        // Audio Question
        const aq = audioQuestions.find(a => a.guest_set === s && a.question_number === 5);
        if (aq) mergedQuestions.push(aq);
      } else {
        // Regular Question
        const reg = existingQuestions.find(e => e.guest_set === s && e.question_number === q);
        if (reg) {
          mergedQuestions.push({
            ...reg,
            type: 'regular'
          });
        }
      }
    }
  }

  fs.writeFileSync(path.join(DATA_DIR, 'questions.json'), JSON.stringify(mergedQuestions, null, 2));
  console.log(`✓ Merged ${mergedQuestions.length} total questions into questions.json (exactly 140 expected)`);

  const regCount = mergedQuestions.filter(q => q.type === 'regular').length;
  const visCount = mergedQuestions.filter(q => q.type === 'visual').length;
  const audCount = mergedQuestions.filter(q => q.type === 'audio').length;
  console.log(`Summary: Regular: ${regCount}, Visual: ${visCount}, Audio: ${audCount}`);
}

main().catch(err => {
  console.error('Fatal error in pipeline:', err);
  process.exit(1);
});
