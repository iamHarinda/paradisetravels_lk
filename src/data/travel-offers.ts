import type { PhotoName } from '../lib/photos';

export const SIGNATURE_EXPERIENCES: { title: string; text: string; photo: PhotoName; href: string }[] = [
  {
    title: 'Heritage & Culture',
    text: 'Step into centuries of history through ancient kingdoms, sacred landmarks and living traditions.',
    photo: 'sigiriya-lion-rock',
    href: '/experiences/culture-heritage',
  },
  {
    title: 'Nature & Wildlife',
    text: 'Explore remarkable national parks, tropical landscapes and Sri Lanka’s natural world with respect for wildlife.',
    photo: 'leopard-waterhole',
    href: '/experiences/wildlife-safaris',
  },
  {
    title: 'Hill Country Escapes',
    text: 'Journey through mist-covered mountains, emerald tea estates and some of the island’s most scenic landscapes.',
    photo: 'nuwara-eliya-tea',
    href: '/experiences/scenic-train-journeys',
  },
  {
    title: 'Coastal Retreats',
    text: 'Discover golden beaches, ocean breezes and relaxed tropical experiences along Sri Lanka’s coastline.',
    photo: 'coconut-tree-hill',
    href: '/experiences/beaches',
  },
  {
    title: 'Private & Tailor-Made Journeys',
    text: 'Travel at your own pace, with an itinerary shaped around your interests, preferences and schedule.',
    photo: 'anuradhapura-paddy',
    href: '/tours',
  },
];

export const SERVICE_GROUPS = [
  {
    id: 'explore',
    title: 'Explore Sri Lanka',
    audience: 'International visitors discovering the island',
    text: 'Bring heritage, wildlife, beaches and the hill country into one considered route. We help you choose experiences that work together, rather than simply adding more stops.',
    support: [
      'Destination and experience planning',
      'Cultural visits and nature experiences',
      'Routes shaped around your travel dates',
    ],
    href: '/destinations',
    cta: 'Explore Destinations',
  },
  {
    id: 'private',
    title: 'Travel Your Way',
    audience: 'Individuals, couples, families and private groups',
    text: 'Start with a suggested tour or a blank page. Discuss the pace, accommodation preferences and interests that matter to you, then refine a private itinerary with our team.',
    support: [
      'Tailor-made itineraries and private tours',
      'Family holidays and special-interest travel',
      'Flexible proposals before arrangements are confirmed',
    ],
    href: '/tours',
    cta: 'Explore Private Tours',
  },
  {
    id: 'arrangements',
    title: 'Travel Arrangements',
    audience: 'Travellers who want the practical details coordinated',
    text: 'Connect your accommodation, airport arrival and onward travel with one point of contact. We discuss suitable options and explain the arrangements included in your proposal.',
    support: [
      'Hotel and accommodation assistance',
      'Airport transfers and ground transport coordination',
      'Itinerary guidance and practical planning',
    ],
    href: '/plan-your-trip',
    cta: 'Discuss Your Travel Plans',
  },
  {
    id: 'international',
    title: 'International Travel Connections',
    audience: 'Travellers and professionals linking Sri Lanka with overseas destinations',
    text: 'Discuss Sri Lanka–South Korea journeys, flight arrangements and visa consultation. International itineraries and referrals depend on suitable providers and confirmed service scope.',
    support: [
      'Sri Lanka–South Korea travel coordination enquiries',
      'Air-ticketing assistance through appropriate providers',
      'Visa consultation and official-channel guidance',
    ],
    href: '/partnerships/south-korea',
    cta: 'Explore Travel Connections',
  },
  {
    id: 'business',
    title: 'Business & Group Travel',
    audience: 'Organisations, corporate visitors and group organisers',
    text: 'Share your group profile, purpose and travel preferences so we can assess the coordination required. Accommodation, transport and itinerary proposals are confirmed with the relevant providers.',
    support: [
      'Group itinerary discussions',
      'Accommodation and transport proposals',
      'A clear outline of scope and supplier conditions',
    ],
    href: '/contact',
    cta: 'Discuss Group Travel',
  },
];

export const PLANNING_STEPS = [
  {
    title: 'Share your plans',
    text: 'Tell us your travel dates, party size, interests and preferred pace. Initial ideas are enough to start.',
  },
  {
    title: 'Shape the itinerary',
    text: 'Discuss a proposed route, accommodation preferences and the arrangements you would like us to coordinate.',
  },
  {
    title: 'Confirm the details',
    text: 'Review availability, inclusions, supplier terms and payment arrangements before proceeding with a booking.',
  },
];
