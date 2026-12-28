"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setSchoolAdmin } from "@/app/admin/ops-actions";
import { Button } from "@/components/ui/Button";

type Option = { id: string; name: string };

export function AssignSchoolAdmin({ members, schools }: { members: Option[]; schools: Option[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <form
      className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setPending(true);
        setMessage("");
        void setSchoolAdmin(formData).then((result) => {
          setPending(false);
          setMessage(result.error || "已指派學校管理員");
          if (!result.error) router.refresh();
        });
      }}
    >
      <label className="block text-sm">
        會員
        <select name="user_id" required defaultValue="" className="field-input">
          <option value="">請選擇會員</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>{member.name}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        學校
        <select name="university_id" required defaultValue="" className="field-input">
          <option value="">請選擇學校</option>
          {schools.map((school) => (
            <option key={school.id} value={school.id}>{school.name}</option>
          ))}
        </select>
      </label>
      <Button type="submit" disabled={pending}>指派</Button>
      {message ? <p role="status" className="text-sm text-brand-deep/70 sm:col-span-3">{message}</p> : null}
    </form>
  );
}

export function RevokeSchoolAdmin({ userId }: { userId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <div className="space-y-1">
      <Button
        variant="secondary"
        className="px-3 py-1.5 text-xs"
        disabled={pending}
        onClick={() => {
          if (!window.confirm("確定要移除這位學校管理員的權限嗎？")) return;
          const formData = new FormData();
          formData.set("user_id", userId);
          setPending(true);
          void setSchoolAdmin(formData).then((result) => {
            setPending(false);
            setMessage(result.error || "");
            if (!result.error) router.refresh();
          });
        }}
      >
        移除權限
      </Button>
      {message ? <p className="text-xs text-brand-deep/70">{message}</p> : null}
    </div>
  );
}
