import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SCHOOL_IMAGES } from '../data/demoContent';
import { useSchool } from '../context/SchoolContext';
import { PageHead } from '../components/PageHead';
import { SafeImage } from '../components/SafeImage';
import type { SchoolSection } from '../types/school';

interface SectionConfig {
  section: SchoolSection;
  kicker: string;
  headline: string;
  intro: string;
  ageRange: string;
  classes: string[];
  image: string;
  imageAlt: string;
  approachTitle: string;
  approachDesc: string;
  subjects: string[];
  facilities: string[];
  extracurriculars: string[];
}

const SECTION_CONFIGS: Record<'nursery' | 'primary' | 'secondary', SectionConfig> = {
  nursery: {
    section: 'Nursery School',
    kicker: 'Early Childhood Education',
    headline: 'A Gentle, Joyful Start to Lifelong Learning.',
    intro:
      'Our Nursery section provides a safe, stimulating Christian environment where toddlers and pre-schoolers build confidence in speech, early phonics, numeracy, fine-motor coordination, and kindness.',
    ageRange: 'Ages 18 Months – 5 Years',
    classes: ['Creche / Playgroup', 'Nursery 1', 'Nursery 2', 'Kindergarten (KG)'],
    image: SCHOOL_IMAGES.nurseryClassroom,
    imageAlt: 'Nigerian nursery teacher guiding smiling pupils with wooden Montessori learning blocks',
    approachTitle: 'Montessori & Play-Way Discovery',
    approachDesc:
      'Trained early-years educators blend structured Jolly Phonics, tactile Montessori counting frames, Bible stories, rhymes, and supervised outdoor play to prepare every child smoothly for Primary 1.',
    subjects: [
      'Jolly Phonics & Pre-Reading Literacy',
      'Concrete Numeracy & Pattern Recognition',
      'Christian Moral Stories & Songs',
      'Sensorial & Creative Arts / Colouring',
      'Practical Life Skills & Hygiene',
      'Nature Observation & Storytelling',
    ],
    facilities: [
      'Bright, ventilated classrooms with child-sized furniture',
      'Montessori numeracy & phonetic learning corners',
      'Clean rest area and supervised feeding care',
      'Safe outdoor playground with soft turf surfacing',
    ],
    extracurriculars: [
      'Rhyme, Choral & Bible Recitation Circle',
      'Finger Painting, Clay & Paper Crafts',
      'Cultural Dress-Up & Music Movement',
      'Mini Fun-Sports & Balance Games',
    ],
  },
  primary: {
    section: 'Primary School',
    kicker: 'Basic Education (Primary 1 – 6)',
    headline: 'Building Strong Foundations in Literacy, STEM, and Character.',
    intro:
      'Our Primary School consolidates reading fluency, quantitative reasoning, scientific curiosity, digital literacy, and disciplined study habits aligned with the Nigerian NERDC Basic Education curriculum.',
    ageRange: 'Ages 6 – 11 Years',
    classes: ['Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6'],
    image: SCHOOL_IMAGES.primaryScience,
    imageAlt: 'Primary school pupils examining plant specimens under a microscope with their teacher',
    approachTitle: 'Concept Mastery & Guided Inquiry',
    approachDesc:
      'Pupils move beyond rote memorization through weekly comprehension clinics, mental arithmetic drills, hands-on science demonstrations, and Primary 6 National Common Entrance preparation.',
    subjects: [
      'English Language, Grammar & Composition',
      'Mathematics & Quantitative Reasoning',
      'Basic Science & Technology',
      'Computer Studies & Digital Literacy',
      'Christian Religious Studies & Civic Education',
      'Nigerian History, Geography & Social Studies',
      'Vocational Aptitude, Arts & Home Economics',
      'Nigerian Languages & French Introduction',
    ],
    facilities: [
      'Primary Discovery Science & Nature Lab',
      'School Library & Guided Reading Corner',
      'Computer & Keyboarding Practice Room',
      'Sports Field for Football & Athletics',
    ],
    extracurriculars: [
      'Young Scientists & Maths Olympiad Club',
      'Spelling Bee, Reading & Debate Club',
      'School Choir & Cultural Dance Troupe',
      'Inter-House Athletics & Football',
    ],
  },
  secondary: {
    section: 'Secondary School',
    kicker: 'Junior & Senior Secondary (JSS 1 – SSS 3)',
    headline: 'Preparing Disciplined Scholars for WAEC, NECO & University Leadership.',
    intro:
      'Our Secondary School guides adolescents through Junior Secondary (BECE) and Senior Secondary Science, Humanities, and Commercial pathways with rigorous laboratory practicals and moral mentorship.',
    ageRange: 'Ages 11 – 17 Years',
    classes: ['JSS 1', 'JSS 2', 'JSS 3', 'SSS 1', 'SSS 2', 'SSS 3'],
    image: SCHOOL_IMAGES.secondaryStem,
    imageAlt: 'Senior secondary students performing chemistry titration and electronics experiments in laboratory',
    approachTitle: 'Examination Readiness & Practical Scholarship',
    approachDesc:
      'Subject specialists lead practical lab sessions, structured essay workshops, mock CBT examinations, and career guidance to prepare students for distinction in BECE, WAEC/WASSCE, NECO, and JAMB UTME.',
    subjects: [
      'English Language, Literature-in-English & Mathematics',
      'Physics, Chemistry, Biology & Agricultural Science',
      'Further Mathematics, Technical Drawing & ICT',
      'Economics, Financial Accounting & Commerce',
      'Government, History, Geography & Civic Education',
      'Christian Religious Studies & Moral Philosophy',
    ],
    facilities: [
      'Equipped Physics, Chemistry & Biology Laboratories',
      'ICT, Coding & CBT Preparation Centre',
      'Quiet Reference Library & Study Hall',
      'Multi-purpose Assembly Hall & Athletics Track',
    ],
    extracurriculars: [
      'JETS (Junior Engineers, Technicians & Scientists)',
      'Press, Literary & Debating Society',
      'Christian Fellowship, Choir & Drama',
      'Inter-School Sports, Chess & Athletics',
    ],
  },
};

export function SchoolSectionPage({
  sectionKey,
}: {
  sectionKey: 'nursery' | 'primary' | 'secondary';
}) {
  const { settings } = useSchool();
  const cfg = SECTION_CONFIGS[sectionKey];

  return (
    <div>
      <PageHead
        title={cfg.section}
        description={`${cfg.section} at ${settings.schoolName}: ${cfg.classes.join(', ')} — curriculum, teaching approach, and admissions.`}
      />

      {/* Section Hero */}
      <section className="bg-[#0B3B20] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-3">
              {cfg.kicker}
            </p>
            <h1 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] mb-4">
              {cfg.headline}
            </h1>
            <p className="text-base text-white/85 leading-relaxed mb-6">{cfg.intro}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#A7F3D0] mb-8">
              <span>{cfg.ageRange}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{cfg.classes.join(' / ')}</span>
            </div>
            <Link
              to={`/admissions?section=${encodeURIComponent(cfg.section)}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#16A34A] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors"
            >
              <span>Apply for {cfg.section}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 bg-[#062815]">
              <SafeImage
                src={cfg.image}
                alt={cfg.imageAlt}
                className="w-full h-full object-cover"
                objectPosition="center 20%"
                fallbackTitle={cfg.section}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Teaching Approach & Subjects */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">
              Teaching Approach
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#0B3B20] mb-4">
              {cfg.approachTitle}
            </h2>
            <p className="text-[#33473A] leading-relaxed mb-8">{cfg.approachDesc}</p>

            <div className="bg-[#EFF5F0] border border-[#D4E2D8] rounded-xl p-6">
              <h3 className="font-serif text-lg font-semibold text-[#0B3B20] mb-3">
                Classes Offered
              </h3>
              <ul className="space-y-2 text-sm text-[#33473A]">
                {cfg.classes.map((cls) => (
                  <li key={cls} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                    <span>{cls}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white border border-[#D4E2D8] rounded-2xl p-8">
              <h3 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-4">
                Core Curriculum &amp; Subjects
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {cfg.subjects.map((subj) => (
                  <div
                    key={subj}
                    className="flex items-start gap-2.5 text-sm text-[#33473A] py-1.5 border-b border-[#EFF5F0]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{subj}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6">
                <h3 className="font-serif text-xl font-semibold text-[#0B3B20] mb-3">
                  Section Facilities
                </h3>
                <ul className="space-y-2.5 text-sm text-[#33473A]">
                  {cfg.facilities.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D] mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6">
                <h3 className="font-serif text-xl font-semibold text-[#0B3B20] mb-3">
                  Extracurricular Activities
                </h3>
                <ul className="space-y-2.5 text-sm text-[#33473A]">
                  {cfg.extracurriculars.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D] mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
