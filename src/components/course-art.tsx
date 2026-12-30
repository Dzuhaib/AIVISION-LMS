import { cn } from "@/lib/utils";
import { getCategory } from "@/lib/constants";

export function CourseArt({
  category,
  title,
  thumbnail,
  className,
  titleClassName,
  compact = false,
}: {
  category: string;
  title: string;
  thumbnail?: string | null;
  className?: string;
  titleClassName?: string;
  compact?: boolean;
}) {
  const cat = getCategory(category);
  const [c1, c2, c3] = cat.colors;

  if (thumbnail) {
    return (
      <div className={cn("relative isolate overflow-hidden bg-paper2", className)}>
        <img src={thumbnail} alt={title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div className={cn("absolute inset-x-0 bottom-0 z-10 p-4 text-white sm:p-5", compact && "p-3")}>
          <span className="mb-2 inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold tracking-wide uppercase backdrop-blur">
            {cat.name}
          </span>
          <p className={cn("font-display text-lg leading-tight font-bold text-balance sm:text-xl", titleClassName)}>
            {title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      style={{ background: `linear-gradient(135deg, ${c1} 0%, ${c2} 52%, ${c3} 100%)`, color: cat.ink }}
    >
      <div
        className="absolute -top-16 -right-14 h-48 w-48 rounded-full opacity-40 blur-2xl"
        style={{ background: c1 }}
      />
      <svg className="absolute inset-0 h-full w-full opacity-[0.22]" aria-hidden="true">
        <defs>
          <pattern id={`dots-${category}`} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="1.4" cy="1.4" r="1.2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#dots-${category})`} />
      </svg>
      <div
        className="absolute -right-8 -bottom-10 h-40 w-40 rounded-full border-[22px] opacity-25"
        style={{ borderColor: cat.ink }}
      />
      <div
        className="absolute top-1/2 left-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rotate-12 rounded-[2.2rem] border-2 opacity-20"
        style={{ borderColor: cat.ink }}
      />

      <div className={cn("relative z-10 flex h-full flex-col justify-between p-4 sm:p-5", compact && "p-3.5")}>
        <div className="flex items-start justify-between gap-3">
          <span
            className="rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-[0.12em] uppercase backdrop-blur-sm"
            style={{ background: "rgba(255,255,255,0.34)" }}
          >
            {cat.name}
          </span>
          <span
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-2xl text-xl shadow-sm backdrop-blur-sm sm:h-12 sm:w-12 sm:text-2xl",
              compact && "h-9 w-9 rounded-xl text-lg"
            )}
            style={{ background: "rgba(255,255,255,0.34)" }}
          >
            {cat.emoji}
          </span>
        </div>

        <div>
          <p
            className={cn(
              "font-display text-[22px] leading-[1.02] font-bold tracking-tight text-balance sm:text-2xl",
              titleClassName
            )}
          >
            {title}
          </p>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="h-1.5 w-8 rounded-full" style={{ background: cat.ink }} />
            <span className="h-1.5 w-1.5 rounded-full opacity-50" style={{ background: cat.ink }} />
            <span className="h-1.5 w-1.5 rounded-full opacity-30" style={{ background: cat.ink }} />
          </div>
        </div>
      </div>
    </div>
  );
}
