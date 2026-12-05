// All downloadable PDFs point to official KPSC archives (via web.archive.org mirror).
// 2024 Prelims papers (589, 590) are not yet publicly archived — marked as view-only.

const WB = 'http://web.archive.org/web'   // Wayback Machine mirror base

export const PYQ_SOURCES = {
  kpsc:     { label: 'KPSC Official', color: '#1d4ed8', bg: '#eff6ff' },
  pyqsathi: { label: 'PYQSathi',      color: '#7c3aed', bg: '#f5f3ff' },
  archive:  { label: 'Archive (KPSC)',color: '#0369a1', bg: '#f0f9ff' },
}

export const PYQ_PRELIMS = [
  {
    year: '2026',
    papers: [
      { id: 'p26-1', name: 'Paper I – General Studies', lang: ['EN', 'KN'], source: 'kpsc', url: 'https://kpsc.karnataka.gov.in', download: false, note: 'Exam recently held — PDF not yet uploaded' },
      { id: 'p26-2', name: 'Paper II – CSAT',           lang: ['EN', 'KN'], source: 'kpsc', url: 'https://kpsc.karnataka.gov.in', download: false, note: 'Exam recently held — PDF not yet uploaded' },
    ],
  },
  {
    year: '2024',
    papers: [
      { id: 'p24-1', name: 'Paper I – General Studies', lang: ['EN', 'KN'], source: 'kpsc', url: 'https://kpsc.karnataka.gov.in', download: false, note: 'Direct PDF not yet publicly archived — check KPSC website' },
      { id: 'p24-2', name: 'Paper II – CSAT',           lang: ['EN', 'KN'], source: 'kpsc', url: 'https://kpsc.karnataka.gov.in', download: false, note: 'Direct PDF not yet publicly archived — check KPSC website' },
      { id: 'p24-k', name: 'Revised Answer Key',        lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20260214011634/https://kpsc.kar.nic.in/589%20%26%20590.pdf`, download: true },
    ],
  },
  {
    year: '2020',
    papers: [
      { id: 'p20-1', name: 'Paper I – General Studies', lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230128132056/https://kpsc.kar.nic.in/GP2017-18%20388%20Paper%20I%20Set%20A.pdf`,                              download: true },
      { id: 'p20-2', name: 'Paper II – CSAT',           lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230204153225/https://kpsc.kar.nic.in/GP2017-18%20389%20Paper%20II%20set%20A.pdf`,                             download: true },
      { id: 'p20-k', name: 'Revised Answer Key',        lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20240221153741/https://kpsc.kar.nic.in/Revised%20Keyanswers%2019-09-2020%20Objection%20pdf%20gp%20prelims%20388%20%26389.pdf`, download: true },
    ],
  },
  {
    year: '2015',
    papers: [
      { id: 'p15-1', name: 'Paper I – General Studies', lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20221205121431/https://kpsc.kar.nic.in/a_261.PDF`, download: true },
      { id: 'p15-2', name: 'Paper II – CSAT',           lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20221205123556/https://kpsc.kar.nic.in/a_262.PDF`, download: true },
    ],
  },
]

export const PYQ_MAINS = [
  {
    year: '2021',
    papers: [
      { id: 'm21-kn', name: 'Qualifying Kannada',          lang: ['KN'],       source: 'archive', url: `${WB}/20230724025036/https://www.kpsc.kar.nic.in/Kannada%20(416)06302021104959.pdf`,         download: true },
      { id: 'm21-en', name: 'Qualifying English',          lang: ['EN'],       source: 'archive', url: `${WB}/20230204155019/https://kpsc.kar.nic.in/English%20(417)06302021105425.pdf`,              download: true },
      { id: 'm21-e',  name: 'Essay',                       lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230724025047/https://www.kpsc.kar.nic.in/Essay(418)06302021105604.pdf`,               download: true },
      { id: 'm21-gs1',name: 'General Studies I',           lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230724025048/https://www.kpsc.kar.nic.in/General%20Studies-1(419)06302021105752.pdf`, download: true },
      { id: 'm21-gs2',name: 'General Studies II',          lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20260718204121/https://kpsc.kar.nic.in/General%20Studies-2(420)06302021105944.pdf`,    download: true },
      { id: 'm21-gs3',name: 'General Studies III',         lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230724025114/https://www.kpsc.kar.nic.in/General%20Studies-3(421)06302021110133.pdf`, download: true },
      { id: 'm21-gs4',name: 'General Studies IV (Ethics)', lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230724025114/https://www.kpsc.kar.nic.in/General%20Studies-4(422)06302021110250.pdf`, download: true },
    ],
  },
  {
    year: '2015',
    papers: [
      { id: 'm15-e',   name: 'Essay',             lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230128124158/https://kpsc.kar.nic.in/29_Essay.pdf`,        download: true },
      { id: 'm15-gs1', name: 'General Studies I',  lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230128140144/https://kpsc.kar.nic.in/30_GS-1.pdf`,         download: true },
      { id: 'm15-gs2', name: 'General Studies II', lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230204161459/https://kpsc.kar.nic.in/31_GS-2.pdf`,         download: true },
      { id: 'm15-gs3', name: 'General Studies III',lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230204162419/https://kpsc.kar.nic.in/32_GS-3.pdf`,         download: true },
      { id: 'm15-gs4', name: 'General Studies IV', lang: ['EN', 'KN'], source: 'archive', url: `${WB}/20230204163351/https://kpsc.kar.nic.in/33_GS-4.pdf`,         download: true },
    ],
  },
]
