import type { GalleryPhoto, NewsArticle, SchoolSettings } from '../types/school';

export const SCHOOL_LOGO_URL = '/assets/aistudio/IMG-20261215-WA0012_c7a9d593.jpg';

// Illustrative Nigerian education photographs, not photographs of this school.
// Replace with school-owned photographs when approved images are supplied.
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
  schoolName: 'IRUOGHENE DEMONSTRATION SCHOOL',
  motto: 'IN GOD WE GROW',
  address: 'Okpare-Olomu, Near the Civic Centre, Off Okpare Bridge, Okpare-Olomu, Delta State, Nigeria.',
  phone: '+234 (0) 9022282401',
  email: 'iruoghenedemonstrationschool@gmail.com',
  admissionsEmail: 'iruoghenedemonstrationschool@gmail.com',
  officeHours: 'Monday – Friday, 7:30 AM – 3:00 PM',
  admissionFeeNgn: 5000,
  academicSession: '2026/2027',
  bankName: '',
  accountName: 'IRUOGHENE DEMONSTRATION SCHOOL',
  accountNumber: '',
  updatedBy: 'system',
};

export const DEMO_GALLERY_ITEMS: GalleryPhoto[] = [
  { id: 'demo-classroom-nursery', title: 'Early Years Classroom Activities', caption: 'Illustrative education photograph. This is not a photograph of Iruoghene Demonstration School.', category: 'Classroom Activities', imageUrl: SCHOOL_IMAGES.nurseryClassroom, eventDate: '2026-10-14', isDemo: true, createdBy: 'demo' },
  { id: 'demo-exhibition-primary', title: 'Primary Science Exhibition', caption: 'Illustrative education photograph. This is not a photograph of Iruoghene Demonstration School.', category: 'Exhibitions', imageUrl: SCHOOL_IMAGES.primaryScience, eventDate: '2026-11-04', isDemo: true, createdBy: 'demo' },
  { id: 'demo-classroom-secondary', title: 'Secondary Practical Learning', caption: 'Illustrative education photograph. This is not a photograph of Iruoghene Demonstration School.', category: 'Classroom Activities', imageUrl: SCHOOL_IMAGES.secondaryStem, eventDate: '2026-11-12', isDemo: true, createdBy: 'demo' },
  { id: 'demo-cultural-day', title: 'Cultural Activities', caption: 'Illustrative education photograph. This is not a photograph of Iruoghene Demonstration School.', category: 'Cultural Activities', imageUrl: SCHOOL_IMAGES.culturalDay, eventDate: '2026-10-01', isDemo: true, createdBy: 'demo' },
  { id: 'demo-sports-interhouse', title: 'Sports and Games', caption: 'Illustrative education photograph. This is not a photograph of Iruoghene Demonstration School.', category: 'Sports and Games', imageUrl: SCHOOL_IMAGES.interhouseSports, eventDate: '2026-03-18', isDemo: true, createdBy: 'demo' },
  { id: 'demo-school-events', title: 'School Events', caption: 'Illustrative education photograph. This is not a photograph of Iruoghene Demonstration School.', category: 'School Events', imageUrl: SCHOOL_IMAGES.heroCampus, eventDate: '2026-09-09', isDemo: true, createdBy: 'demo' },
  { id: 'demo-arts-crafts', title: 'Arts and Crafts', caption: 'Illustrative education photograph. Replace with an approved school photograph.', category: 'Arts and Crafts', imageUrl: SCHOOL_IMAGES.demoArtsCrafts, eventDate: '2026-11-20', isDemo: true, createdBy: 'demo' },
  { id: 'demo-excursions', title: 'Educational Excursions', caption: 'Illustrative education photograph. Replace with an approved school photograph.', category: 'Excursions', imageUrl: SCHOOL_IMAGES.demoExcursions, eventDate: '2026-06-11', isDemo: true, createdBy: 'demo' },
  { id: 'demo-graduation', title: 'Graduation Ceremonies', caption: 'Illustrative education photograph. Replace with an approved school photograph.', category: 'Graduation Ceremonies', imageUrl: SCHOOL_IMAGES.demoGraduation, eventDate: '2026-07-24', isDemo: true, createdBy: 'demo' },
];

export const DEMO_NEWS_ITEMS: NewsArticle[] = [
  {
    id: 'demo-news-admissions-2026',
    title: 'Admissions Enquiries for Iruoghene Demonstration School',
    summary: 'Contact the school directly for information about available places across Pre-Nursery, Nursery, Primary and Secondary classes.',
    body: 'Iruoghene Demonstration School welcomes enquiries from parents and guardians. Please contact the school by telephone or email for current admission information and guidance on the application process.',
    category: 'Admissions',
    eventDate: '2026-12-10',
    coverImageUrl: SCHOOL_IMAGES.heroCampus,
    published: true,
    createdBy: 'demo',
  },
  {
    id: 'demo-news-stem-fair',
    title: 'Learning Through Curiosity and Practical Activities',
    summary: 'Our educational approach values creativity, practical learning and the development of each child.',
    body: 'Iruoghene Demonstration School is committed to supporting pupils and students through academic learning, moral values, creativity and practical experiences.',
    category: 'Academic',
    eventDate: '2026-11-18',
    coverImageUrl: SCHOOL_IMAGES.secondaryStem,
    published: true,
    createdBy: 'demo',
  },
];
