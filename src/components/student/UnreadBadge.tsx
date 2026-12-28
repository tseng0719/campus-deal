"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { NOTICE_COLUMNS, toUnreadNotice, type NoticeRow, type UnreadNotice } from "@/lib/notification-targets";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const EVENT = "campus-deal:notifications-changed";
const EMPTY: UnreadNotice[] = [];

let shared: number | null = null;
let notices: UnreadNotice[] | null = null;
let inflight: Promise<void> | null = null;
let lastFetch = 0;
const listeners = new Set<() => void>();

function emit(next: number | null) {
  shared = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function refresh(force = false) {
  if (inflight) {
    if (!force) return inflight;
    await inflight;
  }
  if (!force && Date.now() - lastFetch < 1500) return;
  inflight = (async () => {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const userId = session?.user.id;
    if (!userId) return;
    const { data, count, error } = await supabase
      .from("notifications")
      .select(NOTICE_COLUMNS, { count: "exact" })
      .eq("user_id", userId)
      .is("read_at", null)
      .order("created_at", { ascending: false })
      .limit(100);
    lastFetch = Date.now();
    if (!error) {
      notices = ((data ?? []) as NoticeRow[]).map(toUnreadNotice);
      emit(count ?? notices.length);
    }
  })().finally(() => {
    inflight = null;
  });
  return inflight;
}

export function notifyUnreadChanged() {
  window.dispatchEvent(new Event(EVENT));
}

export function resetUnreadNotifications() {
  lastFetch = 0;
  notices = null;
  emit(null);
}

export function useUnreadNotifications(initial: number, enabled = true) {
  const pathname = usePathname();
  const current = useSyncExternalStore(
    subscribe,
    () => shared,
    () => null,
  );

  useEffect(() => {
    if (!enabled) return;
    if (shared === null) emit(initial);
    else if (shared !== initial) void refresh(true);
  }, [initial, enabled]);

  useEffect(() => {
    if (!enabled) return;
    void refresh();
    const onChange = () => void refresh(true);
    const onFocus = () => void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 60_000);
    window.addEventListener(EVENT, onChange);
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("focus", onFocus);
    };
  }, [enabled, pathname]);

  if (!enabled) return 0;
  return current ?? initial;
}

export function useUnreadNotices(initial: UnreadNotice[] = EMPTY) {
  const current = useSyncExternalStore(
    subscribe,
    () => notices,
    () => null,
  );
  return current ?? initial;
}

export function UnreadBadge({
  count,
  en,
  className,
}: {
  count: number;
  en: boolean;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-coral px-1.5 text-xs font-semibold leading-none text-white",
        className,
      )}
      aria-label={en ? `${count} unread notifications` : `${count} 則未讀通知`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
