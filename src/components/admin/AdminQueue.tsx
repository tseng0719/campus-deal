"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export type AdminQueueItem = { href: string; label: string; count: number };

const EVENT = "campus-deal:admin-queue-changed";
const EMPTY: AdminQueueItem[] = [];

let shared: AdminQueueItem[] | null = null;
let inflight: Promise<void> | null = null;
let lastFetch = 0;
const listeners = new Set<() => void>();

function emit(next: AdminQueueItem[] | null) {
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
    await inflight;
    if (!force) return;
  }
  if (!force && Date.now() - lastFetch < 3000) return;
  lastFetch = Date.now();
  inflight = (async () => {
    try {
      const res = await fetch("/api/admin/queue", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { queue?: AdminQueueItem[] };
      if (data.queue) emit(data.queue);
    } catch {
      // Keep the last known counts when the network drops.
    }
  })().finally(() => {
    inflight = null;
  });
  await inflight;
}

export function notifyAdminQueueChanged() {
  window.dispatchEvent(new Event(EVENT));
}

export function resetAdminQueue() {
  lastFetch = 0;
  emit(null);
}

export function useAdminQueue(initial: AdminQueueItem[] | null, enabled = true) {
  const pathname = usePathname();
  const current = useSyncExternalStore(
    subscribe,
    () => shared,
    () => null,
  );

  useEffect(() => {
    if (enabled && initial) {
      lastFetch = Date.now();
      emit(initial);
    }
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

  if (!enabled) return EMPTY;
  return current ?? initial ?? EMPTY;
}

export function queueTotal(queue: AdminQueueItem[]) {
  return queue.reduce((sum, item) => sum + item.count, 0);
}

export function QueueBadge({ count, en, className }: { count: number; en: boolean; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-coral px-1.5 text-xs font-semibold leading-none text-white",
        className,
      )}
      aria-label={en ? `${count} items to review` : `${count} 件待處理`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
