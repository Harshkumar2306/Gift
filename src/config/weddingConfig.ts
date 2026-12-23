export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface WeddingEvent {
  id: string;
  dayNumber: number;
  dayLabel: string;
  dateISO: string; // YYYY-MM-DD
  displayDate: string;
  timeRange: string;
  startTime24: string; // HH:MM
  endTime24: string; // HH:MM
  title: string;
  hindiTitle: string;
  tagline: string;
  venue: string;
  address: string;
  mapUrl: string;
  description: string;
  dressCode: string;
  swatches: ColorSwatch[];
  imageKey: 'haldi' | 'mehndi' | 'sangeet' | 'wedding';
  highlights: string[];
  notes: string;
}

export interface WeddingConfig {
  bride: {
    firstName: string;
    fullName: string;
    parents: string;
  };
  groom: {
    firstName: string;
    fullName: string;
    parents: string;
  };
  monogram: string;
  hashtag: string;
  sacredTopText: string;
  heroBlessingText: string;
  /** Primary wedding ceremony ISO timestamp with IST (+05:30) offset */
  weddingDateISO: string;
  weddingMonthIndex: number; // 0-indexed (3 = April)
  weddingYear: number;
  weddingDayNumber: number;
  displayDate: string;
  city: string;
  venueSummary: string;
  venueFullAddress: string;
  venueMapUrl: string;
  /** Audio track URL (served from public/audio/). Leave empty to use built-in gentle Web Audio melody. */
  customMusicUrl: string;
  /** WhatsApp number with country code, digits only (e.g. '919876543210') for concierge contact */
  rsvpWhatsApp: string;
  conciergeName: string;
  conciergePhoneDisplay: string;
  welcomeNote: string;
  familyHostLine: string;
  stayNote: string;
  events: WeddingEvent[];
}

/**
 * ✏️ EDIT THIS FILE ONLY to customize every name, date, time, venue,
 * dress code, WhatsApp number, and music URL for your sister's wedding!
 */
export const weddingConfig: WeddingConfig = {
  bride: {
    firstName: 'Ananya',
    fullName: 'Ananya Sharma',
    parents: 'सुपुत्री — श्रीमती सुनीता एवं श्री राजेश शर्मा',
  },
  groom: {
    firstName: 'Rohan',
    fullName: 'Rohan Malhotra',
    parents: 'सुपुत्र — श्रीमती मीरा एवं श्री विक्रम मल्होत्रा',
  },
  monogram: 'A & R',
  hashtag: '#AnanyaWedsRohan',
  sacredTopText: 'शुभ विवाह',
  heroBlessingText: '|| श्री गणेशाय नमः ||',
  weddingDateISO: '2027-04-18T11:00:00+05:30',
  weddingMonthIndex: 3, // April (0 = Jan, 3 = April)
  weddingYear: 2027,
  weddingDayNumber: 18,
  displayDate: '18 April 2027',
  city: 'Mussoorie',
  venueSummary: 'The Savoy Royal Gardens, Mussoorie',
  venueFullAddress: 'Library Bazaar, Gandhi Chowk, Mussoorie, Uttarakhand 248179, India',
  venueMapUrl: 'https://maps.google.com/?q=The+Savoy+Mussoorie+Uttarakhand',
  customMusicUrl: '/audio/teri-ore.mp3',
  rsvpWhatsApp: '919876543210',
  conciergeName: 'शर्मा परिवार · अतिथि सत्कार सेवा',
  conciergePhoneDisplay: '+91 98765 43210',
  familyHostLine: 'बड़ों के आशीर्वाद एवं अपनों के स्नेह के साथ',
  welcomeNote:
    'बड़ों के आशीर्वाद एवं हर्षोल्लास के साथ, हम आपको और आपके परिवार को मसूरी की खूबसूरत वादियों में हमारी प्यारी अनन्या और रोहन के शुभ विवाह समारोह में सादर आमंत्रित करते हैं। खुशियाँ, संगीत, पावन रस्में और अनमोल यादें आपका इंतज़ार कर रही हैं।',
  stayNote:
    'मसूरी की शामों में हल्की पहाड़ी ठंड (12°C–16°C) रहती है। कृपया संगीत संध्या के लिए हल्की शॉल या जैकेट साथ रखें।',
  events: [
    {
      id: 'haldi',
      dayNumber: 1,
      dayLabel: 'Day One',
      dateISO: '2027-04-16',
      displayDate: 'Friday, 16 April 2027',
      timeRange: '10:30 AM – 1:00 PM',
      startTime24: '10:30',
      endTime24: '13:00',
      title: 'Haldi Ceremony',
      hindiTitle: 'शुभ हल्दी',
      tagline: 'धूप, गेंदे के फूल और अपनों का प्यार',
      venue: 'Sunlit Courtyard Lawn',
      address: 'East Veranda, The Savoy Royal Gardens, Mussoorie',
      mapUrl: 'https://maps.google.com/?q=The+Savoy+Mussoorie+Uttarakhand',
      description:
        'हल्दी के पावन स्पर्श, फूलों की होली, ढोल की थाप और ठंडी लस्सी के साथ इस सुनहरी सुबह में शुभ उत्सव का शुभारंभ करें।',
      dressCode: 'Marigold, Butter Yellow & Ivory',
      swatches: [
        { name: 'Marigold', hex: '#EAB64F' },
        { name: 'Buttercup', hex: '#F6DC8C' },
        { name: 'Ivory', hex: '#FBF5E6' },
      ],
      imageKey: 'haldi',
      highlights: ['फूलों की होली (Floral Shower)', 'लाइव ढोल एवं लोकगीत', 'पारंपरिक सुबह का नाश्ता'],
      notes: 'आरामदायक परिधान पहनें — हल्दी और गुलाब की पंखुड़ियों की बौछार तय है!',
    },
    {
      id: 'mehndi',
      dayNumber: 1,
      dayLabel: 'Day One',
      dateISO: '2027-04-16',
      displayDate: 'Friday, 16 April 2027',
      timeRange: '3:00 PM – 6:00 PM',
      startTime24: '15:00',
      endTime24: '18:00',
      title: 'Mehndi Afternoon',
      hindiTitle: 'मेहंदी उत्सव',
      tagline: 'सुंदर मेहंदी, गजरे की महक और ठंडी हवाएँ',
      venue: 'Wisteria Garden Terrace',
      address: 'Upper Lawn, The Savoy Royal Gardens, Mussoorie',
      mapUrl: 'https://maps.google.com/?q=The+Savoy+Mussoorie+Uttarakhand',
      description:
        'वादियों के नज़ारे और सजी हुई गद्दियों के बीच सुमधुर संगीत और चाय का आनंद लेते हुए हाथों में शुभ मेहंदी सजाएँ।',
      dressCode: 'Pastel Sage, Lilac, Mint & Floral',
      swatches: [
        { name: 'Sage', hex: '#9FB89C' },
        { name: 'Lilac', hex: '#C7A9DC' },
        { name: 'Blush', hex: '#F0BED1' },
      ],
      imageKey: 'mehndi',
      highlights: ['निपुण मेहंदी कलाकार', 'ताज़े मोगरे के गजरे', 'हाई-टी एवं चाट काउंटर'],
      notes: 'स्वागत में हर अतिथि के लिए चूड़ियाँ और पोटली उपहार रखे गए हैं।',
    },
    {
      id: 'sangeet',
      dayNumber: 2,
      dayLabel: 'Day Two',
      dateISO: '2027-04-17',
      displayDate: 'Saturday, 17 April 2027',
      timeRange: '7:00 PM – 11:30 PM',
      startTime24: '19:00',
      endTime24: '23:30',
      title: 'Sangeet & Musical Night',
      hindiTitle: 'संगीत संध्या',
      tagline: 'झिलमिलाती रोशनी, नृत्य और सुरों की शाम',
      venue: 'Grand Pavilion Terrace',
      address: 'Heritage Hall Terrace, The Savoy Royal Gardens, Mussoorie',
      mapUrl: 'https://maps.google.com/?q=The+Savoy+Mussoorie+Uttarakhand',
      description:
        'तारों भरी इस शाम में परिवार के शानदार नृत्य, सूफी संगीत और झूमते माहौल के साथ मिलकर जश्न मनाएँ।',
      dressCode: 'Evening Glam — Lavender, Plum & Gold',
      swatches: [
        { name: 'Royal Plum', hex: '#7A2F63' },
        { name: 'Wisteria', hex: '#B488CE' },
        { name: 'Antique Gold', hex: '#C9A26B' },
      ],
      imageKey: 'sangeet',
      highlights: ['पारिवारिक नृत्य प्रस्तुतियाँ', 'लाइव सूफी बैंड एवं डीजे', 'तारों तले रात्रिभोज'],
      notes: 'शाम की ठंड के लिए गर्म शॉल और आरामदायक बैठने की व्यवस्था रहेगी।',
    },
    {
      id: 'wedding',
      dayNumber: 3,
      dayLabel: 'Day Three',
      dateISO: '2027-04-18',
      displayDate: 'Sunday, 18 April 2027',
      timeRange: '9:30 AM – 1:30 PM',
      startTime24: '09:30',
      endTime24: '13:30',
      title: 'Baraat & Shubh Vivah',
      hindiTitle: 'बारात एवं शुभ विवाह',
      tagline: 'वादियों के बीच सात पावन फेरे',
      venue: 'The Marble Mandap',
      address: 'Panoramic Ridge Garden, The Savoy Royal Gardens, Mussoorie',
      mapUrl: 'https://maps.google.com/?q=The+Savoy+Mussoorie+Uttarakhand',
      description:
        'आनंदमयी बारात के स्वागत, शुभ वरमाला और सुनहरी सुबह की रोशनी में होने वाले सात पावन फेरों के साक्षी बनें।',
      dressCode: 'Blush, Lavender, Ivory & Gold',
      swatches: [
        { name: 'Blush Rose', hex: '#EBB3C9' },
        { name: 'Lavender', hex: '#D1B3E6' },
        { name: 'Champagne', hex: '#DEC19A' },
      ],
      imageKey: 'wedding',
      highlights: ['बारात प्रस्थान एवं स्वागत · 9:30 AM', 'शुभ वरमाला · 10:30 AM', 'पावन फेरे · 11:00 AM'],
      notes: 'विवाह उपरांत रोज़ पवेलियन में शाही शाकाहारी प्रीतिभोज का आयोजन है।',
    },
  ],
};
