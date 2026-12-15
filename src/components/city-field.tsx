"use client";

import { useMemo, useState } from "react";
import { PAKISTAN_CITIES } from "@/lib/constants";

export function CityField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const matches = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return [...PAKISTAN_CITIES];
    return PAKISTAN_CITIES.filter((city) => city.toLowerCase().includes(q));
  }, [value]);

  return (
    <div className="relative">
      <label className="text-sm font-medium" htmlFor="city">
        City
      </label>
      <input
        id="city"
        name="city"
        autoComplete="address-level2"
        required
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 150);
        }}
        placeholder="Search Lahore, Karachi, Islamabad…"
        className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3 py-2.5 outline-none ring-gold/40 focus:ring-2"
      />
      {open && matches.length > 0 ? (
        <ul className="absolute z-20 mt-1 max-h-52 w-full overflow-auto rounded-xl border border-forest/10 bg-white shadow-lg">
          {matches.map((city) => (
            <li key={city}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-cream-dark"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(city);
                  setOpen(false);
                }}
              >
                {city}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
