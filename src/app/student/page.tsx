import { AnnouncementBanner } from "@/components/student/AnnouncementBanner";
import { StudentHome, type StudentHomeData } from "@/components/student/StudentHome";
import { offerEnglishTitle } from "@/lib/i18n/localize";
import { loadPhoto } from "@/lib/content-photos";
import { cleanNotificationBody, daysLeft, formatStudentDate, formatStudentTime, hasPassed } from "@/lib/student-format";
import { loadStudentIdentity } from "@/lib/student-identity";
import { createClient } from "@/lib/supabase/server";

const empty: StudentHomeData = {
  name: "",
  saved: 0,
  pending: 0,
  unread: 0,
  coupons: 0,
  used: 0,
  status: "unverified",
  awaitingSync: false,
  school: null,
  notices: [],
  expiring: [],
  attention: [],
};

export default async function StudentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <StudentHome data={empty} />;

  const [campusFav, offerFav, submissions, unread, notices, coupons, identity, profile, announcement] = await Promise.all([
    supabase.from("campus_resource_favorites").select("item_id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("favorites").select("offer_id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase
      .from("campus_resource_submissions")
      .select("id, name_zh, name_en, status")
      .eq("submitter_id", user.id)
      .in("status", ["pending", "revision_required", "draft"])
      .order("created_at", { ascending: false }),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .is("read_at", null),
    supabase
      .from("notifications")
      .select("id, title_zh, title_en, body_zh, body_en, href, read_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("coupons")
      .select("id, status, expires_at, offers(title, title_en, slug)")
      .eq("user_id", user.id)
      .in("status", ["claimed", "used"]),
    loadStudentIdentity(user.id),
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("announcements")
      .select("id, title, body, title_en, body_en")
      .eq("is_published", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle(),
  ]);
  const announcementRow = announcement.error
    ? (
        await supabase
          .from("announcements")
          .select("id, title, body")
          .eq("is_published", true)
          .order("published_at", { ascending: false, nullsFirst: false })
          .limit(1)
          .maybeSingle()
      ).data
    : announcement.data;

  const { data: school } = identity?.universityId
    ? await supabase
        .from("universities")
        .select("id, slug, name_zh, name_en, explore_open")
        .eq("id", identity.universityId)
        .maybeSingle()
    : { data: null };

  const couponRows = coupons.data ?? [];
  const ready = couponRows.filter((row) => row.status === "claimed" && !hasPassed(row.expires_at));
  const submissionRows = submissions.data ?? [];
  const announcementPhoto = await loadPhoto("announcement", announcementRow?.id);

  return (
    <>
    {announcementRow ? (
      <AnnouncementBanner
        title={announcementRow.title}
        body={announcementRow.body}
        titleEn={"title_en" in announcementRow ? String(announcementRow.title_en ?? "") : ""}
        bodyEn={"body_en" in announcementRow ? String(announcementRow.body_en ?? "") : ""}
        photoUrl={announcementPhoto}
      />
    ) : null}
    <StudentHome
      data={{
        name: profile.data?.display_name ?? "",
        saved: (campusFav.count ?? 0) + (offerFav.count ?? 0),
        pending: submissionRows.filter((row) => row.status === "pending").length,
        unread: unread.count ?? 0,
        coupons: ready.length,
        used: couponRows.filter((row) => row.status === "used").length,
        status: identity?.status ?? "unverified",
        awaitingSync: Boolean(identity?.awaitingSync),
        school: school
          ? {
              nameZh: school.name_zh,
              nameEn: school.name_en ?? "",
              href: school.explore_open && school.slug ? `/campus-life/${school.slug}` : `/offers?university=${school.id}`,
            }
          : null,
        notices: (notices.data ?? []).map((row) => ({
          id: row.id,
          titleZh: row.title_zh,
          titleEn: row.title_en ?? "",
          bodyZh: cleanNotificationBody(row.body_zh),
          bodyEn: cleanNotificationBody(row.body_en),
          read: Boolean(row.read_at),
          createdAt: formatStudentTime(row.created_at),
        })),
        expiring: ready
          .filter((row) => {
            const left = daysLeft(row.expires_at);
            return left !== null && left <= 7;
          })
          .sort((a, b) => String(a.expires_at).localeCompare(String(b.expires_at)))
          .slice(0, 3)
          .map((row) => {
            const offer = Array.isArray(row.offers) ? row.offers[0] : row.offers;
            return {
              id: row.id,
              title: offer?.title ?? "",
              titleEn: offerEnglishTitle(offer?.slug, offer?.title_en),
              until: formatStudentDate(row.expires_at),
            };
          }),
        attention: submissionRows
          .filter((row) => row.status !== "pending")
          .slice(0, 3)
          .map((row) => ({ id: row.id, name: row.name_zh, nameEn: row.name_en ?? "", status: row.status })),
      }}
    />
    </>
  );
}
