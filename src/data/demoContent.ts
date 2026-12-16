import type { GalleryPhoto, NewsArticle, SchoolSettings } from '../types/school';

export const SCHOOL_LOGO_URL = '/assets/aistudio/IMG-20261215-WA0012_c7a9d593.jpg';

// Original photographs supplied by Iruoghene Demonstration School.
export const SCHOOL_IMAGES = {
  heroCampus: '/images/iruoghene/school-community.jpg',
  nurseryClassroom: '/images/iruoghene/award-ceremony-1.jpg',
  primaryScience: '/images/iruoghene/pupils-sports-ground.jpg',
  secondaryStem: '/images/iruoghene/young-champion-yellow.jpg',
  culturalDay: '/images/iruoghene/champion-white-1.jpg',
  interhouseSports: '/images/iruoghene/champion-white-2.jpg',
  demoArtsCrafts: '/images/iruoghene/award-ceremony-girl.jpg',
  demoExcursions: '/images/iruoghene/award-ceremony-boy.jpg',
  demoGraduation: '/images/iruoghene/award-ceremony-yellow.jpg',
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
  { id: 'iruoghene-school-community', title: 'Our School Community', caption: 'Pupils gathered together on campus.', category: 'School Events', imageUrl: SCHOOL_IMAGES.heroCampus, eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
  { id: 'iruoghene-award-ceremony-1', title: 'Celebrating Our Pupils', caption: 'A school award presentation celebrating participation and achievement.', category: 'Exhibitions', imageUrl: SCHOOL_IMAGES.nurseryClassroom, eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
  { id: 'iruoghene-sports-ground', title: 'Pupils at the Sports Fiesta', caption: 'Our pupils taking part in an inter-school sporting event.', category: 'Sports and Games', imageUrl: SCHOOL_IMAGES.primaryScience, eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
  { id: 'iruoghene-yellow-champion', title: 'A Proud Sporting Achievement', caption: 'A young athlete proudly displays his medal.', category: 'Sports and Games', imageUrl: SCHOOL_IMAGES.secondaryStem, eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
  { id: 'iruoghene-white-champion-1', title: 'Celebrating Sporting Excellence', caption: 'A pupil recognised for sporting achievement.', category: 'Sports and Games', imageUrl: SCHOOL_IMAGES.culturalDay, eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
  { id: 'iruoghene-white-champion-2', title: 'Pupil Achievement', caption: 'A proud moment at the school sports event.', category: 'Sports and Games', imageUrl: SCHOOL_IMAGES.interhouseSports, eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
  { id: 'iruoghene-award-girl', title: 'Recognising Young Talent', caption: 'A pupil receives recognition during a school ceremony.', category: 'School Events', imageUrl: SCHOOL_IMAGES.demoArtsCrafts, eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
  { id: 'iruoghene-award-boy', title: 'A Moment to Remember', caption: 'A pupil is celebrated during an award presentation.', category: 'School Events', imageUrl: SCHOOL_IMAGES.demoExcursions, eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
  { id: 'iruoghene-award-yellow', title: 'Proud of Our Pupils', caption: 'Celebrating effort and participation.', category: 'Sports and Games', imageUrl: SCHOOL_IMAGES.demoGraduation, eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
  { id: 'iruoghene-graduation-award', title: 'Graduation and Recognition', caption: 'A student celebrates an important academic milestone.', category: 'Graduation Ceremonies', imageUrl: '/images/iruoghene/graduation-recognition.jpg', eventDate: '2026-12-16', isDemo: false, createdBy: 'school' },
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
