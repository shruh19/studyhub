const GN = (q) => `https://news.google.com/rss/search?q=${q}+when:1d&hl=en-IN&gl=IN&ceid=IN:en`

export const NEWS_SOURCES = [
  { id: 'india',       name: 'India — Top Stories',     icon: '🇮🇳', color: '#1e40af', rssUrl: GN('india+national+news') },
  { id: 'karnataka',   name: 'Karnataka',               icon: '🗺️', color: '#059669', rssUrl: GN('karnataka') },
  { id: 'pib',         name: 'PIB / Government',        icon: '🏛️', color: '#7c3aed', rssUrl: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3' },
  { id: 'economy',     name: 'Economy & Budget',        icon: '💹', color: '#d97706', rssUrl: GN('india+economy+budget+finance') },
  { id: 'polity',      name: 'Polity & Governance',     icon: '⚖️', color: '#dc2626', rssUrl: GN('india+governance+parliament+policy') },
  { id: 'science',     name: 'Science & Environment',   icon: '🌿', color: '#0369a1', rssUrl: GN('india+environment+science+technology') },
  { id: 'world',       name: 'India & World',           icon: '🌍', color: '#6366f1', rssUrl: GN('india+international+foreign+affairs') },
]

export const EPAPER_LINKS = [
  { name: 'The Hindu E-Paper', url: 'https://epaper.thehindu.com', category: 'National English' },
  { name: 'Indian Express E-Paper', url: 'https://epaper.indianexpress.com', category: 'National English' },
  { name: 'Deccan Herald E-Paper', url: 'https://epaper.deccanherald.com', category: 'Karnataka English' },
  { name: 'Prajavani', url: 'https://epaper.prajavani.net', category: 'Karnataka Kannada' },
  { name: 'Vijaya Karnataka', url: 'https://epaper.vijaykarnatakaepaper.com', category: 'Karnataka Kannada' },
  { name: 'Udayavani', url: 'https://epaper.udayavani.com', category: 'Karnataka Kannada' },
  { name: 'Economic Times', url: 'https://epaper.economictimes.com', category: 'Business' },
  { name: 'Business Standard', url: 'https://epaper.business-standard.com', category: 'Business' },
  { name: 'PIB Daily Release', url: 'https://pib.gov.in/allRel.aspx', category: 'Government' },
  { name: 'Yojana Magazine', url: 'https://yojana.gov.in', category: 'Government' },
  { name: 'Kurukshetra Magazine', url: 'https://kurukshetra.nic.in', category: 'Government' },
  { name: 'EPW (Economic & Political Weekly)', url: 'https://www.epw.in', category: 'Academic' },
]
