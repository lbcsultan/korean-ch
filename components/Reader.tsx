"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Chunk, ReadItem } from "@/lib/items";
import { mark } from "@/lib/progress";
import { speak, stop, useSource } from "@/lib/speech";
import { T } from "./T";

type Stage = "whole" | "chunks";
const STAGES = [{ id: "whole", ko: "문장 전체", zh: "整句读" }, { id: "chunks", ko: "끊어 읽기", zh: "连词读" }] as const;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** 따라 읽을 시간 */
const echo = (text: string) => 700 + text.length * 350;

export function Reader({ item, next }: { item: ReadItem; next?: string }) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("whole");
  const [pos, setPos] = useState(0);
  const [phase, setPhase] = useState<"idle" | "listen" | "repeat">("idle");
  const [auto, setAuto] = useState(false);
  const run = useRef(0); // 새 재생을 시작하면 앞의 재생은 멈춘다

  const units = stage === "chunks" ? item.chunks.map((c) => c.text) : [item.ko];
  const lastUnit = pos === units.length - 1;
  const source = useSource(units[pos]);

  useEffect(
    () => () => {
      run.current++;
      stop();
    },
    [],
  );

  function halt() {
    run.current++;
    stop();
    setPhase("idle");
    setAuto(false);
  }

  /** from 부터 읽어 준다. 이어 읽기면 끝까지, 아니면 하나만 */
  async function play(from: number, through: boolean, rate = 1) {
    halt();
    const id = run.current;
    setAuto(through);
    for (let i = from; i < (through ? units.length : from + 1); i++) {
      setPos(i);
      setPhase("listen");
      await speak(units[i], rate);
      if (id !== run.current) return;
      setPhase("repeat");
      await wait(echo(units[i]));
      if (id !== run.current) return;
    }
    setPhase("idle");
    setAuto(false);
  }

  function go(to: Stage) {
    halt();
    setStage(to);
    setPos(0);
  }

  function finish(value: "ok" | "again") {
    halt();
    mark(item.id, value);
    router.push(next ? `/read/${next}/` : "/sentences/");
  }

  const finalStage = stage === "whole";

  return (
    <div className="space-y-3 pb-44">
      <Link href={`/lesson/${item.lesson}/`} className="inline-block py-1 text-sm text-accent">← <T ko="뒤로" zh="返回" /></Link>

      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-accent-soft p-1" role="group" aria-label="阅读步骤">
        {STAGES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === stage}
            onClick={() => go(s.id)}
            className={`min-h-11 rounded-lg text-sm ${s.id === stage ? "bg-card font-bold text-ink" : "text-ink-2"}`}
          >
            <T ko={s.ko} zh={s.zh} />
          </button>
        ))}
      </div>

      <div>
        <p lang="ko" className="flex flex-wrap gap-x-3 gap-y-1 text-3xl font-bold">
          {item.chunks.map((c, i) => (
            <button key={i} type="button" tabIndex={stage === "whole" ? -1 : 0} onClick={() => stage === "chunks" && void play(i, false)} className={`min-h-11 rounded px-0.5 ${stage === "whole" || i === pos ? "text-ink" : "text-ink-3"} ${stage === "chunks" && i === pos ? "bg-accent-soft" : ""}`}>
              {c.text}{i === item.chunks.length - 1 && item.ko.match(/[.?!]$/)?.[0]}
            </button>
          ))}
        </p>
        <p className="mt-1 text-lg text-ink-2">{item.zh}</p>
      </div>

      {source === "none" && (
        <p className="rounded-xl border border-line bg-card px-3 py-1.5 text-sm">
          这台设备没有韩语语音，请按提示的节奏自己读。
        </p>
      )}

      {stage === "chunks" && <ChunkCard chunk={item.chunks[pos]} />}
      {stage === "whole" && <WholeCard item={item} />}
      {item.note && finalStage && (
        <p className="rounded-xl bg-accent-soft px-4 py-3"><b>注意：</b>{item.note}</p>
      )}

      <div className="fixed left-(--side) right-0 bottom-0 border-t border-line bg-card">
        <div className="mx-auto max-w-2xl space-y-2 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
          <p className="flex justify-between text-sm text-ink-2">
            <span role="status">{phase === "listen" ? "请听" : phase === "repeat" ? <b className="text-accent">轮到你，大声读出来</b> : "听一遍，再跟着读"}</span>
            {units.length > 1 && <span>{pos + 1}/{units.length}</span>}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {stage === "whole" ? (
              <>
                <Btn onClick={() => void play(0, false, 0.6)}><T ko="천천히" zh="慢速听" /></Btn>
                <Btn onClick={() => void play(0, false)}><T ko="보통 빠르기" zh="正常速度" /></Btn>
              </>
            ) : (
              <>
                <Btn onClick={() => void play(pos, false)}><T ko="듣고 따라 읽기" zh="听并跟读" /></Btn>
                {auto ? <Btn onClick={halt}><T ko="멈추기" zh="停止" /></Btn> : units.length > 1 ? <Btn onClick={() => void play(0, true)}><T ko="처음부터 이어서" zh="从头带读" /></Btn> : <Btn onClick={() => void play(pos, false, 0.6)}><T ko="천천히" zh="慢速听" /></Btn>}
              </>
            )}
            {finalStage && lastUnit ? (
              <>
                <Btn onClick={() => finish("again")}><T ko="더 연습할래요" zh="还要练" /></Btn>
                <Btn main onClick={() => finish("ok")}><T ko="잘 읽어요" zh="读顺了" /></Btn>
              </>
            ) : (
              <>
                <Btn disabled={pos === 0} onClick={() => { halt(); setPos(pos - 1); }}><T ko="이전" zh="上一个" /></Btn>
                {lastUnit ? (
                  <Btn main onClick={() => go("whole")}><T ko="문장 전체" zh="整句读" /></Btn>
                ) : (
                  <Btn main onClick={() => void play(pos + 1, false)}><T ko="다음" zh="下一个" /></Btn>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Btn({ main, ...props }: { main?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={`min-h-12 rounded-xl px-3 font-bold disabled:opacity-40 ${main ? "bg-accent text-on-accent" : "border border-line bg-paper text-ink"}`}
    />
  );
}

function ChunkCard({ chunk }: { chunk: Chunk }) {
  const changed = chunk.sound !== chunk.text;
  return (
    <section className="space-y-3 rounded-2xl border border-line bg-card p-4">
      <p lang="ko" className="text-center text-5xl font-bold">{chunk.text}</p>
      {changed ? (
        <p className="text-center text-2xl">
          <span className="text-sm text-ink-3">实际读音 </span>
          <span lang="ko" className="font-bold text-accent">[{chunk.sound}]</span>
        </p>
      ) : (
        <p className="text-center text-sm text-ink-3">读音和写法一样，连着读，中间不要停。</p>
      )}
      {chunk.changes.map((c, i) => (
        <p key={i} className="rounded-xl bg-accent-soft px-4 py-3">
          <b>{c.name}</b> <span lang="ko" className="whitespace-nowrap font-bold">{c.from} → {c.to}</span>
          <br />
          {c.text}
        </p>
      ))}
      <GlossList chunks={[chunk]} />
    </section>
  );
}

function WholeCard({ item }: { item: ReadItem }) {
  return (
    <section className="space-y-3 rounded-2xl border border-line bg-card p-4">
      <p className="text-sm text-ink-3">实际读音（在“/”处可以稍停）</p>
      <p lang="ko" className="text-2xl font-bold text-accent">[{item.chunks.map((c) => c.sound).join(" / ")}]</p>
      <GlossList chunks={item.chunks} />
    </section>
  );
}

function GlossList({ chunks }: { chunks: Chunk[] }) {
  const list = chunks.flatMap((c) => c.glosses);
  if (!list.length) return null;
  return (
    <dl className="divide-y divide-line border-t border-line">
      {list.map((g, i) => (
        <div key={i} className="flex gap-4 py-2">
          <dt lang="ko" className="w-24 shrink-0 text-lg font-bold">{g.text}</dt>
          <dd>
            {g.zh}
            {g.note && <span className="block text-sm text-ink-2">{g.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
