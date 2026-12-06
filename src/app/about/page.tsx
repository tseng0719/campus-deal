"use client";

import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function AboutPage() {
  const { t } = useLocale();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <SectionHeading
        eyebrow="ABOUT"
        title={t.aboutTitle}
        description={t.aboutDesc}
      />

      <div className="grid gap-10 border-y border-brand-deep/10 py-12 md:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5 text-base leading-8 text-brand-deep/75 md:text-lg">
          <p>{t.aboutP1}</p>
          <p>{t.aboutP2}</p>
          <p className="font-serif text-xl text-brand-deep md:text-2xl">
            Spend Less, Live More.
          </p>
        </div>
        <div className="bg-[#F3EFE3] p-7">
          <p className="font-serif text-lg text-brand-deep">{t.aboutCare}</p>
          <ul className="mt-4 space-y-3 text-base leading-7 text-brand-deep/75">
            <li>— {t.aboutCare1}</li>
            <li>— {t.aboutCare2}</li>
            <li>— {t.aboutCare3}</li>
            <li>— {t.aboutCare4}</li>
          </ul>
        </div>
      </div>

      <div className="grid gap-6 py-12 md:grid-cols-3">
        {[
          { title: t.roleStudent, text: t.roleStudentDesc },
          { title: t.roleMerchant, text: t.roleMerchantDesc },
          { title: t.roleAdmin, text: t.roleAdminDesc },
        ].map((item) => (
          <div key={item.title} className="border-t border-brand-deep/15 pt-5">
            <h3 className="font-serif text-2xl text-brand-deep">{item.title}</h3>
            <p className="mt-3 text-base leading-7 text-brand-deep/70">
              {item.text}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 bg-brand-mint/35 p-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-2xl text-brand-deep">{t.startTogether}</p>
          <p className="mt-2 text-base text-brand-deep/70">{t.startTogetherDesc}</p>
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
