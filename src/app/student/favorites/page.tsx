import Link from "next/link";
import { offers } from "@/data/mock";

export default function StudentFavoritesPage() {
  const favs = offers.slice(0, 3);
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">我的收藏</h1>
      <div className="mt-8 space-y-4">
        {favs.map((offer) => (
          <Link
            key={offer.id}
            href={`/offers/${offer.slug}`}
            className="block border-t border-brand-deep/15 py-4 hover:text-brand-teal"
          >
            <p className="font-serif text-lg">{offer.titleZh}</p>
            <p className="mt-1 text-sm text-brand-deep/60">{offer.discountLabel}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
