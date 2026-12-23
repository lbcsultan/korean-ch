"use client";

import { useEffect, useRef, useState } from "react";
import { JONG_TIP } from "@/content/jamo";
import { split } from "@/lib/hangul";
import { speak, stop } from "@/lib/speech";
import { BASIC_CHO, BASIC_JUNG, FINALS, TENSE_CHO, buildTable, roman } from "@/lib/table";
import { NoVoice } from "./Say";
import { T } from "./T";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** 지금 것을 뺀 아무 번호 */
const otherThan = (now: number, total: number) => (now + 1 + Math.floor(Math.random() * (total - 1))) % total;
/** 읽는 칸이 화면 위나 아래 버튼에 가려지면 보이게 옮긴다 */
function reveal(el?: HTMLElement) {
  if (!el) return;
  const { top, bottom } = el.getBoundingClientRect();
  if (top < 60 || bottom > window.innerHeight - 220) el.scrollIntoView({ block: "center", behavior: "smooth" });
}
type Cell = [row: number, col: number];

/** 읽는 빠르기와 글자 사이의 틈(밀리초). 빠르게 이어 들어야 소리 차이가 잘 들린다. */
const SPEEDS = [
  { id: "slow", ko: "느리게", zh: "慢", rate: 0.7, gap: 1000 },
  { id: "normal", ko: "보통", zh: "中", rate: 1, gap: 400 },
  { id: "fast", ko: "빠르게", zh: "快", rate: 1.3, gap: 80 },
] as const;
type Speed = (typeof SPEEDS)[number]["id"];

/**
 * 가갸거겨 표. 칸을 누르면 한 글자, 줄 머리나 칸 머리를 누르면 한 줄,
 * 자동 읽기를 누르면 고른 줄부터 표 끝까지 가로나 세로로 이어서 읽는다.
 */
export function SyllableTable({ withFinal = false }: { withFinal?: boolean }) {
  const [jong, setJong] = useState(withFinal ? "ㄱ" : "");
  const [tense, setTense] = useState(false);
  const [speed, setSpeed] = useState<Speed>("fast");
  const [cell, setCell] = useState<Cell>([0, 0]);
  const [phase, setPhase] = useState<"idle" | "listen" | "repeat">("idle");
  const [quiz, setQuiz] = useState(false); // 스스로 읽기: 글자를 보고 먼저 읽은 뒤 소리로 확인
  const run = useRef(0);
  const pace = useRef<Speed>("fast"); // 읽는 도중에 바꿔도 다음 글자부터 바로 적용한다
  const cells = useRef(new Map<string, HTMLButtonElement>());

  const chos = tense ? TENSE_CHO : BASIC_CHO;
  const table = buildTable(chos, jong);
  const ch = table[cell[0]][cell[1]];
  const parts = split(ch);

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
  }

  async function play(path: Cell[]) {
    halt();
    const id = run.current;
    for (const c of path) {
      setCell(c);
      if (path.length > 1) reveal(cells.current.get(c.join()));
      const { rate, gap } = SPEEDS.find((x) => x.id === pace.current)!;
      setPhase("listen");
      await speak(table[c[0]][c[1]], rate);
      if (id !== run.current) return;
      if (gap >= 1000) setPhase("repeat");
      await wait(gap);
      if (id !== run.current) return;
    }
    setPhase("idle");
  }

  const rowOf = (r: number): Cell[] => BASIC_JUNG.map((_, c) => [r, c]);
  const colOf = (c: number): Cell[] => chos.map((_, r) => [r, c]);

  /** 고른 줄부터 표 끝까지. 맨 끝까지 읽은 뒤에는 처음부터 */
  function auto(dir: "row" | "col") {
    const end = cell[0] === chos.length - 1 && cell[1] === BASIC_JUNG.length - 1;
    const lines = dir === "row" ? chos.map((_, r) => rowOf(r)) : BASIC_JUNG.map((_, c) => colOf(c));
    void play(lines.slice(end ? 0 : cell[dir === "row" ? 0 : 1]).flat());
  }

  function change(apply: () => void) {
    halt();
    apply();
    setCell([0, 0]);
  }
  function draw() {
    halt();
    const total = chos.length * BASIC_JUNG.length;
    const now = cell[0] * BASIC_JUNG.length + cell[1];
    const n = otherThan(now, total);
    setCell([Math.floor(n / BASIC_JUNG.length), n % BASIC_JUNG.length]);
  }

  const head = "h-10 w-full rounded text-lg font-bold";
  return (
    <div className="space-y-3 pb-48">
      <NoVoice />
      {withFinal && (
        <section className="space-y-2">
          <div className="flex gap-1" role="group" aria-label="받침 / 收音">
            {FINALS.map((f) => (
              <button key={f} type="button" lang="ko" aria-pressed={f === jong} onClick={() => change(() => setJong(f))} className={`h-11 grow rounded-lg border border-line text-xl font-bold ${f === jong ? "bg-jong text-card" : "bg-card text-jong"}`}>
                {f}
              </button>
            ))}
          </div>
          <p className="rounded-xl bg-accent-soft px-3 py-2 text-sm"><b lang="ko" className="text-jong">{jong}</b>：{JONG_TIP[jong]}</p>
        </section>
      )}
      <div className="flex flex-wrap gap-2">
        <Chip on={tense} onClick={() => change(() => setTense(!tense))}><T ko="된소리 줄" zh="紧音行" /> <span lang="ko">ㄲㄸㅃㅆㅉ</span></Chip>
        <Chip on={quiz} onClick={() => { if (!quiz) draw(); else halt(); setQuiz(!quiz); }}><T ko="스스로 읽기" zh="自己读" /></Chip>
      </div>

      <div role="group" aria-label="읽는 빠르기 / 速度" className="grid grid-cols-3 gap-1 rounded-xl bg-accent-soft p-1">
        {SPEEDS.map((x) => (
          <button key={x.id} type="button" aria-pressed={speed === x.id} onClick={() => { pace.current = x.id; setSpeed(x.id); }} className={`min-h-10 rounded-lg text-sm ${speed === x.id ? "bg-card font-bold" : "text-ink-2"}`}>
            <T ko={x.ko} zh={x.zh} />
          </button>
        ))}
      </div>

      {!quiz && (
        <table lang="ko" className="w-full table-fixed border-separate border-spacing-0.5 text-center">
          <thead>
            <tr>
              <td />
              {BASIC_JUNG.map((j, c) => (
                <th key={j} scope="col"><button type="button" aria-label={`${j} 줄 읽기`} onClick={() => void play(colOf(c))} className={`${head} bg-accent-soft text-jung`}>{j}</button></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.map((row, r) => (
              <tr key={chos[r]}>
                <th scope="row"><button type="button" aria-label={`${chos[r]} 줄 읽기`} onClick={() => void play(rowOf(r))} className={`${head} bg-accent-soft text-cho`}>{chos[r]}</button></th>
                {row.map((s, c) => {
                  const on = r === cell[0] && c === cell[1];
                  return (
                    <td key={s}>
                      <button type="button" ref={(el) => { if (el) cells.current.set(`${r},${c}`, el); else cells.current.delete(`${r},${c}`); }} aria-pressed={on} onClick={() => void play([[r, c]])} className={`h-10 w-full rounded text-xl ${on ? "bg-accent font-bold text-on-accent" : "bg-card"}`}>{s}</button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {quiz && (
        <div className="rounded-2xl border border-line bg-card p-8 text-center">
          <p lang="ko" className="text-9xl font-bold leading-tight">{ch}</p>
          <p className="text-sm text-ink-2">先自己大声读，再听声音确认。</p>
        </div>
      )}

      <div className="fixed left-(--side) right-0 bottom-(--nav) z-10 border-t border-line bg-card">
        <div className="mx-auto max-w-2xl space-y-2 px-4 py-2">
          <div className="flex items-center gap-4">
            {!quiz && <span lang="ko" className="text-5xl font-bold leading-none">{ch}</span>}
            <span className="grow">
              {!quiz && (
                <span className="block" lang="ko">
                  <b className="text-cho">{parts.cho}</b> + <b className="text-jung">{parts.jung}</b>
                  {parts.jong && <> + <b className="text-jong">{parts.jong}</b></>} <span className="text-ink-2">= {roman(ch)}</span>
                </span>
              )}
              <span role="status" className="text-sm text-ink-2">
                {phase === "listen" ? "请听" : phase === "repeat" ? <b className="text-accent">轮到你，大声读出来</b> : quiz ? "看字读音" : "点左边或上面的字母，只听一行"}
              </span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {quiz ? (
              <>
                <Big onClick={() => void play([cell])}><T ko="소리로 확인" zh="听声音确认" /></Big>
                <Big main onClick={draw}><T ko="다음 글자" zh="下一个字" /></Big>
              </>
            ) : phase === "idle" ? (
              <>
                <Big main onClick={() => auto("row")}>→ <T ko="가로 자동 읽기" zh="横向连读" /></Big>
                <Big main onClick={() => auto("col")}>↓ <T ko="세로 자동 읽기" zh="纵向连读" /></Big>
              </>
            ) : (
              <span className="col-span-2 grid"><Big onClick={halt}><T ko="멈추기" zh="停止" /></Big></span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Chip({ on, ...props }: { on: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" aria-pressed={on} {...props} className={`min-h-11 rounded-full border border-line px-4 text-sm ${on ? "bg-accent font-bold text-on-accent" : "bg-card"}`} />;
}
function Big({ main, ...props }: { main?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={`min-h-12 rounded-xl px-3 font-bold ${main ? "bg-accent text-on-accent" : "border border-line bg-paper"}`} />;
}
