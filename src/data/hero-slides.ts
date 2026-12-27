// Homepage hero carousel — iStock photos selected by the owner (December 2026). See docs/HERO-CAROUSEL-ISTOCK.md.
//
// iStock images need a purchased licence. A slide appears only when its licensed, unwatermarked download has been
// saved as `src/assets/images/licensed/istock-<id>.jpg` (the iStock "gm" number from the image URL). No file → the
// slide is skipped, so a watermarked preview or an unlicensed copy never reaches the site.
// Captions and alt text come from the iStock title/caption; do not add places that the source does not state.
export interface HeroSlide {
  /** iStock asset number (the digits after "gm" in the URL). */
  id: string;
  en: string;
  ko: string;
  alt: string;
  artist: string;
  source: string;
}

export const ISTOCK_HERO_SLIDES: HeroSlide[] = [
  {
    id: '2134950757',
    en: 'Sigiriya at sunset',
    ko: '해질녘의 시기리야',
    alt: 'Sigiriya, the Lion Rock, in golden sunset light above the surrounding forest',
    artist: 'Chalabala',
    source: 'https://www.istockphoto.com/photo/gm2134950757-568190670',
  },
  {
    id: '2276217232',
    en: 'Nine Arch Bridge, Ella',
    ko: '엘라 나인 아치 브리지',
    alt: 'A blue train crossing the Nine Arch Bridge at Demodara, Ella, through tropical jungle',
    artist: 'BestForBest',
    source: 'https://www.istockphoto.com/photo/gm2276217232-688436550',
  },
  {
    id: '1216028682',
    en: 'Tea country, Maskeliya',
    ko: '마스켈리야 차밭',
    alt: 'Tea plantation landscape in the Maskeliya area',
    artist: 'surangaw',
    source: 'https://www.istockphoto.com/photo/gm1216028682-354430047',
  },
  {
    id: '1489566726',
    en: 'Leopard, Yala National Park',
    ko: '얄라 국립공원의 표범',
    alt: 'A Sri Lankan leopard in Yala National Park',
    artist: 'Kanujan Singarajah',
    source: 'https://www.istockphoto.com/photo/gm1489566726-514450574',
  },
  {
    id: '1131933581',
    en: 'Galle from the air',
    ko: '하늘에서 본 갈레',
    alt: 'Aerial view of Galle and its fort on the coast',
    artist: 'MariusLtu',
    source: 'https://www.istockphoto.com/photo/gm1131933581-299879105',
  },
  {
    id: '2085799249',
    en: 'Wild Asian elephants',
    ko: '야생 아시아 코끼리 가족',
    alt: 'A family of Asian elephants in the wild in Sri Lanka',
    artist: 'BirdHunter591',
    source: 'https://www.istockphoto.com/photo/gm2085799249-565534415',
  },
  {
    id: '2217921977',
    en: 'The Kandy–Ella train',
    ko: '캔디–엘라 기차 여행',
    alt: 'A couple standing at the open door of the Kandy to Ella train, looking out over green hills',
    artist: 'EvaL',
    source: 'https://www.istockphoto.com/photo/gm2217921977-634487570',
  },
];
