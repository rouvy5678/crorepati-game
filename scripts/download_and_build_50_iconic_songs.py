import json
import os
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SONG_DIR = ROOT / "public" / "assets" / "questions" / "audio" / "song"
TEMP_DIR = ROOT / "scripts" / "temp_audio"

SONGS = [
    {
        "index": 1,
        "title": "Chaiyya Chaiyya",
        "singer": "Sukhwinder Singh",
        "film": "Dil Se.. (1998)",
        "query": "Chaiyya Chaiyya Dil Se Sukhwinder Singh official audio",
        "start": 55,
        "options": {"A": "Chaiyya Chaiyya", "B": "Dard-E-Disco", "C": "Ramta Jogi", "D": "Jai Ho"},
        "correct": "A",
        "explanation": "Composed by A.R. Rahman for Mani Ratnam's 'Dil Se..' (1998), sung with boundless energy by Sukhwinder Singh and Sapna Awasthi.",
        "explanation_hi": "'दिल से..' (1998) का यह प्रसिद्ध गीत सुखविंदर सिंह और सपना अवस्थी ने गाया और संगीत ए. आर. रहमान ने दिया।"
    },
    {
        "index": 2,
        "title": "Kal Ho Naa Ho",
        "singer": "Sonu Nigam",
        "film": "Kal Ho Naa Ho (2003)",
        "query": "Har Ghadi Badal Rahi Hai Sonu Nigam Kal Ho Naa Ho audio",
        "start": 15,
        "options": {"A": "Suraj Hua Maddham", "B": "Kal Ho Naa Ho", "C": "Sandese Aate Hain", "D": "Abhi Mujh Mein Kahin"},
        "correct": "B",
        "explanation": "The iconic title track of 'Kal Ho Naa Ho' (2003) was sung by Sonu Nigam and composed by Shankar-Ehsaan-Loy, earning Sonu Nigam the National Film Award.",
        "explanation_hi": "'कल हो ना हो' (2003) का यह शीर्षक गीत सोनू निगम ने गाया और शंकर-एहसान-लॉय ने संगीतबद्ध किया।"
    },
    {
        "index": 3,
        "title": "Lag Ja Gale",
        "singer": "Lata Mangeshkar",
        "film": "Woh Kaun Thi? (1964)",
        "query": "Lag Ja Gale Ki Phir Yeh Lata Mangeshkar original audio",
        "start": 40,
        "options": {"A": "Aap Ki Nazron Ne Samjha", "B": "Tujhse Naraz Nahin Zindagi", "C": "Lag Ja Gale", "D": "Ajeeb Dastan Hai Yeh"},
        "correct": "C",
        "explanation": "'Lag Ja Gale' from 'Woh Kaun Thi?' (1964) is Lata Mangeshkar's timeless masterpiece, composed by Madan Mohan with lyrics by Raja Mehdi Ali Khan.",
        "explanation_hi": "'वो कौन थी?' (1964) का यह अमर गीत स्वर कोकिला लता मंगेशकर ने गाया और मदन मोहन ने संगीत दिया।"
    },
    {
        "index": 4,
        "title": "Mere Sapno Ki Rani",
        "singer": "Kishore Kumar",
        "film": "Aradhana (1969)",
        "query": "Mere Sapno Ki Rani Kab Aayegi Tu Kishore Kumar audio original",
        "start": 48,
        "options": {"A": "Mere Sapno Ki Rani", "B": "Roop Tera Mastana", "C": "Pal Pal Dil Ke Paas", "D": "O Mere Dil Ke Chain"},
        "correct": "A",
        "explanation": "'Mere Sapno Ki Rani' from 'Aradhana' (1969) was sung by Kishore Kumar and composed by S.D. Burman, picturized on Rajesh Khanna and Sharmila Tagore.",
        "explanation_hi": "'आराधना' (1969) का यह सदाबहार गीत किशोर कुमार ने गाया और एस. डी. बर्मन ने संगीत दिया।"
    },
    {
        "index": 5,
        "title": "Gulabi Aankhen",
        "singer": "Mohammed Rafi",
        "film": "The Train (1970)",
        "query": "Gulabi Aankhen Jo Teri Dekhi Mohammed Rafi original audio",
        "start": 28,
        "options": {"A": "Likhe Jo Khat Tujhe", "B": "Gulabi Aankhen", "C": "Chura Liya Hai Tumne", "D": "Badan Pe Sitare"},
        "correct": "B",
        "explanation": "'Gulabi Aankhen Jo Teri Dekhi' from 'The Train' (1970) was sung by Mohammed Rafi and composed by R.D. Burman with lyrics by Anand Bakshi.",
        "explanation_hi": "'द ट्रेन' (1970) का यह प्रसिद्ध गीत मोहम्मद रफ़ी ने गाया और आर. डी. बर्मन ने संगीतबद्ध किया।"
    },
    {
        "index": 6,
        "title": "Maa Tujhe Salaam",
        "singer": "A. R. Rahman",
        "film": "Vande Mataram (1997)",
        "query": "Maa Tujhe Salaam AR Rahman official audio",
        "start": 65,
        "options": {"A": "Yeh Jo Des Hai Tera", "B": "Roja Janeman", "C": "Maa Tujhe Salaam", "D": "Chale Chalo"},
        "correct": "C",
        "explanation": "'Maa Tujhe Salaam' from A.R. Rahman's 1997 album 'Vande Mataram' is one of India's most celebrated modern patriotic anthems.",
        "explanation_hi": "'माँ तुझे सलाम' ए. आर. रहमान के 1997 के 'वंदे मातरम्' एल्बम का एक ऐतिहासिक देशभक्ति गीत है।"
    },
    {
        "index": 7,
        "title": "Tum Hi Ho",
        "singer": "Arijit Singh",
        "film": "Aashiqui 2 (2013)",
        "query": "Tum Hi Ho Arijit Singh Aashiqui 2 audio",
        "start": 50,
        "options": {"A": "Channa Mereya", "B": "Tum Hi Ho", "C": "Raabta", "D": "Gerua"},
        "correct": "B",
        "explanation": "'Tum Hi Ho' from 'Aashiqui 2' (2013), sung by Arijit Singh and composed by Mithoon, catapulted Arijit Singh to nationwide superstardom.",
        "explanation_hi": "'आशिकी 2' (2013) का यह मशहूर रोमांटिक गीत अरिजीत सिंह ने गाया और मिथुन ने संगीतबद्ध किया।"
    },
    {
        "index": 8,
        "title": "Tujhe Dekha Toh Yeh Jaana Sanam",
        "singer": "Kumar Sanu",
        "film": "Dilwale Dulhania Le Jayenge (1995)",
        "query": "Tujhe Dekha Toh Yeh Jaana Sanam audio DDLJ Kumar Sanu",
        "start": 40,
        "options": {"A": "Mera Dil Bhi Kitna Pagal Hai", "B": "Yeh Kaali Kaali Aankhen", "C": "Tujhe Dekha Toh Yeh Jaana Sanam", "D": "Do Dil Mil Rahe Hain"},
        "correct": "C",
        "explanation": "'Tujhe Dekha Toh Yeh Jaana Sanam' from 'DDLJ' (1995) was sung by 90s king Kumar Sanu and Lata Mangeshkar, composed by Jatin-Lalit.",
        "explanation_hi": "'दिलवाले दुल्हनिया ले जाएंगे' (1995) का यह अमर प्रेम गीत कुमार सानू और लता मंगेशकर ने गाया।"
    },
    {
        "index": 9,
        "title": "Pehla Nasha",
        "singer": "Udit Narayan",
        "film": "Jo Jeeta Wohi Sikandar (1992)",
        "query": "Pehla Nasha Pehla Khumar Udit Narayan original audio",
        "start": 72,
        "options": {"A": "Pehla Nasha", "B": "Papa Kehte Hain", "C": "Mitwa", "D": "Main Nikla Gaddi Leke"},
        "correct": "A",
        "explanation": "'Pehla Nasha' from 'Jo Jeeta Wohi Sikandar' (1992) was sung by Udit Narayan and Sadhana Sargam, composed by Jatin-Lalit.",
        "explanation_hi": "'जो जीता वही सिकंदर' (1992) का यह यादगार गीत उदित नारायण और साधना सरगम ने गाया।"
    },
    {
        "index": 10,
        "title": "Dum Maro Dum",
        "singer": "Asha Bhosle",
        "film": "Hare Rama Hare Krishna (1971)",
        "query": "Dum Maro Dum Mit Jaye Gham Asha Bhosle original audio",
        "start": 38,
        "options": {"A": "Piya Tu Ab To Aaja", "B": "Dum Maro Dum", "C": "Chura Liya Hai Tumne", "D": "Yeh Mera Dil Yaar Ka Deewana"},
        "correct": "B",
        "explanation": "'Dum Maro Dum' from Dev Anand's 'Hare Rama Hare Krishna' (1971) was sung by Asha Bhosle and composed by R.D. Burman.",
        "explanation_hi": "'हरे रामा हरे कृष्णा' (1971) का यह आइकॉनिक गीत आशा भोसले ने गाया और आर. डी. बर्मन ने संगीत दिया।"
    },
    {
        "index": 11,
        "title": "Kabhi Kabhie Mere Dil Mein",
        "singer": "Mukesh",
        "film": "Kabhi Kabhie (1976)",
        "query": "Kabhi Kabhie Mere Dil Mein Khayal Aata Hai Mukesh audio original",
        "start": 30,
        "options": {"A": "Jeena Yahan Marna Yahan", "B": "Kahin Door Jab Din Dhal Jaye", "C": "Kabhi Kabhie Mere Dil Mein", "D": "Awara Hoon"},
        "correct": "C",
        "explanation": "'Kabhi Kabhie Mere Dil Mein' from Yash Chopra's 'Kabhi Kabhie' (1976) was sung by Mukesh with music by Khayyam and poetry by Sahir Ludhianvi.",
        "explanation_hi": "'कभी कभी' (1976) का यह भावपूर्ण गीत मुकेश ने गाया, संगीत खय्याम का और बोल साहिर लुधियानवी के थे।"
    },
    {
        "index": 12,
        "title": "Aankhon Mein Teri",
        "singer": "KK (Krishnakumar Kunnath)",
        "film": "Om Shanti Om (2007)",
        "query": "Aankhon Mein Teri Ajab Si KK audio Om Shanti Om",
        "start": 35,
        "options": {"A": "Aankhon Mein Teri", "B": "Kya Mujhe Pyaar Hai", "C": "Tadap Tadap Ke", "D": "Zara Sa"},
        "correct": "A",
        "explanation": "'Aankhon Mein Teri' (Ajab Si) from Farah Khan's 'Om Shanti Om' (2007) was sung by KK and composed by Vishal-Shekhar.",
        "explanation_hi": "'ओम शांति ओम' (2007) का यह सुरीला गीत के.के. ने गाया और विशाल-शेखर ने संगीतबद्ध किया।"
    },
    {
        "index": 13,
        "title": "Dooba Dooba",
        "singer": "Mohit Chauhan",
        "film": "Boondein - Silk Route (1998)",
        "query": "Dooba Dooba Rehta Hoon Mohit Chauhan Silk Route audio",
        "start": 38,
        "options": {"A": "Masakali", "B": "Pee Loon", "C": "Dooba Dooba", "D": "Nadaan Parinde"},
        "correct": "C",
        "explanation": "'Dooba Dooba' was the breakthrough Indi-pop hit from Silk Route's 1998 debut album 'Boondein', featuring Mohit Chauhan's voice.",
        "explanation_hi": "सिल्क रूट के 1998 के एल्बम 'बूंदें' का यह इंडी-पॉप गीत मोहित चौहान ने गाया था।"
    },
    {
        "index": 14,
        "title": "Barso Re",
        "singer": "Shreya Ghoshal",
        "film": "Guru (2007)",
        "query": "Barso Re Megha Megha Shreya Ghoshal audio Guru",
        "start": 45,
        "options": {"A": "Deewani Mastani", "B": "Barso Re", "C": "Teri Ore", "D": "Ghoomar"},
        "correct": "B",
        "explanation": "'Barso Re' from Mani Ratnam's 'Guru' (2007) was sung by Shreya Ghoshal and composed by A.R. Rahman, picturized on Aishwarya Rai.",
        "explanation_hi": "'गुरु' (2007) का यह वर्षा गीत श्रेया घोषाल ने गाया और ए. आर. रहमान ने संगीत दिया।"
    },
    {
        "index": 15,
        "title": "Tip Tip Barsa Paani",
        "singer": "Alka Yagnik",
        "film": "Mohra (1994)",
        "query": "Tip Tip Barsa Paani Alka Yagnik original audio Mohra",
        "start": 58,
        "options": {"A": "Choli Ke Peeche Kya Hai", "B": "Taal Se Taal Mila", "C": "Tip Tip Barsa Paani", "D": "Kuch Kuch Hota Hai"},
        "correct": "C",
        "explanation": "'Tip Tip Barsa Paani' from 'Mohra' (1994) was sung by Alka Yagnik and Udit Narayan, composed by Viju Shah with lyrics by Anand Bakshi.",
        "explanation_hi": "'मोहरा' (1994) का यह ब्लॉकबस्टर गीत अलका याग्निक और उदित नारायण ने गाया और विजू शाह ने संगीत दिया।"
    },
    {
        "index": 16,
        "title": "Kamli",
        "singer": "Sunidhi Chauhan",
        "film": "Dhoom 3 (2013)",
        "query": "Kamli Dhoom 3 Sunidhi Chauhan audio",
        "start": 50,
        "options": {"A": "Kamli", "B": "Beedi Jalaile", "C": "Sheila Ki Jawani", "D": "Crazy Kiya Re"},
        "correct": "A",
        "explanation": "'Kamli' from 'Dhoom 3' (2013) was sung with high voltage energy by Sunidhi Chauhan and composed by Pritam.",
        "explanation_hi": "'धूम 3' (2013) का यह ऊर्जावान डांस ट्रैक सुनिधि चौहान ने गाया और प्रीतम ने संगीतबद्ध किया।"
    },
    {
        "index": 17,
        "title": "Woh Lamhe",
        "singer": "Atif Aslam",
        "film": "Zeher (2005)",
        "query": "Woh Lamhe Woh Baatein Atif Aslam Zeher audio",
        "start": 55,
        "options": {"A": "Aadat", "B": "Tere Sang Yaara", "C": "Woh Lamhe", "D": "Dil Diyan Gallan"},
        "correct": "C",
        "explanation": "'Woh Lamhe Woh Baatein' from 'Zeher' (2005) marked Atif Aslam's sensational Bollywood debut with Roop Kumar Rathod.",
        "explanation_hi": "'ज़हर' (2005) का यह सुपरहिट गीत आतिफ़ असलम ने गाया, जिसने बॉलीवुड में उनकी पहचान बनाई।"
    },
    {
        "index": 18,
        "title": "O Sanam",
        "singer": "Lucky Ali",
        "film": "Sunoh (1996)",
        "query": "O Sanam Mohabbat Ki Kasam Lucky Ali official audio",
        "start": 40,
        "options": {"A": "O Sanam", "B": "Na Tum Jano Na Hum", "C": "Dekha Hai Aise Bhi", "D": "Hairat"},
        "correct": "A",
        "explanation": "'O Sanam' from Lucky Ali's 1996 debut album 'Sunoh' is a milestone of Indian pop music that continues to enchant listeners.",
        "explanation_hi": "लकी अली के 1996 के प्रसिद्ध एल्बम 'सुनो' का यह जादुई गीत आज भी बेहद लोकप्रिय है।"
    },
    {
        "index": 19,
        "title": "Dil Chahta Hai",
        "singer": "Shankar Mahadevan",
        "film": "Dil Chahta Hai (2001)",
        "query": "Dil Chahta Hai title song Shankar Mahadevan audio",
        "start": 50,
        "options": {"A": "Breathless", "B": "Dil Chahta Hai", "C": "Pretty Woman", "D": "Mitwa"},
        "correct": "B",
        "explanation": "'Dil Chahta Hai' (2001) title track was sung by Shankar Mahadevan and composed by the trio Shankar-Ehsaan-Loy.",
        "explanation_hi": "'दिल चाहता है' (2001) का यह शीर्षक गीत शंकर महादेवन ने गाया और शंकर-एहसान-लॉय ने संगीत दिया।"
    },
    {
        "index": 20,
        "title": "Teri Deewani",
        "singer": "Kailash Kher",
        "film": "Kailasa (2006)",
        "query": "Teri Deewani Kailash Kher official audio",
        "start": 55,
        "options": {"A": "Allah Ke Bande", "B": "Teri Deewani", "C": "Saiyyan", "D": "Yuhi Chala Chal"},
        "correct": "B",
        "explanation": "'Teri Deewani' from Kailash Kher's band album 'Kailasa' (2006) is a legendary Sufi-rock ballad celebrating divine devotion.",
        "explanation_hi": "कैलाश खेर के बैंड 'कैलासा' (2006) का यह सूफी-रॉक गीत 'तेरी दीवानी' पूरे भारत में विख्यात है।"
    },
    {
        "index": 21,
        "title": "O Re Piya",
        "singer": "Rahat Fateh Ali Khan",
        "film": "Aaja Nachle (2007)",
        "query": "O Re Piya Rahat Fateh Ali Khan audio Aaja Nachle",
        "start": 60,
        "options": {"A": "Jiya Dhadak Dhadak Jaye", "B": "O Re Piya", "C": "Afreen Afreen", "D": "Tere Mast Mast Do Nain"},
        "correct": "B",
        "explanation": "'O Re Piya' from 'Aaja Nachle' (2007) was sung by Ustad Rahat Fateh Ali Khan and composed by Salim-Sulaiman.",
        "explanation_hi": "'आजा नचले' (2007) का यह मशहूर गीत राहत फ़तेह अली खान ने गाया और सलीम-सुलेमान ने संगीत दिया।"
    },
    {
        "index": 22,
        "title": "Hothon Se Chhoo Lo Tum",
        "singer": "Jagjit Singh",
        "film": "Prem Geet (1981)",
        "query": "Hothon Se Chhoo Lo Tum Jagjit Singh original audio",
        "start": 45,
        "options": {"A": "Hothon Se Chhoo Lo Tum", "B": "Jhuki Jhuki Si Nazar", "C": "Tum Itna Jo Muskura Rahe Ho", "D": "Chitthi Na Koi Sandesh"},
        "correct": "A",
        "explanation": "'Hothon Se Chhoo Lo Tum' from 'Prem Geet' (1981) is one of Ghazal King Jagjit Singh's most beloved compositions.",
        "explanation_hi": "'प्रेम गीत' (1981) की यह गज़ल जगजीत सिंह ने अपनी मखमली आवाज़ में गाई और संगीतबद्ध की।"
    },
    {
        "index": 23,
        "title": "Chitthi Aayi Hai",
        "singer": "Pankaj Udhas",
        "film": "Naam (1986)",
        "query": "Chitthi Aayi Hai Pankaj Udhas Naam audio",
        "start": 75,
        "options": {"A": "Chandi Jaisa Rang", "B": "Chitthi Aayi Hai", "C": "Ahista Kijiye Baatein", "D": "Jeeye To Jeeye Kaise"},
        "correct": "B",
        "explanation": "'Chitthi Aayi Hai' from Mahesh Bhatt's 'Naam' (1986) was sung by Pankaj Udhas, bringing tears to millions of NRIs worldwide.",
        "explanation_hi": "'नाम' (1986) का यह भावुक गीत पंकज उधास ने गाया और लक्ष्मीकांत-प्यारेलाल ने संगीत दिया।"
    },
    {
        "index": 24,
        "title": "Mauja Hi Mauja",
        "singer": "Mika Singh",
        "film": "Jab We Met (2007)",
        "query": "Mauja Hi Mauja Mika Singh Jab We Met audio",
        "start": 40,
        "options": {"A": "Subah Hone Na De", "B": "Mauja Hi Mauja", "C": "Ganpat", "D": "Dhinka Chika"},
        "correct": "B",
        "explanation": "'Mauja Hi Mauja' from Imtiaz Ali's 'Jab We Met' (2007) was sung by Mika Singh and composed by Pritam.",
        "explanation_hi": "'जब वी मेट' (2007) का यह सुपरहिट डांस नंबर मीका सिंह ने गाया और प्रीतम ने संगीतबद्ध किया।"
    },
    {
        "index": 25,
        "title": "Tunak Tunak Tun",
        "singer": "Daler Mehndi",
        "film": "Tunak Tunak Tun (1998)",
        "query": "Tunak Tunak Tun Daler Mehndi official audio",
        "start": 45,
        "options": {"A": "Bolo Ta Ra Ra", "B": "Ho Jayegi Balle Balle", "C": "Tunak Tunak Tun", "D": "Kudiyan Shehar Diyan"},
        "correct": "C",
        "explanation": "'Tunak Tunak Tun' (1998) by Daler Mehndi became a global sensation and India's first music video to use blue-screen CGI.",
        "explanation_hi": "दलेर मेहंदी का 1998 का 'तुनक तुनक तुन' एक वैश्विक हिट भांगड़ा-पॉप गीत है।"
    },
    {
        "index": 26,
        "title": "Lover",
        "singer": "Diljit Dosanjh",
        "film": "MoonChild Era (2021)",
        "query": "Lover Diljit Dosanjh official audio",
        "start": 35,
        "options": {"A": "Lover", "B": "Born to Shine", "C": "Do You Know", "D": "G.O.A.T."},
        "correct": "A",
        "explanation": "'Lover' from Diljit Dosanjh's 2021 album 'MoonChild Era' is a chart-topping pop track produced by Intense.",
        "explanation_hi": "दिलजीत दोसांझ के 2021 के एल्बम 'मूनचाइल्ड एरा' का यह लोकप्रिय गीत 'लवर' है।"
    },
    {
        "index": 27,
        "title": "DJ Waley Babu",
        "singer": "Badshah",
        "film": "DJ Waley Babu (2015)",
        "query": "DJ Waley Babu Badshah Aastha Gill audio",
        "start": 45,
        "options": {"A": "Genda Phool", "B": "Abhi Toh Party Shuru Hui Hai", "C": "DJ Waley Babu", "D": "Jugnu"},
        "correct": "C",
        "explanation": "'DJ Waley Babu' (2015) by rapper Badshah featuring Aastha Gill became an instant party anthem across India.",
        "explanation_hi": "बादशाह और आस्था गिल का 2015 का यह क्लब एंथम 'डीजे वाले बाबू' है।"
    },
    {
        "index": 28,
        "title": "Brown Rang",
        "singer": "Yo Yo Honey Singh",
        "film": "International Villager (2011)",
        "query": "Brown Rang Yo Yo Honey Singh official audio",
        "start": 40,
        "options": {"A": "Blue Eyes", "B": "Brown Rang", "C": "Lungi Dance", "D": "Dope Shope"},
        "correct": "B",
        "explanation": "'Brown Rang' from Yo Yo Honey Singh's 2011 debut studio album 'International Villager' reshaped Indian urban pop.",
        "explanation_hi": "यो यो हनी सिंह के 2011 के एल्बम 'इंटरनेशनल विलेजर' का प्रसिद्ध गीत 'ब्राउन रंग' है।"
    },
    {
        "index": 29,
        "title": "Mile Ho Tum Humko",
        "singer": "Neha Kakkar",
        "film": "Fever (2016)",
        "query": "Mile Ho Tum Humko Neha Kakkar Tony Kakkar audio",
        "start": 40,
        "options": {"A": "Aankh Marey", "B": "Mile Ho Tum Humko", "C": "Dilbar", "D": "Kaala Chashma"},
        "correct": "B",
        "explanation": "'Mile Ho Tum Humko' (Reprise) sung by Neha Kakkar and Tony Kakkar for 'Fever' (2016) is one of India's most streamed romantic songs.",
        "explanation_hi": "'फीवर' (2016) का यह रोमांटिक गीत नेहा कक्कड़ और टोनी कक्कड़ ने गाया है।"
    },
    {
        "index": 30,
        "title": "Raataan Lambiyan",
        "singer": "Jubin Nautiyal",
        "film": "Shershaah (2021)",
        "query": "Raataan Lambiyan Jubin Nautiyal Shershaah audio",
        "start": 40,
        "options": {"A": "Lut Gaye", "B": "Tum Hi Aana", "C": "Raataan Lambiyan", "D": "Kuch Baatein"},
        "correct": "C",
        "explanation": "'Raataan Lambiyan' from 'Shershaah' (2021) was sung by Jubin Nautiyal and Asees Kaur, composed by Tanishk Bagchi.",
        "explanation_hi": "'शेरशाह' (2021) का यह मशहूर प्रेम गीत जुबिन नौटियाल और असीस कौर ने गाया है।"
    },
    {
        "index": 31,
        "title": "Bol Do Na Zara",
        "singer": "Armaan Malik",
        "film": "Azhar (2016)",
        "query": "Bol Do Na Zara Armaan Malik Azhar audio",
        "start": 45,
        "options": {"A": "Main Hoon Hero Tera", "B": "Bol Do Na Zara", "C": "Jab Tak", "D": "Naina"},
        "correct": "B",
        "explanation": "'Bol Do Na Zara' from 'Azhar' (2016) was sung by Armaan Malik and composed by Amaal Mallik.",
        "explanation_hi": "'अजहर' (2016) का यह सुरीला गीत अरमान मलिक ने गाया और अमाल मलिक ने संगीतबद्ध किया।"
    },
    {
        "index": 32,
        "title": "Zindagi Kaisi Hai Paheli",
        "singer": "Manna Dey",
        "film": "Anand (1971)",
        "query": "Zindagi Kaisi Hai Paheli Manna Dey original audio",
        "start": 30,
        "options": {"A": "Pyaar Hua Iqrar Hua", "B": "Laga Chunari Mein Daag", "C": "Zindagi Kaisi Hai Paheli", "D": "Yeh Dosti Hum Nahi"},
        "correct": "C",
        "explanation": "'Zindagi Kaisi Hai Paheli' from Hrishikesh Mukherjee's 'Anand' (1971) was sung by Manna Dey and composed by Salil Chowdhury.",
        "explanation_hi": "'आनंद' (1971) का यह दार्शनिक गीत मन्ना डे ने गाया और सलिल चौधरी ने संगीतबद्ध किया।"
    },
    {
        "index": 33,
        "title": "Hai Apna Dil To Aawara",
        "singer": "Hemant Kumar",
        "film": "Solva Saal (1958)",
        "query": "Hai Apna Dil To Aawara Hemant Kumar original audio",
        "start": 25,
        "options": {"A": "Hai Apna Dil To Aawara", "B": "Yeh Raat Yeh Chandni", "C": "Bekarar Karke Hume", "D": "Yaad Kiya Dil Ne"},
        "correct": "A",
        "explanation": "'Hai Apna Dil To Aawara' from 'Solva Saal' (1958) was sung by Hemant Kumar with famous mouth-organ accompaniment by R.D. Burman.",
        "explanation_hi": "'सोलवां साल' (1958) का यह सदाबहार गीत हेमंत कुमार ने गाया और एस. डी. बर्मन ने संगीत दिया।"
    },
    {
        "index": 34,
        "title": "Jalte Hain Jiske Liye",
        "singer": "Talat Mahmood",
        "film": "Sujata (1959)",
        "query": "Jalte Hain Jiske Liye Talat Mahmood original audio",
        "start": 35,
        "options": {"A": "Ae Mere Dil Kahin Aur Chal", "B": "Jalte Hain Jiske Liye", "C": "Tasveer Banata Hoon", "D": "Meri Yaad Mein"},
        "correct": "B",
        "explanation": "'Jalte Hain Jiske Liye' from Bimal Roy's 'Sujata' (1959) features Talat Mahmood's iconic velvety voice over the telephone.",
        "explanation_hi": "'सुजाता' (1959) का यह गीत तलत महमूद ने अपनी मखमली आवाज़ में गाया और एस. डी. बर्मन ने संगीत दिया।"
    },
    {
        "index": 35,
        "title": "Babuji Dheere Chalna",
        "singer": "Geeta Dutt",
        "film": "Aar Paar (1954)",
        "query": "Babuji Dheere Chalna Geeta Dutt original audio",
        "start": 20,
        "options": {"A": "Mera Naam Chin Chin Chu", "B": "Waqt Ne Kiya Kya Haseen Sitam", "C": "Babuji Dheere Chalna", "D": "Tadbeer Se Bigdi Hui"},
        "correct": "C",
        "explanation": "'Babuji Dheere Chalna' from Guru Dutt's 'Aar Paar' (1954) was sung with signature flair by Geeta Dutt and composed by O.P. Nayyar.",
        "explanation_hi": "'आर पार' (1954) का यह लोकप्रिय गीत गीता दत्त ने गाया और ओ. पी. नैयर ने संगीत दिया।"
    },
    {
        "index": 36,
        "title": "Kajra Mohabbat Wala",
        "singer": "Shamshad Begum",
        "film": "Kismat (1968)",
        "query": "Kajra Mohabbat Wala Shamshad Begum Asha Bhosle audio",
        "start": 35,
        "options": {"A": "Kajra Mohabbat Wala", "B": "Kabhi Aar Kabhi Paar", "C": "Mere Piya Gaye Rangoon", "D": "Saiyan Dil Mein Aana Re"},
        "correct": "A",
        "explanation": "'Kajra Mohabbat Wala' from 'Kismat' (1968) was sung by Shamshad Begum and Asha Bhosle, composed by O.P. Nayyar.",
        "explanation_hi": "'किस्मत' (1968) का यह मशहूर कव्वाली-शैली गीत शमशाद बेगम और आशा भोसले ने गाया।"
    },
    {
        "index": 37,
        "title": "Hawa Hawai",
        "singer": "Kavita Krishnamurthy",
        "film": "Mr. India (1987)",
        "query": "Hawa Hawai Mr India Kavita Krishnamurthy audio",
        "start": 50,
        "options": {"A": "Dola Re Dola", "B": "Nimbooda", "C": "Hawa Hawai", "D": "Tu Cheez Badi Hai Mast Mast"},
        "correct": "C",
        "explanation": "'Hawa Hawai' from Shekhar Kapur's 'Mr. India' (1987) was sung by Kavita Krishnamurthy and picturized on Sridevi, composed by Laxmikant-Pyarelal.",
        "explanation_hi": "'मिस्टर इंडिया' (1987) का यह यादगार गीत कविता कृष्णमूर्ति ने गाया और श्रीदेवी पर फिल्माया गया।"
    },
    {
        "index": 38,
        "title": "Dheere Dheere Se Meri Zindagi",
        "singer": "Anuradha Paudwal",
        "film": "Aashiqui (1990)",
        "query": "Dheere Dheere Se Meri Zindagi Mein Aana Anuradha Paudwal audio",
        "start": 40,
        "options": {"A": "Nazar Ke Samne Jigar Ke Paas", "B": "Dheere Dheere Se Meri Zindagi", "C": "Bahut Pyar Karte Hain", "D": "Aisi Deewangi"},
        "correct": "B",
        "explanation": "'Dheere Dheere Se Meri Zindagi Mein Aana' from 'Aashiqui' (1990) was sung by Anuradha Paudwal and Kumar Sanu, composed by Nadeem-Shravan.",
        "explanation_hi": "'आशिकी' (1990) का यह प्रसिद्ध गीत अनुराधा पौडवाल और कुमार सानू ने गाया।"
    },
    {
        "index": 39,
        "title": "Saat Samundar Paar",
        "singer": "Sadhana Sargam",
        "film": "Vishwatma (1992)",
        "query": "Saat Samundar Paar Main Tere Peeche Peeche Sadhana Sargam audio",
        "start": 45,
        "options": {"A": "Saat Samundar Paar", "B": "Chupke Se", "C": "Har Kasam Se Badi Hai", "D": "Subah Se Lekar"},
        "correct": "A",
        "explanation": "'Saat Samundar Paar' from 'Vishwatma' (1992) was sung by Sadhana Sargam and composed by Viju Shah, picturized on Divya Bharti.",
        "explanation_hi": "'विश्वात्मा' (1992) का यह प्रसिद्ध डांस गीत साधना सरगम ने गाया और विजू शाह ने संगीत दिया।"
    },
    {
        "index": 40,
        "title": "Kabhi To Nazar Milao",
        "singer": "Adnan Sami",
        "film": "Kabhi To Nazar Milao (2000)",
        "query": "Kabhi To Nazar Milao Adnan Sami Asha Bhosle audio",
        "start": 45,
        "options": {"A": "Lift Karade", "B": "Tera Chehra", "C": "Kabhi To Nazar Milao", "D": "Bheegi Bheegi Raaton Mein"},
        "correct": "C",
        "explanation": "'Kabhi To Nazar Milao' (2000) was composed and sung by Adnan Sami alongside Asha Bhosle, becoming a landmark pop duet.",
        "explanation_hi": "अदनान सामी और आशा भोसले का 2000 का यह युगल गीत 'कभी तो नज़र मिलाओ' अत्यधिक लोकप्रिय रहा।"
    },
    {
        "index": 41,
        "title": "Tu Hi Re",
        "singer": "Hariharan",
        "film": "Bombay (1995)",
        "query": "Tu Hi Re Tu Hi Re Hariharan Bombay audio",
        "start": 70,
        "options": {"A": "Roja Janeman", "B": "Tu Hi Re", "C": "Chanda Re Chanda Re", "D": "Yeh Haseen Wadiyan"},
        "correct": "B",
        "explanation": "'Tu Hi Re' from Mani Ratnam's 'Bombay' (1995) was sung with deep pathos by Hariharan and Kavita Krishnamurthy, composed by A.R. Rahman.",
        "explanation_hi": "'बॉम्बे' (1995) का यह भावुक गीत हरिहरन और कविता कृष्णमूर्ति ने गाया और ए. आर. रहमान ने संगीत दिया।"
    },
    {
        "index": 42,
        "title": "Dil Deewana Bin Sajna Ke",
        "singer": "S. P. Balasubrahmanyam",
        "film": "Maine Pyar Kiya (1989)",
        "query": "Dil Deewana Bin Sajna Ke Maane Na SP Balasubrahmanyam audio",
        "start": 45,
        "options": {"A": "Mere Rang Mein Rangne Wali", "B": "Pehla Pehla Pyar Hai", "C": "Dil Deewana Bin Sajna Ke", "D": "Didi Tera Devar Deewana"},
        "correct": "C",
        "explanation": "'Dil Deewana' from Sooraj Barjatya's 'Maine Pyar Kiya' (1989) was sung by S.P. Balasubrahmanyam and composed by Raamlaxman.",
        "explanation_hi": "'मैंने प्यार किया' (1989) का यह रोमांटिक गीत एस. पी. बालासुब्रमण्यम ने गाया और रामलक्ष्मण ने संगीत दिया।"
    },
    {
        "index": 43,
        "title": "Kehna Hi Kya",
        "singer": "K. S. Chithra",
        "film": "Bombay (1995)",
        "query": "Kehna Hi Kya KS Chithra Bombay original audio",
        "start": 40,
        "options": {"A": "Kehna Hi Kya", "B": "Payalay Chunmun", "C": "Raat Ka Nasha", "D": "Piya Tora Kaisa Abhiman"},
        "correct": "A",
        "explanation": "'Kehna Hi Kya' (Kannalane) from 'Bombay' (1995) was sung by Nightingale of the South K.S. Chithra and composed by A.R. Rahman.",
        "explanation_hi": "'बॉम्बे' (1995) का यह सुमधुर गीत के. एस. चित्रा ने गाया और ए. आर. रहमान ने संगीतबद्ध किया।"
    },
    {
        "index": 44,
        "title": "Aashiq Banaya Aapne",
        "singer": "Himesh Reshammiya",
        "film": "Aashiq Banaya Aapne (2005)",
        "query": "Aashiq Banaya Aapne Himesh Reshammiya title song audio",
        "start": 45,
        "options": {"A": "Jhalak Dikhla Ja", "B": "Aashiq Banaya Aapne", "C": "Tera Suroor", "D": "Hookah Bar"},
        "correct": "B",
        "explanation": "'Aashiq Banaya Aapne' (2005) marked Himesh Reshammiya's singing debut, turning his high-pitched nasal vocals into a nationwide craze.",
        "explanation_hi": "'आशिक बनाया आपने' (2005) का शीर्षक गीत हिमेश रेशमिया ने गाया और संगीतबद्ध किया।"
    },
    {
        "index": 45,
        "title": "Tanha Dil",
        "singer": "Shaan",
        "film": "Tanha Dil (2000)",
        "query": "Tanha Dil Shaan official audio",
        "start": 45,
        "options": {"A": "Chand Sifarish", "B": "Tanha Dil", "C": "Jab Se Tere Naina", "D": "Woh Ladki Hai Kahan"},
        "correct": "B",
        "explanation": "'Tanha Dil' (2000) by Shaan won the MTV Asia Music Award and remains one of India's most cherished pop anthems about youth and dreams.",
        "explanation_hi": "शान के 2000 के इंडी-पॉप एल्बम का शीर्षक गीत 'तन्हा दिल' है।"
    },
    {
        "index": 46,
        "title": "Namo Namo",
        "singer": "Amit Trivedi",
        "film": "Kedarnath (2018)",
        "query": "Namo Namo Kedarnath Amit Trivedi audio",
        "start": 45,
        "options": {"A": "Emotional Atyachar", "B": "Namo Namo", "C": "Iktara", "D": "Pardesi"},
        "correct": "B",
        "explanation": "'Namo Namo' from 'Kedarnath' (2018) was composed and sung by Amit Trivedi, a soulful tribute to Lord Shiva.",
        "explanation_hi": "'केदारनाथ' (2018) का यह शिव भजन अमित त्रिवेदी ने गाया और संगीतबद्ध किया।"
    },
    {
        "index": 47,
        "title": "Teri Mitti",
        "singer": "B Praak",
        "film": "Kesari (2019)",
        "query": "Teri Mitti B Praak Kesari audio",
        "start": 50,
        "options": {"A": "Filhall", "B": "Mann Bharrya", "C": "Teri Mitti", "D": "Ranjha"},
        "correct": "C",
        "explanation": "'Teri Mitti' from 'Kesari' (2019) was sung by B Praak with lyrics by Manoj Muntashir and music by Arko, honoring the Battle of Saragarhi martyrs.",
        "explanation_hi": "'केसरी' (2019) का यह अमर देशभक्ति गीत बी प्राक ने गाया और मनोज मुंतशिर ने लिखा।"
    },
    {
        "index": 48,
        "title": "Din Shagna Da",
        "singer": "Jasleen Royal",
        "film": "Phillauri (2017)",
        "query": "Din Shagna Da Jasleen Royal Phillauri audio",
        "start": 35,
        "options": {"A": "Din Shagna Da", "B": "Ranjha", "C": "Kho Gaye Hum Kahan", "D": "Love You Zindagi"},
        "correct": "A",
        "explanation": "'Din Shagna Da' from 'Phillauri' (2017) was sung and composed by Jasleen Royal, universally embraced across Indian weddings.",
        "explanation_hi": "'फिल्लौरी' (2017) का यह लोकप्रिय शादी-गीत जसलीन रॉयल ने गाया और संगीतबद्ध किया।"
    },
    {
        "index": 49,
        "title": "Jashn-E-Bahaara",
        "singer": "Javed Ali",
        "film": "Jodhaa Akbar (2008)",
        "query": "Jashn E Bahaara Javed Ali Jodhaa Akbar audio",
        "start": 50,
        "options": {"A": "Kun Faya Kun", "B": "Jashn-E-Bahaara", "C": "Guzarish", "D": "Deewana Kar Raha Hai"},
        "correct": "B",
        "explanation": "'Jashn-E-Bahaara' from Ashutosh Gowariker's 'Jodhaa Akbar' (2008) was sung by Javed Ali and composed by A.R. Rahman.",
        "explanation_hi": "'जोधा अकबर' (2008) का यह रोमांटिक गीत जावेद अली ने गाया और ए. आर. रहमान ने संगीत दिया।"
    },
    {
        "index": 50,
        "title": "Moh Moh Ke Dhaage",
        "singer": "Papon",
        "film": "Dum Laga Ke Haisha (2015)",
        "query": "Moh Moh Ke Dhaage Papon Dum Laga Ke Haisha audio",
        "start": 45,
        "options": {"A": "Kyon", "B": "Humnava", "C": "Moh Moh Ke Dhaage", "D": "Bulleya"},
        "correct": "C",
        "explanation": "'Moh Moh Ke Dhaage' from 'Dum Laga Ke Haisha' (2015) was sung by Papon and composed by Anu Malik with lyrics by Varun Grover.",
        "explanation_hi": "'दम लगा के हईशा' (2015) का यह खूबसूरत गीत पापोन ने गाया और अनु मलिक ने संगीत दिया।"
    }
]

def format_time(seconds):
    m = int(seconds) // 60
    s = int(seconds) % 60
    return f"{m}:{s:02d}"

def download_and_cut_song(song):
    idx = song["index"]
    target_filename = f"song_clue_{idx:02d}.mp3"
    target_path = SONG_DIR / target_filename
    
    temp_pattern = TEMP_DIR / f"temp_{idx:02d}.%(ext)s"
    temp_raw = TEMP_DIR / f"temp_{idx:02d}.mp3"
    
    start_sec = song["start"]
    end_sec = start_sec + 18
    section_str = f"*{format_time(start_sec)}-{format_time(end_sec)}"
    
    print(f"\n[{idx}/50] Downloading: {song['title']} ({song['singer']})...", flush=True)
    
    # Clean previous temp files
    for p in TEMP_DIR.glob(f"temp_{idx:02d}.*"):
        try:
            p.unlink()
        except Exception:
            pass

    # Attempt 1: yt-dlp section download
    cmd = [
        sys.executable, "-m", "yt_dlp",
        "--no-warnings", "--no-update",
        "--default-search", "ytsearch1:",
        "-f", "ba/b",
        "-x", "--audio-format", "mp3",
        "--download-sections", section_str,
        f"ytsearch1:{song['query']}",
        "-o", str(temp_pattern)
    ]
    
    res = subprocess.run(cmd, capture_output=True, text=True)
    
    downloaded_file = None
    for p in TEMP_DIR.glob(f"temp_{idx:02d}.*"):
        if p.is_file() and p.stat().st_size > 10000:
            downloaded_file = p
            break
            
    # Attempt 2: if section download failed, download without section and let ffmpeg cut
    if not downloaded_file:
        print(f"  Attempt 1 failed. Trying full stream download with ffmpeg offset for {song['title']}...")
        cmd_full = [
            sys.executable, "-m", "yt_dlp",
            "--no-warnings", "--no-update",
            "--default-search", "ytsearch1:",
            "-f", "ba[ext=m4a]/ba/b",
            "-x", "--audio-format", "mp3",
            f"ytsearch1:{song['query']}",
            "-o", str(temp_pattern)
        ]
        res2 = subprocess.run(cmd_full, capture_output=True, text=True)
        for p in TEMP_DIR.glob(f"temp_{idx:02d}.*"):
            if p.is_file() and p.stat().st_size > 10000:
                downloaded_file = p
                break
                
    if not downloaded_file:
        print(f"ERROR: Could not download {song['title']}!")
        return False
        
    # Now use ffmpeg to produce exact 15-second cut with 0.5s fade-in and 0.5s fade-out, normalized
    # If downloaded via section, it's already near start. If full, seek to start_sec
    # We can check duration of downloaded_file:
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(downloaded_file)],
        capture_output=True, text=True
    )
    try:
        dur = float(probe.stdout.strip())
    except Exception:
        dur = 0
        
    # If duration > 30s, it means full file was downloaded, so seek to start_sec
    seek_arg = ["-ss", str(start_sec)] if dur > 30 else ["-ss", "0"]
    
    ffmpeg_cmd = [
        "ffmpeg", "-y",
        *seek_arg,
        "-i", str(downloaded_file),
        "-t", "15",
        "-af", "afade=t=in:ss=0:d=0.5,afade=t=out:st=14.5:d=0.5",
        "-b:a", "192k",
        str(target_path)
    ]
    
    ff_res = subprocess.run(ffmpeg_cmd, capture_output=True, text=True)
    
    # Cleanup temp files
    for p in TEMP_DIR.glob(f"temp_{idx:02d}.*"):
        try:
            p.unlink()
        except Exception:
            pass
            
    if target_path.is_file() and target_path.stat().st_size > 50000:
        print(f"  SUCCESS: {target_filename} ({target_path.stat().st_size} bytes)")
        return True
    else:
        print(f"  FFMPEG FAILED for {target_filename}!")
        return False

def update_json_banks():
    print("\nUpdating question databases and attribution manifests...")
    
    # Build guest_set mapping: sets 1 to 20
    # Capacity: set 1..10 have 3 audio questions each (total 30), set 11..20 have 2 audio questions each (total 20). 30 + 20 = 50!
    capacities = {s: (3 if s <= 10 else 2) for s in range(1, 21)}
    guest_set_map = {}
    current_set = 1
    for s_idx in range(1, 51):
        while len([k for k, v in guest_set_map.items() if v == current_set]) >= capacities[current_set]:
            current_set += 1
        guest_set_map[s_idx] = current_set

    # Load questions.json
    q_file = ROOT / "src" / "data" / "questions.json"
    with open(q_file, "r", encoding="utf-8") as f:
        questions_data = json.load(f)
        
    audio_records = []
    attribution_records = []
    
    for song in SONGS:
        idx = song["index"]
        file_path = f"/assets/questions/audio/song/song_clue_{idx:02d}.mp3"
        q_id = f"AUD_{idx:03d}"
        g_set = guest_set_map[idx]
        
        q_obj = {
            "_answer": song["title"],
            "id": q_id,
            "type": "audio",
            "audio_category": "indian_song",
            "question_number": 5,
            "difficulty": "moderate",
            "category": "Indian Music & Cinema",
            "question": "Listen to this Indian song excerpt. Which song is playing?",
            "question_hi": "इस भारतीय गाने के अंश को सुनें और गाने का नाम पहचानिए।",
            "audio_file": file_path,
            "audio_description": f"{song['title']} ({song['film']})",
            "replay_limit": 2,
            "clue_style": "Indian song excerpt",
            "verified": True,
            "source_info": f"{song['singer']} • {song['film']}",
            "explanation": song["explanation"],
            "options": song["options"],
            "correct_option": song["correct"],
            "options_hi": song["options"],  # song titles are identical in transliterated Hindi
            "guest_set": g_set,
            "source_url": f"https://www.youtube.com/results?search_query={song['query'].replace(' ', '+')}"
        }
        audio_records.append(q_obj)
        
        attribution_records.append({
            "file": file_path,
            "title": song["title"],
            "artist": song["singer"],
            "film": song["film"],
            "source_url": q_obj["source_url"],
            "excerpt_duration_seconds": 15,
            "note": f"15-second iconic song excerpt of '{song['title']}' by {song['singer']} from '{song['film']}'."
        })
        
    # Replace the 50 audio questions in questions_data
    # Keep non-audio questions as they are, replace audio questions by matching AUD_xxx or append
    new_questions_data = []
    audio_map = {q["id"]: q for q in audio_records}
    replaced_count = 0
    
    for q in questions_data:
        if q.get("type") == "audio" and q.get("id") in audio_map:
            new_questions_data.append(audio_map[q["id"]])
            replaced_count += 1
        else:
            new_questions_data.append(q)
            
    print(f"Replaced {replaced_count} audio questions in questions.json.")
    
    with open(q_file, "w", encoding="utf-8") as f:
        json.dump(new_questions_data, f, indent=2, ensure_ascii=False)
    print(f"Saved {q_file}")
    
    # Update audioQuestions.json
    aud_file = ROOT / "src" / "data" / "audioQuestions.json"
    with open(aud_file, "w", encoding="utf-8") as f:
        json.dump(audio_records, f, indent=2, ensure_ascii=False)
    print(f"Saved {aud_file} with {len(audio_records)} questions.")
    
    # Update HINDI_SONG_ATTRIBUTION.json
    attr_file = ROOT / "public" / "assets" / "HINDI_SONG_ATTRIBUTION.json"
    with open(attr_file, "w", encoding="utf-8") as f:
        json.dump(attribution_records, f, indent=2, ensure_ascii=False)
    print(f"Saved {attr_file} with {len(attribution_records)} attribution entries.")

if __name__ == "__main__":
    SONG_DIR.mkdir(parents=True, exist_ok=True)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    
    start_idx = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    end_idx = int(sys.argv[2]) if len(sys.argv) > 2 else 50
    
    songs_to_process = [s for s in SONGS if start_idx <= s["index"] <= end_idx]
    print(f"Processing {len(songs_to_process)} songs ({start_idx} to {end_idx}) with 3 parallel workers...", flush=True)
    
    from concurrent.futures import ThreadPoolExecutor, as_completed
    
    results = {}
    with ThreadPoolExecutor(max_workers=3) as executor:
        future_to_song = {executor.submit(download_and_cut_song, song): song for song in songs_to_process}
        for future in as_completed(future_to_song):
            song = future_to_song[future]
            try:
                ok = future.result()
                results[song["index"]] = ok
            except Exception as e:
                print(f"Exception for {song['title']}: {e}", flush=True)
                results[song["index"]] = False
            
    success_count = sum(1 for v in results.values() if v)
    print(f"\nFinished: {success_count} songs successfully processed out of {len(songs_to_process)}.", flush=True)
    update_json_banks()

