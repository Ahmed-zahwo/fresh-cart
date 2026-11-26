"use client";

import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";

import { SORT_OPTIONS, type SortOption } from "@/utils/search";

export type ViewMode = "grid" | "list";

type SearchToolbarProps = {
  sort: SortOption;
  view: ViewMode;
  filtersDisabled?: boolean;
  onSortChange: (sort: SortOption) => void;
  onViewChange: (view: ViewMode) => void;
  onOpenFilters: () => void;
};

const selectClass =
  "h-10 rounded-lg border border-[#e5e7eb] bg-white px-3 text-sm text-[#1f2937] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

export default function SearchToolbar({
  sort,
  view,
  filtersDisabled,
  onSortChange,
  onViewChange,
  onOpenFilters,
}: SearchToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenFilters}
            disabled={filtersDisabled}
            className="flex h-10 items-center gap-2 rounded-lg border border-[#e5e7eb] bg-white px-3 text-sm font-medium text-[#374151] transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 md:hidden"
          >
            <SlidersHorizontal size={16} />
            Filters
          </button>

          <div
            role="group"
            aria-label="View mode"
            className="flex items-center gap-1 rounded-lg border border-[#e5e7eb] bg-white p-1"
          >
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => onViewChange("grid")}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition ${
                view === "grid"
                  ? "bg-primary text-white"
                  : "text-[#9ca3af] hover:text-[#374151]"
              }`}
            >
              <LayoutGrid size={17} />
            </button>
            <button
              type="button"
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => onViewChange("list")}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition ${
                view === "list"
                  ? "bg-primary text-white"
                  : "text-[#9ca3af] hover:text-[#374151]"
              }`}
            >
              <List size={17} />
            </button>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <label htmlFor="search-sort" className="text-[13px] text-gray-500">
            Sort by:
          </label>
          <select
            id="search-sort"
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value as SortOption)
            }
            className={`${selectClass} min-w-[170px]`}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 md:hidden">
        <label htmlFor="search-sort-mobile" className="text-[13px] text-gray-500">
          Sort by:
        </label>
        <select
          id="search-sort-mobile"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as SortOption)}
          className={`${selectClass} h-9 w-[174px]`}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
