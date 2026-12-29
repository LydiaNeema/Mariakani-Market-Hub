import { Star } from "lucide-react";

// Read-only star display, e.g. 4.3 -> four full stars and one partly filled.
export default function Stars({ rating, size = "h-4 w-4", label = true }) {
  const value = Math.max(0, Math.min(5, rating ?? 0));
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={label ? `${value.toFixed(1)} out of 5 stars` : undefined} aria-hidden={label ? undefined : true}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1))); // 0 to 1 for this star
        return (
          <span key={i} className={`relative inline-block ${size}`}>
            <Star className={`absolute inset-0 ${size} text-gray-300`} aria-hidden="true" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${size} fill-amber-400 text-amber-400`} aria-hidden="true" />
            </span>
          </span>
        );
      })}
    </span>
  );
}

// "4.3 ★ (12)" or "No reviews yet"
export function RatingBadge({ rating }) {
  if (!rating?.count) return <span className="text-xs text-gray-400">No reviews yet</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <Stars rating={rating.average} label={false} />
      <span className="font-semibold text-gray-900">{rating.average.toFixed(1)}</span>
      <span className="text-gray-500">({rating.count})</span>
      <span className="sr-only">{rating.average.toFixed(1)} out of 5 stars from {rating.count} reviews</span>
    </span>
  );
}
