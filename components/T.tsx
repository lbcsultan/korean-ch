"use client";

import { useLang } from "@/lib/lang";

/** 메뉴 글. 지금 고른 언어로 보여 준다. */
export function T({ ko, zh }: { ko: string; zh: string }) {
  const lang = useLang();
  return <span lang={lang === "ko" ? "ko" : "zh-CN"}>{lang === "ko" ? ko : zh}</span>;
}
