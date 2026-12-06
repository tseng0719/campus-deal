export default function AdminMembersPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">會員管理</h1>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="border-b border-brand-deep/15 text-brand-deep/60">
            <tr>
              <th className="py-2 font-medium">名稱</th>
              <th className="py-2 font-medium">角色</th>
              <th className="py-2 font-medium">狀態</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["小榆", "學生", "待審核"],
              ["豆隅咖啡", "商家", "已通過"],
              ["平台管理員", "Admin", "啟用"],
            ].map((row) => (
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
