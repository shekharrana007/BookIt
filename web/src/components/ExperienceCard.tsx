import { Link } from 'react-router-dom';
import { Experience } from '../types';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop';

export default function ExperienceCard({ item }: { item: Experience }) {
  const imgSrc = item.coverImageUrl || FALLBACK_IMG;
  return (
    <Link to={`/experience/${item.id}`} className="group block rounded-xl overflow-hidden border hover:shadow-lg transition bg-white">
      <div className="relative">
        <div className="aspect-[16/9] w-full overflow-hidden bg-gray-200">
          <img
            src={imgSrc}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              if (target.src !== FALLBACK_IMG) target.src = FALLBACK_IMG;
            }}
            loading="lazy"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-white">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{item.title}</h3>
            <span className="text-sm text-yellow-300">★ {item.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>
      <div className="p-4 space-y-2">
        <p className="text-sm text-gray-600">{item.location}</p>
        <p className="text-sm text-gray-700 line-clamp-2">{item.shortDescription}</p>
        <p className="pt-2 text-brand-700 font-semibold">₹{(item.basePrice / 100).toFixed(2)}</p>
      </div>
    </Link>
  );
}
