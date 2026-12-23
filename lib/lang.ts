"use client";

import { useSyncExternalStore } from "react";

/** 메뉴 언어. 기본은 한국어이고, 버튼으로 중국어로 바꾼다. 학습 설명은 늘 중국어다. */
export type Lang = "ko" | "zh";

const KEY = "korean-ch.menu-lang.v1";
const listeners = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  if (current) return current;
  try {
    current = localStorage.getItem(KEY) === "zh" ? "zh" : "ko";
  } catch {
    current = "ko";
  }
  return current;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export const useLang = () => useSyncExternalStore(subscribe, read, (): Lang => "ko");

export function setLang(lang: Lang) {
  current = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // 저장소를 막아 둔 브라우저에서는 이번 화면에서만 바뀐다
  }
  listeners.forEach((l) => l());
}
