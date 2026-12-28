import { redirect } from "next/navigation";

export default function StudentSavingsPage() {
  redirect("/student/coupons?view=used");
}
