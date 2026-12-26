// The six starting points shown in the homepage stage finder. Prices come from pricing.ts, texts from the i18n files.
import { kindergarten, school, type City, type Tier } from './pricing';
export type Campus = 'kalinausko' | 'ozo' | 'pievu' | 'vilties';
export interface Stage {
  id: string;
  name: string;            // i18n key
  text: string;            // i18n key
  page: 'kindergarten' | 'school';
  form: string;            // value of the "stage" field on the booking form
  photo: string; pos: string;
  tiers: string[];         // keys in pricing.ts
  campuses: Record<City, Campus[]>;
}
export const address: Record<Campus, string> = {
  kalinausko: 'K. Kalinausko g. 13', ozo: 'Ozo g. 37', pievu: 'Pievų g. 4', vilties: 'Vilties g. 2',
};
export const stages: Stage[] = [
  { id: 'nursery', name: 'pr.s.nursery', text: 'home.stage.k.d', page: 'kindergarten', form: 'ikimokyklinis', photo: '/photos/kindergarten-cars.jpg', pos: '50% 50%', tiers: ['nursery'], campuses: { vilnius: ['ozo', 'pievu'], kaunas: ['vilties'] } },
  { id: 'preschool', name: 'pr.s.preschool', text: 'kg.groups.body', page: 'kindergarten', form: 'ikimokyklinis', photo: '/photos/kindergarten-teacher-paint.jpg', pos: '50% 40%', tiers: ['preschool'], campuses: { vilnius: ['ozo', 'pievu'], kaunas: ['vilties'] } },
  { id: 'preprimary', name: 'pr.s.preprimary', text: 'home.stage.s.d', page: 'school', form: 'priesmokyklinis', photo: '/photos/kindergarten-joy.jpg', pos: '58% 40%', tiers: ['pp-'], campuses: { vilnius: ['kalinausko', 'ozo', 'pievu'], kaunas: ['vilties'] } },
  { id: 'primary', name: 'pr.s.g14', text: 'sc.st.1.x', page: 'school', form: 'pradinis', photo: '/photos/school-hand-up.jpg', pos: '52% 40%', tiers: ['g14'], campuses: { vilnius: ['kalinausko', 'ozo'], kaunas: ['vilties'] } },
  { id: 'progymnasium', name: 'pr.s.g58', text: 'sc.st.2.d', page: 'school', form: 'progimnazinis', photo: '/photos/school-craft-g7.jpg', pos: '46% 40%', tiers: ['g58'], campuses: { vilnius: ['kalinausko'], kaunas: ['vilties'] } },
  { id: 'gymnasium', name: 'pr.s.g912', text: 'sc.st.3.d', page: 'school', form: 'gimnazinis', photo: '/photos/school-highschool.jpg', pos: '36% 40%', tiers: ['g912'], campuses: { vilnius: ['kalinausko'], kaunas: [] } },
];
export function tiersOf(s: Stage, city: City): Tier[] {
  return [...kindergarten, ...school].filter((t) => (!t.city || t.city === city) && s.tiers.some((k) => t.key === k || t.key.startsWith(k)));
}
export const lowest = (tiers: Tier[]) => Math.min(...tiers.flatMap((t) => [t.full, t.half ?? t.full]));
