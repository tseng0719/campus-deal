"use client";

import { useMemo, useState } from "react";

type UniversityOption = {
  id: string;
  nameZh: string;
  region?: string;
};

export function UniversitySelect({
  universities,
  name = "university_id",
  defaultValue = "",
  required = false,
  label = "就讀學校",
  placeholder = "搜尋學校名稱或縣市",
}: {
  universities: UniversityOption[];
  name?: string;
  defaultValue?: string;
  required?: boolean;
  label?: string;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(defaultValue);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return universities;
    return universities.filter(
      (u) =>
        u.nameZh.toLowerCase().includes(q) ||
        (u.region ?? "").toLowerCase().includes(q),
    );
  }, [universities, query]);

  return (
    <label className="block text-sm">
      {label}
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
      />
      <select
        name={name}
        required={required}
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        className="mt-2 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
        size={Math.min(8, Math.max(4, filtered.length || 4))}
      >
        <option value="">請選擇學校</option>
        {filtered.map((u) => (
          <option key={u.id} value={u.id}>
            {u.region ? `${u.nameZh}（${u.region}）` : u.nameZh}
          </option>
        ))}
      </select>
      <p className="mt-1 text-xs text-brand-deep/50">
        共 {filtered.length} 所學校可選
      </p>
    </label>
  );
}
