import {ArrowUpRight} from 'lucide-react';
import {CATEGORY_SHOWCASE, type PosterCategory} from '../types';
import {PosterVisual} from './PosterVisual';

interface HomePageProps {
  onSelectCategory: (category: PosterCategory) => void;
}

export function HomePage({onSelectCategory}: HomePageProps) {
  return (
    <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-12">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
        {CATEGORY_SHOWCASE.map((cat) => (
          <button
            key={cat.name}
            type="button"
            onClick={() => onSelectCategory(cat.name)}
            className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 rounded-lg"
          >
            <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-neutral-100 border border-neutral-200/80 transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_14px_30px_-12px_rgba(0,0,0,0.14)]">
              <div className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.03]">
                <PosterVisual imageUrl={cat.imageUrl} alt={cat.name} />
              </div>
            </div>
            <div className="mt-2.5 sm:mt-3 flex items-center justify-between gap-1.5 px-0.5">
              <h2 className="font-display text-sm sm:text-[17px] font-semibold text-neutral-950 tracking-tight truncate">
                {cat.name}
              </h2>
              <ArrowUpRight
                className="w-4 h-4 text-neutral-400 transition-transform duration-150 group-hover:text-neutral-950 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                strokeWidth={1.75}
              />
            </div>
          </button>
        ))}
      </div>
    </main>
  );
}
