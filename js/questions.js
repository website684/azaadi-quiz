/* BetterPlace Independence Day Quiz — question bank
   4 sections x 6 questions. `a` is the index of the correct option. */

window.QUIZ = {
  title: "Azaadi Quiz",
  subtitle: "BetterPlace · MG Road",
  secondsPerQuestion: 30,
  sections: [
    {
      id: "struggle",
      name: "The Freedom Struggle",
      tag: "1857 – 1947",
      blurb: "The people, the dates, the moments that broke an empire.",
      accent: "#FF9933",
      icon: "✊",
      questions: [
        {
          q: "“Give me blood, and I will give you freedom.” Who thundered this at his troops in 1944?",
          o: ["Bhagat Singh", "Subhas Chandra Bose", "Bal Gangadhar Tilak", "Chandra Shekhar Azad"],
          a: 1,
          why: "Netaji said it addressing the Indian National Army in Burma, July 1944. His other keeper: “Dilli Chalo.”"
        },
        {
          q: "Gandhi's first mass satyagraha on Indian soil (1917) was fought for indigo farmers in which district?",
          o: ["Kheda, Gujarat", "Bardoli, Gujarat", "Champaran, Bihar", "Guntur, Andhra"],
          a: 2,
          why: "Champaran, Bihar — the moment a London-trained lawyer became the Mahatma. Kheda and Bardoli came later."
        },
        {
          q: "The 1930 Dandi March was a walk of roughly 385 km to break a British tax on what?",
          o: ["Cotton", "Salt", "Opium", "Tea"],
          a: 1,
          why: "Salt. 78 marchers left Sabarmati on 12 March 1930; Gandhi picked up a fistful of salt at Dandi on 6 April."
        },
        {
          q: "Which fiery newspaper did Bal Gangadhar Tilak found to carry nationalism to Marathi readers?",
          o: ["Kesari", "Young India", "Harijan", "Bande Mataram"],
          a: 0,
          why: "Kesari in Marathi, plus Mahratta in English. Young India and Harijan were Gandhi's; Bande Mataram was Aurobindo's."
        },
        {
          q: "After lobbing bombs in the Central Legislative Assembly in 1929, Bhagat Singh and B.K. Dutt did what?",
          o: ["Escaped through the gallery", "Stayed put and let themselves be arrested", "Fled to Lahore in disguise", "Surrendered a week later"],
          a: 1,
          why: "They stood their ground shouting “Inquilab Zindabad” — the arrest was the point. As Bhagat Singh put it, the deaf need a loud noise to hear."
        },
        {
          q: "Who designed the flag that became the blueprint for our tricolour?",
          o: ["Pingali Venkayya", "Surendranath Banerjee", "Abanindranath Tagore", "Madam Bhikaji Cama"],
          a: 0,
          why: "Pingali Venkayya, an Andhra freedom fighter, presented his design to Gandhi in 1921. The Ashoka Chakra replaced the charkha in 1947."
        }
      ]
    },
    {
      id: "since47",
      name: "79 Years of Independence",
      tag: "1947 – 2026",
      blurb: "Everything we built after the flag went up.",
      accent: "#4DA3FF",
      icon: "🇮🇳",
      questions: [
        {
          q: "Which year did Manmohan Singh's budget throw open the Indian economy?",
          o: ["1985", "1991", "1996", "2000"],
          a: 1,
          why: "July 1991. Licence Raj dismantled, rupee devalued, foreign investment let in — the budget that built modern corporate India."
        },
        {
          q: "Goa stopped being a Portuguese colony in which year?",
          o: ["1947", "1954", "1961", "1975"],
          a: 2,
          why: "19 December 1961, via Operation Vijay — a full 14 years after the British left."
        },
        {
          q: "India's first satellite, Aryabhata, went up in which year?",
          o: ["1969", "1975", "1980", "1984"],
          a: 1,
          why: "19 April 1975 — launched on a Soviet rocket. India's own SLV-3 put Rohini in orbit in 1980."
        },
        {
          q: "M.S. Swaminathan is the name behind which transformation?",
          o: ["The White Revolution", "The Green Revolution", "The IT boom", "The Blue Revolution"],
          a: 1,
          why: "Green Revolution — high-yield wheat that turned a famine-prone country into a grain exporter. White Revolution (milk) was Verghese Kurien."
        },
        {
          q: "Chandrayaan-3's soft landing in August 2023 made India the how-many-th country to land on the Moon?",
          o: ["2nd", "3rd", "4th", "6th"],
          a: 2,
          why: "4th — after the USSR, USA and China — and the very first to touch down near the lunar south pole. 23 August is now National Space Day."
        },
        {
          q: "UPI, the rails behind every QR code you scan, launched in which year?",
          o: ["2010", "2013", "2016", "2019"],
          a: 2,
          why: "2016, built by NPCI. It now clears more monthly transactions than most countries' entire card networks."
        }
      ]
    },
    {
      id: "bollywood",
      name: "Bollywood ka Tiranga",
      tag: "Reel patriotism",
      blurb: "Goosebumps, slow-motion flags and one very famous cricket match.",
      accent: "#FF5C8A",
      icon: "🎬",
      questions: [
        {
          q: "In Lagaan, the villagers of Champaner bet their taxes on a game of what?",
          o: ["Kabaddi", "Cricket", "Hockey", "Wrestling"],
          a: 1,
          why: "Cricket — three years of lagaan riding on it. The film went on to an Oscar nomination for Best Foreign Language Film."
        },
        {
          q: "Which 1997 blockbuster dramatised the Battle of Longewala?",
          o: ["Border", "LOC Kargil", "Haqeeqat", "Lakshya"],
          a: 0,
          why: "Border — 120 Indian soldiers holding a desert post against a Pakistani armoured column in the 1971 war."
        },
        {
          q: "Who played the title role in The Legend of Bhagat Singh (2002)?",
          o: ["Bobby Deol", "Sunny Deol", "Ajay Devgn", "Manoj Bajpayee"],
          a: 2,
          why: "Ajay Devgn, and it won him a National Award. Manoj Kumar had played Bhagat Singh back in Shaheed (1965)."
        },
        {
          q: "“Ae Mere Watan Ke Logon” was written after which war?",
          o: ["1947 Kashmir conflict", "1962 India–China war", "1965 India–Pakistan war", "1971 Bangladesh war"],
          a: 1,
          why: "Kavi Pradeep wrote it after the 1962 war; Lata Mangeshkar sang it live in 1963 and reportedly left Nehru in tears."
        },
        {
          q: "In Swades, where is Shah Rukh Khan's Mohan Bhargava working before he comes home?",
          o: ["NASA", "Google", "MIT", "The UN"],
          a: 0,
          why: "NASA — a project manager who returns for his nanny and ends up wiring a village for electricity."
        },
        {
          q: "Rang De Basanti's students find themselves re-enacting the lives of whom?",
          o: ["1857 sepoys", "1920s revolutionaries like Bhagat Singh and Azad", "Netaji's INA officers", "Gandhi's Dandi marchers"],
          a: 1,
          why: "They play Bhagat Singh, Chandra Shekhar Azad, Ashfaqulla Khan and company in a documentary — and then start living it."
        }
      ]
    },
    {
      id: "fun",
      name: "India, Ranked",
      tag: "Bragging rights",
      blurb: "Where we top the charts, and one question almost everybody gets wrong.",
      accent: "#138808",
      icon: "🏆",
      questions: [
        {
          q: "What is India's official national game?",
          o: ["Hockey", "Cricket", "Kabaddi", "There isn't one"],
          a: 3,
          why: "Trick question — India has never declared a national game. The government confirmed it in a 2012 RTI reply. Hockey is a very persistent myth."
        },
        {
          q: "India is the world's largest producer of which of these?",
          o: ["Milk", "Coffee", "Palm oil", "Soybeans"],
          a: 0,
          why: "Milk — roughly a quarter of global output, and we've held the top spot since 1998. Also #1 in pulses, jute, spices and bananas."
        },
        {
          q: "Who won India's first individual Olympic gold medal?",
          o: ["Neeraj Chopra", "Abhinav Bindra", "Sushil Kumar", "Leander Paes"],
          a: 1,
          why: "Abhinav Bindra, 10m air rifle, Beijing 2008. Neeraj Chopra's javelin gold came in Tokyo 2020 (held 2021)."
        },
        {
          q: "The Statue of Unity, the tallest statue on Earth, depicts whom?",
          o: ["Sardar Vallabhbhai Patel", "Mahatma Gandhi", "Chhatrapati Shivaji", "B.R. Ambedkar"],
          a: 0,
          why: "Sardar Patel, 182 metres in Gujarat — nearly twice the Statue of Liberty. Unveiled in 2018."
        },
        {
          q: "India tops the world in receiving what, at over $100 billion a year?",
          o: ["Foreign aid", "Remittances from citizens abroad", "Tourist arrivals", "Gold imports"],
          a: 1,
          why: "Remittances. Indians working overseas send home more than any other diaspora on the planet — we crossed $100bn in 2022."
        },
        {
          q: "Which Indian event is recognised as the largest gathering of humans anywhere on Earth?",
          o: ["Kumbh Mela", "Republic Day parade", "Pushkar Fair", "Durga Puja in Kolkata"],
          a: 0,
          why: "The Kumbh Mela — hundreds of millions of pilgrims across a few weeks. Visible from space, and a case study in crowd logistics."
        }
      ]
    }
  ]
};
