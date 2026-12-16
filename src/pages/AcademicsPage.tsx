import { Link } from 'react-router-dom';
import { ArrowRight, Beaker, BookOpen, Cpu, Globe, Trophy } from 'lucide-react';
import { SCHOOL_IMAGES } from '../data/demoContent';
import { useSchool } from '../context/SchoolContext';
import { PageHead } from '../components/PageHead';
import { SafeImage } from '../components/SafeImage';

export function AcademicsPage() {
  const { settings } = useSchool();

  return (
    <div>
      <PageHead
        title="Academics"
        description={`Curriculum structure, teaching approach, science & ICT facilities, and extracurricular programs at ${settings.schoolName}.`}
      />

      <section className="bg-[#0B3B20] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-3">
            Academic Excellence
          </p>
          <h1 className="font-serif text-[clamp(2.1rem,3.8vw,3.25rem)] font-semibold leading-[1.1] max-w-3xl mb-5">
            Structured Scholarship from Early Years to Senior Secondary.
          </h1>
          <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
            Our curriculum integrates the Nigerian Educational Research and Development Council (NERDC) framework with practical STEM inquiry, fluent communication skills, and Christian ethical formation.
          </p>
        </div>
      </section>

      {/* Curriculum Breakdown */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-white border border-[#D4E2D8] rounded-2xl p-7 flex flex-col">
            <p className="font-mono text-xs text-[#15803D] font-semibold mb-2">STAGE 01</p>
            <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-3">
              Nursery Foundation
            </h2>
            <p className="text-sm text-[#33473A] leading-relaxed mb-5 flex-1">
              Play-based Montessori literacy, Jolly Phonics, concrete number sense, fine-motor art, and gentle social routines for ages 18 months to 5 years.
            </p>
            <Link
              to="/nursery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#0B3B20]"
            >
              <span>Nursery Curriculum</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="bg-white border border-[#D4E2D8] rounded-2xl p-7 flex flex-col">
            <p className="font-mono text-xs text-[#15803D] font-semibold mb-2">STAGE 02</p>
            <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-3">
              Primary Basic 1–6
            </h2>
            <p className="text-sm text-[#33473A] leading-relaxed mb-5 flex-1">
              Core mastery in English, Mathematics, Verbal &amp; Quantitative Reasoning, Basic Science, ICT, and Christian Studies leading to Common Entrance readiness.
            </p>
            <Link
              to="/primary"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#0B3B20]"
            >
              <span>Primary Curriculum</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="bg-white border border-[#D4E2D8] rounded-2xl p-7 flex flex-col">
            <p className="font-mono text-xs text-[#15803D] font-semibold mb-2">STAGE 03</p>
            <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-3">
              Junior &amp; Senior Secondary
            </h2>
            <p className="text-sm text-[#33473A] leading-relaxed mb-5 flex-1">
              Broad JSS exploratory subjects followed by Senior Secondary Science, Humanities, and Commercial tracks preparing students for BECE, WAEC, NECO, and JAMB.
            </p>
            <Link
              to="/secondary"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#0B3B20]"
            >
              <span>Secondary Curriculum</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Facilities & Practical Learning */}
      <section className="bg-[#EFF5F0] border-y border-[#D4E2D8] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">
                Learning Infrastructure
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#0B3B20] mb-6">
                Dedicated Campus Facilities
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="bg-white border border-[#D4E2D8] rounded-xl p-5">
                  <Beaker className="w-5 h-5 text-[#15803D] mb-2.5" aria-hidden="true" />
                  <h3 className="font-serif text-lg font-semibold text-[#0B3B20] mb-1">
                    Science Laboratories
                  </h3>
                  <p className="text-xs text-[#33473A] leading-relaxed">
                    Equipped Physics, Chemistry, and Biology benches for weekly hands-on practicals.
                  </p>
                </div>
                <div className="bg-white border border-[#D4E2D8] rounded-xl p-5">
                  <Cpu className="w-5 h-5 text-[#15803D] mb-2.5" aria-hidden="true" />
                  <h3 className="font-serif text-lg font-semibold text-[#0B3B20] mb-1">
                    ICT &amp; CBT Suite
                  </h3>
                  <p className="text-xs text-[#33473A] leading-relaxed">
                    Digital literacy, word processing, introductory coding, and UTME CBT practice.
                  </p>
                </div>
                <div className="bg-white border border-[#D4E2D8] rounded-xl p-5">
                  <BookOpen className="w-5 h-5 text-[#15803D] mb-2.5" aria-hidden="true" />
                  <h3 className="font-serif text-lg font-semibold text-[#0B3B20] mb-1">
                    Reading Library
                  </h3>
                  <p className="text-xs text-[#33473A] leading-relaxed">
                    Curated fiction, reference atlases, Nigerian literature, and exam study texts.
                  </p>
                </div>
                <div className="bg-white border border-[#D4E2D8] rounded-xl p-5">
                  <Trophy className="w-5 h-5 text-[#15803D] mb-2.5" aria-hidden="true" />
                  <h3 className="font-serif text-lg font-semibold text-[#0B3B20] mb-1">
                    Sports &amp; Assembly Grounds
                  </h3>
                  <p className="text-xs text-[#33473A] leading-relaxed">
                    Maintained grass track field, football pitch, and shaded courtyard for assemblies.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4E2D8]">
                <SafeImage
                  src={SCHOOL_IMAGES.secondaryStem}
                  alt="Students conducting practical experiments in the science laboratory"
                  className="w-full h-full object-cover"
                  objectPosition="center 20%"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Extracurricular Activities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4E2D8]">
            <SafeImage
              src={SCHOOL_IMAGES.interhouseSports}
              alt="Students competing in inter-house athletics championships"
              className="w-full h-full object-cover"
              objectPosition="center 20%"
            />
          </div>
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>Beyond the Classroom</span>
            </div>
            <h2 className="font-serif text-3xl font-semibold text-[#0B3B20] mb-4">
              Co-Curricular Clubs, Culture &amp; Sports
            </h2>
            <p className="text-[#33473A] leading-relaxed mb-6">
              Education extends beyond textbooks. Every Wednesday and Friday afternoon, students participate in supervised clubs, inter-house sports training, cultural arts, and Christian fellowship designed to develop teamwork and leadership.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#33473A]">
              <div className="border border-[#D4E2D8] rounded-xl p-4 bg-white">
                <strong className="text-[#0B3B20] block mb-1">Academic Societies</strong>
                JETS Club, Literary &amp; Debating, Mathematics Olympiad, Press Club.
              </div>
              <div className="border border-[#D4E2D8] rounded-xl p-4 bg-white">
                <strong className="text-[#0B3B20] block mb-1">Creative &amp; Faith Life</strong>
                School Choir, Cultural Dance Troupe, Fine Arts Studio, Scripture Union.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
