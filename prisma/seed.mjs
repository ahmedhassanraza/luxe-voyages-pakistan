import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const day = (offset) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
};

const isoDate = (offset) => day(offset).toISOString().slice(0, 10);

const gallery = (arr) => JSON.stringify(arr);
const list = (arr) => JSON.stringify(arr);

function itineraryFor(days, titles, accommodation, meals) {
  return titles.map((title, i) => ({
    day: i + 1,
    title,
    description:
      i === 0
        ? `Arrive privately and settle in. Your designer has arranged a quiet welcome, a table booked in your name, and an evening with nothing expected of you.`
        : i === titles.length - 1
          ? `A slow final morning, a private transfer to the airport, and the promise that we are already thinking about the next one.`
          : `Today unfolds at your pace: a private guide, a reserved table and time deliberately left open for the unexpected. Your designer remains a message away throughout.`,
    meals: i === 0 ? "Dinner" : meals,
    accommodation,
  }));
}

const destinations = [
  {
    slug: "santorini",
    name: "Santorini",
    country: "Greece",
    region: "Europe",
    category: "Island escape",
    tagline: "Whitewashed silence above a wine-dark sea.",
    description:
      "Cliffside villages, caldera sunsets and a slower rhythm of swims, long lunches and volcanic wine.",
    longDescription:
      "Santorini rewards those who arrive willing to slow down. Beyond the blue domes of Oia lies a quieter island of family wineries, black-sand coves and tavernas where the fishing boats still decide the menu. We place you in a cave suite with a private plunge pool, arrange a catamaran at golden hour and a table at the island's most thoughtful kitchen — then leave the rest of the day to you.",
    image: "/images/santorini.jpg",
    heroImage: "/images/santorini.jpg",
    gallery: gallery(["/images/santorini.jpg", "/images/beach-tropic.jpg", "/images/hotel-suite.jpg"]),
    highlights: list([
      "Private caldera-view cave suite with plunge pool",
      "Sunset catamaran with a local skipper",
      "Assyrtiko tasting at a family-run winery",
      "After-hours Akrotiri archaeological tour",
    ]),
    bestTimeToVisit: "May – October",
    language: "Greek",
    rating: 4.9,
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "kyoto",
    name: "Kyoto",
    country: "Japan",
    region: "Asia",
    category: "Cultural immersion",
    tagline: "A thousand years of restraint, kept beautifully alive.",
    description:
      "Temple gardens, machiya townhouses and the quiet ceremony of a city that has perfected the art of paying attention.",
    longDescription:
      "Kyoto is best understood slowly, on foot, before the crowds arrive. Our days begin with a private tea ceremony in a 400-year-old garden, continue through workshops with ceramicists and indigo dyers, and end over a kaiseki dinner you could not have booked yourself. In autumn, we time your visit to the maples; in spring, to the first pale bloom of the cherries.",
    image: "/images/kyoto.jpg",
    heroImage: "/images/kyoto.jpg",
    gallery: gallery(["/images/kyoto.jpg", "/images/bali.jpg", "/images/travel-notes.jpg"]),
    highlights: list([
      "Private tea ceremony in a historic garden",
      "Machiya townhouse stay with a private onsen",
      "Dawn walk through Fushimi Inari",
      "Kaiseki dinner with a Michelin-starred chef",
    ]),
    bestTimeToVisit: "March – May, October – November",
    language: "Japanese",
    rating: 4.9,
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "serengeti",
    name: "Serengeti",
    country: "Tanzania",
    region: "Africa",
    category: "Wildlife safari",
    tagline: "The oldest story on earth, told at dawn.",
    description:
      "Private conservancies, mobile camps and the great migration moving like weather across the plains.",
    longDescription:
      "There is a moment, usually just after sunrise, when the plains go completely still — and then everything happens at once. Our Serengeti journeys use small, mobile camps that follow the herds rather than the crowds, with guides who grew up reading this land. Expect hot coffee before first light, long game drives, and dinners under a sky so generous it feels personal.",
    image: "/images/safari.jpg",
    heroImage: "/images/safari.jpg",
    gallery: gallery(["/images/safari.jpg", "/images/desert.jpg", "/images/forest-mist.jpg"]),
    highlights: list([
      "Private conservancy access with expert guides",
      "Mobile tented camp that follows the migration",
      "Sunrise hot-air balloon over the plains",
      "Community visit with a Maasai elder",
    ]),
    bestTimeToVisit: "June – October, January – February",
    language: "Swahili",
    rating: 4.9,
    featured: true,
    sortOrder: 3,
  },
  {
    slug: "maldives",
    name: "The Maldives",
    country: "Maldives",
    region: "Asia",
    category: "Private island",
    tagline: "A horizon with nothing on it but time.",
    description:
      "Overwater villas, house reefs and a lagoon in every shade of blue you didn't know had names.",
    longDescription:
      "Some journeys are about seeing more. This one is about needing less. We choose islands by reef health, privacy and the character of their kitchens, then add the details that matter: a sandbank dinner, a marine biologist to snorkel with, a dhoni at sunset. Days acquire a gentle architecture of their own — swim, read, eat, repeat.",
    image: "/images/maldives.jpg",
    heroImage: "/images/maldives.jpg",
    gallery: gallery(["/images/maldives.jpg", "/images/beach-tropic.jpg", "/images/hotel-suite.jpg"]),
    highlights: list([
      "Overwater villa with a private infinity pool",
      "Sandbank dinner under the stars",
      "Guided snorkel with a marine biologist",
      "Sunset dhoni cruise with champagne",
    ]),
    bestTimeToVisit: "November – April",
    language: "Dhivehi",
    rating: 4.8,
    featured: true,
    sortOrder: 4,
  },
  {
    slug: "iceland",
    name: "Iceland",
    country: "Iceland",
    region: "Europe",
    category: "Expedition",
    tagline: "Fire, ice and an unreasonable amount of sky.",
    description:
      "Glacier lagoons, black-sand coasts and the northern lights performing above a geothermal horizon.",
    longDescription:
      "Iceland is a landscape with the volume turned up. We pair a private Super Jeep and a guide who knows which roads the weather will allow with stays that feel like sanctuaries: a glass-roofed cabin, a design hotel on the lava fields, a geothermal pool kept just for you. In winter we chase the aurora; in summer we chase the midnight sun.",
    image: "/images/iceland.jpg",
    heroImage: "/images/iceland.jpg",
    gallery: gallery(["/images/iceland.jpg", "/images/snow-night.jpg", "/images/alpine-peak.jpg"]),
    highlights: list([
      "Private Super Jeep glacier expedition",
      "Aurora hunt with a photographer guide",
      "Geothermal spa reserved after hours",
      "Ice-cave walk with a certified guide",
    ]),
    bestTimeToVisit: "September – March for aurora",
    language: "Icelandic",
    rating: 4.8,
    featured: true,
    sortOrder: 5,
  },
  {
    slug: "swiss-alps",
    name: "The Swiss Alps",
    country: "Switzerland",
    region: "Europe",
    category: "Alpine retreat",
    tagline: "Clean air, long walks and nothing to prove.",
    description:
      "Wood-fire chalets, hidden valleys and the particular hush of snow falling on larch trees.",
    longDescription:
      "The Alps are at their best away from the lift queues. We place you in a family-owned chalet in a village small enough to walk end to end, with a private mountain guide for the days you want altitude and a spa for the days you don't. Evenings are for long dinners, a fire and the pleasing tiredness that follows a day outdoors.",
    image: "/images/mountain-hike.jpg",
    heroImage: "/images/snow-night.jpg",
    gallery: gallery(["/images/mountain-hike.jpg", "/images/snow-night.jpg", "/images/alpine-ridge.jpg"]),
    highlights: list([
      "Private chalet with a resident chef",
      "Guided glacier walk or via ferrata",
      "Panoramic train journey in first class",
      "Thermal spa afternoon in the mountains",
    ]),
    bestTimeToVisit: "December – March, June – September",
    language: "German, French, Italian",
    rating: 4.8,
    featured: false,
    sortOrder: 6,
  },
  {
    slug: "bali",
    name: "Bali",
    country: "Indonesia",
    region: "Asia",
    category: "Island escape",
    tagline: "Green terraces, temple bells and a softer pace.",
    description:
      "Rice terraces, water temples and a creative community that has made the island its own.",
    longDescription:
      "Bali rewards a slower route. We skip the busy south and settle you into a hillside villa above Ubud, with mornings for the terraces and afternoons for batik, silverwork or simply the pool. A private driver is on hand, a Balinese healer can be arranged, and dinner might be a warung with a chef who sources everything within ten kilometres.",
    image: "/images/bali.jpg",
    heroImage: "/images/bali.jpg",
    gallery: gallery(["/images/bali.jpg", "/images/thailand.jpg", "/images/forest-mist.jpg"]),
    highlights: list([
      "Private villa above the rice terraces",
      "Water-temple blessing at dawn",
      "Silversmith workshop in a family studio",
      "Sunrise trek up Mount Batur",
    ]),
    bestTimeToVisit: "April – October",
    language: "Indonesian, Balinese",
    rating: 4.7,
    featured: false,
    sortOrder: 7,
  },
  {
    slug: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    region: "Middle East",
    category: "City & desert",
    tagline: "A skyline that argues with the desert — and wins.",
    description:
      "Rooftop pools, old-town spice souks and a night under the dunes an hour from the city.",
    longDescription:
      "Dubai is at its most interesting where the new city meets the old. We balance both: a suite with a skyline view, a private table at a chef's counter, then a morning in the spice souks with a historian and a night in a desert camp far from the lights. It is a place that rewards a good itinerary and a sense of humour.",
    image: "/images/dubai.jpg",
    heroImage: "/images/dubai.jpg",
    gallery: gallery(["/images/dubai.jpg", "/images/desert.jpg", "/images/hotel-suite.jpg"]),
    highlights: list([
      "Skyline suite with a private terrace",
      "Old Dubai food and spice walk",
      "Desert camp with falconry at sunset",
      "Helicopter flight over the Palm",
    ]),
    bestTimeToVisit: "November – March",
    language: "Arabic",
    rating: 4.7,
    featured: false,
    sortOrder: 8,
  },
  {
    slug: "american-southwest",
    name: "The American Southwest",
    country: "United States",
    region: "North America",
    category: "Desert expedition",
    tagline: "Red rock, wide silence and stars you can read by.",
    description:
      "Monument Valley, slot canyons and nights so clear the Milky Way feels within reach.",
    longDescription:
      "This is road-trip country, but done properly: a private guide who knows the back roads, a Navajo-led tour of the valley, and lodges chosen for their quiet rather than their lobby. Days are long and generous; evenings end around a fire with a sky full of stars and nowhere else to be.",
    image: "/images/desert.jpg",
    heroImage: "/images/desert.jpg",
    gallery: gallery(["/images/desert.jpg", "/images/snow-night.jpg", "/images/alpine-peak.jpg"]),
    highlights: list([
      "Navajo-guided Monument Valley sunrise",
      "Private slot-canyon walk",
      "Design lodge on the Colorado Plateau",
      "Stargazing with an astronomer",
    ]),
    bestTimeToVisit: "March – May, September – November",
    language: "English",
    rating: 4.8,
    featured: true,
    sortOrder: 9,
  },
  {
    slug: "machu-picchu",
    name: "Machu Picchu",
    country: "Peru",
    region: "South America",
    category: "Cultural immersion",
    tagline: "The clouds part, and the past arrives.",
    description:
      "Sacred Valley markets, Andean kitchens and the quietest possible route to the citadel.",
    longDescription:
      "We take the long way, because the long way is better. Acclimatise slowly in the Sacred Valley, meet weavers and chefs, then take the first train up before the day visitors arrive. A private guide brings the stones to life, and the afternoon is yours for the hot springs and a very good lunch.",
    image: "/images/machu-picchu.jpg",
    heroImage: "/images/machu-picchu.jpg",
    gallery: gallery(["/images/machu-picchu.jpg", "/images/forest-mist.jpg", "/images/alpine-ridge.jpg"]),
    highlights: list([
      "Sunrise entry to Machu Picchu with a private guide",
      "Weaving cooperative visit in the Sacred Valley",
      "Andean tasting menu in Cusco",
      "First-class Vistadome train",
    ]),
    bestTimeToVisit: "May – September",
    language: "Spanish, Quechua",
    rating: 4.9,
    featured: false,
    sortOrder: 10,
  },
  {
    slug: "venice",
    name: "Venice",
    country: "Italy",
    region: "Europe",
    category: "Cultural immersion",
    tagline: "A city best seen before breakfast.",
    description:
      "Quiet canals, artisan workshops and the lagoon light that has seduced painters for centuries.",
    longDescription:
      "Venice belongs to those who wake early. We arrange a private water taxi at dawn, a morning in the Accademia before it opens, and lunch on a terrace few visitors find. Your hotel is a restored palazzo on a side canal, and your guide is a Venetian who will happily argue about the best cicchetti in the city.",
    image: "/images/venice.jpg",
    heroImage: "/images/venice.jpg",
    gallery: gallery(["/images/venice.jpg", "/images/travel-notes.jpg", "/images/kyoto.jpg"]),
    highlights: list([
      "Private dawn gondola through the canals",
      "After-hours Accademia visit",
      "Glassblowing atelier on Murano",
      "Cicchetti crawl with a Venetian guide",
    ]),
    bestTimeToVisit: "April – June, September – October",
    language: "Italian",
    rating: 4.8,
    featured: false,
    sortOrder: 11,
  },
  {
    slug: "thailand",
    name: "Thailand",
    country: "Thailand",
    region: "Asia",
    category: "Island escape",
    tagline: "Golden temples, limestone islands, food worth flying for.",
    description:
      "Bangkok's markets, northern forests and a beach that only your boat can reach.",
    longDescription:
      "Thailand is generous with its pleasures. We give you the good version: a food walk with a Bangkok chef, a night train north, a jungle lodge, then a long-tail boat to a beach with no road. The itinerary moves at a pleasant clip, always with a cold drink and a good bed at the end of it.",
    image: "/images/thailand.jpg",
    heroImage: "/images/thailand.jpg",
    gallery: gallery(["/images/thailand.jpg", "/images/beach-tropic.jpg", "/images/bali.jpg"]),
    highlights: list([
      "Private long-tail boat to hidden islands",
      "Bangkok street-food walk with a chef",
      "Elephant sanctuary day, ethically run",
      "Beachfront villa with a private cook",
    ]),
    bestTimeToVisit: "November – April",
    language: "Thai",
    rating: 4.7,
    featured: false,
    sortOrder: 12,
  },
];

const packages = [
  {
    slug: "aegean-reverie",
    title: "Aegean Reverie",
    destinationSlug: "santorini",
    summary:
      "Seven unhurried days on the caldera: cave suites, volcanic wine and a private catamaran at golden hour.",
    description:
      "A week designed around light and water. You will stay in a cave suite carved into the cliff, swim before the island wakes, taste Assyrtiko with the family who grows it and take a private catamaran out for the kind of sunset that makes strangers applaud. There is a day trip to Akrotiri, a long lunch in Pyrgos and enough empty time to read an entire book.",
    durationDays: 7,
    durationNights: 6,
    price: 4850,
    oldPrice: 5600,
    category: "Island",
    style: "Private journey",
    maxTravelers: 8,
    accommodation: "Cave suite with private plunge pool · 5-star",
    departureCity: "Athens",
    image: "/images/santorini.jpg",
    gallery: gallery(["/images/santorini.jpg", "/images/beach-tropic.jpg", "/images/hotel-suite.jpg"]),
    included: list([
      "6 nights in a caldera-view cave suite",
      "Daily breakfast and three dinners",
      "Private airport and port transfers",
      "Sunset catamaran with skipper and champagne",
      "Winery tasting and Akrotiri private guide",
    ]),
    excluded: list(["International flights", "Travel insurance", "Personal shopping", "Gratuities"]),
    highlights: list([
      "Private plunge pool above the caldera",
      "After-hours archaeological tour",
      "Sunset catamaran",
      "Slow lunch in Pyrgos",
    ]),
    availableDates: list([isoDate(45), isoDate(58), isoDate(76), isoDate(104)]),
    featured: true,
    itinerary: itineraryFor(7, [
      "Arrival & caldera welcome",
      "Oia before the crowds",
      "Volcanic wine & Pyrgos lunch",
      "Private catamaran afternoon",
      "Akrotiri & the black-sand coast",
      "A day with nothing planned",
      "Slow departure",
    ], "Cave suite, Santorini", "Breakfast"),
  },
  {
    slug: "kyoto-slowly",
    title: "Kyoto, Slowly",
    destinationSlug: "kyoto",
    summary:
      "Eight days of temples at dawn, private tea ceremonies and a machiya townhouse to call your own.",
    description:
      "This is Kyoto for people who would rather see three gardens properly than thirty badly. Mornings begin before the tour buses; afternoons are for craftspeople — indigo dyers, ceramicists, a fourth-generation knife maker. You will stay in a restored machiya with a cedar bath, eat kaiseki twice, and walk Fushimi Inari when the lanterns are still lit and the paths belong to the foxes.",
    durationDays: 8,
    durationNights: 7,
    price: 5400,
    oldPrice: null,
    category: "Cultural",
    style: "Private journey",
    maxTravelers: 6,
    accommodation: "Restored machiya townhouse · Boutique",
    departureCity: "Osaka",
    image: "/images/kyoto.jpg",
    gallery: gallery(["/images/kyoto.jpg", "/images/bali.jpg", "/images/travel-notes.jpg"]),
    included: list([
      "7 nights in a private machiya townhouse",
      "Private tea ceremony and garden visit",
      "Kaiseki dinner for two evenings",
      "English-speaking cultural guide",
      "Rail passes and all local transfers",
    ]),
    excluded: list(["International flights", "Travel insurance", "Some lunches", "Personal purchases"]),
    highlights: list([
      "Dawn at Fushimi Inari",
      "Private tea ceremony",
      "Artisan studio visits",
      "Arashiyama bamboo grove at first light",
    ]),
    availableDates: list([isoDate(38), isoDate(52), isoDate(90), isoDate(120)]),
    featured: true,
    itinerary: itineraryFor(8, [
      "Arrival in Kyoto",
      "Eastern temples at dawn",
      "Tea, craft and the old quarter",
      "Arashiyama & the river",
      "A day in Nara",
      "Kaiseki & a quiet evening",
      "Fushimi Inari before sunrise",
      "Departure",
    ], "Machiya townhouse, Kyoto", "Breakfast"),
  },
  {
    slug: "the-great-migration",
    title: "The Great Migration",
    destinationSlug: "serengeti",
    summary:
      "Nine days following the herds across the Serengeti, with a mobile camp and a guide who reads the land.",
    description:
      "We move with the migration, not against it. Two nights in a private conservancy, then a mobile camp that relocates with the herds, then a final stay in the Ngorongoro highlands. Days start with coffee at 5.30 and end with a fire and a story. In between: lions at a waterhole, a balloon at sunrise, and the particular silence of a plain with no one else on it.",
    durationDays: 9,
    durationNights: 8,
    price: 8900,
    oldPrice: 9800,
    category: "Safari",
    style: "Guided expedition",
    maxTravelers: 8,
    accommodation: "Mobile tented camp & conservancy lodge",
    departureCity: "Arusha",
    image: "/images/safari.jpg",
    gallery: gallery(["/images/safari.jpg", "/images/desert.jpg", "/images/forest-mist.jpg"]),
    included: list([
      "8 nights across three camps",
      "All game drives in a private vehicle",
      "Expert guide and park fees",
      "Sunrise hot-air balloon",
      "Full board and house drinks",
    ]),
    excluded: list(["International flights", "Visas", "Travel insurance", "Premium wines"]),
    highlights: list([
      "Mobile camp following the herds",
      "Sunrise balloon flight",
      "Ngorongoro crater day",
      "Maasai community visit",
    ]),
    availableDates: list([isoDate(60), isoDate(74), isoDate(130)]),
    featured: true,
    itinerary: itineraryFor(9, [
      "Arrival & conservancy",
      "First game drive",
      "Into the Serengeti",
      "The herds",
      "Balloon at sunrise",
      "Ngorongoro highlands",
      "Crater floor",
      "A final long lunch",
      "Departure",
    ], "Mobile tented camp, Serengeti", "Full board"),
  },
  {
    slug: "overwater-at-dusk",
    title: "Overwater at Dusk",
    destinationSlug: "maldives",
    summary:
      "Six days in an overwater villa with a private pool, a house reef and a sandbank dinner for two.",
    description:
      "A journey measured in swims rather than sights. Your villa sits over the lagoon with a private pool and steps into water the colour of glass. We arrange a marine biologist to snorkel with, a sandbank dinner under the stars and a dhoni at sunset. Everything else is optional — which is rather the point.",
    durationDays: 6,
    durationNights: 5,
    price: 6750,
    oldPrice: null,
    category: "Island",
    style: "Private retreat",
    maxTravelers: 4,
    accommodation: "Overwater villa with infinity pool",
    departureCity: "Malé",
    image: "/images/maldives.jpg",
    gallery: gallery(["/images/maldives.jpg", "/images/beach-tropic.jpg", "/images/hotel-suite.jpg"]),
    included: list([
      "5 nights overwater villa",
      "Seaplane transfers",
      "Half-board dining",
      "Sandbank dinner for two",
      "Guided house-reef snorkel",
    ]),
    excluded: list(["International flights", "Spa treatments", "Alcohol", "Travel insurance"]),
    highlights: list([
      "Private infinity pool over the lagoon",
      "Sandbank dinner",
      "Marine biologist snorkel",
      "Sunset dhoni cruise",
    ]),
    availableDates: list([isoDate(30), isoDate(48), isoDate(66), isoDate(95)]),
    featured: true,
    itinerary: itineraryFor(6, [
      "Arrival by seaplane",
      "Reef & rest",
      "Sandbank evening",
      "A day on the water",
      "Nothing at all",
      "Departure",
    ], "Overwater villa, Maldives", "Half board"),
  },
  {
    slug: "fire-and-ice",
    title: "Fire & Ice",
    destinationSlug: "iceland",
    summary:
      "Seven days of glaciers, geothermal pools and aurora hunts with a private guide and photographer.",
    description:
      "Iceland in winter is an exercise in trusting your guide and the weather. We give you both: a private Super Jeep, a photographer who knows where the aurora will appear, and stays that feel like shelter from another planet. Expect ice caves, black beaches, hot springs at dusk and at least one dinner you will talk about for years.",
    durationDays: 7,
    durationNights: 6,
    price: 5950,
    oldPrice: null,
    category: "Expedition",
    style: "Guided expedition",
    maxTravelers: 6,
    accommodation: "Design hotel & glass-roofed cabin",
    departureCity: "Reykjavík",
    image: "/images/iceland.jpg",
    gallery: gallery(["/images/iceland.jpg", "/images/snow-night.jpg", "/images/alpine-peak.jpg"]),
    included: list([
      "6 nights in design hotels and cabins",
      "Private Super Jeep and guide",
      "Ice-cave and glacier walks",
      "Aurora photography session",
      "Geothermal spa entry",
    ]),
    excluded: list(["Flights to Iceland", "Lunches and dinners unless noted", "Travel insurance"]),
    highlights: list([
      "Aurora hunt with a photographer",
      "Ice cave beneath Vatnajökull",
      "Black-sand beach at dawn",
      "Geothermal pool after dark",
    ]),
    availableDates: list([isoDate(40), isoDate(55), isoDate(82)]),
    featured: false,
    itinerary: itineraryFor(7, [
      "Arrival & Reykjavík",
      "The golden circle, privately",
      "South coast & black sands",
      "Ice cave day",
      "Glacier lagoon",
      "Aurora & hot springs",
      "Departure",
    ], "Design hotel, Iceland", "Breakfast"),
  },
  {
    slug: "alpine-silence",
    title: "Alpine Silence",
    destinationSlug: "swiss-alps",
    summary:
      "Six days in a family-owned chalet, with a private mountain guide and a chef who cooks what you walked past.",
    description:
      "A week for the outdoors, with none of the friction. Your chalet sits at the edge of a village small enough to walk end to end. Mornings are for guided walks or a glacier crossing; afternoons for the spa; evenings for long dinners and a fire. No transfers at dawn, no queues, no need to be anywhere.",
    durationDays: 6,
    durationNights: 5,
    price: 7200,
    oldPrice: 7900,
    category: "Alpine",
    style: "Private chalet",
    maxTravelers: 8,
    accommodation: "Private chalet with resident chef",
    departureCity: "Zürich",
    image: "/images/mountain-hike.jpg",
    gallery: gallery(["/images/mountain-hike.jpg", "/images/snow-night.jpg", "/images/alpine-ridge.jpg"]),
    included: list([
      "5 nights in a private chalet",
      "Resident chef for breakfast and dinner",
      "Private mountain guide for three days",
      "First-class panoramic train",
      "Spa and pool access",
    ]),
    excluded: list(["International flights", "Ski passes", "Lunches", "Travel insurance"]),
    highlights: list([
      "Private chalet and chef",
      "Guided glacier walk",
      "Panoramic train journey",
      "Thermal spa afternoon",
    ]),
    availableDates: list([isoDate(35), isoDate(50), isoDate(110)]),
    featured: false,
    itinerary: itineraryFor(6, [
      "Arrival in the valley",
      "First walk & the village",
      "Glacier day",
      "A slow spa afternoon",
      "The high pass",
      "Departure",
    ], "Private chalet, Swiss Alps", "Breakfast & dinner"),
  },
  {
    slug: "bali-unhurried",
    title: "Bali, Unhurried",
    destinationSlug: "bali",
    summary:
      "Eight days above the rice terraces: a private villa, a Balinese healer and a driver who becomes a friend.",
    description:
      "Bali has a way of rearranging your priorities. We base you in a hillside villa above Ubud, with a private pool and a view of nothing but green. There are mornings for the terraces and the water temples, afternoons for craft, and a driver on call for the days you want the beach. A Balinese healer, a silversmith and a very good warung are all arranged.",
    durationDays: 8,
    durationNights: 7,
    price: 3950,
    oldPrice: null,
    category: "Island",
    style: "Private villa",
    maxTravelers: 6,
    accommodation: "Hillside villa with private pool",
    departureCity: "Denpasar",
    image: "/images/bali.jpg",
    gallery: gallery(["/images/bali.jpg", "/images/thailand.jpg", "/images/forest-mist.jpg"]),
    included: list([
      "7 nights in a private villa",
      "Daily breakfast and a private cook on request",
      "Private driver for five days",
      "Water-temple blessing",
      "Silversmith workshop",
    ]),
    excluded: list(["International flights", "Spa treatments", "Dinners", "Travel insurance"]),
    highlights: list([
      "Private villa and pool",
      "Dawn blessing at a water temple",
      "Rice-terrace walk",
      "Mount Batur sunrise",
    ]),
    availableDates: list([isoDate(28), isoDate(46), isoDate(72)]),
    featured: false,
    itinerary: itineraryFor(8, [
      "Arrival & villa",
      "Ubud & the terraces",
      "Water temple at dawn",
      "Craft & the silversmith",
      "Mount Batur sunrise",
      "The coast",
      "A day of nothing",
      "Departure",
    ], "Private villa, Ubud", "Breakfast"),
  },
  {
    slug: "canyons-and-constellations",
    title: "Canyons & Constellations",
    destinationSlug: "american-southwest",
    summary:
      "Six days through red rock country with a Navajo guide, a private astronomer and lodges chosen for silence.",
    description:
      "The Southwest is best seen with time and a good playlist. We drive the back roads with a guide who knows the families and the stories, watch the sun come up over Monument Valley, walk a slot canyon at midday and end each night around a fire. One evening, an astronomer joins you with a telescope and a very good bottle of wine.",
    durationDays: 6,
    durationNights: 5,
    price: 3650,
    oldPrice: null,
    category: "Desert",
    style: "Private road journey",
    maxTravelers: 6,
    accommodation: "Design lodges & a desert camp",
    departureCity: "Phoenix",
    image: "/images/desert.jpg",
    gallery: gallery(["/images/desert.jpg", "/images/snow-night.jpg", "/images/alpine-peak.jpg"]),
    included: list([
      "5 nights in design lodges and a desert camp",
      "Private SUV and guide",
      "Navajo-led Monument Valley tour",
      "Stargazing with an astronomer",
      "All park fees",
    ]),
    excluded: list(["Flights", "Most meals", "Travel insurance", "Gratuities"]),
    highlights: list([
      "Monument Valley sunrise",
      "Private slot-canyon walk",
      "Desert camp under the stars",
      "Astronomer-led stargazing",
    ]),
    availableDates: list([isoDate(33), isoDate(62), isoDate(100)]),
    featured: false,
    itinerary: itineraryFor(6, [
      "Arrival in the desert",
      "Red rock & the first canyon",
      "Monument Valley",
      "Slot canyon & the river",
      "Desert camp",
      "Departure",
    ], "Design lodge, Utah", "Breakfast"),
  },
  {
    slug: "inca-trail-privately",
    title: "Inca Trail, Privately",
    destinationSlug: "machu-picchu",
    summary:
      "Nine days in the Sacred Valley, acclimatising slowly before a sunrise arrival at the citadel.",
    description:
      "We take altitude seriously and the experience personally. The first days are deliberately gentle: markets, weavers, a cooking class, a very good lunch. Then the Vistadome train and a night below the ruins, so you can be at the gate before the day trippers. Your guide is Quechua, passionate and endlessly patient with questions.",
    durationDays: 9,
    durationNights: 8,
    price: 5850,
    oldPrice: null,
    category: "Cultural",
    style: "Private journey",
    maxTravelers: 8,
    accommodation: "Boutique haciendas & a sacred valley lodge",
    departureCity: "Lima",
    image: "/images/machu-picchu.jpg",
    gallery: gallery(["/images/machu-picchu.jpg", "/images/forest-mist.jpg", "/images/alpine-ridge.jpg"]),
    included: list([
      "8 nights in boutique haciendas",
      "Private guides throughout",
      "Vistadome train, first class",
      "Sunrise entry to Machu Picchu",
      "Sacred Valley weaving visit",
    ]),
    excluded: list(["International flights", "Travel insurance", "Some lunches", "Tips"]),
    highlights: list([
      "Sunrise at Machu Picchu",
      "Sacred Valley weaving cooperative",
      "Andean cooking class",
      "Ollantaytambo at golden hour",
    ]),
    availableDates: list([isoDate(44), isoDate(68), isoDate(115)]),
    featured: false,
    itinerary: itineraryFor(9, [
      "Arrival in Lima",
      "Into the Sacred Valley",
      "Markets & weavers",
      "A gentle acclimatisation day",
      "Ollantaytambo",
      "The train to Aguas Calientes",
      "Machu Picchu at sunrise",
      "Cusco & a long lunch",
      "Departure",
    ], "Boutique hacienda, Sacred Valley", "Breakfast"),
  },
  {
    slug: "venetian-hours",
    title: "Venetian Hours",
    destinationSlug: "venice",
    summary:
      "Five days in a restored palazzo, with dawn gondolas, after-hours art and a cicchetti crawl.",
    description:
      "Venice is a city of early mornings and side canals. We give you both, plus a palazzo on a quiet fondamenta and a guide who has lived here all her life. There is a dawn gondola, a Murano atelier, a table at a trattoria with no sign, and an afternoon deliberately left for getting lost — which is, after all, the point.",
    durationDays: 5,
    durationNights: 4,
    price: 4500,
    oldPrice: 5100,
    category: "Cultural",
    style: "Private journey",
    maxTravelers: 6,
    accommodation: "Restored palazzo on a side canal",
    departureCity: "Venice",
    image: "/images/venice.jpg",
    gallery: gallery(["/images/venice.jpg", "/images/travel-notes.jpg", "/images/kyoto.jpg"]),
    included: list([
      "4 nights in a restored palazzo",
      "Private dawn gondola",
      "After-hours Accademia visit",
      "Murano glass atelier",
      "Cicchetti crawl with a guide",
    ]),
    excluded: list(["Flights", "Most meals", "Travel insurance", "Gratuities"]),
    highlights: list([
      "Dawn gondola",
      "After-hours gallery",
      "Murano atelier",
      "Cicchetti crawl",
    ]),
    availableDates: list([isoDate(36), isoDate(57), isoDate(88)]),
    featured: false,
    itinerary: itineraryFor(5, [
      "Arrival by water",
      "Dawn gondola & St Mark's",
      "Murano & the lagoon",
      "Art after hours",
      "Departure",
    ], "Palazzo, Venice", "Breakfast"),
  },
  {
    slug: "andaman-blue",
    title: "Andaman Blue",
    destinationSlug: "thailand",
    summary:
      "Seven days from Bangkok's markets to a hidden beach villa, with a long-tail boat and a private cook.",
    description:
      "Thailand done with appetite. Two days in Bangkok for the food and the river, then north for a jungle lodge, then a long-tail boat to a beach with no road and a villa with a cook. It is a journey with momentum and a very good ending: sunsets, seafood and nowhere to be.",
    durationDays: 7,
    durationNights: 6,
    price: 3200,
    oldPrice: null,
    category: "Island",
    style: "Private journey",
    maxTravelers: 8,
    accommodation: "Jungle lodge & beachfront villa",
    departureCity: "Bangkok",
    image: "/images/thailand.jpg",
    gallery: gallery(["/images/thailand.jpg", "/images/beach-tropic.jpg", "/images/bali.jpg"]),
    included: list([
      "6 nights across Bangkok, the north and the coast",
      "Private long-tail boat transfer",
      "Bangkok food walk with a chef",
      "Beachfront villa with a private cook",
      "All internal transfers",
    ]),
    excluded: list(["International flights", "Travel insurance", "Alcohol", "Some meals"]),
    highlights: list([
      "Bangkok street-food walk",
      "Long-tail boat to a hidden beach",
      "Ethical elephant sanctuary",
      "Private cook at the villa",
    ]),
    availableDates: list([isoDate(26), isoDate(49), isoDate(79)]),
    featured: false,
    itinerary: itineraryFor(7, [
      "Arrival in Bangkok",
      "Markets & the river",
      "North to the jungle",
      "Sanctuary & the village",
      "To the coast",
      "A day on the water",
      "Departure",
    ], "Beachfront villa, Krabi", "Breakfast"),
  },
];

const testimonialData = [
  {
    name: "Amelia Hart",
    location: "London, United Kingdom",
    quote:
      "We have travelled with the big names for years. Luxe Voyages is the first company that made us feel like the only clients they had. The Kyoto itinerary was flawless — and the tea ceremony still comes up at dinner.",
    tripName: "Kyoto, Slowly",
    rating: 5,
  },
  {
    name: "James Walker",
    location: "New York, United States",
    quote:
      "Our designer understood exactly what we wanted before we did. The Serengeti camp was extraordinary, and the balloon at sunrise is something our children will tell their children about.",
    tripName: "The Great Migration",
    rating: 5,
  },
  {
    name: "Sofia Reyes",
    location: "Madrid, Spain",
    quote:
      "Every detail was considered, down to the book left on the bedside table. It is the only agency I have used twice in one year — and I am already planning the third.",
    tripName: "Aegean Reverie",
    rating: 5,
  },
  {
    name: "Noah Kim",
    location: "Seoul, South Korea",
    quote:
      "The private catamaran was the highlight, but honestly it was the small things: a table by the window, a driver who knew we were tired. Quietly brilliant.",
    tripName: "Overwater at Dusk",
    rating: 5,
  },
  {
    name: "Clara & Tom Bennett",
    location: "Melbourne, Australia",
    quote:
      "We asked for 'somewhere with no one else'. They delivered a beach, a boat and a cook. We did not see another soul for three days and it was exactly right.",
    tripName: "Andaman Blue",
    rating: 5,
  },
  {
    name: "Elias Berg",
    location: "Stockholm, Sweden",
    quote:
      "Iceland in February is not an obvious holiday. Their guide made it feel like a private expedition with excellent food and a warm bed at the end of each day.",
    tripName: "Fire & Ice",
    rating: 5,
  },
];

const offerData = [
  {
    title: "The Aegean, before the season",
    subtitle: "Limited spring departures",
    description:
      "Six nights on the caldera with a private plunge pool, a sunset catamaran and one long, perfect lunch — for two, with our compliments on the third night.",
    badge: "Save 20%",
    discount: "20%",
    image: "/images/beach-tropic.jpg",
    ctaLabel: "View the offer",
    ctaHref: "/packages/aegean-reverie",
    expiresAt: day(38),
  },
  {
    title: "A longer look at Kyoto",
    subtitle: "Autumn departure",
    description:
      "Book eight nights in Kyoto before the maples turn and receive a private tea ceremony and airport transfers.",
    badge: "Complimentary",
    discount: "2 nights",
    image: "/images/kyoto.jpg",
    ctaLabel: "Explore Kyoto",
    ctaHref: "/packages/kyoto-slowly",
    expiresAt: day(60),
  },
];

async function main() {
  console.log("Seeding Luxe Voyages…");

  await prisma.payment.deleteMany();
  await prisma.traveler.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.itineraryDay.deleteMany();
  await prisma.packageImage.deleteMany();
  await prisma.tourPackage.deleteMany();
  await prisma.destination.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.contactInquiry.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.siteContent.deleteMany();

  const adminHash = await bcrypt.hash("Admin@12345", 12);
  const demoHash = await bcrypt.hash("Demo@12345", 12);
  const guestHash = await bcrypt.hash("Traveler@123", 12);

  const admin = await prisma.user.create({
    data: {
      name: "Elise Marchand",
      email: "admin@luxevoyages.com",
      passwordHash: adminHash,
      role: "ADMIN",
      phone: "+1 415 555 0148",
      country: "United States",
      bio: "Founder & creative director of Luxe Voyages. Sixteen years of designing journeys for the curious.",
      avatarUrl: null,
    },
  });

  const demo = await prisma.user.create({
    data: {
      name: "Amelia Hart",
      email: "demo@luxevoyages.com",
      passwordHash: demoHash,
      role: "CUSTOMER",
      phone: "+44 20 7946 0123",
      country: "United Kingdom",
      bio: "Collector of quiet places, good meals and long walks. Travelling with my husband and two daughters.",
    },
  });

  const guests = await Promise.all(
    [
      { name: "James Walker", email: "james.walker@example.com", country: "United States", phone: "+1 212 555 0170" },
      { name: "Sofia Reyes", email: "sofia.reyes@example.com", country: "Spain", phone: "+34 91 555 0134" },
      { name: "Noah Kim", email: "noah.kim@example.com", country: "South Korea", phone: "+82 2 555 0192" },
      { name: "Clara Bennett", email: "clara.bennett@example.com", country: "Australia", phone: "+61 3 5550 0177" },
      { name: "Elias Berg", email: "elias.berg@example.com", country: "Sweden", phone: "+46 8 555 0166" },
    ].map((g) =>
      prisma.user.create({
        data: { ...g, passwordHash: guestHash, role: "CUSTOMER" },
      })
    )
  );

  const destinationRecords = {};
  for (const d of destinations) {
    destinationRecords[d.slug] = await prisma.destination.create({ data: d });
  }

  const packageRecords = {};
  for (const p of packages) {
    const { destinationSlug, itinerary, ...rest } = p;
    const destination = destinationRecords[destinationSlug];
    const record = await prisma.tourPackage.create({
      data: {
        ...rest,
        destinationId: destination.id,
        rating: Number((4.6 + Math.random() * 0.3).toFixed(1)),
        reviewCount: Math.floor(8 + Math.random() * 40),
        images: {
          create: JSON.parse(p.gallery).slice(1).map((url, i) => ({
            url,
            caption: `${p.title} — ${i + 1}`,
            sortOrder: i,
          })),
        },
        itinerary: { create: itinerary },
      },
    });
    packageRecords[p.slug] = record;
  }

  for (const t of testimonialData) {
    await prisma.testimonial.create({ data: t });
  }
  for (const o of offerData) {
    await prisma.offer.create({ data: o });
  }

  const bookingPlan = [
    {
      user: demo,
      pkg: packageRecords["kyoto-slowly"],
      travelDate: day(-190),
      returnDate: day(-183),
      travelers: 2,
      rooms: 1,
      total: 10800,
      status: "COMPLETED",
      paymentStatus: "PAID",
      method: "CARD",
      paid: true,
      notes: "Anniversary trip — a quiet table on the final night would be lovely.",
    },
    {
      user: demo,
      pkg: packageRecords["aegean-reverie"],
      travelDate: day(46),
      returnDate: day(53),
      travelers: 2,
      rooms: 1,
      total: 9700,
      status: "CONFIRMED",
      paymentStatus: "PAID",
      method: "CARD",
      paid: true,
      notes: "Celebrating a birthday. Prefer a late breakfast and a quiet corner of the pool.",
    },
    {
      user: demo,
      pkg: packageRecords["the-great-migration"],
      travelDate: day(74),
      returnDate: day(83),
      travelers: 4,
      rooms: 2,
      total: 35600,
      status: "PENDING",
      paymentStatus: "UNPAID",
      method: "BANK_TRANSFER",
      paid: false,
      notes: "Travelling with two teenagers — early starts are fine, phones are not.",
    },
    {
      user: guests[0],
      pkg: packageRecords["overwater-at-dusk"],
      travelDate: day(32),
      returnDate: day(38),
      travelers: 2,
      rooms: 1,
      total: 13500,
      status: "CONFIRMED",
      paymentStatus: "PAID",
      method: "CARD",
      paid: true,
      notes: "Honeymoon. Please arrange the sandbank dinner on the second night.",
    },
    {
      user: guests[1],
      pkg: packageRecords["venetian-hours"],
      travelDate: day(20),
      returnDate: day(25),
      travelers: 2,
      rooms: 1,
      total: 9000,
      status: "PENDING",
      paymentStatus: "UNPAID",
      method: "PAYPAL",
      paid: false,
      notes: "",
    },
    {
      user: guests[2],
      pkg: packageRecords["fire-and-ice"],
      travelDate: day(-60),
      returnDate: day(-53),
      travelers: 2,
      rooms: 1,
      total: 11900,
      status: "COMPLETED",
      paymentStatus: "PAID",
      method: "CARD",
      paid: true,
      notes: "Aurora was the priority.",
    },
    {
      user: guests[3],
      pkg: packageRecords["andaman-blue"],
      travelDate: day(-25),
      returnDate: day(-18),
      travelers: 2,
      rooms: 1,
      total: 6400,
      status: "CANCELLED",
      paymentStatus: "REFUNDED",
      method: "CARD",
      paid: true,
      refunded: true,
      notes: "Cancelled due to a change in school holidays.",
      reason: "Family schedule changed",
    },
    {
      user: guests[4],
      pkg: packageRecords["alpine-silence"],
      travelDate: day(55),
      returnDate: day(61),
      travelers: 2,
      rooms: 1,
      total: 14400,
      status: "CANCELLATION_REQUESTED",
      paymentStatus: "PAID",
      method: "CARD",
      paid: true,
      notes: "Requesting a move to the following winter if possible.",
      reason: "Would like to postpone to next season",
    },
    {
      user: guests[0],
      pkg: packageRecords["canyons-and-constellations"],
      travelDate: day(96),
      returnDate: day(102),
      travelers: 3,
      rooms: 2,
      total: 10950,
      status: "CONFIRMED",
      paymentStatus: "PAID",
      method: "CARD",
      paid: true,
      notes: "",
    },
  ];

  let invoiceCounter = 1041;
  for (const b of bookingPlan) {
    const booking = await prisma.booking.create({
      data: {
        reference: `LV-${String(1000 + invoiceCounter).slice(-4)}${String.fromCharCode(65 + (invoiceCounter % 26))}`,
        userId: b.user.id,
        packageId: b.pkg.id,
        travelDate: b.travelDate,
        returnDate: b.returnDate,
        travelers: b.travelers,
        rooms: b.rooms,
        totalAmount: b.total,
        status: b.status,
        paymentStatus: b.paymentStatus,
        specialRequests: b.notes,
        cancellationReason: b.reason ?? null,
        cancelledAt: b.status === "CANCELLED" ? day(-22) : null,
        createdAt: day(-40 + invoiceCounter % 20),
        travelersList: {
          create: Array.from({ length: b.travelers }).map((_, i) => ({
            fullName:
              i === 0
                ? b.user.name
                : `${b.user.name.split(" ")[0]}'s companion ${i}`,
            age: 18 + ((invoiceCounter + i * 7) % 45),
            passportNumber: `P${1000000 + invoiceCounter * 31 + i}`,
            dietary: i === 0 ? "No shellfish" : null,
          })),
        },
        payment: {
          create: {
            invoiceNo: `INV-2026-${invoiceCounter}`,
            amount: b.total,
            method: b.method,
            status: b.paymentStatus,
            transactionRef: `TXN-${Date.now().toString(36).toUpperCase()}-${invoiceCounter}`,
            paidAt: b.paid ? day(-30) : null,
            refundedAt: b.refunded ? day(-20) : null,
            refundAmount: b.refunded ? b.total : null,
            createdAt: day(-40 + invoiceCounter % 20),
          },
        },
      },
    });

    if (b.paid) {
      await prisma.notification.create({
        data: {
          userId: b.user.id,
          title: b.status === "COMPLETED" ? "Welcome home" : "Payment received",
          message:
            b.status === "COMPLETED"
              ? `We hope ${b.pkg.title} was everything you hoped for. Your invoice is ready to download.`
              : `We've received your payment for ${b.pkg.title}. Your journey is in good hands.`,
          type: "PAYMENT",
          link: `/dashboard/bookings/${booking.id}`,
          read: invoiceCounter % 3 === 0,
          createdAt: day(-30),
        },
      });
    }

    invoiceCounter += 7;
  }

  const reviewPlan = [
    { user: guests[0], pkg: "the-great-migration", rating: 5, title: "The best week of our lives", comment: "Our guide read the land like a book. We saw the migration cross the river on the second morning — nobody spoke for ten minutes." },
    { user: guests[1], pkg: "aegean-reverie", rating: 5, title: "Quietly perfect", comment: "The cave suite, the catamaran, the lunch in Pyrgos. It felt less like a tour and more like staying with very well-connected friends." },
    { user: guests[2], pkg: "fire-and-ice", rating: 5, title: "Worth every cold finger", comment: "The aurora appeared on our last night and our photographer guide had us in exactly the right place. Extraordinary." },
    { user: demo, pkg: "kyoto-slowly", rating: 5, title: "A masterclass in slowing down", comment: "Eight days that felt like a month in the best way. The machiya was beautiful and the tea ceremony was the highlight of our year." },
    { user: guests[3], pkg: "andaman-blue", rating: 4, title: "Beautiful, with one small hiccup", comment: "The beach villa was a dream. Our internal flight was delayed and the team handled it, though it cost us an afternoon." },
    { user: guests[4], pkg: "overwater-at-dusk", rating: 5, title: "Exactly the reset we needed", comment: "The sandbank dinner was unreal. We did almost nothing for five days and enjoyed every minute of it." },
  ];

  for (const r of reviewPlan) {
    await prisma.review.create({
      data: {
        userId: r.user.id,
        packageId: packageRecords[r.pkg].id,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        createdAt: day(-12),
      },
    });
  }

  await prisma.wishlist.createMany({
    data: [
      { userId: demo.id, destinationId: destinationRecords["maldives"].id },
      { userId: demo.id, packageId: packageRecords["overwater-at-dusk"].id },
      { userId: demo.id, destinationId: destinationRecords["iceland"].id },
      { userId: guests[0].id, packageId: packageRecords["alpine-silence"].id },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: demo.id,
        title: "Your Aegean journey is confirmed",
        message: "We've confirmed your suite and the sunset catamaran. Your designer, Camille, will be in touch with the final details.",
        type: "BOOKING",
        link: "/dashboard/bookings",
        createdAt: day(-2),
      },
      {
        userId: demo.id,
        title: "A note from your designer",
        message: "I've found a quiet taverna in Pyrgos for your second evening. Shall I reserve it?",
        type: "INFO",
        link: "/dashboard/support",
        createdAt: day(-5),
      },
      {
        userId: demo.id,
        title: "Your Voyage Letter is here",
        message: "This month: the quiet season in the Aegean, and three new journeys for autumn.",
        type: "PROMO",
        link: "/experiences",
        createdAt: day(-9),
        read: true,
      },
      {
        userId: demo.id,
        title: "Invoice ready",
        message: "Your invoice for Aegean Reverie is ready to download from your payment history.",
        type: "PAYMENT",
        link: "/dashboard/payments",
        createdAt: day(-30),
        read: true,
      },
    ],
  });

  await prisma.contactInquiry.createMany({
    data: [
      {
        name: "Harriet Cole",
        email: "harriet.cole@example.com",
        phone: "+44 7700 900123",
        subject: "Honeymoon in the Maldives, next June",
        message:
          "We are planning a two-week honeymoon and would like somewhere quiet with excellent food. Could you send a few ideas and an idea of budget?",
        type: "GENERAL",
        status: "NEW",
        createdAt: day(-1),
      },
      {
        name: "Marco Bianchi",
        email: "marco.bianchi@example.com",
        subject: "Change of dates for Venice",
        message: "Our booking reference is LV-1048M. We would like to move the trip one week later if possible.",
        type: "SUPPORT",
        status: "IN_PROGRESS",
        createdAt: day(-3),
      },
      {
        name: "Priya Nair",
        email: "priya.nair@example.com",
        subject: "Private group journey to Japan",
        message:
          "A group of six friends, all in our fifties, hoping to see Kyoto and the countryside in October. We would prefer trains to internal flights.",
        type: "GENERAL",
        status: "RESOLVED",
        createdAt: day(-12),
      },
    ],
  });

  await prisma.newsletterSubscriber.createMany({
    data: [
      { email: "harriet.cole@example.com", name: "Harriet Cole" },
      { email: "marco.bianchi@example.com", name: "Marco Bianchi" },
      { email: "priya.nair@example.com", name: "Priya Nair" },
      { email: "theo.lindqvist@example.com", name: "Theo Lindqvist" },
      { email: "nadia.haddad@example.com", name: "Nadia Haddad" },
      { email: "demo@luxevoyages.com", name: "Amelia Hart" },
    ],
  });

  await prisma.siteContent.createMany({
    data: [
      { key: "hero.eyebrow", value: "Bespoke journeys · Since 2009" },
      { key: "hero.headline", value: "Extraordinary Journeys Await" },
      { key: "hero.description", value: "Discover the world's most exclusive destinations through our curated luxury experiences. Every itinerary, every transfer, every table — crafted to perfection." },
      { key: "contact.phone", value: "+1 (415) 555-0148" },
      { key: "contact.email", value: "concierge@luxevoyages.com" },
      { key: "contact.address", value: "214 Pacific Avenue, San Francisco, CA 94111" },
    ],
  });

  console.log(`Seeded ${destinations.length} destinations, ${packages.length} packages, ${bookingPlan.length} bookings.`);
  console.log("Admin: admin@luxevoyages.com / Admin@12345");
  console.log("Customer: demo@luxevoyages.com / Demo@12345");
  console.log(`Admin id: ${admin.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
