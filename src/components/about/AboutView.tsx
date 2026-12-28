"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const careIcons = [
  "/campus-deal-assets/icons/drinks.png",
  "/campus-deal-assets/icons/study.png",
  "/campus-deal-assets/icons/lifestyle.png",
  "/campus-deal-assets/cards/bookstore.png",
] as const;

const roleArt = [
  { src: "/campus-deal-assets/icons/study.png", tone: "bg-brand-mint/25" },
  { src: "/campus-deal-assets/cards/coffee.png", tone: "bg-brand-peach/35" },
  { src: "/campus-deal-assets/hero/campus-hero.png", tone: "bg-brand-butter/30" },
] as const;

export function AboutView() {
  const { t, locale } = useLocale();
  const en = locale === "en";
  const cares = [t.aboutCare1, t.aboutCare2, t.aboutCare3, t.aboutCare4];
  const roles = [
    { title: t.roleStudent, text: t.roleStudentDesc, ...roleArt[0] },
    { title: t.roleMerchant, text: t.roleMerchantDesc, ...roleArt[1] },
    { title: t.roleAdmin, text: t.roleAdminDesc, ...roleArt[2] },
  ];

  return (
    <div className="overflow-hidden">
      <section className="relative bg-[#d7e6ea]">
        <div className="relative min-h-[20rem] md:min-h-[26rem]">
          <Image
            src="/campus-deal-assets/hero/campus-hero.png"
            alt=""
            fill
            preload
            className="object-cover object-[70%_center] md:object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-cream/88 via-brand-cream/55 to-transparent" />
          <div className="relative z-10 mx-auto flex min-h-[20rem] max-w-6xl items-end px-5 pb-16 pt-12 md:min-h-[26rem] md:items-center md:px-8 md:pb-20">
            <div className="max-w-xl">
              <p className="text-sm tracking-[0.16em] text-brand-teal">ABOUT</p>
              <h1 className="magazine-title mt-2 text-4xl leading-tight md:text-5xl">{t.aboutTitle}</h1>
              <span className="magazine-underline" />
              <p className="mt-4 max-w-md font-wenkai text-lg leading-8 text-brand-deep md:max-w-lg md:text-xl">{t.aboutDesc}</p>
            </div>
          </div>
          <svg
            className="absolute inset-x-0 bottom-0 z-10 h-12 w-full text-brand-cream md:h-16"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              fill="currentColor"
              d="M0 62C180 118 340 18 540 52C760 90 920 16 1120 48C1260 70 1360 92 1440 58V120H0Z"
            />
          </svg>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-[0.9fr_1.1fr] md:px-8 md:py-16">
        <div className="relative mx-auto aspect-[5/4] w-full max-w-md overflow-hidden rounded-[2rem] bg-brand-butter/20 md:aspect-[4/5]">
          <Image
            src="/campus-deal-assets/cards/bookstore.png"
            alt=""
            fill
            className="object-cover object-center"
            sizes="(min-width: 768px) 420px, 90vw"
          />
        </div>
        <div>
          <p className="text-sm tracking-[0.12em] text-brand-teal">{en ? "OUR STORY" : "我們的起點"}</p>
          <h2 className="magazine-title mt-2 text-3xl md:text-[2.2rem]">
            {en ? "A calmer way to find student deals" : "把折扣整理成貼近日常的生活資訊"}
          </h2>
          <div className="mt-6 space-y-4 text-base leading-8 text-brand-ink md:text-lg">
            <p>{t.aboutP1}</p>
            <p>{t.aboutP2}</p>
          </div>
          <p className="mt-8 font-display text-3xl text-brand-deep md:text-4xl">Spend Less, Live More.</p>
        </div>
      </section>

      <section className="bg-brand-surface/80">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
          <p className="text-sm tracking-[0.12em] text-brand-teal">{en ? "VALUES" : "日常原則"}</p>
          <h2 className="magazine-title mt-2 text-3xl">{t.aboutCare}</h2>
          <span className="magazine-underline" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {cares.map((item, index) => (
              <li key={item} className="flex items-start gap-4 rounded-[1.6rem] bg-brand-cream px-5 py-5">
                <span className="relative mt-0.5 h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-white">
                  <Image src={careIcons[index]} alt="" fill className="object-cover" sizes="56px" />
                </span>
                <p className="pt-2 text-base leading-7 text-brand-deep md:text-lg">{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <p className="text-sm tracking-[0.12em] text-brand-teal">{en ? "WHO IT SERVES" : "一起使用的人"}</p>
        <h2 className="magazine-title mt-2 text-3xl">{en ? "Students, merchants, and the platform" : "學生、商家與平台"}</h2>
        <span className="magazine-underline" />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {roles.map((role) => (
            <article key={role.title} className={`overflow-hidden rounded-[1.8rem] ${role.tone}`}>
              <div className="relative h-40">
                <Image src={role.src} alt="" fill className="object-cover" sizes="(min-width: 768px) 30vw, 90vw" />
              </div>
              <div className="px-5 py-5">
                <h3 className="font-serif text-2xl text-brand-deep">{role.title}</h3>
                <p className="mt-3 text-base leading-7 text-brand-muted">{role.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16 md:px-8 md:pb-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-deep px-6 py-10 text-brand-cream md:px-10 md:py-12">
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-wenkai text-3xl text-brand-cream">{t.startTogether}</h2>
              <p className="mt-3 max-w-lg text-base leading-7 text-brand-cream/80">{t.startTogetherDesc}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button href="/register/student" variant="accent">
                {t.becomeStudent}
              </Button>
              <Button href="/register/merchant" variant="secondary" className="bg-brand-cream/15 text-brand-cream hover:bg-brand-cream/25">
                {t.applyMerchant}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
