// Team members shown on /about/team. Photos live in public/photos/team.
// Bios come from the school's "Roles descriptions" document (LT original, EN by Ignite).
export type TeamGroup = 'directors' | 'specialists' | 'admissions';
export interface Member {
  slug: string;
  name: string;
  photo: string;
  group: TeamGroup;
  role: { lt: string; en: string };
  bio: { lt: string; en: string };
}

export const team: Member[] = [
  {
    slug: 'giedre-blazgiene',
    name: 'Giedrė Blazgienė',
    photo: '/photos/team/giedre-blazgiene.jpg',
    group: 'directors',
    role: { lt: 'Tinklo vadovė', en: 'Network Director' },
    bio: {
      lt: 'Atsako už tinklo strategiją, organizacijos veiklos rezultatus, augimą ir sklandų visų mokyklų bei darželių veikimą.',
      en: 'Responsible for the network\u2019s strategy, performance, growth and the smooth running of every school and kindergarten.',
    },
  },
  {
    slug: 'rita-navikiene',
    name: 'Rita Navikienė',
    photo: '/photos/team/rita-navikiene.jpg',
    group: 'directors',
    role: { lt: 'Vilniaus gimnazijos vadovė', en: 'Head of the Vilnius Gymnasium' },
    bio: {
      lt: 'Formuoja gimnazijos strateginę ugdymo kryptį, inicijuoja ir įgyvendina pokyčius, telkia pedagogų komandą, skatina profesinį augimą ir kuria pasitikėjimu, bendradarbiavimu ir nuolatiniu mokymusi grįstą mokyklos kultūrą.',
      en: 'Sets the gymnasium\u2019s strategic direction, leads change, brings the teaching team together and builds a school culture grounded in trust, collaboration and continuous learning.',
    },
  },
  {
    slug: 'kamile-sulcaite',
    name: 'Kamilė Šulcaitė',
    photo: '/photos/team/kamile-sulcaite.jpg',
    group: 'directors',
    role: { lt: 'Strateginių partnerysčių vadovė', en: 'Head of Strategic Partnerships' },
    bio: {
      lt: 'Kuria partnerystes su verslu, atsako už tinklo prekės ženklą, viešuosius ryšius ir projektus.',
      en: 'Builds partnerships with businesses and leads the network\u2019s brand, public relations and projects.',
    },
  },
  {
    slug: 'vaiva-steckiene',
    name: 'Vaiva Steckienė',
    photo: '/photos/team/vaiva-steckiene.jpg',
    group: 'directors',
    role: { lt: 'Rinkodaros ir komunikacijos vadovė', en: 'Head of Marketing and Communications' },
    bio: {
      lt: 'Formuoja ir įgyvendina „Pažinimo medžio“ rinkodaros ir komunikacijos kryptį, rūpinasi bendruomenės komunikacija, skaitmeninės rinkodaros kampanijomis ir organizacijos matomumu bei augimu.',
      en: 'Shapes and runs Pažinimo medis marketing and communications, caring for community communication, digital campaigns and the network\u2019s visibility and growth.',
    },
  },
  {
    slug: 'kristina-balci',
    name: 'Kristina Balci',
    photo: '/photos/team/kristina-balci.jpg',
    group: 'directors',
    role: { lt: 'Neformalaus ugdymo vadovė', en: 'Head of Non-formal Education' },
    bio: {
      lt: 'Formuoja neformaliojo ugdymo kryptį, planuoja jo plėtrą ir užtikrina veiklų kokybę visame tinkle. Atsako už būrelių, stovyklų ir kitų neformaliojo ugdymo programų vystymą, partnerystes bei naujų iniciatyvų kūrimą ir įgyvendinimą.',
      en: 'Shapes the direction of non-formal education, plans its growth and keeps quality high across the network. Leads the development of clubs, camps and other programmes, partnerships and new initiatives from idea to delivery.',
    },
  },
  {
    slug: 'dalia-trapinskiene',
    name: 'Dalia Trapinskienė',
    photo: '/photos/team/dalia-trapinskiene.jpg',
    group: 'directors',
    role: { lt: 'Kalinausko padalinio pavaduotoja progimnaziniam ugdymui', en: 'Deputy Head for Lower Secondary, Kalinausko campus' },
    bio: {
      lt: 'Koordinuoja 5–8 klasių ugdymo procesą, rūpinasi ugdymo kokybe, mokinių pažanga ir mokytojų bendradarbiavimu.',
      en: 'Coordinates teaching across grades 5 to 8 and looks after teaching quality, student progress and collaboration between teachers.',
    },
  },
  {
    slug: 'daiva-mickeviciene',
    name: 'Daiva Mickevičienė',
    photo: '/photos/team/daiva-mickeviciene.jpg',
    group: 'directors',
    role: { lt: 'Kalinausko padalinio pavaduotoja pradiniam ugdymui', en: 'Deputy Head for Primary, Kalinausko campus' },
    bio: {
      lt: 'Koordinuoja 0–4 klasių ugdymo procesą, rūpinasi ugdymo kokybe, mokinių pažanga ir mokytojų bendradarbiavimu bei tobulėjimu.',
      en: 'Coordinates teaching across grades 0 to 4 and looks after teaching quality, student progress and the collaboration and growth of teachers.',
    },
  },
  {
    slug: 'ausra-degutyte-kancauskiene',
    name: 'Aušra Degutytė-Kančauskienė',
    photo: '/photos/team/ausra-degutyte-kancauskiene.jpg',
    group: 'directors',
    role: { lt: 'Tarptautinių projektų vadovė', en: 'Head of International Projects' },
    bio: {
      lt: 'Inicijuoja ir įgyvendina tarptautinius švietimo projektus, plėtoja tarptautines partnerystes, rūpinasi mokinių ir darbuotojų tarptautinio mokymosi galimybėmis bei koordinuoja Cambridge ugdymo programos įgyvendinimą.',
      en: 'Initiates and delivers international education projects, builds international partnerships, opens up international learning for students and staff, and coordinates the Cambridge programme.',
    },
  },
  {
    slug: 'genovaite-kyne',
    name: 'Genovaitė Kynė',
    photo: '/photos/team/genovaite-kyne.jpg',
    group: 'directors',
    role: { lt: '9–12 klasių ugdymo kokybės vadovė', en: 'Lead for Grades 9 to 12 Learning Quality' },
    bio: {
      lt: 'Atsako už 9–12 klasių ugdymo kokybę ir mokinių pažangą, diegia tyrinėjimais grįstą mokymąsi. Geografijos mokytoja ekspertė, geografijos vadovėlių autorė ir edukologijos doktorantė.',
      en: 'Responsible for teaching quality and student progress in grades 9 to 12, bringing in inquiry-based learning. An expert geography teacher, author of geography textbooks and a doctoral candidate in education.',
    },
  },
  {
    slug: 'laura-monkeviciute-aliukone',
    name: 'Laura Monkevičiūtė-Aliukonė',
    photo: '/photos/team/laura-monkeviciute-aliukone.jpg',
    group: 'directors',
    role: { lt: 'Ozo darželio-mokyklos padalinio vadovė', en: 'Head of the Ozo Kindergarten-School' },
    bio: {
      lt: 'Vadovauja Ozo darželio-mokyklos padalinio veiklai, rūpinasi ugdymo kokybe ir kasdienės veiklos organizavimu. Telkia pedagogų komandą bendram tikslui, skatina bendradarbiavimą bei profesinį augimą ir kuria saugią, palaikančią ir kiekvieno vaiko poreikius atliepiančią ugdymo aplinką.',
      en: 'Leads the Ozo kindergarten-school, caring for teaching quality and the running of each day. She brings the teaching team together around a shared goal, encourages collaboration and professional growth, and builds a safe, supportive environment that answers every child\u2019s needs.',
    },
  },
  {
    slug: 'ana-raciuviene',
    name: 'Ana Račiuvienė',
    photo: '/photos/team/ana-raciuviene.jpg',
    group: 'directors',
    role: { lt: 'Pavaduotoja ikimokykliniam ugdymui ir Pievų padalinio vadovė', en: 'Deputy Head for Preschool and Head of the Pievų branch' },
    bio: {
      lt: 'Organizuoja, koordinuoja ir užtikrina ikimokyklinio ugdymo proceso įgyvendinimą, vykdo jo stebėseną ir vertinimą, rūpinasi nuosekliu ugdymo kokybės užtikrinimu bei nuolatiniu tobulinimu darželyje.',
      en: 'Organises, coordinates and ensures the delivery of preschool education, monitors and evaluates it, and looks after consistent quality and continuous improvement in the kindergarten.',
    },
  },
  {
    slug: 'irmina-dobiliene',
    name: 'Irmina Dobilienė',
    photo: '/photos/team/irmina-dobiliene.jpg',
    group: 'specialists',
    role: { lt: 'Pagalbos ugdymui(si) skyriaus vadovė', en: 'Head of Learning Support' },
    bio: {
      lt: 'Koordinuoja ir organizuoja švietimo pagalbos teikimą, užtikrina savalaikę ir kokybišką pagalbą mokiniams, atliepiant individualius jų ugdymosi poreikius ir stiprinant kiekvieno vaiko galimybes.',
      en: 'Coordinates and organises learning support, making sure help reaches students on time, meets each child\u2019s individual needs and strengthens what every child can do.',
    },
  },
  {
    slug: 'ruta-statkute',
    name: 'Rūta Statkutė',
    photo: '/photos/team/ruta-statkute.jpg',
    group: 'admissions',
    role: { lt: 'Priėmimo koordinatorė', en: 'Admissions Coordinator' },
    bio: {
      lt: 'Pažindina šeimas su mokykla ir jos teikiamomis paslaugomis, koordinuoja mokinių priėmimo procesą bei esamų mokinių sutarčių pratęsimą Vilniaus padaliniuose.',
      en: 'Introduces families to the school and what it offers, and coordinates admissions and contract renewals across the Vilnius campuses.',
    },
  },
  {
    slug: 'laima-tulabaite-malijoniene',
    name: 'Laima Tulabaitė-Malijonienė',
    photo: '/photos/team/laima-tulabaite-malijoniene.jpg',
    group: 'admissions',
    role: { lt: 'Priėmimo koordinatorė', en: 'Admissions Coordinator' },
    bio: {
      lt: 'Pažindina šeimas su mokykla ir darželiu bei jų teikiamomis paslaugomis, koordinuoja vaikų priėmimo procesą bei esamų mokinių sutarčių pratęsimą Vilniaus ir Kauno padaliniuose.',
      en: 'Introduces families to the school and kindergarten and what they offer, and coordinates admissions and contract renewals across the Vilnius and Kaunas campuses.',
    },
  },
];
