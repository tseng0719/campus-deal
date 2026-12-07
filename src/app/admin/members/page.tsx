"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function AdminMembersPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const rows = en
    ? [
        ["Yu", "Student", "Pending"],
        ["Bean Corner", "Merchant", "Approved"],
        ["Platform admin", "Admin", "Active"],
      ]
    : [
        ["小榆", "學生", "待審核"],
        ["豆隅咖啡", "商家", "已通過"],
        ["平台管理員", "Admin", "啟用"],
      ];

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Members" : "會員管理"}
      </h1>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="border-b border-brand-deep/15 text-brand-deep/60">
            <tr>
              <th className="py-2 font-medium">{en ? "Name" : "名稱"}</th>
              <th className="py-2 font-medium">{en ? "Role" : "角色"}</th>
              <th className="py-2 font-medium">{en ? "Status" : "狀態"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]} className="border-b border-brand-deep/10">
                {row.map((cell) => (
                  <td key={cell} className="py-3">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
