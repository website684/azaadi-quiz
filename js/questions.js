/* ===========================================================
   BetterPlace Azaadi Quiz — question bank
   4 sections x 6 live questions. `a` is the index of the answer.

   Version 1 (host.html) always plays the `questions` array below,
   in this order. Version 2 (host.html?v=2) draws a fresh six per
   round from `questions` + `spares` combined, every session.

   TO CHANGE VERSION 1: move an object from `spares` into
   `questions` and the one it replaces back into `spares`.
   Keep each section at 6 so the round timings stay predictable.
   Anything in `spares` is still in play for Version 2.
   =========================================================== */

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
      accent: "#FF9518",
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
          q: "Where was Gandhi on 15 August 1947, the day the flag went up in Delhi?",
          o: ["On the Red Fort ramparts", "In Calcutta, fasting", "At Sabarmati Ashram", "In London for the handover"],
          a: 1,
          why: "He skipped the celebrations entirely — he was in Calcutta, fasting and working to stop the communal riots. The architect of independence sat out its party."
        },
        {
          q: "Who actually founded the Indian National Congress in 1885?",
          o: ["Dadabhai Naoroji", "A retired British civil servant", "Bal Gangadhar Tilak", "Gopal Krishna Gokhale"],
          a: 1,
          why: "A.O. Hume, a Scotsman and retired Indian Civil Service officer, convened the first session in Bombay. The party that ended the Raj was started by one of its own officials."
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
      ],
      spares: [
        {
          q: "The man who drew the line splitting India and Pakistan had one notable qualification. What was it?",
          o: ["He had governed Punjab for a decade", "He had never set foot in India", "He was born in Lahore", "He was a cartographer by training"],
          a: 1,
          why: "Cyril Radcliffe had never visited India before being given five weeks to partition it. The Radcliffe Line displaced some 15 million people."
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
          q: "Who first unfurled an Indian flag on foreign soil, at Stuttgart in 1907?",
          o: ["Madam Bhikaji Cama", "Sarojini Naidu", "Annie Besant", "Kasturba Gandhi"],
          a: 0,
          why: "Bhikaji Cama raised it at the International Socialist Congress, calling on the world to salute the flag of Indian independence."
        },
        {
          q: "“Swaraj is my birthright, and I shall have it.” Whose line?",
          o: ["Bal Gangadhar Tilak", "Lala Lajpat Rai", "Motilal Nehru", "Bipin Chandra Pal"],
          a: 0,
          why: "Tilak — the man the British called “the father of Indian unrest”."
        },
        {
          q: "Where were Savarkar, Sen and hundreds of other revolutionaries jailed, in the place they called Kala Pani?",
          o: ["Cellular Jail, Port Blair", "Alipore Jail, Calcutta", "Yerwada Jail, Pune", "Lahore Central Jail"],
          a: 0,
          why: "The Cellular Jail in the Andamans — “black water”, because a sentence there meant crossing an ocean you'd probably never cross back."
        },
        {
          q: "Who wrote Vande Mataram?",
          o: ["Rabindranath Tagore", "Bankim Chandra Chatterjee", "Kavi Pradeep", "Muhammad Iqbal"],
          a: 1,
          why: "Bankim Chandra Chatterjee, in his 1882 novel Anandamath. Tagore wrote Jana Gana Mana; Iqbal wrote Saare Jahan Se Achcha."
        },
        {
          q: "Nehru's midnight speech on 14 August 1947 is remembered by which phrase?",
          o: ["“Tryst with Destiny”", "“Freedom at Midnight”", "“A New Dawn”", "“The Long Awaited Hour”"],
          a: 0,
          why: "“At the stroke of the midnight hour, when the world sleeps, India will awake to life and freedom.” He delivered it to the Constituent Assembly in Delhi."
        },
        {
          q: "Who was the last Viceroy of India?",
          o: ["Lord Mountbatten", "Lord Wavell", "Lord Linlithgow", "Lord Irwin"],
          a: 0,
          why: "Louis Mountbatten, who then stayed on as free India's first Governor-General. He also moved Partition forward by ten months."
        },
        {
          q: "Gandhi launched the Quit India Movement in 1942 from which Bombay ground?",
          o: ["Gowalia Tank Maidan", "Shivaji Park", "Azad Maidan", "Chowpatty Beach"],
          a: 0,
          why: "Gowalia Tank Maidan, where he gave the “Do or Die” speech on 8 August 1942. It is now called August Kranti Maidan."
        },
        {
          q: "Khan Abdul Ghaffar Khan was known by which name?",
          o: ["The Frontier Gandhi", "The Iron Man", "The Lion of Punjab", "Netaji"],
          a: 0,
          why: "The Frontier Gandhi — a Pashtun leader who built a non-violent movement of a hundred thousand volunteers, and the first non-Indian to receive the Bharat Ratna."
        },
        {
          q: "Who gave Gandhi the title “Mahatma”?",
          o: ["Rabindranath Tagore", "Jawaharlal Nehru", "Gopal Krishna Gokhale", "Subhas Chandra Bose"],
          a: 0,
          why: "Tagore did — and Gandhi returned the favour by calling him Gurudev. Two men naming each other, and both names stuck for a century."
        },
        {
          q: "Subhas Chandra Bose slipped out of British house arrest in 1941 by doing what?",
          o: ["Disguising himself as a Pathan insurance agent", "Hiding in a laundry cart", "Bribing his guards", "Swimming the Hooghly at night"],
          a: 0,
          why: "He grew a beard, became “Mohammed Ziauddin”, and walked out of his own Calcutta home — then travelled overland to Kabul and on to Berlin."
        },
        {
          q: "Protesters met the 1928 Simon Commission with which chant?",
          o: ["“Simon Go Back”", "“Quit India”", "“Inquilab Zindabad”", "“Vande Mataram”"],
          a: 0,
          why: "“Simon Go Back”, because the commission on Indian reform contained no Indians. Lala Lajpat Rai was beaten at one such protest in Lahore and died weeks later."
        },
        {
          q: "How old was Bhagat Singh when he was hanged in 1931?",
          o: ["19", "23", "28", "34"],
          a: 1,
          why: "Twenty-three. He asked to be shot like a soldier rather than hanged; the request was refused, and he reportedly walked to the gallows singing."
        },
        {
          q: "The 1857 revolt is often traced to a single sepoy at Barrackpore. Who?",
          o: ["Mangal Pandey", "Tantia Tope", "Kunwar Singh", "Bakht Khan"],
          a: 0,
          why: "Mangal Pandey fired on his officers in March 1857 over the new greased cartridges. He was hanged in April; by May the revolt had reached Meerut and Delhi."
        }
      ]
    },
    {
      id: "since47",
      name: "80 Years of Freedom",
      tag: "1947 – 2026",
      blurb: "Everything we built after the flag went up.",
      accent: "#32CAD4",
      icon: "🇮🇳",
      questions: [
        {
          q: "At the 1948 London Olympics — our first as a free country — India won hockey gold by beating whom in the final?",
          o: ["Pakistan", "Great Britain", "The Netherlands", "Australia"],
          a: 1,
          why: "India beat Great Britain 4–0 at Wembley, barefoot players and all. Winning your first gold as a free nation against your former ruler, on their turf, is about as good as scripts get."
        },
        {
          q: "Which year did Manmohan Singh's budget throw open the Indian economy?",
          o: ["1985", "1991", "1996", "2000"],
          a: 1,
          why: "July 1991. Licence Raj dismantled, rupee devalued, foreign investment let in — the budget that built modern corporate India."
        },
        {
          q: "The world's longest railway platform is in which Indian state?",
          o: ["Uttar Pradesh", "Karnataka", "West Bengal", "Maharashtra"],
          a: 1,
          why: "Hubballi, Karnataka — 1,507 metres, Guinness-certified in 2023, taking the record from Gorakhpur. Indian Railways moves some 2.4 crore people a day and remains one of the world's largest employers."
        },
        {
          q: "India's Mars Orbiter Mission set a record no other country holds. What was it?",
          o: ["First to orbit Mars", "First to succeed at Mars on its maiden attempt", "First to land on Mars", "First to photograph both Martian moons"],
          a: 1,
          why: "Mangalyaan reached Mars orbit in 2014 first try — the US, USSR and Europe all failed at least once. It cost about ₹450 crore, less than many Hollywood space films."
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
      ],
      spares: [
        {
          q: "India's first man in space radioed home in 1984. Asked how India looked from up there, he quoted a song. Who was he?",
          o: ["Rakesh Sharma", "Ravish Malhotra", "Kalpana Chawla", "Vikram Sarabhai"],
          a: 0,
          why: "Rakesh Sharma told Indira Gandhi “Saare Jahan Se Achcha” — the best answer anyone has ever given to a Prime Minister."
        },
        {
          q: "M.S. Swaminathan is the name behind which transformation?",
          o: ["The White Revolution", "The Green Revolution", "The IT boom", "The Blue Revolution"],
          a: 1,
          why: "Green Revolution — high-yield wheat that turned a famine-prone country into a grain exporter. White Revolution (milk) was Verghese Kurien."
        },
        {
          q: "In 2017 ISRO set a world record with a single PSLV launch. What did it do?",
          o: ["Put 104 satellites in orbit at once", "Reused a rocket stage", "Launched two rockets in a day", "Landed a booster at sea"],
          a: 0,
          why: "104 satellites from one rocket, smashing Russia's record of 37. Most were tiny foreign cubesats — India had become the world's cheapest ride to orbit."
        },
        {
          q: "India's first satellite, Aryabhata, went up in which year?",
          o: ["1969", "1975", "1980", "1984"],
          a: 1,
          why: "19 April 1975 — launched on a Soviet rocket. India's own SLV-3 put Rohini in orbit in 1980."
        },
        {
          q: "Which state joined the Indian Union in 1975 after a referendum, becoming the 22nd state?",
          o: ["Sikkim", "Nagaland", "Goa", "Arunachal Pradesh"],
          a: 0,
          why: "Sikkim — until then a protectorate ruled by a Chogyal."
        },
        {
          q: "Our Constitution holds a world record. Which one?",
          o: ["Oldest written constitution", "Longest written constitution", "Most amended constitution", "Shortest preamble"],
          a: 1,
          why: "The longest written constitution of any sovereign country. It took the Constituent Assembly 2 years, 11 months and 18 days, and was handwritten in both Hindi and English."
        },
        {
          q: "Which Indian city opened the country's first metro, back in 1984?",
          o: ["Mumbai", "Delhi", "Kolkata", "Chennai"],
          a: 2,
          why: "Kolkata, 16 years before Delhi's. The first stretch was all of 3.4 km."
        },
        {
          q: "Goa stopped being a Portuguese colony in which year?",
          o: ["1947", "1954", "1961", "1975"],
          a: 2,
          why: "19 December 1961, via Operation Vijay — a full 14 years after the British left."
        },
        {
          q: "India became a republic on which date?",
          o: ["15 August 1947", "26 November 1949", "26 January 1950", "2 October 1950"],
          a: 2,
          why: "26 January 1950, when the Constitution came into force. The date was chosen to honour the 1930 Purna Swaraj declaration."
        },
        {
          q: "India's first nuclear test in 1974 carried which codename?",
          o: ["Smiling Buddha", "Operation Shakti", "Project Trishul", "Blue Star"],
          a: 0,
          why: "Smiling Buddha, tested at Pokhran on Buddha Purnima. The message sent to Indira Gandhi was reportedly “the Buddha is smiling”."
        },
        {
          q: "After the US refused to sell India a Cray supercomputer, India responded how?",
          o: ["Built its own, PARAM, in three years", "Bought a Soviet machine", "Abandoned the programme", "Leased time from Japan"],
          a: 0,
          why: "C-DAC built PARAM by 1991 for a fraction of the Cray's price — and India then began exporting supercomputers to Germany and Russia."
        },
        {
          q: "Verghese Kurien and Amul are the names behind which transformation?",
          o: ["The White Revolution", "The Green Revolution", "The Blue Revolution", "The Yellow Revolution"],
          a: 0,
          why: "Operation Flood turned India from a milk importer into the world's largest producer, built entirely on village cooperatives owned by farmers."
        },
        {
          q: "What did Chandrayaan-1 famously discover in 2008?",
          o: ["Water on the Moon", "A new crater", "Helium-3 deposits", "Moonquakes"],
          a: 0,
          why: "It confirmed water molecules on the lunar surface — the finding that made the Moon's south pole worth racing to, which Chandrayaan-3 then reached."
        },
        {
          q: "India's first IIT opened in 1951 inside what building?",
          o: ["A former British detention camp", "A maharaja's palace", "A disused railway workshop", "A colonial courthouse"],
          a: 0,
          why: "IIT Kharagpur was set up in the Hijli Detention Camp, where freedom fighters had been jailed and shot. Nehru called it a symbol of things to come."
        },
        {
          q: "How were India's first rocket parts carried to the Thumba launch site?",
          o: ["By bicycle and bullock cart", "By military helicopter", "By chartered aircraft", "By naval barge"],
          a: 0,
          why: "On bicycles and bullock carts, and assembled in a church. That same organisation now lands craft near the lunar south pole."
        },
        {
          q: "Who captained India to its first Cricket World Cup win in 1983?",
          o: ["Kapil Dev", "Sunil Gavaskar", "Mohinder Amarnath", "Bishan Singh Bedi"],
          a: 0,
          why: "Kapil Dev, lifting the trophy at Lord's after beating a West Indies side nobody thought India could touch. Indian cricket's money and mania both start here."
        },
        {
          q: "Who became India's first woman President?",
          o: ["Pratibha Patil", "Indira Gandhi", "Sarojini Naidu", "Droupadi Murmu"],
          a: 0,
          why: "Pratibha Patil, in 2007. Indira Gandhi was Prime Minister, not President; Droupadi Murmu became the first tribal woman President in 2022."
        }
      ]
    },
    {
      id: "bollywood",
      name: "Bollywood ka Tiranga",
      tag: "Reel patriotism",
      blurb: "Goosebumps, slow-motion flags and one very famous cricket match.",
      accent: "#E8503F",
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
          q: "“How's the josh?” came from which 2019 film?",
          o: ["Uri: The Surgical Strike", "Kesari", "Shershaah", "Raazi"],
          a: 0,
          why: "Uri. The line escaped the cinema entirely and turned up in offices, school assemblies and at least one Prime Ministerial speech."
        },
        {
          q: "Which song won India its second Oscar for Best Original Song, in 2023?",
          o: ["Jai Ho, from Slumdog Millionaire", "Naatu Naatu, from RRR", "Chaiyya Chaiyya, from Dil Se", "Kal Ho Naa Ho"],
          a: 1,
          why: "Naatu Naatu from RRR — the first song from an Indian film to win it. A.R. Rahman's Jai Ho took the 2009 award, but for a British production."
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
      ],
      spares: [
        {
          q: "Manoj Kumar made so many patriotic films that the country gave him a nickname. Which?",
          o: ["Bharat Kumar", "Deshbhakt Babu", "Tiranga Kumar", "Shaheed Saab"],
          a: 0,
          why: "Bharat Kumar — he played a character called Bharat so often the name stuck for life."
        },
        {
          q: "Richard Attenborough's Gandhi (1982) won how many Oscars?",
          o: ["3", "5", "8", "11"],
          a: 2,
          why: "Eight, including Best Picture and Best Actor for Ben Kingsley, who was half Gujarati and largely unknown at the time."
        },
        {
          q: "Kesari (2019) retold the Battle of Saragarhi, where 21 Sikh soldiers held off how many attackers?",
          o: ["About 200", "About 1,000", "About 10,000", "About 50,000"],
          a: 2,
          why: "Twenty-one against roughly ten thousand Afridi and Orakzai tribesmen in 1897. All 21 died; all 21 were decorated."
        },
        {
          q: "Which film gave us “Mere Desh Ki Dharti”?",
          o: ["Upkar", "Purab Aur Paschim", "Kranti", "Shaheed"],
          a: 0,
          why: "Upkar (1967), sung by Mahendra Kapoor — and the film that started the whole Bharat Kumar phenomenon."
        },
        {
          q: "“Ae Mere Watan Ke Logon” was written after which war?",
          o: ["1947 Kashmir conflict", "1962 India–China war", "1965 India–Pakistan war", "1971 Bangladesh war"],
          a: 1,
          why: "Kavi Pradeep wrote it after the 1962 war; Lata Mangeshkar sang it live in 1963 and reportedly left Nehru in tears."
        },
        {
          q: "Who played the title role in The Legend of Bhagat Singh (2002)?",
          o: ["Bobby Deol", "Sunny Deol", "Ajay Devgn", "Manoj Bajpayee"],
          a: 2,
          why: "Ajay Devgn, and it won him a National Award. Manoj Kumar had played Bhagat Singh back in Shaheed (1965)."
        },
        {
          q: "Sardar Udham (2021) follows a man who waited 21 years to avenge which atrocity?",
          o: ["The Jallianwala Bagh massacre", "The Chauri Chaura killings", "The Bengal famine", "The Quit India crackdown"],
          a: 0,
          why: "Udham Singh tracked Michael O'Dwyer to London and shot him in 1940, 21 years after Jallianwala Bagh."
        },
        {
          q: "Chak De! India is about which sport?",
          o: ["Women's hockey", "Men's cricket", "Kabaddi", "Boxing"],
          a: 0,
          why: "The women's national hockey team, with Shah Rukh Khan as their disgraced former captain turned coach. It did more for Indian women's hockey than most policy did."
        },
        {
          q: "Gandhi (1982) holds a Guinness record for its funeral scene. For what?",
          o: ["The most extras ever filmed", "The longest single take", "The largest set built", "The most cameras used at once"],
          a: 0,
          why: "Around 300,000 extras in Delhi, most of them volunteers, shot on the 33rd anniversary of the real funeral. Still the record."
        },
        {
          q: "Which was the first Indian film nominated for an Academy Award?",
          o: ["Mother India", "Do Bigha Zamin", "Awaara", "Pather Panchali"],
          a: 0,
          why: "Mother India (1957) was nominated for Best Foreign Language Film — and lost by a single vote. Lagaan came closest again 44 years later."
        },
        {
          q: "Airlift (2016) dramatised a 1990 operation that still holds a world record. Which?",
          o: ["The largest civilian evacuation by air", "The longest airlift in history", "The most flights in one day", "The first all-women flight crew"],
          a: 0,
          why: "About 170,000 Indians flown out of Kuwait over 59 days — the largest civilian evacuation by air ever attempted, by any country."
        },
        {
          q: "Shershaah told the story of which Kargil war officer?",
          o: ["Captain Vikram Batra", "Major Somnath Sharma", "Captain Manoj Pandey", "Lieutenant Arun Khetarpal"],
          a: 0,
          why: "Captain Vikram Batra, Param Vir Chakra, whose radio callsign was Sher Shah and whose line “Yeh Dil Maange More” outlived him."
        },
        {
          q: "Neerja (2016) honoured a flight attendant awarded which decoration?",
          o: ["The Ashoka Chakra", "The Param Vir Chakra", "The Padma Shri", "The Vir Chakra"],
          a: 0,
          why: "Neerja Bhanot got the Ashoka Chakra, India's highest peacetime gallantry award, for shielding passengers on hijacked Pan Am 73. She was 22."
        },
        {
          q: "Sam Bahadur (2023) portrayed which military figure?",
          o: ["Field Marshal Sam Manekshaw", "General K.M. Cariappa", "Admiral Nanda", "Marshal Arjan Singh"],
          a: 0,
          why: "Sam Manekshaw, who told Indira Gandhi the army would go to war in 1971 when it was ready, not when it was convenient — and then won it in 13 days."
        },
        {
          q: "Bhaag Milkha Bhaag follows which athlete?",
          o: ["Milkha Singh", "P.T. Usha", "Dhyan Chand", "K.D. Jadhav"],
          a: 0,
          why: "Milkha Singh, the Flying Sikh, who ran the 1960 Rome 400m final — and who lost his family in Partition before he ever wore India's colours."
        },
        {
          q: "The Elephant Whisperers (2023) won India an Oscar in which category?",
          o: ["Documentary Short", "Best Original Song", "Best Foreign Film", "Animated Short"],
          a: 0,
          why: "Best Documentary Short — the first Indian production to win one. India took two Oscars that same night, with Naatu Naatu."
        }
      ]
    },
    {
      id: "fun",
      name: "India, Ranked",
      tag: "Bragging rights",
      blurb: "Where we top the charts, and a few questions almost everybody gets wrong.",
      accent: "#3DBE7B",
      icon: "🏆",
      questions: [
        {
          q: "What is India's official national game?",
          o: ["Hockey", "Cricket", "Kabaddi", "There isn't one"],
          a: 3,
          why: "Trick question — India has never declared a national game. The government confirmed it in a 2012 RTI reply. Hockey is a very persistent myth."
        },
        {
          q: "The word “shampoo” came into English from India. From which word?",
          o: ["“Champo”, to massage", "“Sabun”, soap", "“Shanti”, calm", "“Chai”, to steep"],
          a: 0,
          why: "From Hindi chāmpo — the head massage colonial officers got in Bengal and took home with them. English also owes us bungalow, pyjama, shampoo, loot and juggernaut."
        },
        {
          q: "Until the early 1700s, India was the world's only source of one luxury. Which?",
          o: ["Diamonds", "Silk", "Gold", "Pearls"],
          a: 0,
          why: "Every diamond in the world came from India — mostly Golconda — until Brazil's finds in the 1720s. The Koh-i-Noor is a Golconda stone."
        },
        {
          q: "Bengaluru's name is widely said to come from a local phrase meaning what?",
          o: ["Town of boiled beans", "City of gardens", "Place of victory", "Land of red soil"],
          a: 0,
          why: "Benda kaalu ooru — “town of boiled beans”, from the tale of a lost king fed beans by an old woman. The Silicon Valley of India is named after a bowl of legumes."
        },
        {
          q: "How many spokes does the Ashoka Chakra on our flag have?",
          o: ["12", "18", "24", "36"],
          a: 2,
          why: "24 — one for each hour, a wheel that should never stop turning. It replaced Gandhi's charkha on the flag in 1947."
        },
        {
          q: "Which Indian event is recognised as the largest gathering of humans anywhere on Earth?",
          o: ["Kumbh Mela", "Republic Day parade", "Pushkar Fair", "Durga Puja in Kolkata"],
          a: 0,
          why: "The Kumbh Mela — hundreds of millions of pilgrims across a few weeks. Visible from space, and a case study in crowd logistics."
        }
      ],
      spares: [
        {
          q: "MG Road, right outside this office, was called something else under the British. What?",
          o: ["South Parade", "Queen's Walk", "Victoria Mile", "Cantonment Row"],
          a: 0,
          why: "South Parade, the promenade of the Bangalore Cantonment. It was renamed after Mahatma Gandhi in 1948."
        },
        {
          q: "Which everyday board game was invented in India as a lesson in karma?",
          o: ["Snakes and Ladders", "Ludo", "Carrom", "Chinese Checkers"],
          a: 0,
          why: "Moksha Patam — ladders were virtues, snakes were vices, and the goal was liberation. Chess (chaturanga) is ours too."
        },
        {
          q: "Rabindranath Tagore wrote India's national anthem. Which other country's did he also write?",
          o: ["Sri Lanka", "Nepal", "Bangladesh", "Myanmar"],
          a: 2,
          why: "Bangladesh's Amar Shonar Bangla. He is the only person to have written the national anthem of two sovereign nations."
        },
        {
          q: "India tops the world in receiving what, at over $100 billion a year?",
          o: ["Foreign aid", "Remittances from citizens abroad", "Tourist arrivals", "Gold imports"],
          a: 1,
          why: "Remittances. Indians working overseas send home more than any other diaspora on the planet — we crossed $100bn in 2022."
        },
        {
          q: "Who won India's first individual Olympic gold medal?",
          o: ["Neeraj Chopra", "Abhinav Bindra", "Sushil Kumar", "Leander Paes"],
          a: 1,
          why: "Abhinav Bindra, 10m air rifle, Beijing 2008. Neeraj Chopra's javelin gold came in Tokyo 2020 (held 2021)."
        },
        {
          q: "How many languages are listed in the Eighth Schedule of the Constitution?",
          o: ["14", "18", "22", "30"],
          a: 2,
          why: "22 scheduled languages — and over 120 more spoken by at least 10,000 people each. India has no single national language."
        },
        {
          q: "The Statue of Unity, the tallest statue on Earth, depicts whom?",
          o: ["Sardar Vallabhbhai Patel", "Mahatma Gandhi", "Chhatrapati Shivaji", "B.R. Ambedkar"],
          a: 0,
          why: "Sardar Patel, 182 metres in Gujarat — nearly twice the Statue of Liberty. Unveiled in 2018."
        },
        {
          q: "India's national aquatic animal is which unlikely creature?",
          o: ["The Ganges river dolphin", "The Olive Ridley turtle", "The Indian mackerel", "The mugger crocodile"],
          a: 0,
          why: "The Ganges river dolphin, declared in 2009. It is functionally blind and navigates entirely by echolocation."
        },
        {
          q: "India is the world's largest producer of which of these?",
          o: ["Milk", "Coffee", "Palm oil", "Soybeans"],
          a: 0,
          why: "Milk — roughly a quarter of global output, and we've held the top spot since 1998. Also #1 in pulses, jute, spices and bananas."
        },
        {
          q: "India is the only country on Earth where two particular big cats both live in the wild. Which?",
          o: ["Lions and tigers", "Cheetahs and leopards", "Jaguars and tigers", "Snow leopards and lions"],
          a: 0,
          why: "Asiatic lions in Gir, tigers almost everywhere else. Nowhere else on the planet has wild populations of both."
        },
        {
          q: "India has a floating post office. Where?",
          o: ["Dal Lake, Srinagar", "Kerala's backwaters", "Chilika Lake, Odisha", "Loktak Lake, Manipur"],
          a: 0,
          why: "On a houseboat on Dal Lake since 2011. It has its own postmark, which is the entire reason tourists queue there."
        },
        {
          q: "Who designed the ₹ rupee symbol?",
          o: ["An RBI committee", "A professor who won a public competition", "A British-era mint designer", "A Bollywood art director"],
          a: 1,
          why: "D. Udaya Kumar won an open national competition in 2010. It blends the Devanagari 'र' with a Roman 'R' — and the two lines nod to the tricolour."
        },
        {
          q: "The world's highest railway bridge opened in India in 2025. What does it beat for height?",
          o: ["The Eiffel Tower", "The Qutub Minar", "The Statue of Unity", "Big Ben"],
          a: 0,
          why: "The Chenab bridge in Jammu & Kashmir stands 359 m above the river — the Eiffel Tower is 330 m."
        },
        {
          q: "Which is the wettest inhabited place on Earth?",
          o: ["Mawsynram, Meghalaya", "Agumbe, Karnataka", "Munnar, Kerala", "Pasighat, Arunachal"],
          a: 0,
          why: "Mawsynram gets close to 12,000 mm of rain a year. Neighbouring Cherrapunji used to hold the title and still argues about it."
        },
        {
          q: "India spans about 3,000 km east to west. How many time zones does it use?",
          o: ["One", "Two", "Three", "Four"],
          a: 0,
          why: "One, and it's offset by half an hour — UTC+5:30. Sunrise in Arunachal comes nearly two hours before Gujarat, on the same clock."
        },
        {
          q: "The English word “juggernaut” comes from which Indian source?",
          o: ["Lord Jagannath's temple chariot", "A Mughal siege engine", "A Marathi word for storm", "A Tamil word for elephant"],
          a: 0,
          why: "From the enormous chariot pulled through Puri at the Rath Yatra — so unstoppable that English borrowed it as a word for anything you can't halt."
        },
        {
          q: "In 1980 Shakuntala Devi did something in 28 seconds that earned her a Guinness record. What?",
          o: ["Multiplied two 13-digit numbers in her head", "Recited 10,000 digits of pi", "Solved a Rubik's cube blindfolded", "Named every Indian railway station"],
          a: 0,
          why: "She multiplied two random 13-digit numbers correctly in 28 seconds — faster than the UNIVAC computer she was tested against. They called her the Human Computer."
        },
        {
          q: "The world's largest cricket stadium, seating about 132,000, is in which city?",
          o: ["Ahmedabad", "Kolkata", "Mumbai", "Chennai"],
          a: 0,
          why: "The Narendra Modi Stadium in Ahmedabad. Eden Gardens, long the biggest, now holds about 66,000 — half as many."
        },
        {
          q: "India's army holds a distinction no other large military does. What?",
          o: ["It is the world's largest volunteer army", "It has never lost a war", "It is entirely mechanised", "It has the youngest average age"],
          a: 0,
          why: "The largest all-volunteer force on Earth — India has never needed conscription. It also holds the world's highest battlefield, the Siachen Glacier."
        },
        {
          q: "India makes more of one medical product than any other country. What?",
          o: ["Vaccines", "MRI machines", "Insulin pumps", "Surgical robots"],
          a: 0,
          why: "Vaccines by volume — roughly 60% of the world's supply. The Serum Institute in Pune alone makes over a billion doses a year."
        },
        {
          q: "The Great Banyan tree near Kolkata is odd for which reason?",
          o: ["It has no main trunk", "It flowers once a century", "It grows underwater", "It changes colour yearly"],
          a: 0,
          why: "Its main trunk was removed after disease in 1925, so it survives entirely on aerial roots — one tree sprawling over 3.5 acres, mistaken for a forest."
        },
        {
          q: "Roughly what share of the world's mangoes does India grow?",
          o: ["About 10%", "About 25%", "About half", "About 80%"],
          a: 2,
          why: "About half of every mango on Earth. It's also the national fruit, and Alphonso alone has a protected GI tag."
        },
        {
          q: "Asia's cleanest village is in which state?",
          o: ["Meghalaya", "Kerala", "Sikkim", "Goa"],
          a: 0,
          why: "Mawlynnong in Meghalaya — bamboo dustbins on every path, children sweeping as a civic duty, and a total ban on plastic."
        },
        {
          q: "The world's highest motorable road is in which region?",
          o: ["Ladakh", "Sikkim", "Himachal Pradesh", "Uttarakhand"],
          a: 0,
          why: "Umling La in Ladakh, at about 19,024 feet — higher than Everest base camp, and built by the Border Roads Organisation."
        },
        {
          q: "The Sundarbans holds which global title?",
          o: ["Largest mangrove forest on Earth", "Largest river delta", "Oldest rainforest", "Largest wetland"],
          a: 0,
          why: "The largest mangrove forest in the world, shared with Bangladesh — and the only mangrove forest anywhere with a tiger population."
        },
        {
          q: "How many countries does India share a land border with?",
          o: ["Five", "Six", "Seven", "Nine"],
          a: 2,
          why: "Seven: Pakistan, China, Nepal, Bhutan, Bangladesh, Myanmar and Afghanistan. The Bangladesh border alone runs over 4,000 km."
        },
        {
          q: "India Post is the world's largest what?",
          o: ["Postal network", "Employer", "Bank by branches", "Courier company"],
          a: 0,
          why: "About 1.55 lakh post offices, more than any country — most of them rural. It also runs a payments bank and, on Dal Lake, a floating branch."
        },
        {
          q: "How many languages appear on an Indian banknote?",
          o: ["Two", "Nine", "17", "22"],
          a: 2,
          why: "Seventeen — Hindi and English on the front, plus fifteen more in the language panel on the back. Look at the note in your wallet."
        },
        {
          q: "Meghalaya's famous bridges are unusual because they are what?",
          o: ["Grown from living tree roots", "Made entirely of bamboo", "Built without foundations", "Floating on the river"],
          a: 0,
          why: "Khasi communities train rubber fig roots across rivers over decades. They get stronger as they age, and some are said to be centuries old."
        },
        {
          q: "Ladakh's Magnetic Hill is known for what?",
          o: ["Cars appearing to roll uphill", "Compasses spinning wildly", "Rocks that hum", "Snow that never melts"],
          a: 0,
          why: "An optical illusion — the slope and horizon line trick the eye, so a downhill road looks uphill. No magnetism involved, despite the name."
        },
        {
          q: "Lonar Lake in Maharashtra sits inside what?",
          o: ["A meteorite crater", "A collapsed volcano", "An old quarry", "A dried riverbed"],
          a: 0,
          why: "A basalt impact crater roughly 50,000 years old — one of very few on Earth in volcanic rock, which is why NASA keeps studying it."
        },
        {
          q: "The world's highest cricket ground is in which state?",
          o: ["Himachal Pradesh", "Jammu & Kashmir", "Sikkim", "Uttarakhand"],
          a: 0,
          why: "Chail in Himachal, at about 2,444 metres. A maharaja had a hilltop levelled to build it in 1893, purely because he could."
        }
      ]
    }
  ]
};
