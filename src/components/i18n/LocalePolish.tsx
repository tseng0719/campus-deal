"use client";

import { useEffect } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { hasCjk, toEnglish } from "@/lib/i18n/to-english";

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "NOSCRIPT", "CODE", "PRE"]);
const ATTRS = ["placeholder", "aria-label", "title", "alt"] as const;
const cache = new Map<string, string>();
const originals = new WeakMap<Text, string>();
const attrOriginals = new WeakMap<Element, Record<string, string>>();

function skipNode(node: Text) {
  const parent = node.parentElement;
  if (!parent) return true;
  if (parent.tagName === "INPUT" || SKIP_TAGS.has(parent.tagName)) return true;
  return Boolean(parent.closest("textarea, input, [contenteditable='true'], [data-keep-locale]"));
}

async function translate(source: string) {
  const trimmed = source.trim();
  if (!trimmed || !hasCjk(trimmed)) return source;
  const cached = cache.get(trimmed);
  if (cached) return source.replace(trimmed, cached);
  const local = toEnglish(trimmed);
  if (!hasCjk(local)) {
    cache.set(trimmed, local);
    return source.replace(trimmed, local);
  }
  try {
    const response = await fetch(`/api/translate?q=${encodeURIComponent(trimmed.slice(0, 800))}`);
    const payload = (await response.json()) as { text?: string };
    const translated = payload.text?.trim() && !hasCjk(payload.text) ? payload.text.trim() : local;
    const text = hasCjk(translated) ? translated.replace(/[\u3400-\u9fff]/g, " ").replace(/\s+/g, " ").trim() || translated : translated;
    cache.set(trimmed, text);
    return source.replace(trimmed, text);
  } catch {
    const text = hasCjk(local) ? local.replace(/[\u3400-\u9fff]/g, " ").replace(/\s+/g, " ").trim() || local : local;
    cache.set(trimmed, text);
    return source.replace(trimmed, text);
  }
}

function collectText(root: Node) {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (!skipNode(node)) nodes.push(node);
  }
  return nodes;
}

function restore() {
  for (const node of collectText(document.body)) {
    const original = originals.get(node);
    // Only undo our own English rewrite. If SSR already rendered English,
    // restoring that English would fight the Chinese React tree after a locale switch.
    if (original != null && hasCjk(original) && node.nodeValue !== original) node.nodeValue = original;
  }
  document.body.querySelectorAll("*").forEach((el) => {
    const saved = attrOriginals.get(el);
    if (!saved) return;
    for (const [name, value] of Object.entries(saved)) {
      if (hasCjk(value)) el.setAttribute(name, value);
    }
  });
}

async function polish() {
  const jobs: Promise<void>[] = [];
  for (const node of collectText(document.body)) {
    const current = node.nodeValue ?? "";
    if (!originals.has(node)) originals.set(node, current);
    const source = originals.get(node) ?? current;
    if (!hasCjk(source)) continue;
    jobs.push(
      translate(source).then((next) => {
        if (node.isConnected && originals.get(node) === source) node.nodeValue = next;
      }),
    );
  }
  document.body.querySelectorAll("*").forEach((el) => {
    if (SKIP_TAGS.has(el.tagName) || el.closest("[data-keep-locale]")) return;
    const saved = attrOriginals.get(el) ?? {};
    for (const name of ATTRS) {
      const value = el.getAttribute(name);
      if (!value) continue;
      if (!(name in saved)) saved[name] = value;
      const source = saved[name];
      if (!hasCjk(source)) continue;
      jobs.push(
        translate(source).then((next) => {
          if (el.isConnected) el.setAttribute(name, next);
        }),
      );
    }
    if (Object.keys(saved).length) attrOriginals.set(el, saved);
  });
  await Promise.all(jobs);
}

export function LocalePolish() {
  const { locale } = useLocale();

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let writing = false;

    const run = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (cancelled) return;
        writing = true;
        const task = locale === "en" ? polish() : Promise.resolve(restore());
        void task.finally(() => {
          writing = false;
        });
      }, 40);
    };

    const observer = new MutationObserver(() => {
      if (writing || cancelled) return;
      run();
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
    run();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      observer.disconnect();
      restore();
    };
  }, [locale]);

  return null;
}
