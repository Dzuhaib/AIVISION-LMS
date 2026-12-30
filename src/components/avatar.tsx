import { cn } from "@/lib/utils";
import { initials } from "@/lib/constants";

function contrastText(hex: string) {
  const clean = hex.replace("#", "");
  if (clean.length < 6) return "#0c120e";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? "#0c120e" : "#ffffff";
}

const sizeMap = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-lg",
  xl: "h-20 w-20 text-2xl",
};

export function Avatar({
  name,
  color = "#c8ff3d",
  size = "md",
  className,
}: {
  name: string;
  color?: string;
  size?: keyof typeof sizeMap;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold tracking-tight",
        sizeMap[size],
        className
      )}
      style={{ backgroundColor: color, color: contrastText(color) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
