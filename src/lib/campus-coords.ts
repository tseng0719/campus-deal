/** Approximate campus centers for Open-Meteo (dual-Taipei schools). */
export type CampusCoord = {
  lat: number;
  lng: number;
  labelZh: string;
  labelEn: string;
};

const COORDS: Record<string, CampusCoord> = {
  ntu: {
    lat: 25.017,
    lng: 121.5397,
    labelZh: "臺大總區",
    labelEn: "NTU Main Campus",
  },
  nccu: {
    lat: 24.9876,
    lng: 121.576,
    labelZh: "政大指南校區",
    labelEn: "NCCU Campus",
  },
  ntnu: {
    lat: 25.026,
    lng: 121.528,
    labelZh: "師大和平校區",
    labelEn: "NTNU Heping Campus",
  },
  ntust: {
    lat: 25.0136,
    lng: 121.5414,
    labelZh: "臺科大",
    labelEn: "NTUST Campus",
  },
  ntut: {
    lat: 25.0424,
    lng: 121.5354,
    labelZh: "北科大",
    labelEn: "NTUT Campus",
  },
  ntue: {
    lat: 25.0232,
    lng: 121.5458,
    labelZh: "北教大",
    labelEn: "NTUE Campus",
  },
  ntub: {
    lat: 25.0385,
    lng: 121.525,
    labelZh: "北商大濟南校區",
    labelEn: "NTUB Campus",
  },
  tnua: {
    lat: 25.133,
    lng: 121.47,
    labelZh: "北藝大",
    labelEn: "TNUA Campus",
  },
  tmu: {
    lat: 25.0265,
    lng: 121.5615,
    labelZh: "北醫大",
    labelEn: "TMU Campus",
  },
  scu: {
    lat: 25.0936,
    lng: 121.547,
    labelZh: "東吳外雙溪",
    labelEn: "Soochow Campus",
  },
  mcu: {
    lat: 25.085,
    lng: 121.528,
    labelZh: "銘傳台北校區",
    labelEn: "MCU Taipei Campus",
  },
  pccu: {
    lat: 25.136,
    lng: 121.54,
    labelZh: "文化大學華岡",
    labelEn: "PCCU Campus",
  },
  usc: {
    lat: 25.083,
    lng: 121.546,
    labelZh: "實踐大直",
    labelEn: "USC Campus",
  },
  shu: {
    lat: 24.988,
    lng: 121.545,
    labelZh: "世新大學",
    labelEn: "SHU Campus",
  },
  ttu: {
    lat: 25.068,
    lng: 121.522,
    labelZh: "大同大學",
    labelEn: "TTU Campus",
  },
  cute: {
    lat: 24.9986,
    lng: 121.5547,
    labelZh: "中國科大台北",
    labelEn: "CUTE Campus",
  },
  cust: {
    lat: 25.038,
    lng: 121.615,
    labelZh: "中華科大",
    labelEn: "CUST Campus",
  },
  takming: {
    lat: 25.0866,
    lng: 121.5655,
    labelZh: "德明科大",
    labelEn: "Takming Campus",
  },
  ntpu: {
    lat: 24.944,
    lng: 121.371,
    labelZh: "北大三峽",
    labelEn: "NTPU Sanxia",
  },
  tku: {
    lat: 25.175,
    lng: 121.449,
    labelZh: "淡江淡水",
    labelEn: "TKU Tamsui",
  },
  ntua: {
    lat: 25.006,
    lng: 121.448,
    labelZh: "臺藝大",
    labelEn: "NTUA Campus",
  },
  hdut: {
    lat: 24.9724,
    lng: 121.4558,
    labelZh: "宏國德霖",
    labelEn: "HDUT Campus",
  },
  just: {
    lat: 24.9516,
    lng: 121.51,
    labelZh: "景文科大",
    labelEn: "JUST Campus",
  },
  sju: {
    lat: 25.227,
    lng: 121.4498,
    labelZh: "聖約翰科大",
    labelEn: "SJU Campus",
  },
  chihlee: {
    lat: 25.0211,
    lng: 121.4651,
    labelZh: "致理科大",
    labelEn: "Chihlee Campus",
  },
  hwh: {
    lat: 24.9812,
    lng: 121.5075,
    labelZh: "華夏科大",
    labelEn: "HWH Campus",
  },
  hfu: {
    lat: 24.98,
    lng: 121.687,
    labelZh: "華梵大學",
    labelEn: "HFU Campus",
  },
  fju: {
    lat: 25.036,
    lng: 121.433,
    labelZh: "輔大新莊",
    labelEn: "FJU Xinzhuang",
  },
  mmc: {
    lat: 25.2517,
    lng: 121.4958,
    labelZh: "馬偕醫學院",
    labelEn: "MMC Campus",
  },
};

/** Taipei City Hall centroid fallback when slug is unknown. */
const FALLBACK: CampusCoord = {
  lat: 25.033,
  lng: 121.5654,
  labelZh: "台北市中心",
  labelEn: "Taipei center",
};

export function getCampusCoord(slug: string): CampusCoord {
  return COORDS[slug] ?? FALLBACK;
}
