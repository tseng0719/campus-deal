"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { updateUserPermissions } from "@/app/admin/ops-actions";
import { Button } from "@/components/ui/Button";
import { roleLabel, type AccountRole } from "@/lib/roles";
import { isStudentStatus, studentStatusLabel, type StudentStatus } from "@/lib/student-status";

export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  universityId: string;
  studentStatus: string;
  applicationStatus: string;
  hasMerchant: boolean;
  createdAt: string;
  lastSignIn: string;
  isSelf: boolean;
};

type School = { id: string; name: string; active: boolean };

const roles: AccountRole[] = ["student", "merchant", "university_admin", "super_admin"];
const statuses: StudentStatus[] = ["unverified", "pending", "verified", "rejected"];
const statusText = (value: string) => studentStatusLabel(isStudentStatus(value) ? value : "unverified");

function UserEditor({ user, schools, onDone }: { user: ManagedUser; schools: School[]; onDone: () => void }) {
  const router = useRouter();
  const [role, setRole] = useState<AccountRole>(user.role);
  const [school, setSchool] = useState(user.universityId);
  const [status, setStatus] = useState(user.studentStatus);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setPending(true);
    setMessage("");
    const formData = new FormData();
    formData.set("user_id", user.id);
    formData.set("role", role);
    formData.set("university_id", school);
    formData.set("student_status", role === "student" ? status : "");
    const result = await updateUserPermissions(formData);
    setPending(false);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    router.refresh();
    onDone();
  }

  return (
    <form
      className="mt-4 grid gap-3 rounded-2xl border border-brand-deep/10 bg-brand-surface p-4 sm:grid-cols-3"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <label className="block text-sm">
        角色
        <select value={role} onChange={(event) => setRole(event.target.value as AccountRole)} className="field-input">
          <option value="student">學生</option>
          <option value="university_admin">學校管理員</option>
          {user.hasMerchant || user.role === "merchant" ? <option value="merchant">商家</option> : null}
        </select>
      </label>
      {role !== "merchant" ? (
        <label className="block text-sm">
          {role === "university_admin" ? "管理學校" : "所屬學校"}
          <select value={school} onChange={(event) => setSchool(event.target.value)} required={role === "university_admin"} className="field-input">
            <option value="">{role === "university_admin" ? "請選擇學校" : "未設定"}</option>
            {schools
              .filter((item) => item.active || item.id === user.universityId)
              .map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
          </select>
        </label>
      ) : null}
      {role === "student" ? (
        <label className="block text-sm">
          學生驗證狀態
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="field-input">
            {statuses.map((item) => (
              <option key={item} value={item}>{studentStatusLabel(item)}</option>
            ))}
          </select>
        </label>
      ) : null}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
        <Button type="submit" disabled={pending} className="px-4 py-1.5 text-sm">{pending ? "儲存中…" : "儲存權限"}</Button>
        <Button type="button" variant="secondary" className="px-4 py-1.5 text-sm" onClick={onDone}>取消</Button>
        {message ? <p role="alert" className="text-sm text-brand-coral">{message}</p> : null}
      </div>
    </form>
  );
}

export function UserPermissionManager({ users, schools, editable }: { users: ManagedUser[]; schools: School[]; editable: boolean }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [school, setSchool] = useState("");
  const [sort, setSort] = useState<"name" | "role" | "joined">("joined");
  const [columns, setColumns] = useState({ email: true, school: true, status: true, joined: true });
  const [editing, setEditing] = useState<string | null>(null);
  const schoolNames = useMemo(() => new Map(schools.map((item) => [item.id, item.name])), [schools]);
  const usedSchools = schools.filter((item) => users.some((user) => user.universityId === item.id));

  const needle = query.trim().toLowerCase();
  const visible = users
    .filter(
      (user) =>
        (!role || user.role === role) &&
        (!school || user.universityId === school) &&
        (!needle || `${user.name} ${user.email}`.toLowerCase().includes(needle)),
    )
    .sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name, "zh-Hant");
      if (sort === "role") return a.role.localeCompare(b.role);
      return (b.createdAt || "").localeCompare(a.createdAt || "");
    });

  return (
    <div className="mt-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {roles.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={role === item}
            onClick={() => setRole(role === item ? "" : item)}
            className={`rounded-2xl border px-4 py-3 text-left ${role === item ? "border-brand-deep/40 bg-brand-sage/25" : "border-brand-deep/10 bg-brand-surface"}`}
          >
            <p className="text-xs text-brand-teal">{roleLabel(item, "x")}</p>
            <p className="mt-1 font-serif text-2xl text-brand-deep">{users.filter((user) => user.role === item).length}</p>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜尋名稱或電子郵件"
          aria-label="搜尋使用者"
          className="field-input"
        />
        <select value={role} onChange={(event) => setRole(event.target.value)} aria-label="篩選角色" className="field-input">
          <option value="">全部角色</option>
          {roles.map((item) => (
            <option key={item} value={item}>{roleLabel(item, "x")}</option>
          ))}
        </select>
        <select value={school} onChange={(event) => setSchool(event.target.value)} aria-label="篩選學校" className="field-input">
          <option value="">全部學校</option>
          {usedSchools.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-brand-deep">
        <label>
          排序
          <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} className="ml-1 border border-brand-deep/20 bg-white px-2 py-1">
            <option value="joined">加入時間</option>
            <option value="name">名稱</option>
            <option value="role">角色</option>
          </select>
        </label>
        <details>
          <summary className="cursor-pointer">顯示欄位</summary>
          <div className="mt-2 flex flex-wrap gap-2">
            {([
              ["email", "電子郵件"],
              ["school", "學校"],
              ["status", "學生狀態"],
              ["joined", "加入時間"],
            ] as const).map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={columns[key]}
                  onChange={(event) => setColumns((current) => ({ ...current, [key]: event.target.checked }))}
                />
                {label}
              </label>
            ))}
          </div>
        </details>
      </div>

      <ul className="mt-5">
        {visible.map((user) => (
          <li key={user.id} className="border-t border-brand-deep/12 py-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-serif text-lg text-brand-deep">
                  {user.name}
                  {user.isSelf ? <span className="ml-2 font-sans text-xs text-brand-muted">（你）</span> : null}
                </p>
                {columns.email && user.email ? <p className="break-all text-brand-muted">{user.email}</p> : null}
                <p className="mt-1 text-brand-deep/75">
                  {roleLabel(user.role, user.universityId)}
                  {columns.school && user.role !== "merchant" ? ` · ${user.role === "super_admin" ? "全站" : schoolNames.get(user.universityId) || "未設定學校"}` : ""}
                  {columns.status && user.role === "student" ? ` · ${statusText(user.studentStatus)}` : ""}
                  {columns.status && user.role === "student" && user.applicationStatus && user.applicationStatus !== user.studentStatus
                    ? ` · 申請 ${statusText(user.applicationStatus)}`
                    : ""}
                </p>
                {columns.joined ? (
                  <p className="mt-0.5 text-xs text-brand-muted">
                    加入 {user.createdAt || "—"}
                    {user.lastSignIn ? ` · 最近登入 ${user.lastSignIn}` : ""}
                  </p>
                ) : null}
              </div>
              {editable && user.role !== "super_admin" && editing !== user.id ? (
                <Button type="button" variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => setEditing(user.id)}>
                  管理權限
                </Button>
              ) : null}
            </div>
            {editing === user.id ? <UserEditor user={user} schools={schools} onDone={() => setEditing(null)} /> : null}
          </li>
        ))}
        {!visible.length ? <li className="py-4 text-sm text-brand-muted">沒有符合條件的使用者。</li> : null}
      </ul>
    </div>
  );
}
