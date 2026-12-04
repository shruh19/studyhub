import { useState, useCallback } from 'react'

const KEY = 'studyhub_current_affairs'
const SEEDED_KEY = 'studyhub_ca_seeded'

export const CATEGORIES = [
  'Economy', 'Polity & Governance', 'International Relations',
  'Science & Technology', 'Environment & Ecology',
  'Karnataka', 'Social Issues', 'Defence & Security', 'History & Culture',
]

const SEED = [
  {
    id: 'ca-seed-001',
    title: 'RBI Keeps Repo Rate Unchanged at 6.5%',
    date: '2026-12-04',
    category: 'Economy',
    examType: 'Both',
    summary: 'The RBI Monetary Policy Committee held the repo rate at 6.5% for the eighth consecutive time, balancing inflation control with growth support.',
    whatHappened: 'The Reserve Bank of India (RBI) Monetary Policy Committee (MPC) in its December 2026 bi-monthly review unanimously kept the repo rate unchanged at 6.5%. The Standing Deposit Facility (SDF) rate stays at 6.25% and the Marginal Standing Facility (MSF) rate at 6.75%. The MPC maintained its stance of "withdrawal of accommodation" to bring retail inflation durably to the 4% target.',
    whyImportant: 'The repo rate directly affects home loan EMIs, business borrowing costs, and overall liquidity in the economy. An unchanged rate signals RBI\'s cautious approach — prioritising inflation control while keeping growth on track. India\'s GDP is projected at 7.2% for FY2026-27, making monetary stability critical for sustaining this growth.',
    examRelevance: [
      { exam: 'UPSC', paper: 'GS Paper 3', topic: 'Indian Economy — Monetary Policy' },
      { exam: 'KAS', paper: 'General Studies', topic: 'Indian Economy' },
      { exam: 'Both', paper: 'Prelims', topic: 'RBI and Monetary Policy Concepts' },
    ],
    keyFacts: [
      'Repo Rate: 6.5% (unchanged for 8th consecutive time)',
      'SDF Rate: 6.25% | MSF Rate: 6.75%',
      'MPC has 6 members — 3 RBI officials + 3 external experts appointed by Government',
      'Inflation target: 4% (tolerance band ±2% = 2% to 6%)',
      'GDP growth projection: 7.2% for FY 2026-27',
      'MPC meets every 2 months (6 times a year)',
    ],
    practiceQ: {
      question: 'Which institution determines India\'s monetary policy through the Monetary Policy Committee?',
      options: ['SEBI', 'Reserve Bank of India', 'NITI Aayog', 'Finance Commission'],
      answerIndex: 1,
      explanation: 'The Monetary Policy Committee (MPC) is constituted under Section 45ZB of the RBI Act 1934 (amended in 2016). It is chaired by the RBI Governor and sets the benchmark repo rate to control inflation and support growth.',
    },
    sourceName: 'RBI',
    sourceUrl: 'https://rbi.org.in',
    status: 'published',
    createdAt: '2026-12-04T06:00:00Z',
  },
  {
    id: 'ca-seed-002',
    title: 'India and ASEAN Conclude Free Trade Agreement Review',
    date: '2026-12-03',
    category: 'International Relations',
    examType: 'UPSC',
    summary: 'India and ASEAN signed a protocol to revise the ASEAN–India Free Trade Agreement, addressing India\'s trade deficit and improving rules of origin.',
    whatHappened: 'India and the Association of Southeast Asian Nations (ASEAN) concluded a major review of the ASEAN–India Free Trade Agreement (AIFTA), signing a protocol to address India\'s long-standing trade deficit concerns. The revised agreement focuses on reducing non-tariff barriers, improving rules of origin, and expanding cooperation in digital trade and services sectors.',
    whyImportant: 'India\'s trade deficit with ASEAN has been a persistent challenge — India imports far more than it exports to the bloc. The revised deal aims to boost Indian exports, integrate Indian MSMEs into ASEAN supply chains, and strengthen India\'s Act East Policy. ASEAN is India\'s 4th largest trading partner with bilateral trade exceeding $130 billion.',
    examRelevance: [
      { exam: 'UPSC', paper: 'GS Paper 2', topic: 'India and Southeast Asia — Bilateral Relations' },
      { exam: 'UPSC', paper: 'GS Paper 3', topic: 'International Trade — Free Trade Agreements' },
      { exam: 'KAS', paper: 'General Studies', topic: 'International Affairs' },
    ],
    keyFacts: [
      'ASEAN: 10-member bloc — Brunei, Cambodia, Indonesia, Laos, Malaysia, Myanmar, Philippines, Singapore, Thailand, Vietnam',
      'AIFTA (ASEAN–India Free Trade Agreement) originally signed in 2010',
      'India\'s trade deficit with ASEAN: approximately $43 billion annually',
      'India\'s Act East Policy launched in 2014 (upgraded from Look East Policy)',
      'ASEAN is India\'s 4th largest trading partner',
      'ASEAN–India Summit held annually',
    ],
    practiceQ: {
      question: 'How many countries are currently members of ASEAN?',
      options: ['8', '9', '10', '12'],
      answerIndex: 2,
      explanation: 'ASEAN (Association of Southeast Asian Nations) has 10 member states: Brunei, Cambodia, Indonesia, Laos, Malaysia, Myanmar, Philippines, Singapore, Thailand, and Vietnam. It was founded in 1967 with 5 founding members.',
    },
    sourceName: 'Ministry of External Affairs',
    sourceUrl: 'https://mea.gov.in',
    status: 'published',
    createdAt: '2026-12-03T07:30:00Z',
  },
  {
    id: 'ca-seed-003',
    title: 'Karnataka Expands Gruha Jyoti Scheme to 200 More Taluks',
    date: '2026-12-02',
    category: 'Karnataka',
    examType: 'KAS',
    summary: 'The Karnataka government expanded the Gruha Jyoti free electricity scheme to 200 additional rural taluks, benefiting an estimated 15 lakh new households.',
    whatHappened: 'The Karnataka government announced the expansion of its flagship Gruha Jyoti scheme — which provides free electricity up to 200 units per month — to cover 200 additional rural taluks. The expansion is expected to benefit approximately 15 lakh new households. The scheme is implemented through Karnataka\'s five electricity distribution companies: BESCOM, MESCOM, CESC, HESCOM, and GESCOM.',
    whyImportant: 'Karnataka\'s guarantee schemes (Shakti, Gruha Jyoti, Gruha Lakshmi, Anna Bhagya, Yuva Nidhi) are central to its welfare policy framework and represent a significant portion of the state budget. KAS aspirants must understand welfare scheme delivery mechanisms, their funding models, and the role of electricity DISCOMs in Karnataka\'s administrative structure.',
    examRelevance: [
      { exam: 'KAS', paper: 'General Studies', topic: 'Karnataka Government Schemes and Welfare Programmes' },
      { exam: 'KAS', paper: 'General Studies', topic: 'Karnataka Economy and State Budget' },
      { exam: 'KAS', paper: 'Karnataka-specific GS', topic: 'State Administration' },
    ],
    keyFacts: [
      'Gruha Jyoti: free electricity up to 200 units/month per household',
      'Expansion covers 200 more rural taluks, ~15 lakh new households',
      'Karnataka DISCOMs: BESCOM (Bangalore), MESCOM (Mysuru), CESC (Chamundeshwari), HESCOM (Hubli), GESCOM (Gulbarga)',
      'Karnataka\'s "5 Guarantees": Shakti (free bus travel for women), Gruha Jyoti, Gruha Lakshmi (₹2000/month), Anna Bhagya, Yuva Nidhi',
      'Gruha Jyoti launched in August 2023',
    ],
    practiceQ: {
      question: 'How many electricity distribution companies (DISCOMs) operate in Karnataka?',
      options: ['3', '4', '5', '6'],
      answerIndex: 2,
      explanation: 'Karnataka has 5 electricity distribution companies (DISCOMs): BESCOM (Bangalore Electricity Supply Company), MESCOM (Mangaluru), CESC (Chamundeshwari), HESCOM (Hubli-Dharwad), and GESCOM (Gulbarga). They implement state government electricity schemes including Gruha Jyoti.',
    },
    sourceName: 'Karnataka Government',
    sourceUrl: 'https://www.karnataka.gov.in',
    status: 'published',
    createdAt: '2026-12-02T08:00:00Z',
  },
  {
    id: 'ca-seed-004',
    title: 'India Launches National Quantum Mission Phase 2',
    date: '2026-12-01',
    category: 'Science & Technology',
    examType: 'Both',
    summary: 'The government launched Phase 2 of the National Quantum Mission with ₹6,003 crore funding, targeting quantum computers with 1000+ logical qubits by 2031.',
    whatHappened: 'The Union Cabinet approved Phase 2 of India\'s National Quantum Mission (NQM), allocating ₹6,003 crore over five years (2026–2031). Phase 2 focuses on building quantum computers with 1000+ logical qubits, developing quantum communication networks between cities, and creating quantum-enhanced sensors for defence and healthcare applications. Four Thematic Hubs (T-Hubs) will be set up at premier institutions including IISc Bangalore and IIT Delhi.',
    whyImportant: 'Quantum computing represents the next frontier of strategic and economic competition. Nations with quantum capabilities will have decisive advantages in cryptography, drug discovery, materials science, and defence. India\'s NQM positions it among the top global players alongside the US, China, and EU. For KAS aspirants, this is relevant to Karnataka\'s role — IISc Bangalore hosts one of the T-Hubs.',
    examRelevance: [
      { exam: 'UPSC', paper: 'GS Paper 3', topic: 'Science & Technology — Emerging Technologies' },
      { exam: 'KAS', paper: 'General Studies', topic: 'Science and Technology' },
      { exam: 'Both', paper: 'Prelims', topic: 'Government Schemes in S&T' },
    ],
    keyFacts: [
      'National Quantum Mission Phase 2: ₹6,003 crore over 2026–2031',
      'Target: quantum computers with 1000+ logical qubits by 2031',
      '4 Thematic Hubs (T-Hubs): IISc Bangalore, IIT Delhi, IIT Madras, IIT Bombay',
      'NQM originally approved in April 2023 with ₹6,003 crore (Phase 1)',
      'India is among top 7 countries with dedicated national quantum missions',
      'Key applications: cryptography, drug discovery, climate modelling, defence',
    ],
    practiceQ: {
      question: 'India\'s National Quantum Mission is administered by which ministry?',
      options: ['Ministry of Electronics & IT (MeitY)', 'Department of Science & Technology (DST)', 'Ministry of Defence', 'Ministry of Education'],
      answerIndex: 1,
      explanation: 'The National Quantum Mission (NQM) is under the Department of Science & Technology (DST), Ministry of Science and Technology. DST oversees India\'s basic and applied research programmes. The mission was approved by the Union Cabinet in April 2023.',
    },
    sourceName: 'Press Information Bureau',
    sourceUrl: 'https://pib.gov.in',
    status: 'published',
    createdAt: '2026-12-01T09:00:00Z',
  },
]

function init() {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored) return JSON.parse(stored)
    if (!localStorage.getItem(SEEDED_KEY)) {
      localStorage.setItem(KEY, JSON.stringify(SEED))
      localStorage.setItem(SEEDED_KEY, '1')
    }
    return SEED
  } catch { return SEED }
}

function genId() { return 'ca-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6) }

export function useCurrentAffairs() {
  const [articles, setArticles] = useState(init)

  const persist = (arr) => {
    setArticles(arr)
    try { localStorage.setItem(KEY, JSON.stringify(arr)) } catch {}
  }

  const addArticle = useCallback((data) => {
    const article = { ...data, id: genId(), createdAt: new Date().toISOString() }
    setArticles(prev => { const next = [article, ...prev]; localStorage.setItem(KEY, JSON.stringify(next)); return next })
    return article
  }, [])

  const updateArticle = useCallback((id, data) => {
    setArticles(prev => { const next = prev.map(a => a.id === id ? { ...a, ...data } : a); localStorage.setItem(KEY, JSON.stringify(next)); return next })
  }, [])

  const deleteArticle = useCallback((id) => {
    setArticles(prev => { const next = prev.filter(a => a.id !== id); localStorage.setItem(KEY, JSON.stringify(next)); return next })
  }, [])

  const getArticle = useCallback((id) => articles.find(a => a.id === id), [articles])

  const published = [...articles].filter(a => a.status === 'published').sort((a, b) => new Date(b.date) - new Date(a.date))

  return { articles, published, addArticle, updateArticle, deleteArticle, getArticle }
}
