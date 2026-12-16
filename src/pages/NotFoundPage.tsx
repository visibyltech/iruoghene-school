import { Link } from 'react-router-dom';
import { PageHead } from '../components/PageHead';

export function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <PageHead
        title="Page Not Found"
        description="Return to Irugene Demonstration School homepage."
      />
      <p className="font-mono text-xs text-[#15803D] font-semibold mb-2">404</p>
      <h1 className="font-serif text-3xl font-semibold text-[#0B3B20] mb-3">
        Page Not Found
      </h1>
      <p className="text-sm text-[#33473A] mb-8">
        The page you requested could not be found. Use the links below to continue exploring Irugene Demonstration School.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-lg bg-[#0B3B20] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors"
        >
          Return Home
        </Link>
        <Link
          to="/admissions"
          className="px-5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] transition-colors"
        >
          Admissions Portal
        </Link>
      </div>
    </div>
  );
}
