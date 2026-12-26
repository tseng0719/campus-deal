export type CountyCode =
  | "TW-CHA"
  | "TW-CYI"
  | "TW-CYQ"
  | "TW-HSQ"
  | "TW-HSZ"
  | "TW-HUA"
  | "TW-ILA"
  | "TW-KEE"
  | "TW-KHH"
  | "TW-KIN"
  | "TW-LIE"
  | "TW-MIA"
  | "TW-NAN"
  | "TW-NWT"
  | "TW-PEN"
  | "TW-PIF"
  | "TW-TAO"
  | "TW-TNN"
  | "TW-TPE"
  | "TW-TTT"
  | "TW-TXG"
  | "TW-YUN";

export type CountyInsetId = "kinmen" | "matsu" | "diaoyu" | "dongsha" | "taiping";

export type TaiwanCountyFeature = {
  properties: { code: CountyCode; name: string };
  main: number[][][][];
  insets: Partial<Record<CountyInsetId, number[][][][]>>;
};

export type TaiwanCountyCollection = {
  source: string;
  features: TaiwanCountyFeature[];
};

export const OPEN_COUNTY_CODES: CountyCode[] = ["TW-TPE", "TW-NWT"];

export type CampusMapRegion = {
  id: string;
  codes: CountyCode[];
};

export const CAMPUS_MAP_REGIONS: CampusMapRegion[] = [
  { id: "dual-taipei", codes: ["TW-TPE", "TW-NWT"] },
];

export const COUNTY_LABELS: Record<CountyCode, { zh: string; en: string }> = {
  "TW-CHA": { zh: "彰化", en: "Changhua" },
  "TW-CYI": { zh: "嘉義市", en: "Chiayi City" },
  "TW-CYQ": { zh: "嘉義縣", en: "Chiayi" },
  "TW-HSQ": { zh: "新竹縣", en: "Hsinchu County" },
  "TW-HSZ": { zh: "新竹市", en: "Hsinchu City" },
  "TW-HUA": { zh: "花蓮", en: "Hualien" },
  "TW-ILA": { zh: "宜蘭", en: "Yilan" },
  "TW-KEE": { zh: "基隆", en: "Keelung" },
  "TW-KHH": { zh: "高雄", en: "Kaohsiung" },
  "TW-KIN": { zh: "金門", en: "Kinmen" },
  "TW-LIE": { zh: "連江", en: "Lienchiang" },
  "TW-MIA": { zh: "苗栗", en: "Miaoli" },
  "TW-NAN": { zh: "南投", en: "Nantou" },
  "TW-NWT": { zh: "新北", en: "New Taipei" },
  "TW-PEN": { zh: "澎湖", en: "Penghu" },
  "TW-PIF": { zh: "屏東", en: "Pingtung" },
  "TW-TAO": { zh: "桃園", en: "Taoyuan" },
  "TW-TNN": { zh: "臺南", en: "Tainan" },
  "TW-TPE": { zh: "臺北", en: "Taipei" },
  "TW-TTT": { zh: "臺東", en: "Taitung" },
  "TW-TXG": { zh: "臺中", en: "Taichung" },
  "TW-YUN": { zh: "雲林", en: "Yunlin" },
};

export function campusMapRegionFor(code: string) {
  const grouped = CAMPUS_MAP_REGIONS.find((region) =>
    (region.codes as string[]).includes(code),
  );
  if (grouped) return grouped;
  if (isOpenCounty(code)) {
    return { id: code, codes: [code as CountyCode] };
  }
  return null;
}

export const COUNTY_NAME_TO_CODE: Record<string, CountyCode> = {
  彰化縣: "TW-CHA",
  嘉義市: "TW-CYI",
  嘉義縣: "TW-CYQ",
  新竹縣: "TW-HSQ",
  新竹市: "TW-HSZ",
  花蓮縣: "TW-HUA",
  宜蘭縣: "TW-ILA",
  基隆市: "TW-KEE",
  高雄市: "TW-KHH",
  金門縣: "TW-KIN",
  連江縣: "TW-LIE",
  苗栗縣: "TW-MIA",
  南投縣: "TW-NAN",
  新北市: "TW-NWT",
  澎湖縣: "TW-PEN",
  屏東縣: "TW-PIF",
  桃園市: "TW-TAO",
  臺南市: "TW-TNN",
  台南市: "TW-TNN",
  臺北市: "TW-TPE",
  台北市: "TW-TPE",
  臺東縣: "TW-TTT",
  台東縣: "TW-TTT",
  臺中市: "TW-TXG",
  台中市: "TW-TXG",
  雲林縣: "TW-YUN",
};

export const INSET_META: Record<
  CountyInsetId,
  { labelZh: string; labelEn: string }
> = {
  kinmen: { labelZh: "金門", labelEn: "Kinmen" },
  matsu: { labelZh: "馬祖", labelEn: "Matsu" },
  diaoyu: { labelZh: "釣魚臺", labelEn: "Diaoyutai" },
  dongsha: { labelZh: "東沙", labelEn: "Dongsha" },
  taiping: { labelZh: "太平島", labelEn: "Taiping Island" },
};

export function isOpenCounty(code: string) {
  return (OPEN_COUNTY_CODES as string[]).includes(code);
}

export function countyCodeForRegion(regionOrCity: string | null | undefined) {
  const value = (regionOrCity ?? "").trim();
  return COUNTY_NAME_TO_CODE[value] ?? null;
}

export function isOpenRegion(regionOrCity: string | null | undefined) {
  const code = countyCodeForRegion(regionOrCity);
  return Boolean(code && isOpenCounty(code));
}
