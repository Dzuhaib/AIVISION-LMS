import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating,
  size = 14,
  className,
  showValue = false,
}: {
  rating: number;
  size?: number;
  className?: string;
  showValue?: boolean;
}) {
  const rounded = Math.round(rating);
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-amber", className)} aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i <= rounded ? "fill-current" : "opacity-25"}
          strokeWidth={1.8}
        />
      ))}
      {showValue && <span className="ml-1 text-xs font-bold text-ink">{rating > 0 ? rating.toFixed(1) : "New"}</span>}
    </span>
  );
}
