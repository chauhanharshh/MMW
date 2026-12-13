export interface NearbyAttraction {
    name: string;
    distance: string;
    description: string;
}

export interface TrekGuideContent {
    overview: string;
    history: string;
    difficultyDetail: string;
    bestTimeToVisit: string | string[];
    travelTips: string[];
    nearbyAttractions: NearbyAttraction[];
    itinerary?: { day: string; description: string }[];
}

export interface Trek {
    slug: string;
    name: string;
    difficulty: string;
    durationDays: number;
    bestSeason: string;
    shortDescription: string;
    images: string[];
    guideContent?: TrekGuideContent;
}

export const FALLBACK_IMAGE = '/images/chardham/cd.webp';

export const TREKS: Trek[] = [
    {
        slug: 'valley-of-flowers',
        name: 'Valley of Flowers Trek',
        difficulty: 'Moderate',
        durationDays: 6,
        bestSeason: 'July to September',
        shortDescription: 'A UNESCO World Heritage site featuring vibrant alpine flowers and legendary landscapes.',
        images: ['/images/treks/valley-of-flowers.png'],
        guideContent: {
            overview: "Valley of Flowers National Park is an Indian national park, located in North Chamoli and Pithoragarh, in the state of Uttarakhand and is known for its meadows of endemic alpine flowers and the variety of flora.",
            history: "The Valley of Flowers was discovered by Frank S. Smythe, Eric Shipton and R. L. Holdsworth, all British mountaineers, in 1931. Its beauty and floral diversity led to it being declared a National Park in 1982 and later a UNESCO World Heritage Site.",
            difficultyDetail: "Moderate trek with a steady ascent. The trail is well-defined but can be steep in certain sections, especially the climb to Hemkund Sahib.",
            bestTimeToVisit: "July to September (Peak bloom is usually in August)",
            travelTips: [
                "Carry a good raincoat as it often drizzles in the valley.",
                "Start early from Ghangaria to spend more time in the valley.",
                "No camping is allowed inside the valley; you must return to Ghangaria by evening.",
                "Good trekking shoes with grip are essential.",
                "Carry enough water and light snacks, but do not litter."
            ],
            nearbyAttractions: [
                { name: 'Hemkund Sahib', distance: '6 km', description: 'A sacred Sikh pilgrimage site located at an altitude of 4,632m.' },
                { name: 'Badrinath Temple', distance: '25 km', description: 'One of the Char Dham temples dedicated to Lord Vishnu.' },
                { name: 'Mana Village', distance: '28 km', description: 'The last Indian village before the Tibet border.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Rishikesh/Haridwar to Govindghat/Joshimath." },
                { day: "Day 2", description: "Trek from Govindghat to Ghangaria (13km)." },
                { day: "Day 3", description: "Trek from Ghangaria to Valley of Flowers and back (8km)." },
                { day: "Day 4", description: "Trek from Ghangaria to Hemkund Sahib and back (12km)." },
                { day: "Day 5", description: "Trek back to Govindghat and drive to Joshimath." },
                { day: "Day 6", description: "Drive back to Rishikesh." }
            ]
        }
    },
    {
        slug: 'kedarkantha',
        name: 'Kedarkantha Trek',
        difficulty: 'Easy-Moderate',
        durationDays: 6,
        bestSeason: 'December to April',
        shortDescription: 'One of the finest winter treks offering majestic snowscapes and a thrilling summit climb.',
        images: ['/images/treks/kedarkantha.png'],
        guideContent: {
            overview: "Kedarkantha is a classic winter trek known for its beautiful campsites and 360-degree views of Himalayan peaks. The summit climb through snow is an exhilarating experience for both beginners and experienced trekkers.",
            history: "The region is steeped in Hindu mythology. It is believed that Lord Shiva, while hiding from the Pandavas, meditated here in his bull form before fleeing to Kedarnath. The local 'Kedarkantha' name literally translates to 'The Throat of Lord Shiva'.",
            difficultyDetail: "Considered an easy to moderate trek. While the trail is manageable, the summit push on snow can be challenging and requires good stamina.",
            bestTimeToVisit: "December to April for snow; April to June and September to November for lush greenery.",
            travelTips: [
                "Invest in high-quality waterproof trekking boots for snow.",
                "Layering is key; temperatures can drop to -10°C at night.",
                "Carry gaiters and microspikes if trekking in peak winter.",
                "Stay hydrated to help with high-altitude acclimatization."
            ],
            nearbyAttractions: [
                { name: 'Sankri Village', distance: 'Base', description: 'A beautiful gateway village to several treks in the region.' },
                { name: 'Juda Ka Talab', distance: '4 km', description: 'A scenic high-altitude lake that remains frozen in winter.' },
                { name: 'Har Ki Dun', distance: '12 km', description: 'A nearby valley known for its ancient culture and architecture.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Dehradun to Sankri (190km, 8-10 hours)." },
                { day: "Day 2", description: "Trek from Sankri to Juda Ka Talab (4km, 4 hours)." },
                { day: "Day 3", description: "Trek from Juda Ka Talab to Kedarkantha Base (4km, 3 hours)." },
                { day: "Day 4", description: "Summit Push: Base to Kedarkantha Summit and back to Hargaon (6km, 7 hours)." },
                { day: "Day 5", description: "Trek from Hargaon to Sankri (6km, 4 hours)." },
                { day: "Day 6", description: "Drive back from Sankri to Dehradun." }
            ]
        }
    },
    {
        slug: 'roopkund',
        name: 'Roopkund Trek',
        difficulty: 'Moderate-Difficult',
        durationDays: 8,
        bestSeason: 'May to June, September to October',
        shortDescription: 'Famous for its mysterious glacial lake and breathtaking high-altitude meadows.',
        images: ['/images/treks/roopkund.png'],
        guideContent: {
            overview: "Roopkund, also known as the 'Skeleton Lake', is a high-altitude glacial lake in the Uttarakhand state of India. It is famous for the hundreds of ancient human skeletons found at the edge of the lake.",
            history: "The mystery of the skeletons was long-standing, with local legends speaking of a king and his family perishing in a divine storm. Modern DNA research suggests the skeletons belong to different groups who died in a massive hailstorm in the 9th century.",
            difficultyDetail: "A challenging trek that goes up to 15,700 ft. Requires prior trekking experience and excellent physical fitness.",
            bestTimeToVisit: "Pre-monsoon (May to June) to see the lake partially frozen; Post-monsoon (September to October) for clear views.",
            travelTips: [
                "Proper acclimatization at Bedni Bugyal is crucial.",
                "Carry high-altitude trekking gear including warm inner layers.",
                "Be prepared for sudden weather changes near the lake.",
                "Use trekking poles to manage the steep descent."
            ],
            nearbyAttractions: [
                { name: 'Ali Bugyal', distance: 'Trek route', description: 'One of the largest and most beautiful alpine meadows in Asia.' },
                { name: 'Bedni Bugyal', distance: 'Trek route', description: 'A vast meadow offering stunning views of Mt. Trishul.' },
                { name: 'Junargali Pass', distance: '1 km', description: 'A ridge above Roopkund offering even closer views of Trishul.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Rishikesh to Lohajung (210km, 10 hours)." },
                { day: "Day 2", description: "Trek from Lohajung to Didna Village (6.5km, 5 hours)." },
                { day: "Day 3", description: "Trek from Didna to Ali Bugyal (7km, 6 hours)." },
                { day: "Day 4", description: "Trek from Ali Bugyal to Patar Nachuni via Bedni Bugyal (7km, 5 hours)." },
                { day: "Day 5", description: "Trek from Patar Nachuni to Bhagwabasa (6km, 5 hours)." },
                { day: "Day 6", description: "Summit Day: Bhagwabasa to Roopkund and back to Patar Nachuni (10km, 9 hours)." },
                { day: "Day 7", description: "Trek from Patar Nachuni to Lohajung via Wan (15km, 8 hours)." },
                { day: "Day 8", description: "Drive back from Lohajung to Rishikesh." }
            ]
        }
    },
    {
        slug: 'har-ki-dun',
        name: 'Har Ki Dun Trek',
        difficulty: 'Easy-Moderate',
        durationDays: 7,
        bestSeason: 'Spring & Post-Monsoon',
        shortDescription: 'A historically rich trail through ancient villages and lush, myth-laden valleys.',
        images: ['/images/treks/har-ki-dun.png'],
        guideContent: {
            overview: "Har Ki Dun is a cradle-shaped hanging valley in the Garhwal Himalayas. It is surrounded by snow-covered peaks and alpine vegetation, offering a perfect blend of culture and natural beauty.",
            history: "The valley is often called the 'Valley of Gods'. According to local folklore, this is the route the Pandavas took on their ascent to heaven. The people of the region still follow age-old traditions and live in unique wooden houses.",
            difficultyDetail: "A beginner-friendly trek with gradual climbs. The total distance is around 47km, spread over 5 trekking days.",
            bestTimeToVisit: "April to June for blossoms and September to November for clear mountain views.",
            travelTips: [
                "Spend time interacting with locals in Osla village to learn about their culture.",
                "Carry a camera to capture the unique wooden architecture of the region.",
                "Sun protection is necessary as the valley is quite open.",
                "Respect local customs and do not photograph temples without permission."
            ],
            nearbyAttractions: [
                { name: 'Osla Village', distance: 'Trek route', description: 'A 2000-year-old village with a unique temple dedicated to Duryodhana (or Someshwara).' },
                { name: 'Marinda Tal', distance: '2 km', description: 'A serene lake situated just above Har Ki Dun valley.' },
                { name: 'Jaukidhar Glacier', distance: '4 km', description: 'A glacier providing a close view of the Swargarohini peaks.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Dehradun to Sankri (190km, 8-10 hours)." },
                { day: "Day 2", description: "Drive to Taluka and trek to Pauni Garaat (12km, 6 hours)." },
                { day: "Day 3", description: "Trek from Pauni Garaat to Kalkatiyadhar (8km, 6 hours)." },
                { day: "Day 4", description: "Trek from Kalkatiyadhar to Har Ki Dun and back (10km, 7 hours)." },
                { day: "Day 5", description: "Trek from Kalkatiyadhar to Boslo (5km, 3 hours)." },
                { day: "Day 6", description: "Trek from Boslo to Taluka and drive to Sankri (13km, 7 hours)." },
                { day: "Day 7", description: "Drive back from Sankri to Dehradun." }
            ]
        }
    },
    {
        slug: 'chopta-chandrashila',
        name: 'Chopta Chandrashila Trek',
        difficulty: 'Easy',
        durationDays: 4,
        bestSeason: 'All Year',
        shortDescription: 'A beautiful beginner trek offering panoramic views of major Himalayan peaks like Nanda Devi.',
        images: ['/images/treks/chandr.webp'],
        guideContent: {
            overview: "The Chopta Chandrashila trek is one of the most popular short treks in Uttarakhand. It takes you to Tungnath, the highest Shiva temple in the world, and then to the Chandrashila summit for 360-degree Himalayan views.",
            history: "Tungnath is one of the Panch Kedar temples. Legend says the Pandavas built these temples to seek Lord Shiva's atonement. Chandrashila, meaning 'Moon Rock', is where Lord Rama is said to have meditated after defeating Ravana.",
            difficultyDetail: "Very easy and well-paved trail up to Tungnath. The final stretch to Chandrashila is steep but short.",
            bestTimeToVisit: "April to June for Rhododendrons; October to December for clear views; January to March for snow.",
            travelTips: [
                "Early morning start is recommended to catch the sunrise from Chandrashila.",
                "Carry enough water as there are limited sources on the trail.",
                "Wear comfortable walking shoes with good grip.",
                "Do not forget to visit the temple at Tungnath."
            ],
            nearbyAttractions: [
                { name: 'Deoria Tal', distance: '12 km', description: 'A pristine lake reflecting the Chaukhamba peaks.' },
                { name: 'Sari Village', distance: '10 km', description: 'The base camp for the Deoria Tal trek.' },
                { name: 'Ukhimath', distance: '28 km', description: 'The winter seat of Lord Kedarnath.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Rishikesh to Sari Village (190km, 7 hours)." },
                { day: "Day 2", description: "Trek to Deoria Tal and back to Sari; Drive to Chopta (30km drive)." },
                { day: "Day 3", description: "Trek to Tungnath and Chandrashila Summit; Back to Chopta (8km trek)." },
                { day: "Day 4", description: "Drive back from Chopta to Rishikesh." }
            ]
        }
    },
    {
        slug: 'brahmatal',
        name: 'Brahmatal Trek',
        difficulty: 'Moderate',
        durationDays: 6,
        bestSeason: 'Winter & Spring',
        shortDescription: 'An awe-inspiring lake trek offering sweeping vistas of Mt. Trishul and Nanda Ghunti.',
        images: ['/images/treks/bar.webp'],
        guideContent: {
            overview: "Brahmatal is a hidden gem for winter trekking. The trail winds through ancient oak and rhododendron forests, leading to the high-altitude Brahmatal lake and offering close-up views of Mt. Trishul.",
            history: "Local legends say that Lord Brahma meditated at the edge of this lake, giving it the name Brahmatal. It is considered a sacred spot by the locals of Lohajung.",
            difficultyDetail: "Moderate difficulty. The winter snow can make the ascent to the top ridge challenging but rewarding.",
            bestTimeToVisit: "December to February for snow; March to April for Rhododendron blooms.",
            travelTips: [
                "Carry good quality sunglasses to prevent snow blindness.",
                "Trekking poles are highly recommended for the snowy descents.",
                "Ensure your sleeping bag is rated for sub-zero temperatures.",
                "Stay hydrated and maintain a steady pace."
            ],
            nearbyAttractions: [
                { name: 'Bekaltal', distance: 'Trek route', description: 'Another beautiful high-altitude lake on the way to Brahmatal.' },
                { name: 'Lohajung', distance: 'Base', description: 'A central village hub for treks to Roopkund and Brahmatal.' },
                { name: 'Mt. Trishul Viewpoint', distance: 'Trek route', description: 'A ridge offering the best views of the massive Mt. Trishul.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Rishikesh to Lohajung (210km, 10 hours)." },
                { day: "Day 2", description: "Trek from Lohajung to Bekaltal (6km, 5 hours)." },
                { day: "Day 3", description: "Trek from Bekaltal to Brahmatal (7km, 6 hours)." },
                { day: "Day 4", description: "Summit: Brahmatal to Brahmatal Top and back (5km, 4 hours)." },
                { day: "Day 5", description: "Trek from Brahmatal to Lohajung (12km, 7 hours)." },
                { day: "Day 6", description: "Drive back from Lohajung to Rishikesh." }
            ]
        }
    },
    {
        slug: 'dayara-bugyal',
        name: 'Dayara Bugyal Trek',
        difficulty: 'Easy-Moderate',
        durationDays: 6,
        bestSeason: 'May–July, Sep–Oct',
        shortDescription: 'Wander through vast, spectacular alpine meadows ideal for nature lovers and families.',
        images: ['/images/treks/daya.webp'],
        guideContent: {
            overview: "Dayara Bugyal is one of the most beautiful high-altitude meadows in India. Spread over 28 sq km, these rolling hills of grass offer a perfect playground for nature lovers and a great introduction to Himalayan trekking.",
            history: "Bugyal literally means 'meadow' in the local dialect. These meadows have been used by local shepherds (Gujjars) for centuries to graze their cattle during the summer months.",
            difficultyDetail: "Easy to moderate. The gradients are gentle, making it an ideal trek for families and beginners.",
            bestTimeToVisit: "May to June for greenery; September to October for clear views; January to February for skiing on snow-covered slopes.",
            travelTips: [
                "Pack light as the trek is mostly through open meadows.",
                "Carry a good hat and sunscreen for protection from the mountain sun.",
                "Spend time exploring the different 'pockets' of the meadow.",
                "Keep an eye out for Himalayan monals and other local birds."
            ],
            nearbyAttractions: [
                { name: 'Barnala Tal', distance: 'Trek route', description: 'A small, beautiful lake surrounded by oak forests.' },
                { name: 'Raithal Village', distance: 'Base', description: 'A traditional Garhwali village with beautiful stone houses.' },
                { name: 'Mt. Bandarpoonch View', distance: 'Summit', description: 'A spectacular view of the Bandarpoonch massif from the top.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Dehradun to Raithal (180km, 7 hours)." },
                { day: "Day 2", description: "Trek from Raithal to Gui (4km, 4 hours)." },
                { day: "Day 3", description: "Trek from Gui to Chilapada (3km, 3 hours)." },
                { day: "Day 4", description: "Trek from Chilapada to Dayara Bugyal and back (6km, 5 hours)." },
                { day: "Day 5", description: "Trek from Chilapada to Raithal (7km, 4 hours)." },
                { day: "Day 6", description: "Drive back from Raithal to Dehradun." }
            ]
        }
    },
    {
        slug: 'kuari-pass',
        name: 'Kuari Pass Trek',
        difficulty: 'Moderate',
        durationDays: 6,
        bestSeason: 'Apr–Jun, Sep–Nov',
        shortDescription: 'The legendary "Lord Curzon Trail" providing unmatched views of India\'s highest peaks.',
        images: ['/images/treks/kauri.webp'],
        guideContent: {
            overview: "Kuari Pass, also known as the Lord Curzon Trail, offers some of the most impressive views of the Nanda Devi massif. It takes you through ancient forests and alpine meadows, reaching a pass at 12,516 ft.",
            history: "The trek was popularized by Lord Curzon during his time as Viceroy of India in 1905. It has since been a favorite for those seeking the 'Best views of Nanda Devi'.",
            difficultyDetail: "Moderate trek with some steep sections. Suitable for beginners with a decent fitness level.",
            bestTimeToVisit: "April to June and September to November. It's also a great winter trek in December and January.",
            travelTips: [
                "Carry a pair of binoculars to see the details of the surrounding peaks.",
                "The weather can be windy at the pass, carry a good windcheater.",
                "Stay at the Auli base camp for a day to enjoy the ski slopes if visiting in winter.",
                "Keep your permit and ID handy for forest department checks."
            ],
            nearbyAttractions: [
                { name: 'Auli', distance: '6 km', description: 'India\'s premier ski destination with a world-class ropeway.' },
                { name: 'Joshimath', distance: '12 km', description: 'A sacred town and the gateway to Badrinath.' },
                { name: 'Nanda Devi Biosphere Reserve', distance: 'Near', description: 'A UNESCO World Heritage site and home to rare Himalayan flora.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Rishikesh to Joshimath (250km, 9 hours)." },
                { day: "Day 2", description: "Drive to Dhak and trek to Gulling (6km, 5 hours)." },
                { day: "Day 3", description: "Trek from Gulling to Tali Top (6km, 5 hours)." },
                { day: "Day 4", description: "Summit: Tali Top to Kuari Pass and back (10km, 8 hours)." },
                { day: "Day 5", description: "Trek from Tali Top to Auli via Gorson Bugyal (8km, 6 hours)." },
                { day: "Day 6", description: "Drive back from Auli/Joshimath to Rishikesh." }
            ]
        }
    },
    {
        slug: 'nag-tibba',
        name: 'Nag Tibba Trek',
        difficulty: 'Easy',
        durationDays: 2,
        bestSeason: 'All Year',
        shortDescription: 'A perfect weekend getaway from Mussoorie with excellent views of the Garhwal Himalayas.',
        images: ['/images/treks/nag.webp'],
        guideContent: {
            overview: "Nag Tibba, or the 'Serpent's Peak', is the highest peak in the lower Himalayan region of Uttarakhand. It is a perfect weekend trek from Delhi or Dehradun, offering a summit experience in just two days.",
            history: "The peak is home to a temple dedicated to the Nag Devta (Serpent God). Local villagers come here to offer prayers for the protection of their cattle.",
            difficultyDetail: "A very easy trek, making it perfect for first-timers and children. The total trek distance is around 16km.",
            bestTimeToVisit: "Accessible throughout the year. Winter (Dec-Feb) offers beautiful snow without extreme cold.",
            travelTips: [
                "Perfect for a quick escape; no need for heavy packing.",
                "Carry a light jacket even in summer as the summit can be breezy.",
                "Ensure you carry enough water from the base as there are few sources on the trail.",
                "Try the local rhododendron juice if available in the villages."
            ],
            nearbyAttractions: [
                { name: 'Mussoorie', distance: '35 km', description: 'The "Queen of Hills", a popular colonial-era hill station.' },
                { name: 'Pantwari Village', distance: 'Base', description: 'The quaint starting point of the trek.' },
                { name: 'Kempty Falls', distance: '45 km', description: 'A famous waterfall near Mussoorie.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Dehradun to Pantwari; Trek to Base Camp (5km trek)." },
                { day: "Day 2", description: "Trek to Nag Tibba Summit; Back to Pantwari and drive to Dehradun." }
            ]
        }
    },
    {
        slug: 'bali-pass',
        name: 'Bali Pass Trek',
        difficulty: 'Difficult',
        durationDays: 8,
        bestSeason: 'Pre & Post Monsoon',
        shortDescription: 'An adventurous crossover trek passing through dense forests, glaciers, and sharp ridges.',
        images: ['/images/treks/bali.webp'],
        guideContent: {
            overview: "Bali Pass is an advanced-level trek that connects the Yamunotri valley with the Har Ki Dun valley. It involves crossing a high pass at 16,200 ft and offers an adventurous trail through rugged terrains.",
            history: "The pass was historically used by shepherds and high-altitude travelers to cross between the two valleys. It remains one of the more untouched and challenging trails in the region.",
            difficultyDetail: "Difficult. Requires excellent stamina, high-altitude experience, and the ability to navigate through snow and scree.",
            bestTimeToVisit: "June to early July and September to October.",
            travelTips: [
                "Use a professional guide as the route can be difficult to find in snow.",
                "Carry a personal oxygen cylinder for emergencies.",
                "Ensure your footwear is rigid enough for crampons if needed.",
                "Practice breathing techniques for high-altitude endurance."
            ],
            nearbyAttractions: [
                { name: 'Yamunotri Temple', distance: 'Near', description: 'The source of the Yamuna River and a sacred Char Dham shrine.' },
                { name: 'Ruinsara Tal', distance: 'Trek route', description: 'A stunning glacial lake surrounded by massive peaks.' },
                { name: 'Har Ki Dun', distance: 'Trek end', description: 'A beautiful valley at the end of the crossover.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Dehradun to Sankri (190km, 9 hours)." },
                { day: "Day 2", description: "Drive to Taluka; Trek to Seema (12km, 6 hours)." },
                { day: "Day 3", description: "Trek from Seema to Rainbasera (9km, 6 hours)." },
                { day: "Day 4", description: "Trek from Rainbasera to Ruinsara Tal (8km, 5 hours)." },
                { day: "Day 5", description: "Acclimatization day at Ruinsara Tal." },
                { day: "Day 6", description: "Trek to Odari (4km, 4 hours)." },
                { day: "Day 7", description: "Summit: Odari to Bali Pass and down to Lower Dhamni (12km, 10 hours)." },
                { day: "Day 8", description: "Trek to Janki Chatti and drive back to Dehradun." }
            ]
        }
    },
    {
        slug: 'panwali-kantha',
        name: 'Panwali Kantha Trek',
        difficulty: 'Moderate',
        durationDays: 6,
        bestSeason: 'Spring & Autumn',
        shortDescription: 'Discover rare flora, high-altitude meadows, and clear panoramas of the Char Dham peaks.',
        images: ['/images/treks/panwali.webp'],
        guideContent: {
            overview: "Panwali Kantha is famous for its vast alpine meadows and stunning views of the entire Garhwal range, including the peaks of Kedarnath, Badrinath, and Gangotri. It's a relatively less-crowded trail, perfect for peace seekers.",
            history: "The meadows were once part of the traditional pilgrimage route between Kedarnath and Gangotri. Even today, you might see local pilgrims taking this scenic route.",
            difficultyDetail: "Moderate difficulty with some long walking days. The meadows are at an altitude of about 11,500 ft.",
            bestTimeToVisit: "April to June for wildflowers and September to November for clear skies.",
            travelTips: [
                "Ideal for photographers seeking panoramic Himalayan shots.",
                "Carry a light rain jacket as weather in the meadows can change quickly.",
                "Stay in local homestays at the base to experience authentic Garhwali culture.",
                "Pack high-energy snacks for the long meadow walks."
            ],
            nearbyAttractions: [
                { name: 'Ghuttu Village', distance: 'Base', description: 'The charming starting point of the trek.' },
                { name: 'Khatling Glacier', distance: '25 km', description: 'A massive glacier that is the source of the Bhilangna River.' },
                { name: 'Trijuginarayan Temple', distance: 'End route', description: 'The legendary temple where Lord Shiva and Parvati were married.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Rishikesh to Ghuttu (150km, 6 hours)." },
                { day: "Day 2", description: "Trek from Ghuttu to Gaurmanda (10km, 7 hours)." },
                { day: "Day 3", description: "Trek from Gaurmanda to Panwali Kantha (10km, 7 hours)." },
                { day: "Day 4", description: "Explore Panwali Kantha Meadows." },
                { day: "Day 5", description: "Trek down to Ghuttu (18km, 8 hours)." },
                { day: "Day 6", description: "Drive back from Ghuttu to Rishikesh." }
            ]
        }
    },
    {
        slug: 'dodital',
        name: 'Dodital Trek',
        difficulty: 'Easy-Moderate',
        durationDays: 5,
        bestSeason: 'April to November',
        shortDescription: 'Trek through pristine forests to a sacred, crystal-clear Himalayan lake teeming with trout.',
        images: ['/images/treks/dod.webp'],
        guideContent: {
            overview: "Dodital is an emerald-colored lake situated at an elevation of 9,921 ft. It is surrounded by dense forests of oak, pine, and deodar, and is famous for its Himalayan Golden Trout.",
            history: "According to mythology, Dodital is the birthplace of Lord Ganesha. There is a small temple dedicated to him at the corner of the lake. The lake is also the source of the Assi Ganga river.",
            difficultyDetail: "Easy to moderate. The trail is well-paved and goes through beautiful forest covers.",
            bestTimeToVisit: "April to June and September to November. Winters can be cold but the lake looks magical with snow.",
            travelTips: [
                "Fishing is allowed with a permit from the forest department.",
                "A great trek for birdwatching, carry your binoculars.",
                "Acclimatize well if you plan to trek further up to Darwa Pass.",
                "Carry warm clothes even in summer for the nights by the lake."
            ],
            nearbyAttractions: [
                { name: 'Darwa Pass', distance: '5 km', description: 'A pass above the lake offering views of the Bandarpoonch peak.' },
                { name: 'Uttarkashi', distance: '20 km', description: 'A major holy town on the banks of the Bhagirathi river.' },
                { name: 'Assi Ganga Falls', distance: 'Trek route', description: 'Small, beautiful waterfalls along the trek trail.' }
            ],
            itinerary: [
                { day: "Day 1", description: "Drive from Dehradun to Sangamchatti (160km, 7 hours)." },
                { day: "Day 2", description: "Trek from Sangamchatti to Bebra (8km, 5 hours)." },
                { day: "Day 3", description: "Trek from Bebra to Dodital (14km, 8 hours)." },
                { day: "Day 4", description: "Trek to Darwa Pass and back to Dodital (10km, 7 hours)." },
                { day: "Day 5", description: "Trek back to Sangamchatti and drive to Dehradun." }
            ]
        }
    }
];
