"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProgress } from "@/lib/progress";
import type { SentenceView } from "@/lib/sentences";
import { useWordReader } from "@/lib/useWordReader";
import { NoVoice } from "./Say";
import { T } from "./T";

/** 문장 카드. 한국어 문장, 중국어 풀이, 읽기 버튼이 먼저 나오고 단어는 그 아래에 놓인다. */
export function Sentences({ groups, own }: {
  /** 사용자가 넣은 문장이면 참. 따라 읽기 화면이 없고, 소리는 규칙으로 미루어 본 것이라고 알린다 */
  own?: boolean;
  groups: { id: string; ko?: string; zh?: string; sentences: SentenceView[] }[];
}) {
  const progress = useProgress();
  const { reading, play, stop } = useWordReader();
  const [now, setNow] = useState(""); // 지금 읽는 문장이나 단어
  const [tip, setTip] = useState(""); // 해설을 펼친 조사·어미

  useEffect(() => {
    if (!tip) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as Element).closest("[data-word]")) setTip("");
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [tip]);

  /** slow: 어절마다 느리게 읽은 뒤 문장 전체를 읽는다 */
  function read(s: SentenceView, slow: boolean) {
    const key = `${s.id}-${slow ? "slow" : "whole"}`;
    if (reading && now === key) return stop();
    setNow(key);
    void play(s.ko, slow ? s.chunks.map((c) => c.text) : [], 1, 1);
  }

  return (
    <div data-wide className="space-y-6">
      <NoVoice />
      {groups.map((g) => (
        <section key={g.id}>
          {g.ko && g.zh && <h2 className="mb-2 text-lg font-bold"><Link href={`/lesson/${g.id}/`}><T ko={g.ko} zh={g.zh} /> <span className="text-sm font-normal text-accent"><T ko="단어 보기" zh="看单词" /> →</span></Link></h2>}
          <ul className="grid gap-2 lg:grid-cols-2">
            {g.sentences.map((s) => {
              const on = reading && now.startsWith(`${s.id}-`) ? reading : null;
              const m = progress[s.id];
              const sound = s.chunks.map((c) => c.sound).join(" ");
              return (
                <li key={s.id} className="rounded-2xl border border-line bg-card p-3">
                  <button type="button" lang="ko" onClick={() => read(s, false)} className="block w-full text-left text-2xl font-bold leading-snug">
                    {s.ko.split(" ").map((w, i) => <span key={i} className={on && on.word === s.ko ? (on.at === "all" || on.at === i ? "text-accent" : "text-ink-3") : ""}>{i > 0 && " "}{w}</span>)}
                    {m && <span aria-label={m === "ok" ? "외움 / 已记住" : "더 연습 / 还要练"} className="ml-2 text-base text-accent">{m === "ok" ? "✓" : "↻"}</span>}
                  </button>
                  {s.zh && <p className="text-xl">{s.zh}</p>}
                  <div className={`mt-2 grid gap-1.5 ${own ? "grid-cols-2" : "grid-cols-3"}`}>
                    <Btn main onClick={() => read(s, false)}>{on && now === `${s.id}-whole` ? <>■ <T ko="멈추기" zh="停止" /></> : <>🔊 <T ko="읽기" zh="朗读" /></>}</Btn>
                    <Btn onClick={() => read(s, true)}>{on && now === `${s.id}-slow` ? <>■ <T ko="멈추기" zh="停止" /></> : <T ko="천천히" zh="慢读" />}</Btn>
                    {!own && <Link href={`/read/${s.id}/`} className="flex min-h-11 items-center justify-center rounded-xl border border-line bg-paper px-2 text-center font-bold"><T ko="따라 읽기" zh="跟读" /></Link>}
                  </div>
                  <div className="relative mt-2 border-t border-line pt-2">
                    <ul className="flex flex-wrap gap-1.5">
                      {s.words.map((w, i) => {
                        const key = `${s.id}-w${i}`;
                        return (
                          <li key={key}>
                            <button
                              type="button"
                              data-word
                              onPointerEnter={(e) => e.pointerType === "mouse" && setTip(key)}
                              onPointerLeave={(e) => e.pointerType === "mouse" && setTip("")}
                              onClick={() => { setTip(key); setNow(key); void play(w.ko, [], 1, 1); }}
                              className={`flex h-full min-h-11 flex-col items-center justify-center rounded-lg border px-2 py-0.5 leading-tight ${tip === key ? "border-accent" : "border-line"} ${w.note || w.missing ? "border-dashed text-ink-2" : ""}`}
                            >
                              <span lang="ko" className={`text-xl ${w.note || w.missing ? "" : "font-bold"}`}>{w.ko}</span>
                              {w.hanja.length > 0 && <span className="text-sm text-jong">{w.hanja.join(" ")}</span>}
                              {w.base && <span lang="ko" className="text-sm text-accent">{w.base}</span>}
                              <span className="text-sm">{w.zh}</span>
                            </button>
                            {tip === key && w.note && <p role="note" className="pointer-events-none absolute inset-x-0 top-full z-10 mt-1 rounded-xl border border-accent bg-card px-3 py-2 text-sm shadow-lg"><b lang="ko">{w.ko}</b>　{w.note}</p>}
                          </li>
                        );
                      })}
                    </ul>
                    {sound !== s.chunks.map((c) => c.text).join(" ") && <p className="mt-1.5 text-sm text-ink-2">{own ? "按规则推算的读音" : "实际读音"} <b lang="ko" className="text-accent">[{sound}]</b></p>}
                    {s.note && <p className="mt-1.5 rounded-lg bg-accent-soft px-3 py-1 text-sm">{s.note}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Btn({ main, ...props }: { main?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={`min-h-11 rounded-xl px-2 font-bold ${main ? "bg-accent text-on-accent" : "border border-line bg-paper"}`} />;
}
