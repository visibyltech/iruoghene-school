import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, HeartHandshake, ShieldCheck, Users } from 'lucide-react';
import { SCHOOL_LOGO_URL } from '../data/demoContent';
import { useSchool } from '../context/SchoolContext';
import { PageHead } from '../components/PageHead';

const CORE_VALUES = [
  { number: '01', title: 'Academic Excellence', desc: 'We encourage curiosity, consistent effort and a love of learning at every stage.' },
  { number: '02', title: 'Good Character', desc: 'We nurture honesty, respect, responsibility, kindness and self-discipline.' },
  { number: '03', title: 'Faith and Values', desc: 'Our journey is guided by faith, gratitude and the belief expressed in our motto: In God We Grow.' },
  { number: '04', title: 'Creativity and Practical Learning', desc: 'We value discovery, creativity and opportunities for children to develop their abilities.' },
  { number: '05', title: 'Care and Responsibility', desc: 'We aim to provide an environment where every child is encouraged to grow with confidence.' },
];

export function AboutPage() {
  const { settings } = useSchool();

  return (
    <div>
      <PageHead title="About Us" description="Discover the story, vision, mission and educational commitment of Iruoghene Demonstration School in Okpare-Olomu, Delta State." />

      <section className="bg-[#0B3B20] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8">
            <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-3">About Our School · Established September 2015</p>
            <h1 className="font-serif text-[clamp(2.1rem,4vw,3.5rem)] font-semibold leading-[1.1] mb-5">Quality Education, Character and Excellence.</h1>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-3xl">Iruoghene Demonstration School is an educational institution in Okpare-Olomu, Delta State, committed to providing quality education, developing good character and nurturing young minds to become responsible, confident and successful individuals.</p>
          </div>
          <div className="lg:col-span-4 flex justify-start lg:justify-end">
            <div className="bg-white/10 border border-white/20 rounded-2xl p-6 flex items-center gap-4 max-w-md w-full">
              <img src={SCHOOL_LOGO_URL} alt="Iruoghene Demonstration School logo" className="w-20 h-20 rounded-full object-cover bg-white shrink-0" referrerPolicy="no-referrer" />
              <div><p className="text-xs uppercase tracking-widest text-[#A7F3D0]">Our Motto</p><p className="font-serif text-xl sm:text-2xl font-semibold text-white mt-1">{settings.motto}</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D]">Who We Are</p>
            <h2 className="font-serif text-3xl font-semibold text-[#0B3B20]">A place to learn, grow and discover potential.</h2>
            <p className="text-[#33473A] leading-relaxed">From our humble beginnings, we have remained committed to creating an environment where every child is given the opportunity to learn, grow, discover their abilities and achieve their full potential.</p>
            <p className="text-[#33473A] leading-relaxed">Our educational approach combines academic excellence, moral values, discipline, creativity and practical learning to prepare our pupils and students for the challenges and opportunities of the future.</p>
          </div>
          <aside className="lg:col-span-5 bg-[#EFF5F0] border border-[#D4E2D8] rounded-2xl p-7">
            <p className="text-xs uppercase tracking-widest text-[#15803D] font-semibold mb-4">School at a Glance</p>
            <dl className="space-y-4 text-sm">
              <div><dt className="text-[#5C7163]">Established</dt><dd className="font-semibold text-[#0B3B20]">September 2015</dd></div>
              <div><dt className="text-[#5C7163]">Location</dt><dd className="font-semibold text-[#0B3B20] leading-relaxed">Okpare-Olomu, Delta State, Nigeria</dd></div>
              <div><dt className="text-[#5C7163]">Educational levels</dt><dd className="font-semibold text-[#0B3B20]">Pre-Nursery to Senior Secondary</dd></div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="bg-[#EFF5F0] border-y border-[#D4E2D8] py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-9"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">Our History</p><h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B3B20]">A Journey of Faith, Determination and Growth</h2><p className="text-[#52665A] mt-3 leading-relaxed">From fewer than 50 pupils to a permanent school site, our story is one of perseverance, sacrifice, hope and God's grace.</p></div>
          <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-9 space-y-6 text-[#33473A] leading-relaxed">
            <p>Iruoghene Demonstration School commenced operations in September 2015 with Nursery and Primary sections and an initial population of fewer than 50 pupils. Our first location was at Ogiigba Farm, where we began with a strong desire to make quality education accessible to children in our community.</p>
            <p>The journey was not without challenges. The roof of the hall we occupied at Ogiigba Farm began leaking badly. Although we wanted to renovate the building, financial constraints made it impossible at the time.</p>
            <p>We consequently relocated to the late Pa Ohimor's residence, close to the secondary school in Okpare town. The owner graciously accommodated the school for one year and six months, after which he intended to develop the property and return to Okpare.</p>
            <p>Before that period expired, the need to secure a more permanent location became urgent. At this critical point, the founder's mother suggested that the family compound, not far from the Ohimor residence, could provide a solution. Her contribution to the survival and growth of the school cannot be overstated. She provided financial assistance and helped mobilise workmen who constructed a temporary school structure on the family property.</p>
            <p>The temporary structure was established with limited resources and allowed the school to continue operating, but it presented challenges for teachers and pupils. Heat from the sun made teaching and learning uncomfortable, while heavy rainfall sometimes forced classes to close because of the condition of the roof.</p>
            <p>Rather than surrender to these challenges, the school remained determined to improve the learning environment. The temporary structure was subsequently renovated into a more befitting facility while work continued towards a permanent solution.</p>
            <p>Through perseverance, sacrifice and God's grace, the school eventually acquired a permanent parcel of land, where Iruoghene Demonstration School stands today.</p>
            <p>Looking back, we are grateful for how far the school has come. What started with fewer than 50 pupils and limited facilities has continued to grow through determination, commitment and an unwavering belief in the importance of education.</p>
            <p className="font-semibold text-[#0B3B20]">Iruoghene Demonstration School is more than a school; it is a testimony of perseverance, hope and the belief that every great achievement begins with a small step.</p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          <div className="bg-white border border-[#D4E2D8] rounded-2xl p-8"><Compass className="w-7 h-7 text-[#15803D] mb-4" /><h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-3">Our Vision</h2><p className="text-[#33473A] leading-relaxed">To become a leading educational institution recognized for academic excellence, character development, innovation and the nurturing of responsible future leaders.</p></div>
          <div className="bg-white border border-[#D4E2D8] rounded-2xl p-8"><BookOpen className="w-7 h-7 text-[#15803D] mb-4" /><h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-3">Our Mission</h2><p className="text-[#33473A] leading-relaxed">To provide quality, affordable and holistic education in a conducive learning environment that promotes academic excellence, moral discipline, creativity, practical skills and the overall development of every child.</p></div>
        </div>
      </section>

      <section className="bg-[#EFF5F0] border-y border-[#D4E2D8] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-9"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#15803D] mb-2">What Guides Us</p><h2 className="font-serif text-3xl font-semibold text-[#0B3B20]">Character at the Heart of Learning</h2></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{CORE_VALUES.map((value) => <article key={value.number} className="bg-white border border-[#D4E2D8] rounded-xl p-6"><span className="font-mono text-xs font-semibold text-[#15803D]">{value.number}</span><h3 className="font-serif text-xl font-semibold text-[#0B3B20] mt-2 mb-2">{value.title}</h3><p className="text-sm text-[#52665A] leading-relaxed">{value.desc}</p></article>)}</div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-[#0B3B20] text-white rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div><p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-2">Give Your Child a Strong Start</p><h2 className="font-serif text-2xl sm:text-3xl font-semibold">Give Your Child the Foundation for a Brighter Future.</h2><p className="text-white/80 mt-3">We welcome enquiries from parents and guardians.</p></div>
          <div className="flex flex-wrap gap-3 shrink-0"><Link to="/academics" className="px-5 py-3 rounded-lg border border-white/30 text-white text-sm font-semibold hover:bg-white/10">Explore Academics</Link><Link to="/admissions" className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534]"><span>Admissions</span><ArrowRight className="w-4 h-4" /></Link></div>
        </div>
      </section>
    </div>
  );
}
