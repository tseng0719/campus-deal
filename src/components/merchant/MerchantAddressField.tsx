"use client";

import { useEffect, useId, useState } from "react";
import { CampusMap } from "@/components/ui/CampusMap";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { merchantMapsUrl, merchantMapTarget } from "@/lib/merchant-location";

type Suggestion = { placeId: string; description: string };

export function MerchantAddressField({
  defaultAddress,
  city,
  googleSearch,
}: {
  defaultAddress: string;
  city: string;
  googleSearch: boolean;
}) {
  const id = useId();
  const { locale } = useLocale();
  const en = locale === "en";
  const [address, setAddress] = useState(defaultAddress);
  const [preview, setPreview] = useState(defaultAddress);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setPreview(address), 900);
    return () => window.clearTimeout(timer);
  }, [address]);

  useEffect(() => {
    const q = address.trim();
    if (!googleSearch || !searching || q.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/places/autocomplete?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        const data = (await res.json()) as { suggestions?: Suggestion[] };
        setSuggestions(data.suggestions ?? []);
      } catch {
        if (!controller.signal.aborted) setSuggestions([]);
      }
    }, 300);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [address, googleSearch, searching]);

  const target = merchantMapTarget(preview, city);
  const list = searching && address.trim().length >= 2 ? suggestions : [];

  return (
    <div>
      <label htmlFor={id} className="block text-sm">
        {en ? "Address" : "地址"}
      </label>
      <div className="relative">
        <input
          id={id}
          name="address"
          value={address}
          maxLength={200}
          autoComplete="off"
          placeholder={en ? "e.g. No. 510, Zhongzheng Rd, Xinzhuang Dist, New Taipei City" : "例如：新北市新莊區中正路 510 號"}
          onChange={(event) => {
            setAddress(event.target.value);
            setSearching(true);
          }}
          onBlur={() => {
            setPreview(address);
            window.setTimeout(() => setSearching(false), 150);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              setPreview(address);
              setSearching(false);
            }
          }}
          className="field-input"
        />
        {list.length ? (
          <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto border border-brand-deep/20 bg-brand-surface text-sm">
            {list.map((item) => (
              <li key={item.placeId}>
                <button
                  type="button"
                  className="w-full px-3 py-2.5 text-left hover:bg-brand-sage/20"
                  onClick={() => {
                    setAddress(item.description);
                    setPreview(item.description);
                    setSearching(false);
                    setSuggestions([]);
                  }}
                >
                  {item.description}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <p className="mt-1.5 text-xs text-brand-muted">
        {en
          ? "After saving, this Google Map appears on the shop and offer pages. Online services can enter “Online” or leave this blank."
          : "儲存後，這張 Google 地圖會顯示在商家頁與優惠頁。線上服務可填「線上服務」或留空。"}
      </p>
      {target ? (
        <div className="mt-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-brand-muted">
            <span>{en ? "Map preview" : "地圖預覽"}</span>
            <a
              href={merchantMapsUrl(target, locale)}
              target="_blank"
              rel="noreferrer"
              className="text-brand-teal underline underline-offset-4"
            >
              {en ? "Open in Google Maps" : "在 Google 地圖開啟"}
            </a>
          </div>
          <CampusMap target={target} title={en ? "Shop address preview" : "商家地址預覽"} className="h-[260px]" />
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-brand-surface px-4 py-6 text-center text-sm text-brand-muted">
          {preview.trim()
            ? en
              ? "Online services do not show a map."
              : "線上服務不會顯示地圖。"
            : en
              ? "A Google Map appears here after you enter an address."
              : "輸入地址後會在這裡顯示 Google 地圖。"}
        </p>
      )}
    </div>
  );
}
