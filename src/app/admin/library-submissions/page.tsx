import { redirect } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-scope";
import { adminHref } from "@/lib/roles";

export default async function LibrarySubmissionsRedirect() {
  const scope = await requireAdminPage("/admin/submissions");
  redirect(adminHref("/admin/submissions", scope.role === "super_admin"));
}
