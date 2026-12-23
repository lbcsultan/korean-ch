"use client";

import { useSyncExternalStore } from "react";

/** 브라우저가 설치 창을 띄워도 된다고 알려 주는 이벤트 (Chrome, Edge, 삼성 인터넷) */
interface InstallEvent extends Event {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" }>;
}
export interface InstallState {
  /** 홈 화면에서 연 앱인지 */
  app: boolean;
  /** 버튼 하나로 설치할 수 있는지 */
  ready: boolean;
  /** 방금 설치했는지 */
  done: boolean;
  /** 인터넷 없이 쓸 화면을 받아 둔 정도 */
  offline: "" | "saving" | "saved" | "failed";
  device: "wechat" | "ios" | "android" | "other";
}

const SERVER: InstallState = { app: false, ready: false, done: false, offline: "", device: "other" };
const listeners = new Set<() => void>();
let state = SERVER;
let waiting: InstallEvent | null = null;

function set(next: Partial<InstallState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function deviceOf(ua: string, touch: number): InstallState["device"] {
  if (/MicroMessenger/i.test(ua)) return "wechat";
  // iPad 는 자신을 Mac 이라고 알린다
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return "ios";
  return /Android/.test(ua) ? "android" : "other";
}

const askToSave = () => {
  set({ offline: "saving" });
  void navigator.serviceWorker.ready.then((r) => r.active?.postMessage("save"));
};

if (typeof window !== "undefined") {
  const app = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  state = { ...SERVER, app, device: deviceOf(navigator.userAgent, navigator.maxTouchPoints) };
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    waiting = e as InstallEvent;
    set({ ready: true });
  });
  window.addEventListener("appinstalled", () => {
    waiting = null;
    set({ ready: false, done: true });
    if ("serviceWorker" in navigator) askToSave();
  });
  // 개발 중에는 저장된 옛 화면이 섞이지 않게 등록하지 않는다
  if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", (e) => {
      if (e.data === "saved" || e.data === "failed") set({ offline: e.data });
    });
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then(() => app && askToSave(), () => {});
  }
}

export async function install() {
  const e = waiting;
  if (!e) return;
  waiting = null; // 한 이벤트로는 한 번만 물을 수 있다
  await e.prompt();
  set({ ready: false });
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
export const useInstall = () => useSyncExternalStore(subscribe, () => state, () => SERVER);
