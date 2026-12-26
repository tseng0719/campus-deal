"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function AboutPage() {
  const { t } = useLocale();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <div className="relative">
        <div className="pointer-events-none absolute right-0 top-0 hidden h-20 w-20 opacity-80 md:block">
          <Image
            src="/campus-deal-assets/decor/flowers.png"
            alt=""
            fill
            className="object-contain"
            sizes="80px"
          />
        </div>
        <SectionHeading
          eyebrow="ABOUT"
          title={t.aboutTitle}
          description={t.aboutDesc}
          className="mb-0 md:mb-0"
        />
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5 text-base leading-8 text-brand-ink md:text-lg">
          <p>{t.aboutP1}</p>
          <p>{t.aboutP2}</p>
          <p className="font-serif text-xl text-brand-deep md:text-2xl">
            Spend Less, Live More.
          </p>
        </div>
        <div className="text-brand-deep">
          <p className="font-serif text-lg">{t.aboutCare}</p>
          <ul className="mt-4 space-y-3 text-base leading-7">
            <li className="border-l-2 border-brand-sage pl-3">{t.aboutCare1}</li>
            <li className="border-l-2 border-brand-sage pl-3">{t.aboutCare2}</li>
            <li className="border-l-2 border-brand-sage pl-3">{t.aboutCare3}</li>
            <li className="border-l-2 border-brand-sage pl-3">{t.aboutCare4}</li>
          </ul>
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[
          { title: t.roleStudent, text: t.roleStudentDesc, tone: "bg-brand-mint/25" },
          { title: t.roleMerchant, text: t.roleMerchantDesc, tone: "bg-brand-peach/30" },
          { title: t.roleAdmin, text: t.roleAdminDesc, tone: "bg-brand-butter/25" },
        ].map((item) => (
          <div key={item.title} className="border-b border-brand-deep/8 pb-4">
            <h3 className="font-serif text-2xl text-brand-deep">{item.title}</h3>
            <p className="mt-3 text-base leading-7 text-brand-muted">
              {item.text}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-col gap-3 text-brand-deep sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-2xl">{t.startTogether}</p>
          <p className="mt-2 text-base text-brand-muted">{t.startTogetherDesc}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/register/student">{t.becomeStudent}</Button>
          <Button href="/register/merchant" variant="secondary">
            {t.applyMerchant}
          </Button>
        </div>
      </div>
    </div>
  );
}
