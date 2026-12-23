"use client";

import { useSyncExternalStore } from "react";

/**
 * 소리 내기.
 * 1) public/audio/index.json 에 있는 말은 사람 녹음을 쓴다. 형식: { "학교": "hakgyo.mp3" }
 * 2) 없으면 기기에 들어 있는 한국어 음성을 임시로 쓴다.
 * 3) 둘 다 없으면 소리 없이, 읽을 시간만큼 기다린다.
 */
export type Source = "loading" | "recording" | "voice" | "none";

let recordings: Record<string, string> | null = null;
let voice: SpeechSynthesisVoice | null = null;
let voicesDone = false;
let started = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function start() {
  if (started) return;
  started = true;
  fetch("/audio/index.json")
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((j) => {
      recordings = j;
      emit();
    });
  const synth = window.speechSynthesis;
  if (!synth) {
    voicesDone = true;
    return;
  }
  const pick = () => {
    voice = synth.getVoices().find((v) => /^kor?([-_]|$)/i.test(v.lang)) ?? null;
    if (voice) voicesDone = true;
    emit();
  };
  pick();
  synth.addEventListener?.("voiceschanged", pick);
  // 음성 목록은 늦게 오는 기기가 많다
  setTimeout(() => {
    voicesDone = true;
    pick();
  }, 2000);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  start();
  return () => {
    listeners.delete(cb);
  };
}

function sourceOf(text: string): Source {
  if (recordings?.[text]) return "recording";
  if (voice) return "voice";
  return recordings && voicesDone ? "none" : "loading";
}

export const useSource = (text: string): Source => useSyncExternalStore(subscribe, () => sourceOf(text), () => "loading");

let stopCurrent: (() => void) | null = null;

export function stop() {
  stopCurrent?.();
  stopCurrent = null;
}

/** 읽기가 끝나면 끝나는 약속. 다른 소리를 내거나 stop() 하면 바로 끝난다. */
export function speak(text: string, rate = 1): Promise<void> {
  stop();
  const syllables = text.replace(/[^가-힣]/g, "").length;
  const budget = (500 + syllables * 320) / rate;
  return new Promise((resolve) => {
    let done = false;
    let cancel = () => {};
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      cancel();
      resolve();
    };
    // 끝났다는 신호를 주지 않는 기기에서도 멈추지 않게 한다
    let timer = setTimeout(finish, budget * 3 + 2000);
    stopCurrent = finish;

    const source = sourceOf(text);
    if (source === "recording") {
      const a = new Audio(`/audio/${encodeURIComponent(recordings![text])}`);
      a.playbackRate = rate;
      a.onended = finish;
      a.onerror = finish;
      cancel = () => a.pause();
      a.play().catch(finish);
    } else if (source === "voice") {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = "ko-KR";
      u.rate = rate;
      u.onend = finish;
      u.onerror = finish;
      cancel = () => window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } else {
      clearTimeout(timer);
      timer = setTimeout(finish, budget);
    }
  });
}
