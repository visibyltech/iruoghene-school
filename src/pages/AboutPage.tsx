import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, ShieldCheck, Users } from 'lucide-react';
import { SCHOOL_IMAGES, SCHOOL_LOGO_URL } from '../data/demoContent';
import { useSchool } from '../context/SchoolContext';
import { PageHead } from '../components/PageHead';
import { SafeImage } from '../components/SafeImage';

const CORE_VALUES = [
  {
    number: '01',
    title: 'Godliness & Christian Integrity',
    desc: 'Rooted in our motto "In God We Grow," we teach reverence for God, truthfulness, humility, and compassionate service.',
  },
  {
    number: '02',
    title: 'Academic Rigor & Curiosity',
    desc: 'Structured instruction, practical laboratory discovery, and consistent reading habits prepare pupils for national and global standards.',
  },
  {
    number: '03',
    title: 'Order, Punctuality & Discipline',
    desc: 'Clear expectations for conduct, smart uniform presentation, and personal accountability cultivate self-disciplined learners.',
  },
  {
    number: '04',
    title: 'Holistic Child Nurturing',
    desc: 'Every child is known by name. Teachers partner closely with parents to support academic, emotional, and creative growth.',
  },
  {
    number: '05',
    title: 'Cultural Pride & Civic Responsibility',
    desc: 'Pupils celebrate Nigerian heritage while developing respect for community leadership, environmental stewardship, and teamwork.',
  },
];

export function AboutPage() {
  const { settings } = useSchool();

  return (
    <div>
      <PageHead
        title="About Us"
        description={`Learn about the vision, mission, core Christian values, facilities, and educational heritage of ${settings.schoolName}.`}
      />

      {/* Editorial Header */}
      <section className="bg-[#0B3B20] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-3">
              About Our Institution
            </p>
            <h1 className="font-serif text-[clamp(2.1rem,3.8vw,3.25rem)] font-semibold leading-[1.1] mb-5">
              Raising Scholars of Knowledge, Faith, and Character.
            </h1>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
              {settings.schoolName} is a Nigerian Nursery, Primary, and Secondary demonstration school dedicated to high academic standards, orderly Christian upbringing, and practical learning.
            </p>
          </div>
          <div className="lg:col-span-5 flex justify-start lg:justify-end">
            <div className="bg-white/10 border border-white/20 rounded-2xl p-6 flex items-center gap-5 max-w-md w-full">
              <img
                src={SCHOOL_LOGO_URL}
                alt={`${settings.schoolName} crest`}
                className="w-20 h-20 rounded-full object-cover bg-white shrink-0"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="text-xs uppercase tracking-widest text-[#A7F3D0]">School Motto</p>
                <p className="font-serif text-2xl font-semibold text-white mt-1">
                  {settings.motto}
                </p>
                <p className="text-xs text-white/75 mt-1">
                  Nursery · Primary · Secondary
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-[#D4E2D8] rounded-2xl p-8">
            <Compass className="w-6 h-6 text-[#15803D] mb-4" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-3">
              Our Vision
            </h2>
            <p className="text-[#33473A] leading-relaxed">
              To be a trusted Nigerian demonstration school recognized for raising confident, disciplined, and God-fearing graduates who excel in secondary and tertiary scholarship and contribute meaningfully to society.
            </p>
          </div>

          <div className="bg-white border border-[#D4E2D8] rounded-2xl p-8">
            <BookOpen className="w-6 h-6 text-[#15803D] mb-4" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-3">
              Our Mission
            </h2>
            <p className="text-[#33473A] leading-relaxed">
              To nurture every pupil across Nursery, Primary, and Secondary stages through attentive teaching, modern learning facilities, sound Christian values, and active partnership with parents and guardians.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section id="values" className="bg-[#EFF5F0] border-y border-[#D4E2D8] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">
              Core Values
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#0B3B20]">
              Principles That Shape Daily Life
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CORE_VALUES.map((val) => (
              <div
                key={val.number}
                className="bg-white border border-[#D4E2D8] rounded-xl p-6"
              >
                <div className="font-mono text-xs font-semibold text-[#15803D] mb-2">
                  {val.number}
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#0B3B20] mb-2">
                  {val.title}
                </h3>
                <p className="text-sm text-[#33473A] leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Teaching Approach, Facilities & Extracurriculars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4E2D8]">
            <SafeImage
              src={SCHOOL_IMAGES.primaryScience}
              alt="Teacher guiding primary school pupils during a science practical"
              className="w-full h-full object-cover"
              objectPosition="center 20%"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D]">
              Pedagogy &amp; Safeguarding
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#0B3B20]">
              Teaching Approach &amp; Student Welfare
            </h2>
            <p className="text-[#33473A] leading-relaxed">
              We combine structured whole-class instruction with interactive demonstrations, inquiry projects, and timely formative feedback. Each classroom maintains manageable teacher-to-pupil ratios so quiet learners receive encouragement and advanced learners are stretched.
            </p>
            <ul className="space-y-2.5 text-sm text-[#33473A] pt-2">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#15803D] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Gated, supervised school campus with strict visitor sign-in and pupil pick-up verification.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Users className="w-4 h-4 text-[#15803D] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Termly PTA consultations and continuous open-door communication with class teachers.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="bg-white border border-[#D4E2D8] rounded-2xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-2">
              Explore Our Facilities &amp; Extracurriculars
            </h3>
            <p className="text-sm text-[#33473A] max-w-2xl">
              Discover our Nursery, Primary, and Secondary curricula, science laboratories, ICT suite, and co-curricular clubs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/academics"
              className="px-5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] transition-colors"
            >
              View Academics
            </Link>
            <Link
              to="/admissions"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#0B3B20] transition-colors"
            >
              <span>Apply Online</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
