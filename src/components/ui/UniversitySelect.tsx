"use client";

import { useMemo, useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizePlace } from "@/lib/i18n/localize";

type UniversityOption = {
  id: string;
  nameZh: string;
  nameEn?: string;
  region?: string;
};

export function UniversitySelect({
  universities,
  name = "university_id",
  defaultValue = "",
  required = false,
  label,
  placeholder,
}: {
  universities: UniversityOption[];
  name?: string;
  defaultValue?: string;
  required?: boolean;
  label?: string;
  placeholder?: string;
}) {
  const { locale } = useLocale();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(defaultValue);
  const labelText = label ?? (locale === "en" ? "School" : "就讀學校");
  const placeholderText =
    placeholder ??
    (locale === "en" ? "Search by school or city" : "搜尋學校名稱或縣市");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return universities;
    return universities.filter(
      (u) =>
        u.nameZh.toLowerCase().includes(q) ||
        (u.nameEn ?? "").toLowerCase().includes(q) ||
        (u.region ?? "").toLowerCase().includes(q),
    );
  }, [universities, query]);

  return (
    <label className="block text-sm">
      {labelText}
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholderText}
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
        <option value="">
          {locale === "en" ? "Select a school" : "請選擇學校"}
        </option>
        {filtered.map((u) => {
          const name = locale === "en" ? u.nameEn || u.nameZh : u.nameZh;
          const region = localizePlace(u.region, locale);
          return (
            <option key={u.id} value={u.id}>
              {region ? `${name} (${region})` : name}
            </option>
          );
        })}
      </select>
      <p className="mt-1 text-xs text-brand-deep/50">
        {locale === "en"
          ? `${filtered.length} schools`
          : `共 ${filtered.length} 所學校可選`}
      </p>
    </label>
  );
}
