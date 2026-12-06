import { categories } from "@/data/mock";

export default function AdminCategoriesPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">分類管理</h1>
      <ul className="mt-8 space-y-3">
        {categories.map((c) => (
          <li key={c.id} className="border-t border-brand-deep/15 pt-3">
            <p className="font-serif text-lg text-brand-deep">{c.nameZh}</p>
            <p className="text-sm text-brand-deep/60">{c.descriptionZh}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
