import { redirect } from "next/navigation";

export default function LibrarySubmissionsRedirect() {
  redirect("/admin/submissions");
}
