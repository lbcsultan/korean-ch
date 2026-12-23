"use client";

import { useSyncExternalStore } from "react";

/** 학습 기록 (브라우저 localStorage). ok: 매끄럽게 읽음, again: 더 연습할 것 */
export type Mark = "ok" | "again";
export type Progress = Record<string, Mark>;

const KEY = "korean-ch.progress.v1";
const EMPTY: Progress = {};
const listeners = new Set<() => void>();
let raw: string | null = null;
let cache = EMPTY;

function read(): Progress {
  let now: string | null = null;
  try {
    now = localStorage.getItem(KEY);
  } catch {
    return cache; // 저장소를 막아 둔 브라우저에서는 이번 화면에서만 기억한다
  }
  if (now === raw) return cache;
  raw = now;
  try {
    cache = now ? JSON.parse(now) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export const useProgress = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function mark(id: string, value: Mark) {
  const next = { ...read(), [id]: value };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    cache = next;
  }
  listeners.forEach((l) => l());
}
