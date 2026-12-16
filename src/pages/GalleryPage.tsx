import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { PageHead } from '../components/PageHead';
import { SafeImage } from '../components/SafeImage';
import { GALLERY_CATEGORIES, type GalleryCategory, type GalleryPhoto } from '../types/school';

export function GalleryPage() {
  const { settings, galleryPhotos, galleryLoading, usingDemoGallery } = useSchool();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [selectedCategory, setSelectedCategory] = useState<string>(
    GALLERY_CATEGORIES.includes(initialCategory as GalleryCategory)
      ? initialCategory
      : 'All',
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && GALLERY_CATEGORIES.includes(paramCat as GalleryCategory)) {
      setSelectedCategory(paramCat);
    } else if (!paramCat) {
      setSelectedCategory('All');
    }
  }, [searchParams]);

  const filteredPhotos =
    selectedCategory === 'All'
      ? galleryPhotos
      : galleryPhotos.filter((p) => p.category === selectedCategory);

  function selectCategory(category: string) {
    setSelectedCategory(category);
    const next = new URLSearchParams(searchParams);
    if (category === 'All') {
      next.delete('category');
    } else {
      next.set('category', category);
    }
    setSearchParams(next);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length,
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredPhotos.length]);

  const activePhoto: GalleryPhoto | null =
    lightboxIndex !== null && filteredPhotos[lightboxIndex]
      ? filteredPhotos[lightboxIndex]
      : null;

  return (
    <div>
      <PageHead
        title="School Gallery"
        description={`Explore campus photography across arts and crafts, science exhibitions, cultural activities, sports, excursions, and graduation ceremonies at ${settings.schoolName}.`}
      />

      <section className="bg-[#0B3B20] text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-2">
              Visual Archive
            </p>
            <h1 className="font-serif text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1]">
              School Photo Gallery
            </h1>
            <p className="text-sm sm:text-base text-white/85 mt-3 max-w-2xl">
              Moments from classrooms, exhibitions, sports meets, cultural celebrations, and school events across Nursery, Primary, and Secondary.
            </p>
          </div>
          {usingDemoGallery && (
            <p className="text-xs text-[#A7F3D0] max-w-xs">
              Showing demonstration gallery plates. School administrators can upload and replace photographs anytime from the Admin Dashboard.
            </p>
          )}
        </div>
      </section>

      {/* Category Filter Bar */}
      <div className="bg-white border-b border-[#D4E2D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div
            role="tablist"
            aria-label="Gallery categories"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => selectCategory('All')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'All'
                  ? 'bg-[#0B3B20] text-white'
                  : 'bg-[#EFF5F0] text-[#33473A] hover:bg-[#D4E2D8]'
              }`}
            >
              All Categories ({galleryPhotos.length})
            </button>
            {GALLERY_CATEGORIES.map((cat) => {
              const count = galleryPhotos.filter((p) => p.category === cat).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B3B20] text-white'
                      : 'bg-[#EFF5F0] text-[#33473A] hover:bg-[#D4E2D8]'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Photo Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {galleryLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-80 rounded-2xl bg-[#EFF5F0] animate-pulse border border-[#D4E2D8]"
              />
            ))}
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="bg-white border border-[#D4E2D8] rounded-2xl p-12 text-center">
            <h2 className="font-serif text-xl font-semibold text-[#0B3B20] mb-2">
              No Photographs in {selectedCategory} Yet
            </h2>
            <p className="text-sm text-[#5C7163] mb-6">
              Administrators can upload photographs directly to this category from the Admin Dashboard.
            </p>
            <button
              type="button"
              onClick={() => selectCategory('All')}
              className="px-5 py-2.5 rounded-lg bg-[#0B3B20] text-white text-sm font-semibold hover:bg-[#15803D] cursor-pointer"
            >
              View All Categories
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredPhotos.map((photo, index) => (
              <article
                key={photo.id}
                className="bg-white border border-[#D4E2D8] rounded-2xl overflow-hidden flex flex-col group"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="aspect-[4/3] w-full overflow-hidden bg-[#EFF5F0] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <SafeImage
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    objectPosition="center 20%"
                    fallbackTitle={photo.title}
                  />
                </button>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#5C7163] mb-1.5">
                    <span>{photo.category}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      {photo.eventDate}
                    </span>
                    {photo.isDemo && (
                      <>
                        <span aria-hidden="true">&middot;</span>
                        <span>Demo</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-serif text-lg font-semibold text-[#0B3B20] mb-1.5">
                    {photo.title}
                  </h2>
                  <p className="text-sm text-[#33473A] leading-relaxed">{photo.caption}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#0B3B20] text-white rounded-2xl overflow-hidden border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-black flex items-center justify-center max-h-[70vh]">
              <SafeImage
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-[70vh] w-auto object-contain"
              />
              <button
                type="button"
                aria-label="Close photo viewer"
                onClick={() => setLightboxIndex(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photograph"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length,
                      )
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photograph"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            <div className="p-6">
              <div className="text-xs text-[#A7F3D0] mb-1">
                {activePhoto.category} &middot; {activePhoto.eventDate}
              </div>
              <h3 className="font-serif text-xl font-semibold text-white mb-2">
                {activePhoto.title}
              </h3>
              <p className="text-sm text-white/85 leading-relaxed">{activePhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
