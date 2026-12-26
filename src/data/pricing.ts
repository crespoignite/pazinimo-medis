// Education prices 2026-2027, from "Update tuition prices" (Kamile, Dec 16 2026).
// Prices are per month in EUR. Kindergarten bills over 12 months, school over 10.
// Annual prices (fullYear/halfYear) apply when the full year is paid upfront (5% discount).
// Pre-primary now lives in the School table. The Kindergarten table is the same in both cities.
export type City = 'vilnius' | 'kaunas';
export interface Tier {
  key: string;
  labelKey: string;
  months: number;
  full: number;
  half?: number;
  fullYear?: number;
  halfYear?: number;
  city?: City;
  inc: string[];
  note?: string;
}

const KG_INC = [
  'pr.inc.smallGroups', 'pr.inc.expTeachersK', 'pr.inc.english', 'pr.inc.artK',
  'pr.inc.sport', 'pr.inc.materials', 'pr.inc.insurance',
];
const SCH_14 = [
  'pr.inc.smallClasses', 'pr.inc.expTeachersS', 'pr.inc.national', 'pr.inc.artS',
  'pr.inc.challenge', 'pr.inc.steam', 'pr.inc.self', 'pr.inc.ja', 'pr.inc.erasmus',
  'pr.inc.support', 'pr.inc.insurance',
];
const SCH_CAM = [
  'pr.inc.cambridge', 'pr.inc.smallClasses', 'pr.inc.expTeachersS', 'pr.inc.artS',
  'pr.inc.challenge', 'pr.inc.steam', 'pr.inc.self', 'pr.inc.ja', 'pr.inc.erasmus',
  'pr.inc.support', 'pr.inc.insurance',
];
const SCH_58 = [
  'pr.inc.mentorship', 'pr.inc.smallClasses', 'pr.inc.expTeachersS', 'pr.inc.national',
  'pr.inc.artS', 'pr.inc.challenge', 'pr.inc.steam', 'pr.inc.self', 'pr.inc.ja',
  'pr.inc.erasmusNord', 'pr.inc.support', 'pr.inc.insurance',
];
// Kaunas grades 5-8 Cambridge: the grades 5-8 list with Cambridge in place of national.
const SCH_58_CAM = SCH_58.map((x) => (x === 'pr.inc.national' ? 'pr.inc.cambridge' : x));
const SCH_912 = [
  'pr.inc.profiled', 'pr.inc.career', 'pr.inc.mentorship', 'pr.inc.smallClasses',
  'pr.inc.expTeachersS', 'pr.inc.national', 'pr.inc.artS', 'pr.inc.challenge',
  'pr.inc.steam', 'pr.inc.self', 'pr.inc.ja', 'pr.inc.erasmusNord', 'pr.inc.support',
  'pr.inc.insurance',
];

export const kindergarten: Tier[] = [
  { key: 'nursery', labelKey: 'pr.s.nursery', months: 12, full: 630, half: 560, fullYear: 7182, halfYear: 6384, inc: KG_INC },
  { key: 'preschool', labelKey: 'pr.s.preschool', months: 12, full: 570, half: 400, fullYear: 6498, halfYear: 4560, inc: KG_INC },
];

export const school: Tier[] = [
  // Vilnius
  { key: 'pp-school-v', labelKey: 'pr.s.preprimarySchool', months: 10, full: 800, half: 560, fullYear: 7600, halfYear: 5320, city: 'vilnius', inc: KG_INC },
  { key: 'pp-pievu-v', labelKey: 'pr.s.preprimaryPievu', months: 10, full: 685, half: 480, fullYear: 6507.5, halfYear: 4560, city: 'vilnius', inc: KG_INC },
  { key: 'g14nat-v', labelKey: 'pr.s.g14nat', months: 10, full: 800, fullYear: 7600, city: 'vilnius', inc: SCH_14 },
  { key: 'g14cam-v', labelKey: 'pr.s.g14cam', months: 10, full: 880, fullYear: 8360, city: 'vilnius', inc: SCH_CAM },
  { key: 'g58nat-v', labelKey: 'pr.s.g58nat', months: 10, full: 885, fullYear: 8407.5, city: 'vilnius', inc: SCH_58 },
  { key: 'g912-v', labelKey: 'pr.s.g912', months: 10, full: 935, fullYear: 8882.5, city: 'vilnius', inc: SCH_912 },
  // Kaunas
  { key: 'pp-school-k', labelKey: 'pr.s.preprimarySchool', months: 10, full: 760, half: 530, fullYear: 7220, halfYear: 5035, city: 'kaunas', inc: KG_INC },
  { key: 'g14nat-k', labelKey: 'pr.s.g14nat', months: 10, full: 760, fullYear: 7220, city: 'kaunas', inc: SCH_14 },
  { key: 'g14cam-k', labelKey: 'pr.s.g14cam', months: 10, full: 835, fullYear: 7932.5, city: 'kaunas', inc: SCH_CAM },
  { key: 'g58nat-k', labelKey: 'pr.s.g58nat', months: 10, full: 795, fullYear: 7552.5, city: 'kaunas', inc: SCH_58 },
  { key: 'g58cam-k', labelKey: 'pr.s.g58cam', months: 10, full: 875, fullYear: 8312.5, city: 'kaunas', inc: SCH_58_CAM },
];

export const extras = { enrolment: 450, afterSchool: 145 };
export const eur = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// Annual price formatting: LT "7 600" or "6 507,50", EN "7,600" or "6,507.50". Wrap with the 'money' label for the currency.
export const eurYear = (n: number, lang: 'lt' | 'en') => {
  const [int, dec] = n.toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'lt' ? '\u00A0' : ',');
  if (dec === '00') return grouped;
  return lang === 'lt' ? `${grouped},${dec}` : `${grouped}.${dec}`;
};
export const startingFrom = { kindergarten: 400, school: 480 };
