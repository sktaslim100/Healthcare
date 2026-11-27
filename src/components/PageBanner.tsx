import {ChevronRight} from 'lucide-react';
import {Link} from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageBannerProps {
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
}

export default function PageBanner({title, description, breadcrumbs}: PageBannerProps) {
  return (
    <section className="bg-[#172B4D] text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-300">
            <li>
              <Link to="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            {breadcrumbs.map((crumb) => (
              <li key={crumb.label} className="inline-flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-white transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-white font-medium" aria-current="page">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-white mb-3">
          {title}
        </h1>
        <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">{description}</p>
      </div>
    </section>
  );
}
