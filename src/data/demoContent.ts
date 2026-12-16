import type { GalleryPhoto, NewsArticle, SchoolSettings } from '../types/school';

export const SCHOOL_LOGO_URL = '/assets/aistudio/IMG-20261215-WA0012_c7a9d593.jpg';

// Real photographs from publicly viewable Nigerian school/education websites.
// These are illustrative portfolio images, NOT photographs of Irugene Demonstration School.
// Replace them with school-owned photographs after the school supplies approved images.
export const SCHOOL_IMAGES = {
  heroCampus: 'https://www.eustonschools.com/assets/images/DSC_4529.JPG?v=ac0d479765',
  nurseryClassroom: 'https://www.edusko.com/_next/image?q=75&url=https%3A%2F%2Fedusko-dev-bucket.s3.eu-north-1.amazonaws.com%2F16387859018453t_E435YUDPdKAZR0NeQFQYQ0QhHDzsx.png&w=3840',
  primaryScience: 'https://cdn.legit.ng/images/1120/vllkyt76q4fjmaov1.jpeg?v=1',
  secondaryStem: 'https://www.theafricanchurchmodelcollege.org/Image/02996.png',
  culturalDay: 'https://assets.zyrosite.com/cdn-cgi/image/format%3Dauto%2Cw%3D768%2Ch%3D431%2Cfit%3Dcrop/o8ezD4YPOh3dgLGr/whatsapp-image-2026-06-05-at-05.27.36-QEnXUVWvoRCoeQg6.jpeg',
  interhouseSports: 'https://lakelandschoolng.com/img/photo/93ab88c188d9c829307c0780782cf0.jpg',
  demoArtsCrafts: 'https://www.crownimperialschools.com.ng/images/gallery-14.jpg',
  demoExcursions: 'https://www.louisvillemokola.com.ng/colour.jpeg',
  demoGraduation: 'https://kingsmeadschools.org.ng/img/homepage_5.jpg',
} as const;

export const DEFAULT_SCHOOL_SETTINGS: SchoolSettings = {
  schoolName: 'Irugene Demonstration School',
  motto: 'IN GOD WE GROW',
  address: '[School Campus Address — Update in Admin Dashboard]',
  phone: '[Official School Phone — Update in Admin Dashboard]',
  email: '[Official School Email — Update in Admin Dashboard]',
  admissionsEmail: '[Admissions Office Email — Update in Admin Dashboard]',
  officeHours: 'Monday – Friday, 7:30 AM – 3:30 PM',
  admissionFeeNgn: 5000,
  academicSession: '2026/2027',
  bankName: '[Designated School Bank — Update in Admin Dashboard]',
  accountName: 'Irugene Demonstration School',
  accountNumber: '[Account Number — Update in Admin Dashboard]',
  updatedBy: 'system',
};

export const DEMO_GALLERY_ITEMS: GalleryPhoto[] = [
  {
    id: 'demo-classroom-nursery',
    title: 'Early Years Montessori Numeracy & Reading Circle',
    caption:
      'Nursery pupils build foundational number sense and phonics confidence through hands-on Montessori wooden manipulatives and guided storytelling.',
    category: 'Classroom Activities',
    imageUrl: SCHOOL_IMAGES.nurseryClassroom,
    eventDate: '2026-10-14',
    isDemo: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-exhibition-primary',
    title: 'Primary Science & Botanical Discovery Exhibition',
    caption:
      'Primary pupils examine cassava leaves, hibiscus specimens, and plant cell charts under laboratory microscopes during our termly STEM Fair.',
    category: 'Exhibitions',
    imageUrl: SCHOOL_IMAGES.primaryScience,
    eventDate: '2026-11-04',
    isDemo: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-classroom-secondary',
    title: 'Senior Secondary Chemistry & Electronics Practical',
    caption:
      'SSS science students conducting volumetric titration and microcontroller circuit experiments in our equipped demonstration laboratory.',
    category: 'Classroom Activities',
    imageUrl: SCHOOL_IMAGES.secondaryStem,
    eventDate: '2026-11-12',
    isDemo: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-cultural-day',
    title: 'Annual Nigerian Cultural Heritage Celebration',
    caption:
      'Students celebrate unity in diversity through traditional Nigerian attire, indigenous dance choreography, and folk music before parents and guests.',
    category: 'Cultural Activities',
    imageUrl: SCHOOL_IMAGES.culturalDay,
    eventDate: '2026-10-01',
    isDemo: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-sports-interhouse',
    title: 'Annual Inter-House Athletics Championships',
    caption:
      'Track sprints, relay teamwork, and vibrant house spirit on the school field promoting discipline, fitness, and healthy sportsmanship.',
    category: 'Sports and Games',
    imageUrl: SCHOOL_IMAGES.interhouseSports,
    eventDate: '2026-03-18',
    isDemo: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-school-events',
    title: 'Morning Devotion & New Term Campus Welcome',
    caption:
      'Nursery, primary, and secondary learners arriving across our sunlit courtyard for morning assembly anchored in Christian values.',
    category: 'School Events',
    imageUrl: SCHOOL_IMAGES.heroCampus,
    eventDate: '2026-09-09',
    isDemo: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-arts-crafts',
    title: 'Creative Arts, Beadwork & Clay Craft Studio',
    caption:
      'Demonstration showcase slot for pupil paintings, beadwork, and fine arts projects. Replaceable from the Admin Dashboard with live studio photographs.',
    category: 'Arts and Crafts',
    imageUrl: SCHOOL_IMAGES.demoArtsCrafts,
    eventDate: '2026-11-20',
    isDemo: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-excursions',
    title: 'Educational Field Trips & Civic Heritage Excursions',
    caption:
      'Demonstration showcase slot for botanical garden, museum, and science centre excursions. Upload field trip photographs directly via Admin.',
    category: 'Excursions',
    imageUrl: SCHOOL_IMAGES.demoExcursions,
    eventDate: '2026-06-11',
    isDemo: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-graduation',
    title: 'Valedictory Service & Annual Prize-Giving Ceremony',
    caption:
      'Demonstration showcase slot celebrating graduating Nursery, Primary 6, and SSS 3 cohorts. Upload ceremony portraits in the Admin Dashboard.',
    category: 'Graduation Ceremonies',
    imageUrl: SCHOOL_IMAGES.demoGraduation,
    eventDate: '2026-07-24',
    isDemo: true,
    createdBy: 'demo',
  },
];

export const DEMO_NEWS_ITEMS: NewsArticle[] = [
  {
    id: 'demo-news-admissions-2026',
    title: 'Admissions Open for the 2026/2027 Academic Session Across All Sections',
    summary:
      'Applications are now open for Nursery, Primary, and Junior & Senior Secondary classes. Parents can apply online and track status in real time.',
    body: `Irugene Demonstration School warmly invites applications for the 2026/2027 academic session into our Nursery, Primary, and Secondary sections.\n\nOur admissions process is designed to be transparent and accessible for families. Parents may complete the online application form, upload required student documents, and obtain an official Application Reference Number immediately upon submission.\n\nThe statutory application processing fee is ₦5,000, payable through our verified online payment structure or via designated school bank transfer with receipt verification. Entrance assessments and family interviews are scheduled continuously upon payment verification.`,
    category: 'Admissions',
    eventDate: '2026-12-10',
    coverImageUrl: SCHOOL_IMAGES.heroCampus,
    published: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-news-stem-fair',
    title: 'Primary & Secondary Learners Shine at Annual STEM Demonstration Week',
    summary:
      'Pupils presented botanical microscopy projects, water filtration models, and basic electronics circuits to parents and visiting educators.',
    body: `During this term's STEM Demonstration Week, learners across Primary 4–6 and Junior & Senior Secondary showcased hands-on scientific inquiry.\n\nGuided by our dedicated Science and Technology faculty, students demonstrated plant cell slide preparation, acid-base titration accuracy, and solar-powered mini-circuits. Events like these reinforce our commitment to blending sound theoretical instruction with practical discovery.`,
    category: 'Academic',
    eventDate: '2026-11-18',
    coverImageUrl: SCHOOL_IMAGES.secondaryStem,
    published: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-news-cultural-heritage',
    title: 'Cultural Day & Christian Thanksgiving Celebrates Unity and Moral Heritage',
    summary:
      'Families gathered on the main quad as pupils showcased traditional attire, choral hymns, and indigenous cultural dances.',
    body: `Our annual Cultural Day and Thanksgiving Celebration brought together pupils, parents, staff, and community elders in gratitude and celebration.\n\nAnchored by our motto "In God We Grow," the morning opened with prayer and choral worship, followed by vibrant cultural presentations highlighting Nigeria's rich heritage, respect for elders, and moral character.`,
    category: 'Event',
    eventDate: '2026-10-02',
    coverImageUrl: SCHOOL_IMAGES.culturalDay,
    published: true,
    createdBy: 'demo',
  },
];
