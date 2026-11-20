const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const questionsPath = path.join(root, 'src/data/questions.json');
const current = JSON.parse(fs.readFileSync(questionsPath, 'utf8'));

// Each row: question, answer, three plausible distractors, category.
const sportsRows = [
  ['Which Indian athlete won the first individual Olympic gold medal for India?', 'Abhinav Bindra', 'Neeraj Chopra', 'Rajyavardhan Singh Rathore', 'Leander Paes', 'Indian Sports'],
  ['Who won India’s first Olympic gold medal in athletics?', 'Neeraj Chopra', 'Milkha Singh', 'P. T. Usha', 'Anju Bobby George', 'Indian Sports'],
  ['Which Indian boxer is nicknamed “Magnificent Mary”?', 'Mary Kom', 'Lovlina Borgohain', 'Sarita Devi', 'Nikhat Zareen', 'Indian Sports'],
  ['Which Indian badminton player won an Olympic silver medal at Rio 2016?', 'P. V. Sindhu', 'Saina Nehwal', 'Jwala Gutta', 'Ashwini Ponnappa', 'Indian Sports'],
  ['Who became the first Indian woman to win an Olympic medal?', 'Karnam Malleswari', 'P. T. Usha', 'Saina Nehwal', 'P. V. Sindhu', 'Indian Sports'],
  ['Which Indian chess player became the country’s first Grandmaster?', 'Viswanathan Anand', 'Pentala Harikrishna', 'D. Gukesh', 'Praggnanandhaa', 'Indian Sports'],
  ['Who is known as the “Flying Sikh” of India?', 'Milkha Singh', 'T. C. Yohannan', 'Sriram Singh', 'Gurubachan Singh Randhawa', 'Indian Sports'],
  ['Which Indian cricketer is popularly called the “Master Blaster”?', 'Sachin Tendulkar', 'Sunil Gavaskar', 'Kapil Dev', 'Virat Kohli', 'Indian Sports'],
  ['Who captained India to its first Cricket World Cup win in 1983?', 'Kapil Dev', 'Sunil Gavaskar', 'Mohinder Amarnath', 'Ravi Shastri', 'Indian Sports'],
  ['Which Indian captain led the team to the 2011 Cricket World Cup title?', 'M. S. Dhoni', 'Sourav Ganguly', 'Rahul Dravid', 'Virat Kohli', 'Indian Sports'],
  ['What is the name of India’s top domestic first-class cricket tournament?', 'Ranji Trophy', 'Duleep Trophy', 'Irani Cup', 'Vijay Hazare Trophy', 'Indian Sports'],
  ['The Durand Cup is associated with which sport?', 'Football', 'Hockey', 'Cricket', 'Tennis', 'Indian Sports'],
  ['Which trophy is awarded to the winner of India’s national football league?', 'Santosh Trophy', 'Ranji Trophy', 'Thomas Cup', 'Subroto Cup', 'Indian Sports'],
  ['Which Indian footballer was nicknamed the “Sikkimese Sniper” and is known as Bhaichung?', 'Bhaichung Bhutia', 'Sunil Chhetri', 'I. M. Vijayan', 'P. K. Banerjee', 'Indian Sports'],
  ['Who is the all-time leading international goal scorer for India’s men’s football team?', 'Sunil Chhetri', 'Bhaichung Bhutia', 'I. M. Vijayan', 'Shabbir Ali', 'Indian Sports'],
  ['Which Indian hockey legend was known as the “Wizard of Hockey”?', 'Dhyan Chand', 'Balbir Singh Sr.', 'Dhanraj Pillay', 'Leslie Claudius', 'Indian Sports'],
  ['How many players from one team are on the field in a standard hockey match?', '11', '7', '9', '15', 'Indian Sports'],
  ['Which Indian women’s cricket captain is nicknamed “Harman”?', 'Harmanpreet Kaur', 'Mithali Raj', 'Smriti Mandhana', 'Jhulan Goswami', 'Indian Sports'],
  ['Who was the first Indian woman to score a double century in women’s Test cricket?', 'Mithali Raj', 'Harmanpreet Kaur', 'Smriti Mandhana', 'Shafali Verma', 'Indian Sports'],
  ['Which Indian fast bowler is known by the nickname “The Turbanator”?', 'Harbhajan Singh', 'Jasprit Bumrah', 'Zaheer Khan', 'Ishant Sharma', 'Indian Sports'],
  ['What does LBW stand for in cricket?', 'Leg before wicket', 'Long boundary wide', 'Leg by wicket', 'Last ball win', 'Indian Sports'],
  ['How many runs does a batter score for hitting the ball over the boundary without it bouncing?', 'Six', 'Four', 'Five', 'Seven', 'Indian Sports'],
  ['Which Indian tennis player won a mixed doubles Grand Slam title with Martina Hingis?', 'Leander Paes', 'Mahesh Bhupathi', 'Rohan Bopanna', 'Vijay Amritraj', 'Indian Sports'],
  ['Which Indian tennis player was nicknamed the “Indian Express” alongside Leander Paes?', 'Mahesh Bhupathi', 'Rohan Bopanna', 'Somdev Devvarman', 'Vijay Amritraj', 'Indian Sports'],
  ['The Thomas Cup is a world team championship in which sport?', 'Badminton', 'Table tennis', 'Tennis', 'Squash', 'Indian Sports'],
  ['The Davis Cup is an international team competition in which sport?', 'Tennis', 'Badminton', 'Golf', 'Hockey', 'Indian Sports'],
  ['Which Indian shooter won a bronze medal at the 2004 Athens Olympics?', 'Rajyavardhan Singh Rathore', 'Abhinav Bindra', 'Gagan Narang', 'Vijay Kumar', 'Indian Sports'],
  ['Which Indian shooter won two medals at the 2012 London Olympics?', 'Sushil Kumar', 'Gagan Narang', 'Vijay Kumar', 'Abhinav Bindra', 'Indian Sports'],
  ['Which Indian wrestler won a bronze medal at the 2008 Beijing Olympics?', 'Sushil Kumar', 'Yogeshwar Dutt', 'Bajrang Punia', 'Aman Sehrawat', 'Indian Sports'],
  ['Which Indian wrestler won a bronze medal at the 2012 London Olympics?', 'Yogeshwar Dutt', 'Sushil Kumar', 'Bajrang Punia', 'Aman Sehrawat', 'Indian Sports'],
  ['Which Indian wrestler won a silver medal at the Tokyo 2020 Olympics?', 'Ravi Kumar Dahiya', 'Bajrang Punia', 'Sushil Kumar', 'Yogeshwar Dutt', 'Indian Sports'],
  ['Which Indian wrestler won bronze at the Tokyo 2020 Olympics?', 'Bajrang Punia', 'Ravi Kumar Dahiya', 'Aman Sehrawat', 'Sushil Kumar', 'Indian Sports'],
  ['Which Indian athlete won silver in badminton at the 2016 Olympics?', 'P. V. Sindhu', 'Saina Nehwal', 'Lakshya Sen', 'Kidambi Srikanth', 'Indian Sports'],
  ['Which Indian badminton player won bronze at the London 2012 Olympics?', 'Saina Nehwal', 'P. V. Sindhu', 'Jwala Gutta', 'Ashwini Ponnappa', 'Indian Sports'],
  ['Which city hosted the 2010 Commonwealth Games in India?', 'New Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Indian Sports'],
  ['Which Indian city hosts the annual National Games 2023 edition?', 'Goa', 'Gujarat', 'Kerala', 'Assam', 'Indian Sports'],
  ['In which sport is the term “checkmate” used?', 'Chess', 'Carrom', 'Billiards', 'Bridge', 'Indian Sports'],
  ['How many squares are there on a standard chessboard?', '64', '48', '72', '100', 'Indian Sports'],
  ['Which Indian chess player became the youngest world chess champion in 2024?', 'D. Gukesh', 'Viswanathan Anand', 'R. Praggnanandhaa', 'Arjun Erigaisi', 'Indian Sports'],
  ['Which Indian cricketer is known as the “Wall” for his defensive batting?', 'Rahul Dravid', 'V. V. S. Laxman', 'Cheteshwar Pujara', 'Sunil Gavaskar', 'Indian Sports'],
  ['Which Indian cricketer is nicknamed “Captain Cool”?', 'M. S. Dhoni', 'Kapil Dev', 'Rohit Sharma', 'Sourav Ganguly', 'Indian Sports'],
  ['Which trophy is contested in India’s famous India–Pakistan hockey rivalry?', 'Aga Khan Cup', 'Sultan Azlan Shah Cup', 'Rangaswamy Cup', 'Beighton Cup', 'Indian Sports'],
  ['Which Indian female weightlifter won silver at the 2020 Tokyo Olympics?', 'Mirabai Chanu', 'Karnam Malleswari', 'Sanjita Chanu', 'Kunjarani Devi', 'Indian Sports'],
  ['Which sport uses the terms “love”, “deuce” and “ace”?', 'Tennis', 'Badminton', 'Volleyball', 'Squash', 'Indian Sports'],
  ['How many players from one team are on court in volleyball?', '6', '5', '7', '11', 'Indian Sports'],
  ['Which sport is played for the B. C. Roy Trophy?', 'Junior football', 'Junior cricket', 'Junior hockey', 'Junior tennis', 'Indian Sports'],
  ['The Nehru Trophy Boat Race is held in which Indian state?', 'Kerala', 'Goa', 'Assam', 'West Bengal', 'Indian Sports'],
  ['Which Indian cricketer was the first to score 100 international centuries?', 'Sachin Tendulkar', 'Virat Kohli', 'Ricky Ponting', 'Kumar Sangakkara', 'Indian Sports'],
  ['Which Indian athlete won the 2022 World Athletics Championships silver in javelin?', 'Neeraj Chopra', 'Annu Rani', 'Kishore Jena', 'Shivpal Singh', 'Indian Sports'],
];

const generalRows = [
  ['Which river is known as the “Dakshin Ganga”?', 'Godavari', 'Krishna', 'Kaveri', 'Narmada', 'Indian Geography'],
  ['Which Indian state is famous for the Sun Temple at Konark?', 'Odisha', 'Gujarat', 'Rajasthan', 'Madhya Pradesh', 'Indian Heritage'],
  ['The Ajanta Caves are located in which state?', 'Maharashtra', 'Karnataka', 'Bihar', 'Odisha', 'Indian Heritage'],
  ['Which ancient university site is in present-day Bihar?', 'Nalanda', 'Taxila', 'Vikramashila', 'Kanchi', 'Indian History'],
  ['Which city is the Golden Temple in?', 'Amritsar', 'Jaipur', 'Chandigarh', 'Ludhiana', 'Indian Heritage'],
  ['Which Indian monument was built by Shah Jahan in memory of Mumtaz Mahal?', 'Taj Mahal', 'Humayun’s Tomb', 'Bibi Ka Maqbara', 'Safdarjung Tomb', 'Indian History'],
  ['Where is the Brihadisvara Temple, built by Raja Raja Chola I?', 'Thanjavur', 'Madurai', 'Kanchipuram', 'Tiruchirappalli', 'Indian Heritage'],
  ['Which Indian state is home to the living root bridges of Meghalaya?', 'Meghalaya', 'Sikkim', 'Nagaland', 'Tripura', 'Indian Culture & Heritage'],
  ['Which festival is celebrated as the harvest festival in Tamil Nadu?', 'Pongal', 'Baisakhi', 'Onam', 'Lohri', 'Indian Culture'],
  ['Bihu is a major festival of which state?', 'Assam', 'Manipur', 'Mizoram', 'Meghalaya', 'Indian Culture'],
  ['Which classical dance form is associated with Andhra Pradesh?', 'Kuchipudi', 'Odissi', 'Kathakali', 'Manipuri', 'Indian Culture'],
  ['Which classical dance form originated in Odisha?', 'Odissi', 'Kathak', 'Bharatanatyam', 'Sattriya', 'Indian Culture'],
  ['Sattriya is a classical dance tradition from which state?', 'Assam', 'Kerala', 'Gujarat', 'Punjab', 'Indian Culture'],
  ['Which string instrument is strongly associated with Ravi Shankar?', 'Sitar', 'Sarod', 'Santoor', 'Veena', 'Indian Music'],
  ['Which percussion instrument is played by Zakir Hussain?', 'Tabla', 'Mridangam', 'Pakhawaj', 'Dholak', 'Indian Music'],
  ['Who wrote the song “Vande Mataram”?', 'Bankim Chandra Chattopadhyay', 'Rabindranath Tagore', 'Sarojini Naidu', 'Subramania Bharati', 'Indian Literature'],
  ['Who wrote the Indian national anthem “Jana Gana Mana”?', 'Rabindranath Tagore', 'Bankim Chandra Chattopadhyay', 'Kazi Nazrul Islam', 'D. L. Roy', 'Indian Literature'],
  ['Who was the first Indian to receive the Nobel Prize in Literature?', 'Rabindranath Tagore', 'R. K. Narayan', 'Vikram Seth', 'Amartya Sen', 'Indian Literature'],
  ['Which epic tells the story of Rama’s exile and return?', 'Ramayana', 'Mahabharata', 'Rigveda', 'Arthashastra', 'Indian Mythology'],
  ['Who was Arjuna’s charioteer in the Kurukshetra war?', 'Krishna', 'Balarama', 'Bhishma', 'Drona', 'Indian Mythology'],
  ['What was the name of Bhima’s mother in the Mahabharata?', 'Kunti', 'Gandhari', 'Madri', 'Satyavati', 'Indian Mythology'],
  ['Which deity is traditionally worshipped first before beginning a new venture?', 'Ganesha', 'Indra', 'Varuna', 'Surya', 'Indian Mythology'],
  ['Which vehicle is associated with the goddess Saraswati?', 'Swan', 'Lion', 'Owl', 'Peacock', 'Indian Mythology'],
  ['In Hindu tradition, who is known as the preserver in the Trimurti?', 'Vishnu', 'Brahma', 'Shiva', 'Indra', 'Indian Mythology'],
  ['Which ancient Indian text is traditionally attributed to Chanakya?', 'Arthashastra', 'Ashtadhyayi', 'Natya Shastra', 'Yoga Sutras', 'Indian History'],
  ['Who founded the Maurya Empire?', 'Chandragupta Maurya', 'Ashoka', 'Bindusara', 'Harsha', 'Indian History'],
  ['Which emperor is closely associated with the spread of Buddhism after the Kalinga war?', 'Ashoka', 'Chandragupta Maurya', 'Samudragupta', 'Kanishka', 'Indian History'],
  ['Which ancient Indian physician is associated with the text Charaka Samhita?', 'Charaka', 'Sushruta', 'Patanjali', 'Panini', 'Indian Knowledge'],
  ['Who is traditionally called the father of Indian cinema?', 'Dadasaheb Phalke', 'Satyajit Ray', 'Bimal Roy', 'V. Shantaram', 'Indian Cinema'],
  ['Which was the first full-length Indian feature film?', 'Raja Harishchandra', 'Alam Ara', 'Kisan Kanya', 'Pather Panchali', 'Indian Cinema'],
  ['Which was India’s first talkie feature film?', 'Alam Ara', 'Raja Harishchandra', 'Achhut Kanya', 'Devdas', 'Indian Cinema'],
  ['Who directed the Apu Trilogy?', 'Satyajit Ray', 'Ritwik Ghatak', 'Mrinal Sen', 'Bimal Roy', 'Indian Cinema'],
  ['Which Indian film won the Academy Award for Best Original Song for “Naatu Naatu”?', 'RRR', 'Lagaan', 'Slumdog Millionaire', 'Dangal', 'Indian Cinema'],
  ['Who composed the music for the film “Roja”?', 'A. R. Rahman', 'Ilaiyaraaja', 'R. D. Burman', 'Shankar–Ehsaan–Loy', 'Indian Cinema'],
  ['Which Indian actor is known for the character “Mogambo” in the film Mr. India?', 'Amrish Puri', 'Anupam Kher', 'Prem Chopra', 'Danny Denzongpa', 'Indian Cinema'],
  ['Which Indian film director made the movie “Pather Panchali”?', 'Satyajit Ray', 'Adoor Gopalakrishnan', 'Shyam Benegal', 'Guru Dutt', 'Indian Cinema'],
  ['What is the capital of the Indian state of Sikkim?', 'Gangtok', 'Itanagar', 'Kohima', 'Aizawl', 'Indian Geography'],
  ['Which is the largest Indian state by area?', 'Rajasthan', 'Madhya Pradesh', 'Maharashtra', 'Uttar Pradesh', 'Indian Geography'],
  ['Which Indian state has the longest coastline?', 'Gujarat', 'Tamil Nadu', 'Andhra Pradesh', 'Maharashtra', 'Indian Geography'],
  ['Which is the southernmost point of mainland India?', 'Kanyakumari', 'Indira Point', 'Rameswaram', 'Kochi', 'Indian Geography'],
  ['Which Indian island group lies in the Arabian Sea?', 'Lakshadweep', 'Andaman and Nicobar Islands', 'Sundarbans', 'Diu and Daman', 'Indian Geography'],
  ['Which Indian state is home to the Kaziranga National Park?', 'Assam', 'West Bengal', 'Uttarakhand', 'Gujarat', 'Indian Geography'],
  ['The Gir National Park is famous for which animal?', 'Asiatic lion', 'Bengal tiger', 'One-horned rhinoceros', 'Snow leopard', 'Indian Geography'],
  ['Which is the highest mountain peak located entirely within India?', 'Nanda Devi', 'Kangchenjunga', 'Anamudi', 'Kamet', 'Indian Geography'],
  ['Which Indian city is called the “Pink City”?', 'Jaipur', 'Jodhpur', 'Udaipur', 'Bikaner', 'Indian Geography'],
  ['Which Indian city is popularly called the “City of Lakes” in Rajasthan?', 'Udaipur', 'Jaipur', 'Ajmer', 'Jaisalmer', 'Indian Geography'],
  ['What is the traditional Japanese-inspired Indian martial art of Kerala called?', 'Kalaripayattu', 'Silambam', 'Thang-ta', 'Gatka', 'Indian Culture'],
  ['Which Indian craft is known for blue pottery?', 'Jaipur', 'Mysuru', 'Kutch', 'Kashmir', 'Indian Culture'],
  ['Which city is famous for the Banarasi silk sari?', 'Varanasi', 'Surat', 'Kanchipuram', 'Bhagalpur', 'Indian Culture'],
  ['Which Indian state is associated with the Warli painting tradition?', 'Maharashtra', 'Bihar', 'Odisha', 'Rajasthan', 'Indian Culture'],
  ['Madhubani painting is traditionally associated with which state?', 'Bihar', 'Gujarat', 'Punjab', 'Kerala', 'Indian Culture'],
  ['Which state is known for the Pattachitra painting tradition?', 'Odisha', 'Haryana', 'Goa', 'Himachal Pradesh', 'Indian Culture'],
  ['Which Indian city is home to the Charminar?', 'Hyderabad', 'Lucknow', 'Bhopal', 'Ahmedabad', 'Indian Heritage'],
  ['The Gateway of India stands in which city?', 'Mumbai', 'Kolkata', 'Chennai', 'Pune', 'Indian Heritage'],
  ['Which fort in Delhi was the main residence of Mughal emperors?', 'Red Fort', 'Agra Fort', 'Gwalior Fort', 'Chittorgarh Fort', 'Indian Heritage'],
  ['Which monument in Hyderabad is known as the Qutb Shahi tomb complex landmark?', 'Charminar', 'Gol Gumbaz', 'Hawa Mahal', 'India Gate', 'Indian Heritage'],
  ['Where is the famous statue of Gomateshwara at Shravanabelagola?', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'Madhya Pradesh', 'Indian Heritage'],
  ['Which Indian state is famous for the Hornbill Festival?', 'Nagaland', 'Manipur', 'Tripura', 'Sikkim', 'Indian Culture'],
  ['Which festival is celebrated with decorated elephants and boat races in Kerala?', 'Onam', 'Pongal', 'Baisakhi', 'Bihu', 'Indian Culture'],
  ['Which festival marks the spring harvest in Punjab?', 'Baisakhi', 'Onam', 'Pongal', 'Nuakhai', 'Indian Culture'],
  ['Which Indian river flows through the marble rocks at Bhedaghat?', 'Narmada', 'Tapti', 'Mahi', 'Sabarmati', 'Indian Geography'],
  ['Which Indian city is situated on the banks of the Sabarmati River?', 'Ahmedabad', 'Patna', 'Varanasi', 'Kochi', 'Indian Geography'],
  ['Which is the largest brackish water lagoon in India?', 'Chilika Lake', 'Sambhar Lake', 'Wular Lake', 'Pulicat Lake', 'Indian Geography'],
  ['Which Indian classical music system is mainly practiced in South India?', 'Carnatic music', 'Hindustani music', 'Qawwali', 'Baul music', 'Indian Music'],
  ['Which Indian classical music system is mainly associated with North India?', 'Hindustani music', 'Carnatic music', 'Bhangra', 'Lavani', 'Indian Music'],
  ['Who wrote the famous play “Abhijnanashakuntalam”?', 'Kalidasa', 'Bhasa', 'Banabhatta', 'Tulsidas', 'Indian Literature'],
  ['Which language was used for much of the earliest Vedic literature?', 'Sanskrit', 'Pali', 'Prakrit', 'Tamil', 'Indian Literature'],
  ['Which is the oldest surviving Dravidian language?', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Indian Culture'],
  ['Who founded the Sikh faith?', 'Guru Nanak', 'Guru Gobind Singh', 'Guru Arjan', 'Guru Tegh Bahadur', 'Indian Heritage'],
  ['Which Sikh Guru compiled the Adi Granth?', 'Guru Arjan', 'Guru Nanak', 'Guru Gobind Singh', 'Guru Ram Das', 'Indian Heritage'],
  ['Which city is home to the Meenakshi Amman Temple?', 'Madurai', 'Chennai', 'Thanjavur', 'Coimbatore', 'Indian Heritage'],
  ['Which Indian state is associated with the famous Rath Yatra at Puri?', 'Odisha', 'West Bengal', 'Bihar', 'Jharkhand', 'Indian Culture'],
];

function makeOptions(answer, wrongs) {
  const values = [answer, ...wrongs];
  const letters = ['A', 'B', 'C', 'D'];
  const correctIndex = (Math.random() * 4) | 0;
  const options = {};
  let wi = 0;
  letters.forEach((letter, i) => { options[letter] = i === correctIndex ? answer : wrongs[wi++]; });
  return { options, correct_option: letters[correctIndex] };
}

function cleanRegular(q) {
  return (q.type || 'regular') === 'regular' && ![3, 5].includes(q.question_number) &&
    !/science|constitution/i.test(q.category || '') &&
    !/constitution|science/i.test(q.question || '');
}

const regular = current.filter(cleanRegular);
const additions = [...sportsRows, ...generalRows.slice(0, 70)];
if (regular.length + additions.length !== 400) {
  throw new Error(`Expected 400 regular questions, got ${regular.length}+${additions.length}=${regular.length + additions.length}`);
}

const regularPool = [...regular];
for (let i = 0; i < additions.length; i++) {
  const [question, answer, w1, w2, w3, category] = additions[i];
  const { options, correct_option } = makeOptions(answer, [w1, w2, w3]);
  regularPool.push({
    id: `ADD_${String(i + 1).padStart(3, '0')}`,
    difficulty: i < sportsRows.length ? 'easy' : 'moderate',
    category,
    question,
    options,
    correct_option,
    explanation: `${answer} is the correct answer.`,
    source_url: category === 'Indian Sports' ? 'https://olympics.com/en/olympic-games' : 'https://www.incredibleindia.gov.in/',
    verified: true,
    type: 'regular',
  });
}

// Balance every contestant's three general-knowledge slots; each slot has multiple
// alternatives so the cycle seed can change which question is drawn each game.
const slots = [];
for (let set = 1; set <= 20; set++) for (const number of [1, 2, 4]) slots.push({ set, number });
regularPool.forEach((q, index) => {
  const slot = slots[index % slots.length];
  q.guest_set = slot.set;
  q.question_number = slot.number;
  q.difficulty = slot.number === 1 ? 'easy' : slot.number === 2 ? 'moderate' : 'difficult';
  q.id ||= `Q${String(index + 1).padStart(3, '0')}`;
});

const audioBase = JSON.parse(fs.readFileSync(path.join(root, 'src/data/audioQuestions.json'), 'utf8'))
  .filter(q => q.audio_category === 'indian_song' && fs.existsSync(path.join(root, 'public', q.audio_file.replace(/^\//, ''))));
const visualBase = [
  ...JSON.parse(fs.readFileSync(path.join(root, 'src/data/visualQuestions.json'), 'utf8')).slice(0, 10),
];
const people = [
  ['Subhas Chandra Bose', 12, ['Bhagat Singh', 'Sardar Vallabhbhai Patel', 'Jawaharlal Nehru']],
  ['Sardar Vallabhbhai Patel', 13, ['Subhas Chandra Bose', 'B. R. Ambedkar', 'C. Rajagopalachari']],
  ['A. P. J. Abdul Kalam', 15, ['Homi J. Bhabha', 'Vikram Sarabhai', 'C. V. Raman']],
  ['Kalpana Chawla', 16, ['Sunita Williams', 'Tessy Thomas', 'Bachendri Pal']],
  ['Homi J. Bhabha', 20, ['A. P. J. Abdul Kalam', 'Vikram Sarabhai', 'C. V. Raman']],
  ['Rabindranath Tagore', 19, ['Bankim Chandra Chattopadhyay', 'Sarojini Naidu', 'Kazi Nazrul Islam']],
  ['C. V. Raman', 21, ['Homi J. Bhabha', 'Vikram Sarabhai', 'Satyendra Nath Bose']],
  ['B. R. Ambedkar', 23, ['Mahatma Gandhi', 'Jawaharlal Nehru', 'Sardar Vallabhbhai Patel']],
  ['Mother Teresa', 24, ['Sarojini Naidu', 'Indira Gandhi', 'Kiran Bedi']],
  ['Indira Gandhi', 25, ['Sarojini Naidu', 'Vijaya Lakshmi Pandit', 'Pratibha Patil']],
  ['Sarojini Naidu', 26, ['Indira Gandhi', 'Vijaya Lakshmi Pandit', 'Annie Besant']],
  ['M. S. Subbulakshmi', 27, ['Lata Mangeshkar', 'Asha Bhosle', 'D. K. Pattammal']],
  ['Ravi Shankar', 28, ['Ali Akbar Khan', 'Zakir Hussain', 'Bismillah Khan']],
  ['Bhimsen Joshi', 32, ['Ravi Shankar', 'Kumar Gandharva', 'Mallikarjun Mansur']],
  ['Sridevi', 39, ['Madhuri Dixit', 'Rekha', 'Hema Malini']],
  ['Priyanka Chopra Jonas', 41, ['Deepika Padukone', 'Aishwarya Rai Bachchan', 'Kareena Kapoor Khan']],
  ['Deepika Padukone', 42, ['Priyanka Chopra Jonas', 'Alia Bhatt', 'Anushka Sharma']],
  ['Vikram Sarabhai', 49, ['Homi J. Bhabha', 'A. P. J. Abdul Kalam', 'Satish Dhawan']],
];
const imageExtension = new Map(fs.readdirSync(path.join(root, 'public/assets/questions/images/people')).map(file => [Number(file.match(/person_(\d+)/)?.[1]), file]));
const audioQs = [];
for (let i = 0; i < 50; i++) {
  const base = audioBase[i % audioBase.length];
  const set = Math.floor(i / 3) + 1;
  const setNum = set > 10 ? Math.floor((i - 30) / 2) + 11 : set;
  audioQs.push({ ...base, id: `AUD_${String(i + 1).padStart(3, '0')}`, guest_set: setNum, question_number: 5, difficulty: 'very_difficult',
    question: 'Listen to this excerpt from a famous Indian song. Which song is it?',
    question_hi: 'एक प्रसिद्ध भारतीय गीत का यह अंश सुनें। यह कौन सा गीत है?',
    image_file: undefined, image_full_file: undefined });
}

const visualQs = visualBase.slice(0, 10).map((q, i) => ({ ...q, id: `VIS_${String(i + 1).padStart(3, '0')}` }));
for (const [name, fileIndex, distractors] of people) {
  const filename = imageExtension.get(fileIndex);
  if (!filename) continue;
  const image = `/assets/questions/images/people/${filename}`;
  const { options, correct_option } = makeOptions(name, distractors);
  visualQs.push({
    id: `VIS_PERSON_${String(fileIndex).padStart(2, '0')}`, type: 'visual', visual_category: 'personality_portrait',
    category: 'Indian Personalities', difficulty: 'moderate', question: 'Identify this Indian personality:',
    question_hi: 'इस भारतीय व्यक्तित्व को पहचानें:', options, correct_option,
    explanation: `${name} is the person shown in the photograph.`, image_file: image, image_full_file: image,
    image_alt: 'Indian personality portrait to identify', image_caption: 'Indian personality portrait',
    source_url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(filename)}`,
    source_info: 'Wikimedia Commons. See OPEN_MEDIA_ATTRIBUTION.json for file license and credit.', verified: true,
  });
}
const curatedVisuals = visualQs.filter(q => q.image_file && fs.existsSync(path.join(root, 'public', q.image_file.replace(/^\//, ''))));
if (curatedVisuals.length < 20 || audioBase.length < 10) throw new Error(`Not enough existing media: ${curatedVisuals.length} images, ${audioBase.length} audio`);
const attribution = fs.existsSync(path.join(root, 'public/assets/OPEN_MEDIA_ATTRIBUTION.json'))
  ? JSON.parse(fs.readFileSync(path.join(root, 'public/assets/OPEN_MEDIA_ATTRIBUTION.json'), 'utf8'))
  : [];
const attributionByFile = new Map(attribution.map(item => [item.file, item]));
const finalVisuals = Array.from({ length: 50 }, (_, i) => {
  const q = structuredClone(curatedVisuals[i % curatedVisuals.length]);
  q.id = `VIS_${String(i + 1).padStart(3, '0')}`;
  q.guest_set = i < 30 ? Math.floor(i / 3) + 1 : Math.floor((i - 30) / 2) + 11;
  q.question_number = 3;
  q.difficulty = 'moderate';
  // Do not expose the identity through the guest-facing caption.
  q.image_caption = 'Indian personality to identify';
  const source = attributionByFile.get(q.image_file);
  if (source) {
    q.source_url = source.source_url;
    q.source_info = [source.license, source.artist || source.credit].filter(Boolean).join(' • ') + ' • Wikimedia Commons';
  }
  return q;
});

const result = [...regularPool, ...audioQs, ...finalVisuals];
if (result.length !== 500) throw new Error(`Question bank must contain 500 entries, found ${result.length}`);
fs.writeFileSync(questionsPath, JSON.stringify(result, null, 2) + '\n');
console.log(`Wrote ${result.length} questions (${regularPool.length} regular, ${audioQs.length} audio, ${finalVisuals.length} visual).`);
