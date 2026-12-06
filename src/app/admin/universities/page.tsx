import { universities } from "@/data/mock";

export default function AdminUniversitiesPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">學校管理</h1>
      <ul className="mt-8 space-y-3">
        {universities.map((u) => (
          <li key={u.id} className="border-t border-brand-deep/15 pt-3 text-sm">
            <span className="font-serif text-lg text-brand-deep">{u.nameZh}</span>
            <span className="ml-3 text-brand-deep/55">
              {u.city} · {u.nameEn}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
