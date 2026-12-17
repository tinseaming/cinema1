// Dynamic dates helper so showtimes always start from Today
export function getUpcomingDates(count = 10) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const base = new Date()
  const result = []

  for (let i = 0; i < count; i++) {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    const iso = d.toISOString().split('T')[0]
    result.push({
      index: i,
      iso,
      dayName: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : days[d.getDay()],
      shortDay: i === 0 ? 'Today' : days[d.getDay()],
      dateNum: String(d.getDate()).padStart(2, '0'),
      month: months[d.getMonth()],
      fullLabel: `${i === 0 ? 'Today, ' : ''}${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`,
    })
  }
  return result
}

export const RATING_META = {
  G: {
    code: 'G',
    label: 'General Exhibition',
    color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    advisory: 'Suitable for all ages. Children of all ages are welcome with no parental restrictions.',
  },
  PG: {
    code: 'PG',
    label: 'Parental Guidance Recommended',
    color: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    advisory: 'Contains mild action or thematic elements. Parental guidance is recommended for younger viewers under 13.',
  },
  NC15: {
    code: 'NC15',
    label: 'No Children Under 15',
    color: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    advisory: 'Strictly for audiences aged 15 and above. Valid photo ID may be requested at auditorium entry.',
  },
  R18: {
    code: 'R18',
    label: 'Restricted 18+',
    color: 'bg-red-600/25 text-red-300 border-red-500/50',
    advisory: 'Strictly restricted to patrons aged 18 and above. Government ID verification is mandatory.',
  },
}

export const HERO_SLIDES = [
  {
    id: 'slide-eclipse',
    movieId: 'eclipse-horizon',
    eyebrow: 'NOW SHOWING IN IMAX & 4DX',
    title: 'ECLIPSE HORIZON',
    subtitle: 'When the last sun darkens above Orbital Prime, one navigator holds the key to humanity’s second dawn.',
    image: '/images/hero-eclipse.jpg',
    badges: ['IMAX LASER', '4DX', 'DOLBY ATMOS'],
    rating: 'PG',
    duration: '2h 34m',
    score: '9.1',
    accent: '#E50914',
  },
  {
    id: 'slide-dynasty',
    movieId: 'dune-dynasty',
    eyebrow: 'EXPERIENCE IN SCREENX 270° & DIAMOND CLASS',
    title: 'SANDS OF DYNASTY',
    subtitle: 'Across ten thousand miles of crimson dunes, an ancient empire awakens under twin moons.',
    image: '/images/hero-dynasty.jpg',
    badges: ['SCREENX 270°', 'DIAMOND CLASS', 'IMAX'],
    rating: 'NC15',
    duration: '2h 48m',
    score: '9.3',
    accent: '#D4AF37',
  },
  {
    id: 'slide-apex',
    movieId: 'apex-zero',
    eyebrow: 'FEEL EVERY TURN IN 4DX MOTION',
    title: 'APEX ZERO: REDLINE',
    subtitle: 'At 340 km/h through midnight rain, glory is measured in thousandths of a second.',
    image: '/images/hero-apex.jpg',
    badges: ['4DX MOTION', 'DOLBY ATMOS', 'GIANT SCREEN'],
    rating: 'PG',
    duration: '2h 18m',
    score: '8.8',
    accent: '#FF2A36',
  },
]

export const MOVIES = [
  {
    id: 'eclipse-horizon',
    title: 'Eclipse Horizon',
    tagline: 'Beyond the shadow lies a new dawn.',
    poster: '/images/poster-eclipse.jpg',
    backdrop: '/images/hero-eclipse.jpg',
    accentColor: '#E50914',
    status: 'now_showing',
    advanceTicket: false,
    releaseDate: '12 Dec 2026',
    releaseMonth: 'December',
    duration: '2h 34m',
    durationMins: 154,
    rating: 'PG',
    score: 9.1,
    votes: '48.2K',
    genres: ['Sci-Fi', 'Adventure', 'IMAX Epic'],
    formats: ['IMAX', '4DX', 'ScreenX', 'Dolby Atmos', '2D'],
    director: 'Elena Rostova',
    cast: ['Julian Mercer', 'Sora Takahashi', 'Marcus Vance', 'Dara Chan'],
    languages: { audio: 'EN', subtitles: ['KH', 'CH'] },
    synopsis:
      'Set in 2149 aboard the ring-station Orbital Prime, a solar anomaly threatens to extinguish the system’s artificial star within 72 hours. Disgraced astrogator Kaelen Vance and orbital architect Dr. Mei Lin must pilot an untested deep-gravity vessel into the eclipse corona to reignite the core before civilization freezes.',
    trailerChapters: [
      { time: '0:00', caption: 'ORBITAL PRIME — 72 HOURS TO BLACKOUT' },
      { time: '0:35', caption: 'THE CORONA ANOMALY IGNITES' },
      { time: '1:18', caption: 'EXPERIENCE IT IN IMAX WITH LASER' },
    ],
  },
  {
    id: 'dune-dynasty',
    title: 'Sands of Dynasty',
    tagline: 'Empires rise from dust. Legends endure forever.',
    poster: '/images/poster-dynasty.jpg',
    backdrop: '/images/hero-dynasty.jpg',
    accentColor: '#D4AF37',
    status: 'now_showing',
    advanceTicket: false,
    releaseDate: '05 Dec 2026',
    releaseMonth: 'December',
    duration: '2h 48m',
    durationMins: 168,
    rating: 'NC15',
    score: 9.3,
    votes: '64.9K',
    genres: ['Sci-Fi', 'Drama', 'Action'],
    formats: ['IMAX', 'ScreenX', 'Diamond Class', 'Dolby Atmos', '2D'],
    director: 'Henri Valmont',
    cast: ['Theo Alistair', 'Amira Khalil', 'Kenji Sato', 'Claire Moreau'],
    languages: { audio: 'EN', subtitles: ['KH', 'CH'] },
    synopsis:
      'On the arid fortress world of Solara Prime, rival desert houses wage a silent war over crystalline energy veins buried beneath shifting monoliths. When a forgotten heir returns with the desert nomads at his back, an ancient prophecy forces the galaxy’s ruling council into open confrontation.',
    trailerChapters: [
      { time: '0:00', caption: 'THE TWIN MOONS OF SOLARA PRIME' },
      { time: '0:42', caption: 'THE MONOLITH AWAKENS' },
      { time: '1:30', caption: 'FILMED FOR IMAX & SCREENX 270°' },
    ],
  },
  {
    id: 'apex-zero',
    title: 'Apex Zero: Redline',
    tagline: 'No brakes. No rivals. Only the line.',
    poster: '/images/poster-apex.jpg',
    backdrop: '/images/hero-apex.jpg',
    accentColor: '#FF2A36',
    status: 'now_showing',
    advanceTicket: false,
    releaseDate: '10 Dec 2026',
    releaseMonth: 'December',
    duration: '2h 18m',
    durationMins: 138,
    rating: 'PG',
    score: 8.8,
    votes: '31.4K',
    genres: ['Action', 'Sports', 'Drama'],
    formats: ['4DX', 'Dolby Atmos', 'Giant Screen', '2D'],
    director: 'Marco Bellini',
    cast: ['Lucas Rossi', 'Devon Brooks', 'Hana Yoshida'],
    languages: { audio: 'EN', subtitles: ['KH', 'CH'] },
    synopsis:
      'An underdog engineering team builds a radical electric-hybrid hypercar for the nocturnal Marina Circuit Grand Prix. Behind the wheel sits a former prodigy returning from a career-ending crash, facing relentless rain, corporate sabotage, and the reigning three-time world champion.',
    trailerChapters: [
      { time: '0:00', caption: 'LIGHTS OUT AT MARINA CIRCUIT' },
      { time: '0:38', caption: '340 KM/H THROUGH THE MONSOON' },
      { time: '1:15', caption: 'FEEL EVERY G-FORCE IN 4DX' },
    ],
  },
  {
    id: 'neon-valkyrie',
    title: 'Neon Valkyrie',
    tagline: 'In a city of ghosts, her memory is the weapon.',
    poster: '/images/poster-valkyrie.jpg',
    backdrop: '/images/poster-valkyrie.jpg',
    accentColor: '#06B6D4',
    status: 'now_showing',
    advanceTicket: false,
    releaseDate: '14 Dec 2026',
    releaseMonth: 'December',
    duration: '2h 11m',
    durationMins: 131,
    rating: 'NC15',
    score: 8.6,
    votes: '27.8K',
    genres: ['Cyberpunk', 'Thriller', 'Action'],
    formats: ['ScreenX', '4DX', 'Dolby Atmos', '2D'],
    director: 'Park Ji-hoon',
    cast: ['Min-ji Seo', 'Liam O’Connor', 'Rina Kurosawa'],
    languages: { audio: 'EN', subtitles: ['KH', 'CH'] },
    synopsis:
      'In rain-drenched Neo-Mekong 2088, neural courier Rin uncovers a black-market memory shard containing evidence of a syndicate coup. Pursued across neon skybridges by cybernetic enforcers, she must unlock the shard’s encrypted past before her own consciousness is overwritten.',
    trailerChapters: [
      { time: '0:00', caption: 'NEO-MEKONG — SECTOR 9' },
      { time: '0:40', caption: 'MEMORY BREACH DETECTED' },
      { time: '1:12', caption: 'ONLY IN CINEMAS' },
    ],
  },
  {
    id: 'whispers-of-angkor',
    title: 'Whispers of the Naga',
    tagline: 'Some guardians never sleep.',
    poster: '/images/poster-naga.jpg',
    backdrop: '/images/poster-naga.jpg',
    accentColor: '#10B981',
    status: 'now_showing',
    advanceTicket: false,
    releaseDate: '16 Dec 2026',
    releaseMonth: 'December',
    duration: '1h 58m',
    durationMins: 118,
    rating: 'NC15',
    score: 8.9,
    votes: '19.6K',
    genres: ['Mystery', 'Horror', 'Khmer Prestige'],
    formats: ['Dolby Atmos', 'Giant Screen', '2D'],
    director: 'Sokha Meas',
    cast: ['Vireak Pich', 'Bopha Chann', 'Rithy Nhem'],
    languages: { audio: 'KH', subtitles: ['EN', 'CH'] },
    synopsis:
      'When an archaeological restoration team uncovers a sealed sandstone sanctuary deep in the northern jungle, eerie midnight chimes begin echoing through the nearby village. A young historian must decipher the ancient Khmer inscription before the seven-headed guardian claims its final tribute.',
    trailerChapters: [
      { time: '0:00', caption: 'THE FORBIDDEN SANCTUARY' },
      { time: '0:44', caption: 'DO NOT SPEAK ITS NAME AFTER DUSK' },
      { time: '1:10', caption: 'EXPERIENCE IN DOLBY ATMOS' },
    ],
  },
  {
    id: 'aether-express',
    title: 'The Aether Express',
    tagline: 'One midnight ticket across the starlight sea.',
    poster: '/images/poster-aether.jpg',
    backdrop: '/images/poster-aether.jpg',
    accentColor: '#6366F1',
    status: 'now_showing',
    advanceTicket: false,
    releaseDate: '08 Dec 2026',
    releaseMonth: 'December',
    duration: '2h 04m',
    durationMins: 124,
    rating: 'G',
    score: 9.0,
    votes: '35.1K',
    genres: ['Anime', 'Fantasy', 'Family'],
    formats: ['Diamond Class', 'Kids Hall', '2D'],
    director: 'Haruto Miyazaki',
    cast: ['Aoi Nakamura', 'Renji Fujita', 'Yuki Morimoto'],
    languages: { audio: 'JP', subtitles: ['EN', 'KH'] },
    synopsis:
      'Once every century, a translucent glass locomotive descends onto a quiet coastal town to carry lost memories across the Milky Way. Twelve-year-old Hana boards the train with a glowing paper lantern in search of her grandfather’s unfinished symphony.',
    trailerChapters: [
      { time: '0:00', caption: 'ALL ABOARD THE MIDNIGHT PLATFORM' },
      { time: '0:36', caption: 'VOYAGE ABOVE THE CLOUD SEA' },
      { time: '1:05', caption: 'AN UNFORGETTABLE ANIMATED JOURNEY' },
    ],
  },
  // COMING SOON
  {
    id: 'velvet-heist',
    title: 'Velvet Vault',
    tagline: 'Every masterpiece has a price. Tonight it’s free.',
    poster: '/images/poster-velvet.jpg',
    backdrop: '/images/poster-velvet.jpg',
    accentColor: '#E11D48',
    status: 'coming_soon',
    advanceTicket: true,
    releaseDate: '02 Jan 2027',
    releaseMonth: 'January',
    duration: '2h 06m',
    durationMins: 126,
    rating: 'NC15',
    score: 8.7,
    votes: 'Anticipated',
    genres: ['Heist', 'Thriller', 'Crime'],
    formats: ['Diamond Class', 'Dolby Atmos', '2D'],
    director: 'Claire Beaumont',
    cast: ['Sebastian Sterling', 'Nadia Lin', 'Mateo Cruz'],
    languages: { audio: 'EN', subtitles: ['KH', 'CH'] },
    synopsis:
      'During New Year’s Eve at Europe’s most extravagant Art Deco casino hotel, two estranged master thieves discover they have both been hired to steal the same priceless ruby—protected by a biometric laser vault and a ruthless collector.',
    trailerChapters: [
      { time: '0:00', caption: 'THE GRAND VELVET GALA' },
      { time: '0:39', caption: 'SIXTY SECONDS INSIDE THE VAULT' },
      { time: '1:14', caption: 'ADVANCE TICKETS ON SALE NOW' },
    ],
  },
  {
    id: 'sky-paws',
    title: 'Captain Paws: Cloud Island',
    tagline: 'Small pilot. Enormous skies.',
    poster: '/images/poster-paws.jpg',
    backdrop: '/images/poster-paws.jpg',
    accentColor: '#F59E0B',
    status: 'coming_soon',
    advanceTicket: true,
    releaseDate: '15 Jan 2027',
    releaseMonth: 'January',
    duration: '1h 42m',
    durationMins: 102,
    rating: 'G',
    score: 8.5,
    votes: 'Anticipated',
    genres: ['Animation', 'Comedy', 'Family'],
    formats: ['Kids Hall', '3D', '2D'],
    director: 'Toby Chen',
    cast: ['Benji Park', 'Maya Patel', 'Oliver Reed'],
    languages: { audio: 'EN', subtitles: ['KH'] },
    synopsis:
      'Milo, a fearless red panda with brass aviator goggles and a homemade wooden biplane, sets sail through floating sky-archipelagos to rescue the Golden Acorn Compass and save his woodland town from eternal winter.',
    trailerChapters: [
      { time: '0:00', caption: 'PREPARE FOR TAKEOFF' },
      { time: '0:32', caption: 'WELCOME TO CLOUD ISLAND' },
      { time: '1:00', caption: 'IN KIDS HALL & 3D THIS JANUARY' },
    ],
  },
  {
    id: 'obsidian-protocol',
    title: 'Obsidian Protocol',
    tagline: 'Trust is the first casualty.',
    poster: '/images/poster-valkyrie.jpg',
    backdrop: '/images/hero-apex.jpg',
    accentColor: '#EF4444',
    status: 'coming_soon',
    advanceTicket: false,
    releaseDate: '12 Feb 2027',
    releaseMonth: 'February',
    duration: '2h 22m',
    durationMins: 142,
    rating: 'NC15',
    score: 8.9,
    votes: 'Anticipated',
    genres: ['Espionage', 'Action', 'Thriller'],
    formats: ['IMAX', '4DX', 'Dolby Atmos'],
    director: 'Christopher Vance',
    cast: ['Idris Kane', 'Freya Lindqvist', 'Ken Watanabe Jr.'],
    languages: { audio: 'EN', subtitles: ['KH', 'CH'] },
    synopsis:
      'When a classified global satellite network goes rogue across five capitals, a disavowed intelligence operative must assemble an off-the-books crew to stop an automated blackout protocol.',
    trailerChapters: [
      { time: '0:00', caption: 'PROTOCOL ACTIVATED' },
      { time: '0:45', caption: 'FIVE CAPITALS. ZERO TRACE.' },
      { time: '1:18', caption: 'COMING FEBRUARY 2027' },
    ],
  },
  {
    id: 'solaris-requiem',
    title: 'Solaris Requiem',
    tagline: 'Every star remembers the song that made it.',
    poster: '/images/poster-eclipse.jpg',
    backdrop: '/images/hero-eclipse.jpg',
    accentColor: '#A855F7',
    status: 'coming_soon',
    advanceTicket: false,
    releaseDate: '19 Mar 2027',
    releaseMonth: 'March',
    duration: '2h 15m',
    durationMins: 135,
    rating: 'PG',
    score: 8.8,
    votes: 'Anticipated',
    genres: ['Sci-Fi', 'Romance', 'Drama'],
    formats: ['IMAX', 'Diamond Class', '2D'],
    director: 'Sofia Lind',
    cast: ['Clara Song', 'Arthur Pendelton', 'Noa Kim'],
    languages: { audio: 'EN', subtitles: ['KH', 'CH'] },
    synopsis:
      'An acoustic physicist stationed on an oceanic exoplanet discovers harmonic signals echoing from the deep sea—messages that mirror memories of the partner she left behind on Earth decades earlier.',
    trailerChapters: [
      { time: '0:00', caption: 'SIGNAL FROM KEPLER-186' },
      { time: '0:41', caption: 'THE OCEAN SPEAKS BACK' },
      { time: '1:15', caption: 'COMING MARCH 2027' },
    ],
  },
]

export const CINEMAS = [
  {
    code: 'OL',
    name: 'Legend Olympia',
    city: 'Phnom Penh',
    tier: 'Flagship',
    address: '6th Floor, The Olympia Mall, Oknha Tep Phan St. (182), Phnom Penh',
    hallsCount: 7,
    openingHours: '09:30 AM – 11:30 PM',
    phone: '+855 23 992 888',
    image: '/images/cinema-olympia.jpg',
    experiences: ['Diamond Class', 'ScreenX', 'Dolby Atmos', 'Kids Hall', '2D'],
    parking: 'Complimentary 3-hour underground mall parking with movie ticket',
    coords: { lat: '11.5594° N', lng: '104.9114° E' },
  },
  {
    code: '271',
    name: 'Legend 271 Mega Mall',
    city: 'Phnom Penh',
    tier: 'IMAX Flagship',
    address: '3rd Floor, Chip Mong 271 Mega Mall, Street 271, Mean Chey, Phnom Penh',
    hallsCount: 8,
    openingHours: '09:30 AM – 11:45 PM',
    phone: '+855 23 992 271',
    image: '/images/exp-screenx.jpg',
    experiences: ['IMAX', '4DX', 'Diamond Class', 'Giant Screen', 'Dolby Atmos', '2D'],
    parking: 'Direct Level 3 Cinema Parking Deck',
    coords: { lat: '11.5245° N', lng: '104.9182° E' },
  },
  {
    code: 'FBL',
    name: 'Fable by Legend',
    city: 'Phnom Penh',
    tier: 'Ultra Luxury',
    address: 'Street 310, Boeung Keng Kang 1 (BKK1), Phnom Penh',
    hallsCount: 4,
    openingHours: '10:00 AM – 12:00 AM',
    phone: '+855 23 992 100',
    image: '/images/cinema-fable.jpg',
    experiences: ['Diamond Class', 'Dolby Atmos'],
    parking: 'Complimentary Valet Service & Private Lounge Entry',
    coords: { lat: '11.5502° N', lng: '104.9258° E' },
  },
  {
    code: 'EG',
    name: 'Legend Eden Garden',
    city: 'Phnom Penh',
    tier: 'City Center',
    address: 'Eden Garden Mall, Phnom Penh City Center (PPCC), Sangkat Srah Chak',
    hallsCount: 6,
    openingHours: '09:30 AM – 11:30 PM',
    phone: '+855 23 992 600',
    image: '/images/exp-4dx.jpg',
    experiences: ['Giant Screen', 'Dolby Atmos', 'Kids Hall', '2D'],
    parking: 'Open-air & covered lifestyle courtyard parking',
    coords: { lat: '11.5736° N', lng: '104.9091° E' },
  },
  {
    code: 'EX',
    name: 'Legend Exchange Square',
    city: 'Phnom Penh',
    tier: 'Premium',
    address: '4th Floor, Exchange Square, Street 106, Daun Penh, Phnom Penh',
    hallsCount: 5,
    openingHours: '10:00 AM – 11:00 PM',
    phone: '+855 23 992 400',
    image: '/images/exp-diamond.jpg',
    experiences: ['Diamond Class', 'ScreenX', 'Dolby Atmos', '2D'],
    parking: 'Basement executive parking accessible via St. 106',
    coords: { lat: '11.5742° N', lng: '104.9219° E' },
  },
  {
    code: 'HW',
    name: 'Legend Heritage Walk',
    city: 'Siem Reap',
    tier: 'Siem Reap Flagship',
    address: '3rd Floor, The Heritage Walk, National Road 6, Siem Reap',
    hallsCount: 6,
    openingHours: '09:30 AM – 11:15 PM',
    phone: '+855 63 968 888',
    image: '/images/cinema-olympia.jpg',
    experiences: ['Giant Screen', 'Diamond Class', '4DX', '2D'],
    parking: 'Dedicated Heritage Walk basement parking',
    coords: { lat: '13.3622° N', lng: '103.8597° E' },
  },
]

export const EXPERIENCES = [
  {
    id: 'diamond',
    name: 'Diamond Class',
    badge: 'VIP LOUNGE',
    accent: 'gold',
    tagline: 'Private luxury recliners, artisanal dining, and concierge lounge service.',
    specs: ['Full-Flat Italian Leather Recliners', 'Private Pre-Show Lounge', 'In-Seat Dining Service', 'Complimentary Welcome Drink'],
    priceFrom: '$12.00',
    image: '/images/exp-diamond.jpg',
  },
  {
    id: 'screenx',
    name: 'ScreenX 270°',
    badge: 'PANORAMIC',
    accent: 'crimson',
    tagline: 'The world’s first multi-projection cinema extending the movie across three walls.',
    specs: ['270-Degree Wraparound Visuals', '5-Projector Laser Sync', 'Dolby Atmos 64-Channel Audio', 'Zero-Glare Acoustic Walls'],
    priceFrom: '$8.50',
    image: '/images/exp-screenx.jpg',
  },
  {
    id: '4dx',
    name: '4DX Motion',
    badge: 'MULTI-SENSORY',
    accent: 'crimson',
    tagline: 'Feel wind, mist, lightning, scent, and synchronized motion choreography.',
    specs: ['3-Axis Hydraulic Motion Seats', 'Environmental Wind & Fog FX', 'Rain, Snow & Scent Sync', 'Precision Strobe Lighting'],
    priceFrom: '$9.50',
    image: '/images/exp-4dx.jpg',
  },
]

export const FNB_ITEMS = [
  {
    id: 'combo-signature',
    name: 'Legend Signature Duo',
    category: 'Combos',
    description: '1 Large Caramel/Salted Popcorn + 2 Large Craft Sodas (32oz)',
    price: 7.5,
    originalPrice: 9.0,
    badge: 'Best Seller',
    image: '/images/fnb-combo.jpg',
  },
  {
    id: 'combo-eclipse-collector',
    name: 'Eclipse Collector Tin Set',
    category: 'Combos',
    description: 'Limited-Edition Metallic Popcorn Tin + Glow Tumbler + Soft Drink',
    price: 12.0,
    originalPrice: 14.5,
    badge: 'Limited Edition',
    image: '/images/fnb-combo.jpg',
  },
  {
    id: 'combo-nachos-supreme',
    name: 'Loaded Nachos & Fizz Set',
    category: 'Combos',
    description: 'Warm Tortilla Chips with Aged Cheddar Dip, Jalapeños & 22oz Soda',
    price: 6.5,
    originalPrice: null,
    badge: 'Fan Favorite',
    image: '/images/fnb-nachos.jpg',
  },
  {
    id: 'combo-diamond-truffle',
    name: 'Diamond Truffle Feast',
    category: 'Popcorn',
    description: 'Artisanal Black Truffle & Parmesan Popcorn + Sparkling Yuzu Cooler',
    price: 9.5,
    originalPrice: null,
    badge: 'Diamond Exclusive',
    image: '/images/fnb-combo.jpg',
  },
  {
    id: 'popcorn-caramel-l',
    name: 'Glazed Caramel Popcorn (L)',
    category: 'Popcorn',
    description: 'Freshly popped golden kernels coated in house-spun brown butter caramel',
    price: 4.5,
    originalPrice: null,
    badge: null,
    image: '/images/fnb-combo.jpg',
  },
  {
    id: 'snacks-nachos',
    name: 'Cheddar Melt Nachos',
    category: 'Snacks',
    description: 'Crispy corn tortillas served with double warm cheese dip & salsa',
    price: 4.75,
    originalPrice: null,
    badge: null,
    image: '/images/fnb-nachos.jpg',
  },
  {
    id: 'drink-craft-cola',
    name: 'Chilled Craft Cola (32oz)',
    category: 'Drinks',
    description: 'Ice-cold fountain cola with crushed ice and citrus twist',
    price: 2.75,
    originalPrice: null,
    badge: null,
    image: '/images/fnb-drinks.jpg',
  },
  {
    id: 'drink-yuzu-fizz',
    name: 'Sparkling Yuzu Berry Fizz',
    category: 'Drinks',
    description: 'Refreshing Japanese yuzu citrus spritzer with hibiscus ice',
    price: 3.5,
    originalPrice: null,
    badge: 'New',
    image: '/images/fnb-drinks.jpg',
  },
]

export const PROMOTIONS = [
  {
    id: 'promo-member',
    title: 'Legend Club — 10% Off Every Screening',
    category: 'Membership',
    code: 'LEGEND10',
    discountPercent: 10,
    validUntil: '31 Dec 2027',
    highlight: '10% OFF',
    summary: 'Enjoy 10% off all movie tickets, 10% off F&B combos, and 5% bonus credit on every top-up.',
    details: 'Sign in or apply promo code LEGEND10 at checkout to receive an instant 10% discount on all standard, IMAX, 4DX, ScreenX, and F&B purchases across every Legend branch.',
    image: '/images/exp-diamond.jpg',
  },
  {
    id: 'promo-aba',
    title: 'ABA PayWay — 15% Weekend Cashback',
    category: 'Partners',
    code: 'ABAPAY15',
    discountPercent: 15,
    validUntil: '28 Feb 2027',
    highlight: '15% OFF',
    summary: 'Pay seamlessly via ABA PayWay QR on Friday–Sunday screenings and save 15% instantly.',
    details: 'Valid for all online and app bookings paid via ABA PayWay. Enter code ABAPAY15 at checkout before confirming your seats.',
    image: '/images/exp-screenx.jpg',
  },
  {
    id: 'promo-diamond',
    title: 'Diamond Class Date Night Package',
    category: 'Tickets',
    code: 'DIAMOND20',
    discountPercent: 20,
    validUntil: '31 Mar 2027',
    highlight: '20% OFF',
    summary: 'Two Diamond Class luxury recliner seats plus our Truffle Popcorn & Sparkling Yuzu set.',
    details: 'Elevate your evening at Legend Olympia, Fable by Legend, or Legend 271 Mega Mall. Apply code DIAMOND20 for 20% off your booking total.',
    image: '/images/cinema-fable.jpg',
  },
  {
    id: 'promo-fnb',
    title: 'Pre-Order Combos & Skip the Queue',
    category: 'F&B',
    code: 'POPCORN5',
    discountPercent: 5,
    validUntil: '30 Jun 2027',
    highlight: 'EXPRESS PICKUP',
    summary: 'Order your popcorn and drinks online and collect directly from the Legend Express counter.',
    details: 'Add any combo during ticket checkout or via the F&B page. Use code POPCORN5 for an extra 5% off your order.',
    image: '/images/fnb-combo.jpg',
  },
]

export const PROMO_CODES = {
  LEGEND10: { percent: 10, label: 'Legend Club 10% Off' },
  ABAPAY15: { percent: 15, label: 'ABA PayWay 15% Off' },
  DIAMOND20: { percent: 20, label: 'Diamond Package 20% Off' },
  POPCORN5: { percent: 5, label: 'Express F&B 5% Off' },
}

// Deterministic hash for consistent showtimes & pre-booked seats per session
function simpleHash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

const FORMAT_CONFIG = {
  IMAX: { price: 9.5, hallPrefix: 'IMAX Laser Hall', tierLabel: 'IMAX LASER', badgeStyle: 'bg-sky-500/15 text-sky-300 border-sky-400/30' },
  '4DX': { price: 10.0, hallPrefix: '4DX Motion Hall', tierLabel: '4DX MOTION', badgeStyle: 'bg-rose-500/15 text-rose-300 border-rose-400/30' },
  ScreenX: { price: 8.5, hallPrefix: 'ScreenX 270° Hall', tierLabel: 'SCREENX 270°', badgeStyle: 'bg-purple-500/15 text-purple-300 border-purple-400/30' },
  'Diamond Class': { price: 14.0, hallPrefix: 'Diamond Lounge', tierLabel: 'DIAMOND CLASS', badgeStyle: 'bg-amber-500/20 text-amber-300 border-amber-400/40' },
  'Dolby Atmos': { price: 6.5, hallPrefix: 'Atmos Hall', tierLabel: 'DOLBY ATMOS', badgeStyle: 'bg-zinc-500/20 text-zinc-200 border-zinc-400/30' },
  'Giant Screen': { price: 6.0, hallPrefix: 'Giant Screen Hall', tierLabel: 'GIANT SCREEN', badgeStyle: 'bg-red-500/15 text-red-300 border-red-400/30' },
  'Kids Hall': { price: 4.5, hallPrefix: 'Kids Play Hall', tierLabel: 'KIDS HALL', badgeStyle: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30' },
  '3D': { price: 6.5, hallPrefix: 'Digital 3D Hall', tierLabel: 'DIGITAL 3D', badgeStyle: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30' },
  '2D': { price: 4.5, hallPrefix: 'Deluxe Hall', tierLabel: 'DELUXE 2D', badgeStyle: 'bg-white/10 text-zinc-200 border-white/15' },
}

export function getFormatMeta(format) {
  return FORMAT_CONFIG[format] || FORMAT_CONFIG['2D']
}

const TIME_SLOTS = [
  ['10:15 AM', '1:00 PM', '3:45 PM', '6:30 PM', '9:15 PM'],
  ['11:00 AM', '1:45 PM', '4:30 PM', '7:15 PM', '9:50 PM'],
  ['10:40 AM', '2:10 PM', '5:00 PM', '7:45 PM', '10:15 PM'],
]

export const ALL_FORMATS = [
  'IMAX',
  '4DX',
  'ScreenX',
  'Diamond Class',
  'Dolby Atmos',
  'Giant Screen',
  'Kids Hall',
  '3D',
  '2D',
]

export function getShowtimesForMovie(
  movieId,
  dateIndex = 0,
  cinemaFilter = 'ALL',
  moviesList = MOVIES,
  cinemasList = CINEMAS
) {
  const movie = moviesList.find((m) => m.id === movieId)
  if (!movie) return []
  const dates = getUpcomingDates(10)
  const activeDate = dates[dateIndex] || dates[0]

  const matchingCinemas = cinemasList.filter(
    (c) => cinemaFilter === 'ALL' || c.code === cinemaFilter
  )

  return matchingCinemas
    .map((cinema) => {
      const supportedFormats = (movie.formats || ['2D']).filter((f) =>
        (cinema.experiences || ['2D']).includes(f)
      )
      const formatsToUse = supportedFormats.length > 0 ? supportedFormats.slice(0, 3) : ['2D']

      const formatGroups = formatsToUse.map((format, fIdx) => {
        const meta = getFormatMeta(format)
        const seed = simpleHash(`${movieId}-${cinema.code}-${format}-${dateIndex}`)
        const slotList = TIME_SLOTS[(seed + fIdx) % TIME_SLOTS.length]
        const count = format === 'Diamond Class' ? 3 : 4 + (seed % 2)
        const selectedTimes = slotList.slice(0, count)

        const sessions = selectedTimes.map((time, tIdx) => {
          const sHash = simpleHash(`${movieId}-${cinema.code}-${format}-${dateIndex}-${time}`)
          const occScore = sHash % 100
          const availability = occScore > 78 ? 'filling' : occScore > 40 ? 'available' : 'plenty'
          const hallNumber = (sHash % Math.max(1, cinema.hallsCount || 1)) + 1
          const sessionId = `${movie.id}__${cinema.code}__${dateIndex}__${encodeURIComponent(format)}__${tIdx}`

          return {
            sessionId,
            movieId: movie.id,
            cinemaCode: cinema.code,
            cinemaName: cinema.name,
            dateIndex,
            dateLabel: activeDate.fullLabel,
            dateShort: `${activeDate.shortDay}, ${activeDate.dateNum} ${activeDate.month}`,
            format,
            hallName: `${meta.hallPrefix} ${hallNumber}`,
            tierLabel: meta.tierLabel,
            time,
            basePrice: meta.price,
            audio: movie.languages?.audio || 'EN',
            subtitles: movie.languages?.subtitles || ['KH'],
            availability,
          }
        })

        return {
          format,
          meta,
          audio: movie.languages?.audio || 'EN',
          subtitles: movie.languages?.subtitles || ['KH'],
          sessions,
        }
      })

      return {
        cinema,
        formatGroups,
      }
    })
    .filter((entry) => entry.formatGroups.length > 0)
}

export function getSessionById(sessionId, moviesList = MOVIES, cinemasList = CINEMAS) {
  if (!sessionId) return null
  const parts = sessionId.split('__')
  if (parts.length < 5) return null
  const [movieId, cinemaCode, dateIdxStr, encodedFormat, tIdxStr] = parts
  const dateIndex = Number(dateIdxStr) || 0
  const format = decodeURIComponent(encodedFormat)
  const tIdx = Number(tIdxStr) || 0

  const cinemaGroups = getShowtimesForMovie(movieId, dateIndex, cinemaCode, moviesList, cinemasList)
  for (const cg of cinemaGroups) {
    for (const fg of cg.formatGroups) {
      if (fg.format === format && fg.sessions[tIdx]) {
        return {
          ...fg.sessions[tIdx],
          movie: moviesList.find((m) => m.id === movieId),
          cinema: cg.cinema,
        }
      }
    }
  }
  return null
}

// Build realistic cinema seat map per session
export function generateSeatMap(session) {
  const isDiamond = session?.format === 'Diamond Class'
  const seed = simpleHash(session?.sessionId || 'default')
  const basePrice = session?.basePrice || 5.0

  if (isDiamond) {
    // Luxury boutique 4-row Diamond recliner layout (pairs of luxury leather pods)
    const rows = ['D', 'C', 'B', 'A']
    return rows.map((rowLabel, rIdx) => {
      const seats = []
      for (let num = 1; num <= 8; num++) {
        const seatId = `${rowLabel}${num}`
        const sHash = simpleHash(`${session?.sessionId}-${seatId}`)
        const isOccupied = sHash % 100 < 28
        seats.push({
          id: seatId,
          row: rowLabel,
          number: num,
          tier: 'diamond',
          tierName: 'Diamond Recliner',
          price: basePrice,
          occupied: isOccupied,
          aisleAfter: num === 2 || num === 6,
        })
      }
      return { rowLabel, seats, isCoupleRow: rIdx === 0 }
    })
  }

  // Standard / IMAX / 4DX / ScreenX theater layout (8 rows A–H, 12 seats/row with side aisles)
  const rows = ['H', 'G', 'F', 'E', 'D', 'C', 'B', 'A']
  return rows.map((rowLabel) => {
    const isSweetbox = rowLabel === 'H'
    const isVip = rowLabel === 'G' || rowLabel === 'F' || rowLabel === 'E'
    const tier = isSweetbox ? 'sweetbox' : isVip ? 'vip' : 'standard'
    const tierName = isSweetbox ? 'Sweetbox Couple' : isVip ? 'VIP Prime' : 'Standard'
    const price = isSweetbox
      ? Number((basePrice + 3.0).toFixed(2))
      : isVip
      ? Number((basePrice + 1.5).toFixed(2))
      : Number(basePrice.toFixed(2))

    const seatCount = isSweetbox ? 10 : 12
    const seats = []
    for (let num = 1; num <= seatCount; num++) {
      const seatId = `${rowLabel}${num}`
      const sHash = simpleHash(`${session?.sessionId}-${seatId}-${seed}`)
      // Center prime rows have slightly higher realistic occupancy
      const centerBonus = num >= 4 && num <= 9 && isVip ? 16 : 0
      const isOccupied = sHash % 100 < 20 + centerBonus
      seats.push({
        id: seatId,
        row: rowLabel,
        number: num,
        tier,
        tierName,
        price,
        occupied: isOccupied,
        aisleAfter: isSweetbox ? num === 5 : num === 3 || num === 9,
      })
    }
    return { rowLabel, seats, isCoupleRow: isSweetbox }
  })
}
