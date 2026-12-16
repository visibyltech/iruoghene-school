import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { PageHead } from '../components/PageHead';
import { SafeImage } from '../components/SafeImage';
import { NEWS_CATEGORIES, type NewsArticle } from '../types/school';

export function NewsPage() {
  const { settings, newsArticles, newsLoading } = useSchool();
  const [searchParams, setSearchParams] = useSearchParams();
  const articleParam = searchParams.get('article');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  useEffect(() => {
    if (articleParam) {
      const found = newsArticles.find((a) => a.id === articleParam) || null;
      setSelectedArticle(found);
    } else {
      setSelectedArticle(null);
    }
  }, [articleParam, newsArticles]);

  const filtered =
    categoryFilter === 'All'
      ? newsArticles
      : newsArticles.filter((a) => a.category === categoryFilter);

  function openArticle(article: NewsArticle) {
    const next = new URLSearchParams(searchParams);
    next.set('article', article.id);
    setSearchParams(next);
  }

  function closeArticle() {
    const next = new URLSearchParams(searchParams);
    next.delete('article');
    setSearchParams(next);
  }

  return (
    <div>
      <PageHead
        title="News and Events"
        description={`Official school announcements, term dates, academic highlights, and upcoming events from ${settings.schoolName}.`}
      />

      <section className="bg-[#0B3B20] text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-2">
            School Bulletin
          </p>
          <h1 className="font-serif text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1]">
            News and Upcoming Events
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-3 max-w-2xl">
            Stay informed on term schedules, admissions updates, academic milestones, and celebrations across our school community.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {selectedArticle ? (
          <article className="max-w-3xl mx-auto bg-white border border-[#D4E2D8] rounded-2xl overflow-hidden">
            {selectedArticle.coverImageUrl && (
              <div className="aspect-[16/9] bg-[#EFF5F0]">
                <SafeImage
                  src={selectedArticle.coverImageUrl}
                  alt={selectedArticle.title}
                  className="w-full h-full object-cover"
                  objectPosition="center 25%"
                />
              </div>
            )}
            <div className="p-6 sm:p-10">
              <button
                type="button"
                onClick={closeArticle}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#0B3B20] mb-6 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to All News &amp; Events</span>
              </button>

              <div className="flex items-center gap-2 text-xs text-[#5C7163] mb-3">
                <span>{selectedArticle.category}</span>
                <span aria-hidden="true">&middot;</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  {selectedArticle.eventDate}
                </span>
              </div>

              <h2 className="font-serif text-3xl font-semibold text-[#0B3B20] mb-4 leading-snug">
                {selectedArticle.title}
              </h2>

              <div className="space-y-4 text-[#33473A] leading-relaxed whitespace-pre-line">
                {selectedArticle.body}
              </div>
            </div>
          </article>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 mb-8">
              <button
                type="button"
                onClick={() => setCategoryFilter('All')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  categoryFilter === 'All'
                    ? 'bg-[#0B3B20] text-white'
                    : 'bg-white border border-[#D4E2D8] text-[#33473A] hover:bg-[#EFF5F0]'
                }`}
              >
                All Updates
              </button>
              {NEWS_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    categoryFilter === cat
                      ? 'bg-[#0B3B20] text-white'
                      : 'bg-white border border-[#D4E2D8] text-[#33473A] hover:bg-[#EFF5F0]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {newsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-80 rounded-2xl bg-[#EFF5F0] animate-pulse border border-[#D4E2D8]"
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white border border-[#D4E2D8] rounded-2xl p-12 text-center">
                <p className="font-serif text-xl font-semibold text-[#0B3B20] mb-2">
                  No updates in this category yet
                </p>
                <p className="text-sm text-[#5C7163]">
                  Select another category or check back soon for new school announcements.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filtered.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-[#D4E2D8] rounded-2xl overflow-hidden flex flex-col"
                  >
                    {item.coverImageUrl && (
                      <div className="aspect-[16/10] bg-[#EFF5F0]">
                        <SafeImage
                          src={item.coverImageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          objectPosition="center 25%"
                        />
                      </div>
                    )}
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-xs text-[#5C7163] mb-2">
                        <span>{item.category}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span className="tabular-nums">{item.eventDate}</span>
                      </div>
                      <h2 className="font-serif text-xl font-semibold text-[#0B3B20] mb-2 leading-snug">
                        {item.title}
                      </h2>
                      <p className="text-sm text-[#33473A] leading-relaxed mb-5 flex-1">
                        {item.summary}
                      </p>
                      <button
                        type="button"
                        onClick={() => openArticle(item)}
                        className="text-left text-sm font-semibold text-[#15803D] hover:text-[#0B3B20] cursor-pointer"
                      >
                        Read Full Announcement &rarr;
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
