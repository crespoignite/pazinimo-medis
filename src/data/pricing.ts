// Education prices 2026-2027, from "Ugdymo kainos 2026-2027" (school, Dec 2026).
// Prices are per month in EUR. Kindergarten stages bill over 12 months, school over 10.
// Nursery (Lopšelis) and pre-school (Ikimokyklinis) cost the same in both cities; pre-primary
// and all school grades differ, so those tiers carry a `city` and are toggled by the city tabs.
export type City = 'vilnius' | 'kaunas';
export interface Tier {
  key: string;
  labelKey: string;
  months: number;
  full: number;
  half?: number;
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
const SCH_912 = [
  'pr.inc.profiled', 'pr.inc.career', 'pr.inc.mentorship', 'pr.inc.smallClasses',
  'pr.inc.expTeachersS', 'pr.inc.national', 'pr.inc.artS', 'pr.inc.challenge',
  'pr.inc.steam', 'pr.inc.self', 'pr.inc.ja', 'pr.inc.erasmusNord', 'pr.inc.support',
  'pr.inc.insurance',
];

export const kindergarten: Tier[] = [
  { key: 'nursery', labelKey: 'pr.s.nursery', months: 12, full: 595, half: 535, inc: KG_INC },
  { key: 'preschool', labelKey: 'pr.s.preschool', months: 12, full: 535, half: 375, inc: KG_INC },
  { key: 'preprimary-v', labelKey: 'pr.s.preprimary', months: 10, full: 765, half: 535, city: 'vilnius', inc: KG_INC },
  { key: 'preprimary-k', labelKey: 'pr.s.preprimary', months: 10, full: 730, half: 510, city: 'kaunas', inc: KG_INC },
];

export const school: Tier[] = [
  { key: 'g14-v', labelKey: 'pr.s.g14', months: 10, full: 765, city: 'vilnius', inc: SCH_14 },
  { key: 'g14-k', labelKey: 'pr.s.g14', months: 10, full: 730, city: 'kaunas', inc: SCH_14 },
  { key: 'cam-v', labelKey: 'pr.s.cambridge', months: 10, full: 830, city: 'vilnius', inc: SCH_CAM },
  { key: 'cam-k', labelKey: 'pr.s.cambridge', months: 10, full: 790, city: 'kaunas', inc: SCH_CAM },
  { key: 'g58-v', labelKey: 'pr.s.g58', months: 10, full: 840, city: 'vilnius', inc: SCH_58 },
  { key: 'g58-k', labelKey: 'pr.s.g58', months: 10, full: 810, city: 'kaunas', inc: SCH_58 },
  { key: 'g912-v', labelKey: 'pr.s.g912', months: 10, full: 895, city: 'vilnius', inc: SCH_912, note: 'pr.inc.noteMeals' },
];

export const extras = { enrolment: 450, afterSchool: 145 };
export const eur = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const startingFrom = { kindergarten: 375, school: 765 };
