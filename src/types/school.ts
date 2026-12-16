export type SchoolSection = 'Nursery School' | 'Primary School' | 'Secondary School';

export const SCHOOL_SECTIONS: SchoolSection[] = [
  'Nursery School',
  'Primary School',
  'Secondary School',
];

export const GALLERY_CATEGORIES = [
  'Arts and Crafts',
  'Exhibitions',
  'Excursions',
  'Cultural Activities',
  'Sports and Games',
  'Classroom Activities',
  'Graduation Ceremonies',
  'School Events',
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export const NEWS_CATEGORIES = [
  'Announcement',
  'Academic',
  'Event',
  'Sports',
  'Admissions',
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid';
export type PaymentMethod = 'none' | 'paystack' | 'bank_transfer';
export type ReviewStatus =
  | 'submitted'
  | 'under_review'
  | 'interview_scheduled'
  | 'admitted'
  | 'waitlisted';

export interface SchoolSettings {
  schoolName: string;
  motto: string;
  address: string;
  phone: string;
  email: string;
  admissionsEmail: string;
  officeHours: string;
  admissionFeeNgn: number;
  academicSession: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  imageUrl: string;
  eventDate: string;
  isDemo: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: NewsCategory;
  eventDate: string;
  coverImageUrl: string;
  published: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdmissionApplication {
  id: string;
  referenceCode: string;
  section: SchoolSection;
  classApplyingFor: string;
  academicSession: string;
  studentFirstName: string;
  studentLastName: string;
  studentMiddleName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female';
  nationality: string;
  stateOfOrigin: string;
  previousSchool: string;
  medicalNotes: string;
  parentName: string;
  parentRelationship: string;
  parentEmail: string;
  parentPhone: string;
  homeAddress: string;
  passportPhotoUrl: string;
  birthCertUrl: string;
  reportCardUrl: string;
  feeAmountNgn: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  paymentReceiptUrl: string;
  reviewStatus: ReviewStatus;
  adminNotes: string;
  applicantUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdmissionStatusRecord {
  referenceCode: string;
  applicationId: string;
  section: SchoolSection;
  classApplyingFor: string;
  academicSession: string;
  studentInitials: string;
  feeAmountNgn: number;
  paymentStatus: PaymentStatus;
  reviewStatus: ReviewStatus;
  statusNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentSubmission {
  id: string;
  referenceCode: string;
  applicationId: string;
  paymentMethod: 'paystack' | 'bank_transfer';
  paymentReference: string;
  amountNgn: number;
  receiptUrl: string;
  payerName: string;
  verificationState: 'pending_verification' | 'verified' | 'rejected';
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'resolved';
  createdAt?: unknown;
}

export const BLUEPRINT_LIMITS = {
  referenceRegex: /^IDS-[0-9]{4}-[A-Z0-9]{5,8}$/,
  schoolNameMax: 120,
  mottoMax: 100,
  addressMax: 300,
  phoneMax: 60,
  emailMax: 120,
  titleMax: 120,
  captionMax: 500,
  newsTitleMax: 160,
  newsSummaryMax: 360,
  newsBodyMax: 5000,
  nameMax: 80,
  parentNameMax: 120,
  medicalMax: 500,
  messageMax: 2000,
  adminNotesMax: 1000,
  statusNoteMax: 300,
} as const;

export const CLASS_OPTIONS_BY_SECTION: Record<SchoolSection, string[]> = {
  'Nursery School': ['Creche / Playgroup', 'Nursery 1', 'Nursery 2', 'Kindergarten (KG)'],
  'Primary School': ['Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6'],
  'Secondary School': ['JSS 1', 'JSS 2', 'JSS 3', 'SSS 1', 'SSS 2'],
};
