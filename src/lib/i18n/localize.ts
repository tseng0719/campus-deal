import type { Locale } from "@/lib/i18n/config";
import { presentList, presentText, toEnglish } from "@/lib/i18n/to-english";
import type {
  CampusExploreCategory,
  CampusExploreItem,
  Category,
  Merchant,
  Offer,
} from "@/lib/types";
import { redemptionLabel, sourceLabel } from "@/lib/offers/labels";

const placeEn: Record<string, string> = {
  臺北市: "Taipei City",
  台北市: "Taipei City",
  新北市: "New Taipei City",
  桃園市: "Taoyuan City",
  臺中市: "Taichung City",
  台中市: "Taichung City",
  臺南市: "Tainan City",
  台南市: "Tainan City",
  高雄市: "Kaohsiung City",
  基隆市: "Keelung City",
  新竹市: "Hsinchu City",
  新竹縣: "Hsinchu County",
  苗栗縣: "Miaoli County",
  彰化縣: "Changhua County",
  南投縣: "Nantou County",
  雲林縣: "Yunlin County",
  嘉義市: "Chiayi City",
  嘉義縣: "Chiayi County",
  屏東縣: "Pingtung County",
  宜蘭縣: "Yilan County",
  花蓮縣: "Hualien County",
  臺東縣: "Taitung County",
  台東縣: "Taitung County",
  澎湖縣: "Penghu County",
  金門縣: "Kinmen County",
  連江縣: "Lienchiang County",
  台北: "Taipei",
  臺北: "Taipei",
  新北: "New Taipei",
  桃園: "Taoyuan",
  台中: "Taichung",
  臺中: "Taichung",
  台南: "Tainan",
  臺南: "Tainan",
  高雄: "Kaohsiung",
};

export function localizePlace(name: string | null | undefined, locale: Locale) {
  const value = name?.trim() ?? "";
  if (!value || locale !== "en") return value;
  return placeEn[value] ?? toEnglish(value);
}

export function pickLocalized(
  locale: Locale,
  zh: string,
  en?: string | null,
) {
  return presentText(locale, zh, en);
}

const offerEnBySlug: Record<
  string,
  Partial<{
    title: string;
    summary: string;
    description: string;
    eligibility: string;
    howToUse: string;
    region: string;
    terms: string[];
    brand: string;
    discountLabel: string;
  }>
> = {
  "apple-education-store": {
    title: "Apple Education Store offer",
    summary: "Eligible university students can shop selected products via the Education Store.",
    description:
      "Eligible university students may receive education pricing on selected Apple products. Available items, prices, and eligibility follow Apple’s official Education Store.",
    eligibility: "Eligible university students (per Apple verification)",
    howToUse: "Go to the Apple Education Store and complete official verification before purchase.",
    region: "Taiwan",
    terms: [
      "Eligibility and products follow Apple’s official notice",
      "Official verification required",
    ],
    brand: "Apple",
    discountLabel: "Education pricing",
  },
  "spotify-premium-student": {
    title: "Spotify Premium Student",
    summary: "Student plan at NT$88 / month",
    description:
      "Spotify Premium Student is listed at NT$88 per month. Official student verification is required; renewal pricing and details follow Spotify’s website.",
    eligibility: "Higher-education students who pass official verification",
    howToUse: "Apply on Spotify’s official page and complete student verification.",
    region: "Taiwan",
    brand: "Spotify",
    discountLabel: "NT$88 / month",
    terms: ["Official student verification required", "Prices and plan details follow the official site"],
  },
  "apple-music-student": {
    title: "Apple Music Student plan",
    summary: "Student plan at NT$90 / month",
    description:
      "Apple Music Student is listed at NT$90 per month. Eligibility, bundled services, and renewal details follow Apple’s official notice.",
    eligibility: "Users who meet Apple’s student eligibility",
    howToUse: "Check and apply on the official Apple Music page.",
    region: "Taiwan",
    brand: "Apple",
    discountLabel: "NT$90 / month",
    terms: ["Must meet official student eligibility", "Plan details follow the official Apple site"],
  },
  "microsoft-365-education": {
    title: "Microsoft 365 Education",
    summary: "Eligible students can use A1 web learning tools for free",
    description:
      "Students at qualifying institutions may use Microsoft Education A1 web tools for free. Apps and eligibility follow Microsoft’s education pages.",
    eligibility: "Students at qualifying educational institutions",
    howToUse: "Use your school account on Microsoft’s student education page to activate.",
    region: "Taiwan",
    brand: "Microsoft",
    discountLabel: "Free education plan (A1)",
    terms: ["Must belong to an eligible educational institution", "Available services follow the official notice"],
  },
  "adobe-cc-student": {
    title: "Adobe Creative Cloud student offer",
    summary: "NT$704 / month for the first year (if eligible)",
    description:
      "Eligible users may get Creative Cloud annual membership at NT$704 per month for the first year. Renewal pricing must be confirmed separately. Terms follow Adobe’s official page.",
    eligibility: "Eligible Adobe student / teacher users",
    howToUse: "Review Adobe’s official offer terms and subscribe via the official flow.",
    region: "Taiwan",
    brand: "Adobe",
    discountLabel: "NT$704 / month, year 1",
    terms: ["Renewal pricing must be confirmed separately", "Eligibility follows Adobe’s official rules"],
  },
  "github-student-pack": {
    title: "GitHub Student Developer Pack",
    summary: "Student-only developer tools and learning resources",
    description:
      "GitHub Student Developer Pack provides student developer tools and learning resources. Included benefits may change; follow GitHub Education.",
    eligibility: "Students verified by GitHub Education",
    howToUse: "Apply on the GitHub Education Pack page and complete verification.",
    region: "Global / per official notice",
    brand: "GitHub",
    discountLabel: "Student developer pack",
    terms: ["GitHub Education verification required", "Included resources may change"],
  },
  "thsrc-university-discount": {
    title: "THSRC university student discount",
    summary: "Selected trains: standard reserved seats at 50%, 75%, or 88% fares",
    description:
      "Taiwan High Speed Rail offers university discounts on selected trains for standard reserved seats at 50%, 75%, or 88% fares. Trains, channels, and ID rules follow THSRC’s official notice.",
    eligibility: "University students (per THSRC rules)",
    howToUse: "Buy via official channels and present required student documents.",
    region: "Taiwan",
    brand: "THSRC",
    discountLabel: "Selected-train fares",
    terms: ["Eligible trains follow the official notice", "Must meet university student eligibility rules"],
  },
  "vscinemas-xinyi-student": {
    title: "Vieshow Cinemas Xinyi student ticket",
    summary: "Student concession tickets; valid ID required",
    description:
      "Taipei Xinyi Vieshow offers student concession tickets with required ID. Prices and restrictions follow the cinema’s official notice.",
    eligibility: "Students with documents accepted by the cinema",
    howToUse: "Present required ID when purchasing tickets on site.",
    region: "Taipei Xinyi",
    brand: "Vieshow Cinemas",
    discountLabel: "Student ticket",
    terms: ["Required ID must be shown", "Prices follow the official notice"],
  },
  "jetbrains-student-license": {
    title: "JetBrains student license",
    summary: "Free selected tools for eligible non-commercial use",
    description:
      "Eligible students and teachers may apply for JetBrains educational licenses for selected tools, non-commercial use only. Products and rules follow JetBrains’ official guide.",
    eligibility: "Students / teachers eligible for JetBrains education licenses",
    howToUse: "Follow JetBrains’ Education application flow from the official help article.",
    region: "Global / per official notice",
    brand: "JetBrains",
    discountLabel: "Free education license",
    terms: ["Non-commercial use only", "Official eligibility review required"],
  },
  "demo-partner-drink": {
    title: "NT$15 off weekday lattes",
    summary: "Weekday latte NT$15 off",
    description:
      "Verified Campus Deal student members can claim a latte coupon before 14:00, Monday to Friday. Order a hot or iced latte, show the redemption code before paying, and take NT$15 off. Oat milk is available for an extra charge.",
    eligibility: "Verified Campus Deal student members",
    howToUse: "Claim the coupon, then show the redemption code to staff",
    region: "All verified university students",
    brand: "Shiguang Daily Cafe",
    discountLabel: "NT$15 off latte",
    terms: [
      "Verified Campus Deal student members only",
      "Monday to Friday before 14:00",
      "One claim per account, one coupon per visit",
      "Cannot be combined with other in-store discounts",
      "Dine-in or takeaway only; delivery platforms are excluded",
    ],
  },
  "demo-partner-review": {
    title: "NT$30 off brunch sets",
    summary: "Brunch set NT$30 off",
    description:
      "The weekday set before 11:00 includes an egg crepe, ham and cheese, and black tea. Verified students can take NT$30 off after claiming the coupon. The set may vary with daily ingredients.",
    eligibility: "Verified Campus Deal student members",
    howToUse: "Claim the coupon, then show the redemption code to staff",
    region: "All verified university students",
    brand: "Shiguang Daily Cafe",
    discountLabel: "NT$30 off the set",
    terms: [
      "Verified Campus Deal student members only",
      "Dine-in Monday to Friday before 11:00",
      "One claim per account",
      "Cannot be combined with other set-meal discounts",
      "Not valid on weekends or public holidays",
    ],
  },
  "deal-573d9907da51": {
    title: "Finals-week Americano refill half price",
    summary: "Half-price Americano refill during finals week",
    description:
      "Study seats are open during finals week. After ordering an Americano, verified students can refill once the same day at half price. Seating is first come, first served.",
    eligibility: "University students with verified student status",
    howToUse: "Claim the coupon, then show the redemption code to staff",
    region: "All verified university students",
    brand: "Shiguang Daily Cafe",
    discountLabel: "Half-price refill",
    terms: [
      "Verified Campus Deal student members only",
      "Dine-in only; order an Americano first",
      "One refill the same day",
      "One claim per account",
      "Seats are for about two hours; please share a table when full",
    ],
  },
  "bean-weekday-latte": {
    title: "Weekday pour-over latte: 2nd cup half off",
    summary: "Show student ID before 14:00 on weekdays for a half-off second latte.",
    description:
      "Great for short study breaks. Present your Campus Deal code and student ID for a half-off second pour-over latte; dessert add-ons at the same table get 10% off.",
    eligibility: "Verified student members",
    howToUse: "Claim a coupon, then show the redemption code at the partner cafe.",
    region: "By eligible campuses",
    brand: "Bean Corner",
    discountLabel: "2nd cup half off",
  },
  "linen-spring-20": {
    title: "Spring pieces 20% off for students",
    summary: "Selected spring tops and pants at 20% off for student members.",
    brand: "Linen Days",
    discountLabel: "20% off",
  },
  "frame-student-night": {
    title: "Student night pair ticket",
    summary: "Wednesday night pair ticket discounted by NT$120.",
    brand: "Frame Cinema",
    discountLabel: "NT$120 off",
  },
  "note-lab-year": {
    title: "Study suite annual plan 35% off",
    summary: "Discounted annual plan for notes, scheduling, and reference tools.",
    brand: "Note Lab",
    discountLabel: "35% off",
  },
  "ride-weekend": {
    title: "Weekend intercity ride NT$80 off",
    summary: "Fixed discount on selected Friday–Sunday routes.",
    brand: "Campus Ride",
    discountLabel: "NT$80 off",
  },
  "soft-wash-pack": {
    title: "3-wash laundry bundle",
    summary: "Save NT$60 on a three-wash bundle for dorm life.",
    brand: "Soft Wash",
    discountLabel: "Save NT$60",
  },
  "bean-dessert-club": {
    title: "Seasonal dessert member day 10% off",
    summary: "Student members get 10% off desserts every Tuesday.",
    brand: "Bean Corner",
    discountLabel: "10% off",
  },
  "frame-exhibition": {
    title: "Campus joint exhibition early bird",
    summary: "Early-bird ticket NT$50 off, includes a guide booklet.",
    brand: "Frame Cinema",
    discountLabel: "Early bird NT$50 off",
  },
};

const categoryEn: Record<string, string> = {
  food: "Food Deals",
  fashion: "Fashion",
  leisure: "Sports & Recreation",
  tech: "Tech",
  travel: "Transport",
  life: "Campus Life & Shopping",
  lifestyle: "Lifestyle",
  learning: "Learning & Research",
  health: "Health Care",
  sports: "Sports & Recreation",
};

const categoryDescEn: Record<string, string> = {
  food: "Coffee, brunch, late-night bites, and nearby campus restaurants",
  fashion: "Outfits, curated goods, and everyday supplies",
  leisure: "Movies, exhibitions, sports, and weekend events",
  tech: "Software subscriptions, accessories, and study tools",
  travel: "Public transit, car rental, and holiday travel",
  life: "Laundry, haircuts, study, and daily convenience",
  lifestyle: "Laundry, haircuts, study, and daily convenience",
  learning: "Developer tools, education software, and learning",
};

const campusDealEnBySlug: Record<
  string,
  Partial<{
    name: string;
    brand: string;
    summary: string;
    description: string;
    discountLabel: string;
    eligibility: string;
    howToUse: string;
    period: string;
    openHours: string;
    address: string;
  }>
> = {
  "fju-freedge": {
    name: "FJU Food Sharing Fridge",
    brand: "FJU Food Sharing Fridge",
    summary:
      "Free food and occasional daily supplies at Shude Hall LW110 on class-day afternoons.",
    description:
      "A campus food-sharing fridge run with USR and Jesuit Mission partners. On class days you can pick up bread, bento, milk, and sometimes daily supplies at Shude Hall LW110. Opening times and daily items follow Instagram (@fju_freedge) and the Facebook page. This is public campus welfare information, not a Campus Deal merchant coupon.",
    discountLabel: "Free",
    eligibility:
      "All faculty, staff, and students (others may join per official notices)",
    howToUse:
      "Go to Shude Hall LW110 on class days; check IG/FB for opening time and items. First come, first served.",
    period:
      "Follows the academic calendar; may pause during breaks or event days",
    openHours: "Class-day afternoons (confirm on FB/IG or on site)",
    address: "Shude Hall 1F, LW110, Fu Jen Catholic University",
  },
  "fju-office365": {
    name: "Office 365 Education",
    brand: "FJU Office 365",
    summary:
      "Current students can activate the school Office 365 Education account (studentID@cloud.fju.edu.tw).",
    description:
      "FJU provides Office 365 Education accounts. Since Feb 1, 2026 the format is studentID@cloud.fju.edu.tw. Set or reset your password on the campus Office 365 help page, then sign in at office.com. Accounts are removed about 30 days after leaving the university.",
    discountLabel: "Free education account",
    eligibility: "Current FJU faculty, staff, and students",
    howToUse:
      "Set your password on the campus Office 365 page, then sign in at office.com with studentID@cloud.fju.edu.tw.",
    period: "Valid while enrolled; removed about 30 days after leaving",
    openHours: "Year-round while enrolled",
    address: "Online service (account questions go to the IT Center website)",
  },
  "fju-campus-software": {
    name: "Campus Software & Microsoft Licensing",
    brand: "FJU IT Center",
    summary:
      "Download licensed campus software with your FJU single sign-on; activate Microsoft products per the rules.",
    description:
      "The IT Center campus software portal lets students download licensed titles after LDAP sign-in. Microsoft Windows/Office activation follows the IT Center student licensing guides. Available titles and terms depend on current campus contracts.",
    discountLabel: "Campus license",
    eligibility:
      "Current FJU students / staff (varies by software license)",
    howToUse:
      "Sign in to the campus software portal with LDAP; follow IT Center guides for Microsoft activation.",
    period: "Per each software lease / license term",
    openHours: "Per IT Center hours and license period",
    address: "Online service (IT Center)",
  },
  "fju-fitness-center": {
    name: "Wende Fitness Center",
    brand: "Wende Fitness Center",
    summary:
      "NT$30 per visit or NT$800 per semester for FJU students and staff with a valid campus ID.",
    description:
      "Located at Wende Hall B1. Bring a valid campus ID, towel, and proper workout clothes. Closed on holidays and when classes are cancelled. Details follow the PE Office site.",
    discountLabel: "NT$30 / NT$800 semester",
    eligibility: "Valid FJU student or staff ID holders",
    howToUse:
      "Pay and check in at the Wende Hall B1 fitness desk.",
    period: "Follows the academic calendar; closed on holidays",
    openHours:
      "Mon–Fri 12:10–13:30 & 15:40–21:00 (Wed afternoon from 13:40); closed on holidays",
    address: "Wende Hall B1 Fitness Center, Fu Jen Catholic University",
  },
  "fju-swimming-pool": {
    name: "FJU Swimming Pool (Year-1 benefit)",
    brand: "FJU Swimming Pool",
    summary:
      "First-year students may enter unlimited times with a Year-1 ID; Year 2+ need a swim pass.",
    description:
      "Per the PE Office: Year-1 students may enter with a Year-1 student ID without visit limits. Year 2 and above must purchase a semester swim pass. Check in at the pool desk and follow posted fee rules.",
    discountLabel: "Free for Year 1",
    eligibility:
      "Year 1: Year-1 student ID; Year 2+: swim pass required",
    howToUse:
      "Check in at the pool desk; Year 1 show ID, others pay and register as required.",
    period: "Per PE Office fee rules and semester notices",
    openHours: "Ask the pool desk or follow PE Office notices",
    address: "FJU Swimming Pool, No. 510 Zhongzheng Rd, Xinzhuang Dist, New Taipei City",
  },
  "fju-clinic": {
    name: "FJU Clinic Registration Discount",
    brand: "FJU Clinic",
    summary:
      "Valid FJU student ID holders pay NT$50 registration; clinic is on Guoxi Hall 1F.",
    description:
      "The AY 114 freshman handbook lists Guoxi Hall 1F clinic registration at NT$50 with a valid FJU student ID. Present your ID at the desk; final fees follow on-site notices.",
    discountLabel: "Registration NT$50",
    eligibility: "Holders of a valid FJU student ID",
    howToUse: "Present your student ID when registering at the clinic desk.",
    period: "Per clinic and university notices",
    openHours: "Per clinic hours",
    address: "Guoxi Hall 1F, Fu Jen Catholic University",
  },
  "fju-english-reward": {
    name: "English Proficiency Reward",
    brand: "FJU Bilingual Education Center",
    summary:
      "Students meeting the stated exam scores and application rules may claim a NT$1,000 reward.",
    description:
      "Students who take GEPT/Peili and reach CEFR B2 on any two skills may apply for a NT$1,000 English proficiency reward, subject to funding. College-level rewards cannot be double-claimed with the university reward.",
    discountLabel: "NT$1,000 reward",
    eligibility:
      "Enrolled students who meet the exam score and application criteria",
    howToUse:
      "After qualifying, apply via the Bilingual Education Center / official process.",
    period: "Subject to program funding and current notices",
    openHours: "Per each round and application notice",
    address: "Online / on-campus application (per notice)",
  },
  "fju-super-easycard": {
    name: "Super EasyCard Student ID",
    brand: "FJU Super EasyCard Student ID",
    summary:
      "Rolled out for new students from AY 114; includes new-account offers and partner cashback campaigns.",
    description:
      "FJU’s Super EasyCard student ID may include new-account offers and partner cashback. Eligibility, codes, and store lists follow university and EasyCard notices.",
    discountLabel: "Student ID rewards",
    eligibility: "Enrolled FJU students (per university & EasyCard rules)",
    howToUse:
      "Activate the EasyCard student ID per campus notices, then spend at partner outlets or claim new-student offers.",
    period: "Per university and EasyCard notices",
    openHours: "Per campus and EasyCard notices",
    address: "No. 510 Zhongzheng Rd, Xinzhuang Dist, New Taipei City (student ID services follow campus notices)",
  },
  "fju-campus-convenience": {
    name: "Campus Convenience Store Discount",
    brand: "Campus convenience stores",
    summary:
      "AY 114 handbook listed 10% off with student ID; current outlets still need confirmation.",
    discountLabel: "10% off (to confirm)",
    eligibility: "Valid FJU student ID holders (to confirm)",
    howToUse: "Present student ID at checkout (confirm with stores).",
    period: "Pending confirmation",
  },
  "fju-foodpanda-sa": {
    name: "foodpanda × FJU Student Association",
    brand: "foodpanda × FJU SA",
    summary:
      "Paying SA members may apply for a student account; notices mention 31% off × 2 and PandaPro trial — verify with SA before relying on it.",
    discountLabel: "31% off × 2 (to verify)",
    eligibility: "Paying FJU SA members (to verify)",
    howToUse:
      "Apply via SA notices; promo code reported as goodmeal.",
    period: "Reported through 2026/12/31; limited — pending verification",
  },
  "fju-hospital-discount": {
    name: "FJU Hospital Student Discount",
    brand: "FJU Hospital",
    summary:
      "Older campus materials listed 20% off registration and 10% off room upgrades; confirm current fees with the hospital.",
    discountLabel: "20% off registration (to confirm)",
    eligibility: "Enrolled FJU students (pending hospital confirmation)",
    howToUse: "Present student ID when seeking care (to confirm).",
    period: "Pending hospital confirmation",
  },
  "fju-hospital-b1-food": {
    name: "Hospital B1 Food Court Student Discount",
    brand: "Hospital B1 Food Court",
    summary:
      "The freshman handbook mentions student discounts, without listing rates per shop.",
    discountLabel: "Student discount (details TBD)",
    eligibility: "Valid FJU student ID holders (to confirm)",
    howToUse: "Present student ID at checkout (shop terms TBD).",
    period: "Pending shop-by-shop confirmation",
  },
  "fju-gept-free": {
    name: "Free GEPT (Peili) Exam Sessions",
    brand: "GEPT / Peili",
    summary:
      "The university periodically opens free exam seats; the 115-1 cohort has ended — republish when the next round is announced.",
    discountLabel: "Free exam (next round TBD)",
    eligibility:
      "Enrolled students (bilingual-program colleges prioritized per cohort)",
    howToUse: "Register online within the cohort window.",
    period: "115-1 ended; wait for the next announcement",
  },
};

export function localizeCampusCategory(
  category: CampusExploreCategory,
  locale: Locale,
) {
  if (locale === "en") {
    return presentText(locale, category.nameZh, category.nameEn || categoryEn[category.slug]);
  }
  return category.nameZh;
}

export function campusDealEnglishName(slug?: string | null, nameEn?: string | null) {
  const english = (nameEn ?? "").trim();
  if (english && !/[\u3400-\u9fff]/.test(english)) return english;
  return (slug && campusDealEnBySlug[slug]?.name) || "";
}

export function localizeCampusDeal(item: CampusExploreItem, locale: Locale) {
  const en = campusDealEnBySlug[item.slug];
  return {
    name: pickLocalized(locale, item.nameZh, en?.name ?? item.nameEn),
    brand: pickLocalized(
      locale,
      item.brandNameZh || item.nameZh,
      en?.brand ?? item.nameEn,
    ),
    summary: pickLocalized(locale, item.summaryZh, item.summaryEn || en?.summary),
    description: pickLocalized(locale, item.descriptionZh, item.descriptionEn || en?.description),
    discountLabel: pickLocalized(
      locale,
      item.discountLabel,
      en?.discountLabel || item.discountLabelEn,
    ),
    eligibility: pickLocalized(locale, item.eligibilityZh, item.eligibilityEn || en?.eligibility),
    conditions: pickLocalized(locale, item.conditionsZh, item.conditionsEn),
    howToUse: pickLocalized(locale, item.howToUseZh, item.howToUseEn || en?.howToUse),
    period: pickLocalized(
      locale,
      item.periodNoteZh || item.openHours,
      en?.period ||
        en?.openHours ||
        (item.sourceKind === "official_library"
          ? "Follow the library's latest license and notices"
          : undefined),
    ),
    openHours: pickLocalized(locale, item.openHours, en?.openHours),
    address: pickLocalized(locale, item.address, en?.address),
  };
}

const merchantEn: Record<string, { name: string; short: string; description: string }> = {
  "bean-corner": {
    name: "Bean Corner",
    short: "Pour-over coffee and light bites near campus",
    description:
      "Bean Corner focuses on single-origin pour-over and seasonal desserts — a warm corner for studying and hanging out.",
  },
  "linen-days": {
    name: "Linen Days",
    short: "Soft-tone apparel for student wardrobes",
    description:
      "Natural fabrics and neutral colors for everyday student outfits, with seasonal student offers.",
  },
  "frame-cinema": {
    name: "Frame Cinema",
    short: "Indie screenings and student night deals",
    description:
      "Regular indie film nights and campus collaborations with student-friendly pricing.",
  },
  "note-lab": {
    name: "Note Lab",
    short: "Study software and device accessories",
    description:
      "Learning tool subscriptions and accessories to support studying and creating.",
  },
  "campus-ride": {
    name: "Campus Ride",
    short: "Intercity rides and weekend stay discounts",
    description:
      "Connects intercity travel and youth stays for easier trips home and short getaways.",
  },
  "soft-wash": {
    name: "Soft Wash",
    short: "Self-service laundry and daily cleaning",
    description:
      "Campus-area laundry and seasonal cleaning services for everyday dorm life.",
  },
  "demo-store": {
    name: "Shiguang Daily Cafe",
    short: "An everyday cafe a short walk from Fu Jen University Station",
    description:
      "An everyday cafe about a five-minute walk from Fu Jen University Station. Weekdays bring pour-over coffee, lattes, and simple brunch, and students are welcome to sit with a laptop. Show a Campus Deal student coupon to use the current offer. It cannot be combined with other discounts.",
  },
};

const storyEn: Record<string, { title: string; excerpt: string }> = {
  "s-1": {
    title: "A half-off latte outside the library on a rainy day",
    excerpt:
      "Twenty minutes between classes — we edited a report by the window at Bean Corner while the rain kept us focused.",
  },
  "s-2": {
    title: "Club movie night: two tickets, a whole weekend of talk",
    excerpt:
      "After an indie film we talked all the way to late-night snacks. A deal became the start of a gathering.",
  },
  "s-3": {
    title: "Seasonal shopping without impulse: use the student discount slowly",
    excerpt:
      "Linen Days’ neutrals last longer. Buying only two pieces this season made the wardrobe feel better.",
  },
};

export function categoryEnglishDescription(slug?: string | null) {
  return (slug && categoryDescEn[slug]) || "";
}

export function localizeCategoryName(category: Category, locale: Locale) {
  if (locale === "en") {
    return presentText(locale, category.nameZh, categoryEn[category.slug] ?? category.nameEn);
  }
  return category.nameZh;
}

export function merchantInitials(merchant: Merchant, locale: Locale) {
  if (locale !== "en") return merchant.logoInitials || merchant.nameZh.slice(0, 2);
  const name = localizeMerchant(merchant, locale).name;
  const words = name.split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return (words[0] || name).slice(0, 2).toUpperCase();
}

export function merchantEnglishName(slug?: string | null, nameEn?: string | null) {
  const english = (nameEn ?? "").trim();
  if (english && !/[\u3400-\u9fff]/.test(english)) return english;
  return (slug && merchantEn[slug]?.name) || "";
}

export function localizeMerchant(merchant: Merchant, locale: Locale) {
  if (locale !== "en") {
    return {
      name: merchant.nameZh,
      short: merchant.shortDescriptionZh,
      description: merchant.descriptionZh,
    };
  }
  const en = merchantEn[merchant.slug];
  return {
    name: presentText(locale, merchant.nameZh, en?.name ?? merchant.nameEn),
    short: presentText(locale, merchant.shortDescriptionZh, en?.short),
    description: presentText(locale, merchant.descriptionZh, en?.description),
  };
}

export function offerEnglishTitle(slug?: string | null, titleEn?: string | null) {
  const english = (titleEn ?? "").trim();
  if (english && !/[\u3400-\u9fff]/.test(english)) return english;
  return (slug && offerEnBySlug[slug]?.title) || "";
}

export function offerEnglishDiscount(slug?: string | null, discountEn?: string | null) {
  const english = (discountEn ?? "").trim();
  if (english && !/[\u3400-\u9fff]/.test(english)) return english;
  return (slug && offerEnBySlug[slug]?.discountLabel) || "";
}

export function localizeOffer(offer: Offer, locale: Locale) {
  const en = offerEnBySlug[offer.slug];
  return {
    title: pickLocalized(locale, offer.titleZh, offer.titleEn || en?.title),
    summary: pickLocalized(locale, offer.summaryZh, offer.summaryEn || en?.summary),
    description: pickLocalized(locale, offer.descriptionZh, offer.descriptionEn || en?.description),
    eligibility: pickLocalized(locale, offer.eligibilityZh, offer.eligibilityEn || en?.eligibility),
    howToUse: pickLocalized(locale, offer.howToUseZh, offer.howToUseEn || en?.howToUse),
    region: pickLocalized(locale, offer.regionNoteZh, en?.region),
    terms: presentList(locale, offer.termsZh, en?.terms),
    brand: pickLocalized(locale, offer.brandNameZh ?? "", en?.brand) || presentText(locale, offer.brandNameZh),
    discountLabel: pickLocalized(locale, offer.discountLabel, offer.discountLabelEn || en?.discountLabel),
    source: sourceLabel(offer.sourceType, locale, offer.dealType),
    redemption: redemptionLabel(offer.redemptionType, locale),
  };
}

export function localizeStory(
  story: { id: string; titleZh: string; excerptZh: string },
  locale: Locale,
) {
  if (locale !== "en") {
    return { title: story.titleZh, excerpt: story.excerptZh };
  }
  const en = storyEn[story.id];
  return {
    title: presentText(locale, story.titleZh, en?.title),
    excerpt: presentText(locale, story.excerptZh, en?.excerpt),
  };
}
