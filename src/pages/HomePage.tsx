import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Compass, GraduationCap, ShieldCheck } from 'lucide-react';
import { SCHOOL_IMAGES, SCHOOL_LOGO_URL } from '../data/demoContent';
import { useSchool } from '../context/SchoolContext';
import { PageHead } from '../components/PageHead';
import { SafeImage } from '../components/SafeImage';

export function HomePage() {
  const { settings, galleryPhotos, newsArticles } = useSchool();
  const featuredPhotos = galleryPhotos.slice(0, 4);
  const featuredNews = newsArticles.slice(0, 3);

  return (
    <div>
      <PageHead
        title="Home"
        description={`${settings.schoolName} (${settings.motto}) — Nurturing Nursery, Primary, and Secondary excellence in Nigeria.`}
      />

      {/* Hero Section */}
      <section className="bg-[#0B3B20] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-4">
                <span>Nursery</span>
                <span aria-hidden="true">&middot;</span>
                <span>Primary</span>
                <span aria-hidden="true">&middot;</span>
                <span>Secondary</span>
              </div>

              <h1 className="font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-white max-w-xl mb-5">
                Academic Excellence Rooted in Faith and Discipline.
              </h1>

              <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-xl mb-8">
                Guided by our motto <strong className="text-white font-semibold">&ldquo;{settings.motto}&rdquo;</strong>, {settings.schoolName} delivers a holistic Nigerian education that builds strong intellectual foundations, moral integrity, and lifelong curiosity.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/admissions"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#16A34A] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Apply for Admission</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/admissions?tab=status"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Check Application Status</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-white/15 bg-[#062815]">
                <SafeImage
                  src={SCHOOL_IMAGES.heroCampus}
                  alt="Students in green and white school uniforms walking across the campus courtyard at Irugene Demonstration School"
                  className="w-full h-full object-cover"
                  objectPosition="center 25%"
                  fallbackTitle={settings.schoolName}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#062815]/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 text-white">
                  <div className="flex items-center gap-3">
                    <img
                      src={SCHOOL_LOGO_URL}
                      alt={`${settings.schoolName} official crest`}
                      className="w-11 h-11 rounded-full object-cover bg-white border border-white/30 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="font-serif text-sm font-semibold leading-snug">
                        {settings.schoolName}
                      </p>
                      <p className="text-xs text-[#A7F3D0] tracking-wider uppercase">
                        {settings.motto}
                      </p>
                    </div>
                  </div>
                  <span className="hidden sm:inline text-xs font-mono tabular-nums text-white/85">
                    Session {settings.academicSession}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Key Pillars Strip */}
        <div className="border-t border-white/15 bg-[#082E18]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="border-r border-white/10 pr-4 last:border-r-0">
                <div className="text-xs uppercase tracking-widest text-[#A7F3D0] mb-1">
                  Early Years
                </div>
                <div className="font-serif text-lg font-semibold text-white">
                  Creche &amp; Nursery
                </div>
                <p className="text-xs text-white/75 mt-1">Ages 2–5 · Montessori &amp; Phonics</p>
              </div>
              <div className="lg:border-r border-white/10 pr-4">
                <div className="text-xs uppercase tracking-widest text-[#A7F3D0] mb-1">
                  Foundation
                </div>
                <div className="font-serif text-lg font-semibold text-white">
                  Primary 1 to 6
                </div>
                <p className="text-xs text-white/75 mt-1">Ages 6–11 · Literacy, STEM &amp; Character</p>
              </div>
              <div className="border-r border-white/10 pr-4">
                <div className="text-xs uppercase tracking-widest text-[#A7F3D0] mb-1">
                  College
                </div>
                <div className="font-serif text-lg font-semibold text-white">
                  JSS 1–3 &amp; SSS 1–3
                </div>
                <p className="text-xs text-white/75 mt-1">BECE, WAEC &amp; NECO Readiness</p>
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-[#A7F3D0] mb-1">
                  Online Application
                </div>
                <div className="font-mono text-lg font-semibold text-white tabular-nums">
                  &#8358;{settings.admissionFeeNgn.toLocaleString('en-NG')} Form Fee
                </div>
                <p className="text-xs text-white/75 mt-1">Instant Reference &amp; Status Tracking</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Educational Sections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-b border-[#D4E2D8] pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">
              Academic Pathways
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B3B20]">
              A Seamless Learning Journey
            </h2>
          </div>
          <Link
            to="/academics"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:text-[#0B3B20] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Explore Full Curriculum</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {[
            {
              title: 'Nursery School',
              meta: 'Creche · Nursery 1–2 · Kindergarten',
              image: SCHOOL_IMAGES.nurseryClassroom,
              alt: 'Nigerian nursery pupils learning with wooden Montessori blocks alongside their teacher',
              summary:
                'A warm, secure early-childhood sanctuary emphasizing jolly phonics, hands-on numeracy, social kindness, and joyful discovery.',
              to: '/nursery',
              applySection: 'Nursery School',
            },
            {
              title: 'Primary School',
              meta: 'Primary 1 – Primary 6 · Basic Education',
              image: SCHOOL_IMAGES.primaryScience,
              alt: 'Primary school pupils examining plant specimens through a microscope with their teacher',
              summary:
                'Structured mastery in English language, mathematics, basic science, ICT, and Christian moral formation preparing learners for secondary success.',
              to: '/primary',
              applySection: 'Primary School',
            },
            {
              title: 'Secondary School',
              meta: 'Junior (JSS 1–3) & Senior (SSS 1–3)',
              image: SCHOOL_IMAGES.secondaryStem,
              alt: 'Senior secondary students conducting chemistry titration and electronics experiments in laboratory',
              summary:
                'Rigorous laboratory sciences, humanities, commerce, and leadership mentoring engineered for distinction in BECE, WAEC, NECO, and JAMB.',
              to: '/secondary',
              applySection: 'Secondary School',
            },
          ].map((section) => (
            <article
              key={section.title}
              className="bg-white border border-[#D4E2D8] rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EFF5F0]">
                <SafeImage
                  src={section.image}
                  alt={section.alt}
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                  objectPosition="center 20%"
                  fallbackTitle={section.title}
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-xs text-[#5C7163] font-medium mb-2">{section.meta}</p>
                <h3 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-3">
                  {section.title}
                </h3>
                <p className="text-sm text-[#33473A] leading-relaxed mb-6 flex-1">
                  {section.summary}
                </p>
                <div className="pt-4 border-t border-[#E5EFE8] flex items-center justify-between gap-4">
                  <Link
                    to={section.to}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3B20] hover:text-[#15803D] transition-colors"
                  >
                    <span>Explore Section</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/admissions?section=${encodeURIComponent(section.applySection)}`}
                    className="text-xs font-semibold text-[#15803D] hover:underline"
                  >
                    Apply Here
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Vision, Mission & Values */}
      <section className="bg-[#EFF5F0] border-y border-[#D4E2D8] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">
                Our Guiding Ethos
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B3B20] mb-4">
                In God We Grow
              </h2>
              <p className="text-base text-[#33473A] leading-relaxed mb-6">
                Every classroom lesson, morning assembly, science practical, and sporting fixture at {settings.schoolName} is anchored in reverence for God, respect for diligence, and care for every child&apos;s unique gifts.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B3B20] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors"
              >
                <span>Read Our Heritage &amp; Mission</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-[#D4E2D8] rounded-xl p-6">
                <Compass className="w-5 h-5 text-[#15803D] mb-3" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold text-[#0B3B20] mb-2">
                  Our Vision
                </h3>
                <p className="text-sm text-[#33473A] leading-relaxed">
                  To raise intellectually sound, morally upright, and God-fearing young men and women equipped to lead with integrity in Nigeria and the wider world.
                </p>
              </div>

              <div className="bg-white border border-[#D4E2D8] rounded-xl p-6">
                <BookOpen className="w-5 h-5 text-[#15803D] mb-3" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold text-[#0B3B20] mb-2">
                  Our Mission
                </h3>
                <p className="text-sm text-[#33473A] leading-relaxed">
                  To deliver engaging, well-supervised Nursery, Primary, and Secondary instruction in a disciplined, nurturing campus environment with dedicated educators.
                </p>
              </div>

              <div className="bg-white border border-[#D4E2D8] rounded-xl p-6">
                <ShieldCheck className="w-5 h-5 text-[#15803D] mb-3" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold text-[#0B3B20] mb-2">
                  Christian Character &amp; Discipline
                </h3>
                <p className="text-sm text-[#33473A] leading-relaxed">
                  Honesty, courtesy, personal responsibility, and service to community are cultivated alongside academic achievement every day.
                </p>
              </div>

              <div className="bg-white border border-[#D4E2D8] rounded-xl p-6">
                <GraduationCap className="w-5 h-5 text-[#15803D] mb-3" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold text-[#0B3B20] mb-2">
                  Practical Teaching Approach
                </h3>
                <p className="text-sm text-[#33473A] leading-relaxed">
                  Small-group attention, hands-on laboratories, continuous assessment feedback, and close parent-teacher partnership ensure no pupil is left behind.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* School Gallery Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">
              Campus Life
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B3B20]">
              Moments Across Our School
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:text-[#0B3B20] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Full Photo Gallery</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredPhotos.map((photo) => (
            <Link
              key={photo.id}
              to={`/gallery?category=${encodeURIComponent(photo.category)}`}
              className="group bg-white border border-[#D4E2D8] rounded-xl overflow-hidden flex flex-col hover:border-[#15803D] transition-colors"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EFF5F0]">
                <SafeImage
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  objectPosition="center 20%"
                  fallbackTitle={photo.title}
                />
              </div>
              <div className="p-4">
                <div className="text-xs text-[#5C7163] mb-1">
                  <span>{photo.category}</span>
                  <span aria-hidden="true"> &middot; </span>
                  <span className="tabular-nums">{photo.eventDate}</span>
                </div>
                <h3 className="font-serif text-base font-semibold text-[#0B3B20] line-clamp-2 group-hover:text-[#15803D] transition-colors">
                  {photo.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest News & Events */}
      <section className="bg-white border-t border-[#D4E2D8] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">
                Bulletins &amp; Calendar
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B3B20]">
                News and Upcoming Events
              </h2>
            </div>
            <Link
              to="/news"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:text-[#0B3B20] transition-colors whitespace-nowrap shrink-0"
            >
              <span>All News &amp; Events</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredNews.map((item) => (
              <article
                key={item.id}
                className="border border-[#D4E2D8] rounded-xl overflow-hidden bg-[#F8FAF8] flex flex-col"
              >
                {item.coverImageUrl && (
                  <div className="aspect-[16/10] overflow-hidden bg-[#EFF5F0]">
                    <SafeImage
                      src={item.coverImageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      objectPosition="center 25%"
                      fallbackTitle={item.title}
                    />
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#5C7163] mb-2">
                    <span>{item.category}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.eventDate}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#0B3B20] mb-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#33473A] leading-relaxed mb-5 flex-1">
                    {item.summary}
                  </p>
                  <Link
                    to={`/news?article=${encodeURIComponent(item.id)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#0B3B20]"
                  >
                    <span>Read Full Notice</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Admissions Callout */}
      <section className="bg-[#0F4626] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-2">
              {settings.academicSession} Admissions
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold mb-3">
              Begin Your Child&apos;s Journey at {settings.schoolName}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Submit an online application for Nursery, Primary, or Secondary school, upload required documents, receive an instant Reference Number, and track progress online. Application fee is{' '}
              <span className="font-mono font-semibold tabular-nums">
                &#8358;{settings.admissionFeeNgn.toLocaleString('en-NG')}
              </span>
              .
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/admissions"
              className="px-6 py-3 rounded-lg bg-white text-[#0B3B20] text-sm font-semibold hover:bg-[#EFF5F0] transition-colors whitespace-nowrap"
            >
              Start Online Application
            </Link>
            <Link
              to="/contact"
              className="px-5 py-3 rounded-lg border border-white/30 text-white text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Contact Admissions Office
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
