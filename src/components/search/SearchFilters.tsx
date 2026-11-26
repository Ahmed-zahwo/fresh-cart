"use client";

import { useState } from "react";

import type { BrandOption, CategoryOption } from "@/types/catalog";
import { parsePriceInputs, type SearchFiltersValue } from "@/utils/search";

const PRICE_PRESETS = [
  { label: "Under 500", limit: 500 },
  { label: "Under 1K", limit: 1000 },
  { label: "Under 5K", limit: 5000 },
  { label: "Under 10K", limit: 10000 },
];

const checkboxClass =
  "h-4 w-4 shrink-0 cursor-pointer rounded border-[#cbd5e1] accent-primary";

const priceInputClass =
  "h-9 w-full rounded-lg border border-[#e5e7eb] bg-white px-3 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15";

function areFilterValuesEqual(
  first: SearchFiltersValue,
  second: SearchFiltersValue,
) {
  return (
    first.categories.length === second.categories.length &&
    first.categories.every((category, index) => category === second.categories[index]) &&
    first.brands.length === second.brands.length &&
    first.brands.every((brand, index) => brand === second.brands[index]) &&
    first.min === second.min &&
    first.max === second.max
  );
}

type SearchFiltersProps = {
  categories: CategoryOption[];
  brands: BrandOption[];
  value: SearchFiltersValue;
  mode: "sidebar" | "panel";
  onChange: (next: SearchFiltersValue) => void;
  onClose?: () => void;
};

export default function SearchFilters({
  categories,
  brands,
  value,
  mode,
  onChange,
  onClose,
}: SearchFiltersProps) {
  const [selectedCategories, setSelectedCategories] = useState(
    value.categories,
  );
  const [selectedBrands, setSelectedBrands] = useState(value.brands);
  const [minInput, setMinInput] = useState(
    value.min !== undefined ? String(value.min) : "",
  );
  const [maxInput, setMaxInput] = useState(
    value.max !== undefined ? String(value.max) : "",
  );
  const [previousValue, setPreviousValue] = useState(value);

  if (!areFilterValuesEqual(previousValue, value)) {
    setPreviousValue(value);
    setSelectedCategories(value.categories);
    setSelectedBrands(value.brands);
    setMinInput(value.min !== undefined ? String(value.min) : "");
    setMaxInput(value.max !== undefined ? String(value.max) : "");
  }

  function toggleCategory(categoryId: string) {
    const next = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((id) => id !== categoryId)
      : [...selectedCategories, categoryId];

    setSelectedCategories(next);

    if (mode === "sidebar") {
      onChange({
        categories: next,
        brands: selectedBrands,
        min: value.min,
        max: value.max,
      });
    }
  }

  function toggleBrand(brandId: string) {
    const next = selectedBrands.includes(brandId)
      ? selectedBrands.filter((id) => id !== brandId)
      : [...selectedBrands, brandId];

    setSelectedBrands(next);

    if (mode === "sidebar") {
      onChange({
        categories: selectedCategories,
        brands: next,
        min: value.min,
        max: value.max,
      });
    }
  }

  function commitPrices() {
    const bounds = parsePriceInputs(minInput, maxInput);

    setMinInput(bounds.min !== undefined ? String(bounds.min) : "");
    setMaxInput(bounds.max !== undefined ? String(bounds.max) : "");

    if (mode === "sidebar") {
      onChange({
        categories: selectedCategories,
        brands: selectedBrands,
        ...bounds,
      });
    }
  }

  function applyPreset(limit: number) {
    setMinInput("");
    setMaxInput(String(limit));

    if (mode === "sidebar") {
      onChange({
        categories: selectedCategories,
        brands: selectedBrands,
        min: undefined,
        max: limit,
      });
    }
  }

  function applyPanel() {
    const bounds = parsePriceInputs(minInput, maxInput);

    onChange({
      categories: selectedCategories,
      brands: selectedBrands,
      ...bounds,
    });
    onClose?.();
  }

  function clearPanel() {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setMinInput("");
    setMaxInput("");
    onChange({ categories: [], brands: [], min: undefined, max: undefined });
    onClose?.();
  }

  const sections = (
    <>
      <section className="p-5">
        <h3 className="text-[15px] font-bold text-[#0f172a]">Categories</h3>
        <ul className="mt-3 max-h-60 space-y-1 overflow-y-auto pr-1">
          {categories.map((category) => (
            <li key={category._id}>
              <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-[#4b5563]">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category._id)}
                  onChange={() => toggleCategory(category._id)}
                  className={checkboxClass}
                />
                <span className="leading-5">{category.name}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-[#eef1f4] p-5">
        <h3 className="text-[15px] font-bold text-[#0f172a]">Price Range</h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="mb-1.5 block text-[11px] text-gray-500">
              Min (EGP)
            </span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={minInput}
              onChange={(event) => setMinInput(event.target.value)}
              onBlur={commitPrices}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitPrices();
                }
              }}
              placeholder="0"
              className={priceInputClass}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] text-gray-500">
              Max (EGP)
            </span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={maxInput}
              onChange={(event) => setMaxInput(event.target.value)}
              onBlur={commitPrices}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitPrices();
                }
              }}
              placeholder="No limit"
              className={priceInputClass}
            />
          </label>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {PRICE_PRESETS.map((preset) => (
            <button
              key={preset.limit}
              type="button"
              onClick={() => applyPreset(preset.limit)}
              className="whitespace-nowrap rounded-full border border-[#eef1f4] bg-[#f8fafc] px-1.5 py-1.5 text-[11px] font-medium text-[#374151] transition hover:border-primary hover:text-primary"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      <section className="border-t border-[#eef1f4] p-5">
        <h3 className="text-[15px] font-bold text-[#0f172a]">Brands</h3>
        <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto pr-1">
          {brands.map((brand) => (
            <li key={brand._id}>
              <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-[#4b5563]">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand._id)}
                  onChange={() => toggleBrand(brand._id)}
                  className={checkboxClass}
                />
                <span className="leading-5">{brand.name}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </>
  );

  if (mode === "panel") {
    return (
      <div className="flex h-full flex-col">
        <div className="flex-1 overflow-y-auto">{sections}</div>
        <div className="flex shrink-0 gap-3 border-t border-[#eef1f4] bg-white p-4">
          <button
            type="button"
            onClick={clearPanel}
            className="h-10 flex-1 rounded-lg border border-[#e5e7eb] text-sm font-semibold text-[#374151] transition hover:border-primary hover:text-primary"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={applyPanel}
            className="h-10 flex-1 rounded-lg bg-primary text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Apply
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#e6e9ee] bg-white">
      {sections}
    </div>
  );
}
