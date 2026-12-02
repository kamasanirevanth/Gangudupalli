import { PublicHoliday } from '../types/panchayat';

export const OFFICER_API_URL =
  'https://script.googleusercontent.com/macros/echo?user_content_key=j3PKf-33vXe_gaERfsEk9SsPu8sNtDS5zSMhIU3rGur_wwb31GMCet9pdy8Wm2SXOWtVxN1eA7T4yhK1xiPmBEr35XuhcbAam5_BxDlH2jW0nuo2oDemN9CCS2h10ox_1xSncGQajx_ryfhECjZEnNscr69Uh1D-E_TugKc8BA9s_HpxKCr0bMhzPMNdbJwdOTIXDjv2lRXiiL3So94kyyPcuYmlrHfU8gex96wWcqVsi1pFjr4ESNz9Jw9Md8uu&lib=MZAVfprUFcRs6bLZPSspN66GLciEtmt4z';

export const PUBLIC_HOLIDAYS: PublicHoliday[] = [
  { nameEn: 'Makara Sankranti', nameTe: 'మకర సంక్రాంతి', date: '2025-01-14', dayEn: 'Tuesday' },
  { nameEn: 'Republic Day', nameTe: 'గణతంత్ర దినోత్సవం', date: '2025-01-26', dayEn: 'Sunday' },
  { nameEn: 'Mahasivaratri', nameTe: 'మహాశివరాత్రి', date: '2025-02-26', dayEn: 'Wednesday' },
  { nameEn: 'Holi', nameTe: 'హోలీ', date: '2025-03-14', dayEn: 'Friday' },
  { nameEn: 'Ugadi', nameTe: 'ఉగాది', date: '2025-03-30', dayEn: 'Sunday' },
  { nameEn: 'Eid-ul-Fitr (Ramzan)', nameTe: 'ఈద్-ఉల్-ఫితర్ (రంజాన్)', date: '2025-03-31', dayEn: 'Monday' },
  { nameEn: 'Sri Rama Navami', nameTe: 'శ్రీరామ నవమి', date: '2025-04-06', dayEn: 'Sunday' },
  { nameEn: 'Dr. B.R. Ambedkar Jayanti', nameTe: 'డా. బి.ఆర్. అంబేద్కర్ జయంతి', date: '2025-04-14', dayEn: 'Monday' },
  { nameEn: 'Good Friday', nameTe: 'గుడ్ ఫ్రైడే', date: '2025-04-18', dayEn: 'Friday' },
  { nameEn: 'May Day', nameTe: 'మే డే', date: '2025-05-01', dayEn: 'Thursday' },
  { nameEn: 'Bakrid (Eid-ul-Zuha)', nameTe: 'బక్రీద్', date: '2025-06-07', dayEn: 'Saturday' },
  { nameEn: 'Independence Day', nameTe: 'స్వాతంత్ర్య దినోత్సవం', date: '2025-08-15', dayEn: 'Friday' },
  { nameEn: 'Sri Krishna Janmashtami', nameTe: 'శ్రీ కృష్ణాష్టమి', date: '2025-08-16', dayEn: 'Saturday' },
  { nameEn: 'Vinayaka Chavithi', nameTe: 'వినాయక చవితి', date: '2025-08-27', dayEn: 'Wednesday' },
  { nameEn: 'Gandhi Jayanti / Vijaya Dasami', nameTe: 'మహాత్మా గాంధీ జయంతి / విజయదశమి', date: '2025-10-02', dayEn: 'Thursday' },
  { nameEn: 'Deepavali', nameTe: 'దీపావళి', date: '2025-10-20', dayEn: 'Monday' },
  { nameEn: 'Christmas', nameTe: 'క్రిస్మస్', date: '2025-12-25', dayEn: 'Thursday' }
];

export const JOB_CHARTS = {
  general: {
    te: [
      'ప్రభుత్వ సేవలను పౌరుల ఇంటి వద్దకే పారదర్శకంగా అందించడం.',
      'గ్రామ పంచాయతీ విధుల నిర్వహణలో సహకరించడం.',
      'గ్రామ పంచాయతీ సమావేశాలు మరియు గ్రామ సభలలో పాల్గొనడం.',
      'గ్రామ పంచాయతీ అభివృద్ధి ప్రణాళిక (GPDP) తయారీలో సహాయం చేయడం.',
      'ప్రజల నుండి స్వీకరించిన ఫిర్యాదులపై సకాలంలో చర్యలు తీసుకోవడం.',
      'రోజువారీ పని దినచర్యను నిర్వహించడం మరియు సచివాలయ పరిధిలో అందుబాటులో ఉండటం.'
    ],
    en: [
      'Deliver government services transparently at citizens’ doorsteps.',
      'Aid and assist the Gram Panchayat in performing statutory functions.',
      'Participate actively in Gram Panchayat meetings and Gram Sabhas.',
      'Assist in preparing the Gram Panchayat Development Plan (GPDP).',
      'Track and resolve citizen grievances promptly.',
      'Maintain daily work logs and reside within the Secretariat jurisdiction.'
    ]
  },
  secretary: {
    te: [
      'గ్రామ పంచాయతీ కార్యనిర్వాహక అధికారిగా రికార్డులు, ఖాతాలు మరియు తీర్మానాలను నిర్వహించడం.',
      'పన్నులు, ఫీజుల వసూలు మరియు XVFC/రాష్ట్ర నిధుల పారదర్శక వినియోగం పర్యవేక్షించడం.',
      'గ్రామ సభ మరియు పంచాయతీ సమావేశాలను సకాలంలో ఏర్పాటు చేయడం.',
      'తాగునీరు, వీధి దీపాలు మరియు పారిశుధ్య పనులను పర్యవేక్షించడం.',
      'గ్రామ సచివాలయ సిబ్బంది మధ్య సమన్వయకర్తగా వ్యవహరించడం.'
    ],
    en: [
      'Serve as Executive Officer maintaining Panchayat records, accounts, and resolutions.',
      'Oversee tax collection and transparent utilization of XVFC and State grants.',
      'Convene Gram Sabha and Panchayat meetings per statutory schedules.',
      'Supervise drinking water, streetlights, and village sanitation.',
      'Coordinate convergence across all Village Secretariat functionaries.'
    ]
  }
};