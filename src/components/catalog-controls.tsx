"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { CAREER_PATHS, CATEGORIES, DIFFICULTIES, LANGUAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";

function SelectBox({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-10 w-full cursor-pointer appearance-none rounded-full border bg-card pr-9 pl-4 text-[13px] font-bold outline-none transition-colors focus:border-grape",
          value ? "border-ink text-ink" : "text-ink2"
        )}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
    </label>
  );
}

export function CatalogControls() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [showFilters, setShowFilters] = useState(false);

  const category = searchParams.get("category") ?? "";
  const difficulty = searchParams.get("difficulty") ?? "";
  const language = searchParams.get("language") ?? "";
  const price = searchParams.get("price") ?? "";
  const career = searchParams.get("career") ?? "";
  const rating = searchParams.get("rating") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const q = searchParams.get("q") ?? "";

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== q) update("q", search.trim());
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    setSearch(q);
  }, [q]);

  const activeFilterCount = [difficulty, language, price, career, rating].filter(Boolean).length;
  const hasAny = activeFilterCount > 0 || Boolean(category) || Boolean(q) || Boolean(sort);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses, skills, instructors…"
            className="input h-12 !rounded-full pr-10 pl-11 text-[15px] shadow-sm"
            aria-label="Search courses"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-3 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-paper2 hover:text-ink"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className={cn("btn btn-outline h-12 md:hidden", showFilters && "border-ink")}
        >
          <SlidersHorizontal className="h-4 w-4" /> Filters
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[10px] font-extrabold text-paper">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => update("category", "")}
          className={cn(
            "shrink-0 rounded-full border px-4 py-2 text-[13px] font-bold transition-colors",
            !category ? "border-ink bg-ink text-paper" : "bg-card text-ink2 hover:border-ink"
          )}
        >
          All courses
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => update("category", category === c.slug ? "" : c.slug)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-bold transition-colors",
              category === c.slug ? "border-ink bg-ink text-paper" : "bg-card text-ink2 hover:border-ink"
            )}
          >
            <span>{c.emoji}</span> {c.name}
          </button>
        ))}
      </div>

      <div className={cn("grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6", showFilters ? "grid" : "hidden md:grid")}>
        <SelectBox label="Career path" value={career} onChange={(v) => update("career", v)}>
          <option value="">All career paths</option>
          {CAREER_PATHS.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </SelectBox>
        <SelectBox label="Difficulty" value={difficulty} onChange={(v) => update("difficulty", v)}>
          <option value="">All levels</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </SelectBox>
        <SelectBox label="Language" value={language} onChange={(v) => update("language", v)}>
          <option value="">All languages</option>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </SelectBox>
        <SelectBox label="Price" value={price} onChange={(v) => update("price", v)}>
          <option value="">Free & paid</option>
          <option value="free">Free only</option>
          <option value="paid">Paid only</option>
        </SelectBox>
        <SelectBox label="Rating" value={rating} onChange={(v) => update("rating", v)}>
          <option value="">Any rating</option>
          <option value="4.5">4.5 & up</option>
          <option value="4">4.0 & up</option>
          <option value="3">3.0 & up</option>
        </SelectBox>
        <SelectBox label="Sort by" value={sort} onChange={(v) => update("sort", v)}>
          <option value="">Most popular</option>
          <option value="newest">Newest first</option>
          <option value="rating">Highest rated</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
        </SelectBox>
      </div>

      {hasAny && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-muted">Active:</span>
          {category && (
            <ActiveChip label={CATEGORIES.find((c) => c.slug === category)?.name ?? category} onRemove={() => update("category", "")} />
          )}
          {career && (
            <ActiveChip label={CAREER_PATHS.find((p) => p.slug === career)?.name ?? career} onRemove={() => update("career", "")} />
          )}
          {difficulty && <ActiveChip label={difficulty} onRemove={() => update("difficulty", "")} />}
          {language && <ActiveChip label={language} onRemove={() => update("language", "")} />}
          {price && <ActiveChip label={price === "free" ? "Free" : "Paid"} onRemove={() => update("price", "")} />}
          {rating && <ActiveChip label={`${rating}★ & up`} onRemove={() => update("rating", "")} />}
          {sort && (
            <ActiveChip
              label={
                { newest: "Newest", rating: "Top rated", "price-low": "Price ↑", "price-high": "Price ↓" }[sort] ?? sort
              }
              onRemove={() => update("sort", "")}
            />
          )}
          {q && <ActiveChip label={`“${q}”`} onRemove={() => update("q", "")} />}
          <button
            type="button"
            onClick={() => startTransition(() => router.push(pathname, { scroll: false }))}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 font-bold text-muted transition-colors hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" /> Clear all
          </button>
        </div>
      )}

      {pending && (
        <div className="h-0.5 w-full overflow-hidden rounded-full bg-paper2">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-ink" />
        </div>
      )}
    </div>
  );
}

function ActiveChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-paper2 py-1 pr-1 pl-2.5 font-bold text-ink2">
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-card hover:text-ink"
        aria-label={`Remove ${label} filter`}
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
