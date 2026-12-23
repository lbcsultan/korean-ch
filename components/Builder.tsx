"use client";

import { useState } from "react";
import { join } from "@/lib/hangul";
import { speak } from "@/lib/speech";
import { BASIC_CHO, BASIC_JUNG, FINALS, MORE_JUNG, TENSE_CHO, layoutOf, roman } from "@/lib/table";
import { BlockPicture } from "./Pictures";
import { T } from "./T";

/** 자음, 모음, 받침을 골라 글자를 만든다 */
export function Builder() {
  const [part, setPart] = useState({ cho: "ㅎ", jung: "ㅏ", jong: "ㄴ" });
  const ch = join(part);
  function pick(next: Partial<typeof part>) {
    const p = { ...part, ...next };
    setPart(p);
    void speak(join(p));
  }
  const groups = [
    { key: "cho", ko: "자음", zh: "辅音", list: [...BASIC_CHO, ...TENSE_CHO], on: "bg-cho text-card" },
    { key: "jung", ko: "모음", zh: "元音", list: [...BASIC_JUNG, ...MORE_JUNG], on: "bg-jung text-card" },
    { key: "jong", ko: "받침", zh: "收音", list: ["", ...FINALS], on: "bg-jong text-card" },
  ] as const;

  return (
    <div className="space-y-4">
      <div className="sticky top-2 z-10 flex items-center justify-center gap-5 rounded-2xl border border-line bg-card p-4">
        <BlockPicture {...part} layout={layoutOf(part.jung)} />
        <span className="text-2xl text-ink-3">=</span>
        <button type="button" onClick={() => void speak(ch)} className="text-center" aria-label={`${ch} 듣기`}>
          <span lang="ko" className="block text-7xl font-bold leading-tight">{ch}</span>
          <span className="text-lg text-ink-2">{roman(ch)} 🔊</span>
        </button>
      </div>
      {groups.map((g) => (
        <section key={g.key}>
          <h2 className="mb-1 font-bold"><T ko={g.ko} zh={g.zh} /></h2>
          <div className="flex flex-wrap gap-1.5">
            {g.list.map((j) => (
              <button
                key={j}
                type="button"
                lang="ko"
                aria-pressed={part[g.key] === j}
                onClick={() => pick({ [g.key]: j })}
                className={`h-11 min-w-11 rounded-lg border border-line px-2 text-xl font-bold ${part[g.key] === j ? g.on : "bg-card"}`}
              >
                {j || <span className="text-sm font-normal"><T ko="없음" zh="无" /></span>}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
