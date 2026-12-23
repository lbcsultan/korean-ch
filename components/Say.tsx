"use client";

import Link from "next/link";
import { useState } from "react";
import { speak, useSource } from "@/lib/speech";
import { T } from "./T";

/** 누르면 읽어 주는 버튼 */
export function Say({ text, label, className = "", children }: { text: string; label?: string; className?: string; children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        setOn(true);
        void speak(text).then(() => setOn(false));
      }}
      className={`${className} ${on ? "ring-2 ring-accent" : ""}`}
    >
      {children}
    </button>
  );
}

/** 한국어 음성이 없는 기기에서만 보인다 */
export function NoVoice() {
  if (useSource("가") !== "none") return null;
  return (
    <p className="rounded-xl border border-line bg-card px-4 py-3">
      这台设备没有韩语语音，所以没有声音。{" "}
      <Link href="/settings/" className="font-bold text-accent underline"><T ko="해결 방법 보기" zh="查看解决方法" /></Link>
    </p>
  );
}
