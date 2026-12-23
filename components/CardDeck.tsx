"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { mark, useProgress } from "@/lib/progress";
import { ROUNDS, type Reading, useWordReader } from "@/lib/useWordReader";
import { NoVoice } from "./Say";
import { T } from "./T";

const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

export interface Group<W> {
  ko: string;
  zh: string;
  text?: string;
  list: W[];
}

/** 한 묶음이면 words, 제목을 붙여 여러 묶음을 늘어놓으면 groups */
export interface Cards<W> {
  words?: W[];
  groups?: Group<W>[];
}

/**
 * 작은 카드를 격자로 늘어놓는 틀. 칸 안은 tile, 자세한 설명은 detail 로 받는다.
 * 마우스를 올리면 설명이 뜨고, 누르면 소리가 나면서 설명이 고정된다. 휴대폰에서는 설명이 화면 아래에 나온다.
 * 마우스가 칸 위에 있거나 칸을 눌러 두었으면 화살표 키로 옆 칸, 윗줄, 아랫줄로 옮겨 가고 Enter 로 듣는다.
 * 복습에서 온 경우 주소 끝의 #단어 카드를 펼쳐 둔다.
 */
export function CardDeck<W extends { ko: string }>({ words, groups = [{ ko: "", zh: "", list: words ?? [] }], idOf, soundOf = (w) => ({ text: w.ko, chunks: w.ko.includes(" ") ? w.ko.split(" ") : undefined }), rounds = ROUNDS, wide, tone, legend, tile, detail }: Cards<W> & {
  /** 학습 기록 이름. 없으면 외웠는지 묻지 않는다 */
  idOf?: (word: W) => string;
  /** 읽을 말과 느리게 읽을 때 끊는 단위. 단위가 없으면 띄어쓰기마다, 띄어쓰기도 없으면 글자별 */
  soundOf?: (word: W) => { text: string; chunks?: string[] };
  rounds?: number;
  /** 긴 단어용 넓은 칸 */
  wide?: boolean;
  /** 눈에 띄어야 하는 칸의 테두리 색 */
  tone?: (word: W) => string | undefined;
  legend?: ReactNode;
  tile: (word: W, reading: Reading | null) => ReactNode;
  detail: (word: W) => ReactNode;
}) {
  const all = groups.flatMap((g, gi) => g.list.map((word, i) => ({ key: `${gi}-${i}-${word.ko}`, word })));
  const hash = useSyncExternalStore(onHash, () => window.location.hash, () => "");
  const progress = useProgress();
  const { reading, play, stop } = useWordReader();
  const [hover, setHover] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>();

  const linked = all.find(({ word }) => `#${encodeURIComponent(word.ko)}` === hash || `#${word.ko}` === hash)?.key ?? null;
  const pinned = picked === undefined ? linked : picked;
  const shown = hover ?? pinned;
  const now = all.find((x) => x.key === shown);

  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // 넓은 화면에서는 설명을 칸 바로 아래(자리가 없으면 위)에 띄운다. 휴대폰에서는 눌린 칸이 설명에 가리지 않게 올린다.
  useLayoutEffect(() => {
    const box = panel.current;
    const card = shown && root.current?.querySelector(`[data-card="${CSS.escape(shown)}"]`);
    if (!box || !card || !root.current) return;
    const r = root.current.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const bar = window.innerWidth < 1024 ? 64 : 8; // 넓은 화면에는 아래 메뉴가 없다
    const size = box.offsetHeight + 6;
    if (getComputedStyle(box).position === "fixed") {
      const over = c.bottom + 8 - box.getBoundingClientRect().top;
      if (over > 0) window.scrollBy({ top: over });
      else if (c.top < 8) window.scrollBy({ top: c.top - 8 });
      return;
    }
    const below = window.innerHeight - bar - c.bottom >= size || c.top < size;
    box.style.setProperty("--x", `${Math.min(Math.max(c.left + c.width / 2 - box.offsetWidth / 2, r.left), r.right - box.offsetWidth) - r.left}px`);
    box.style.setProperty("--y", `${(below ? c.bottom + 6 : c.top - size) - r.top}px`);
  }, [shown, pinned]);

  useEffect(() => {
    if (!pinned) return;
    const close = () => {
      stop();
      setPicked(null);
    };
    // 한 화면에 격자가 여럿일 때 다른 격자의 소리를 끄지 않도록, 새로 누른 칸보다 먼저 닫는다
    const onDown = (e: MouseEvent) => {
      const at = e.target as Element;
      if (!root.current?.contains(at) || !at.closest("[data-card], [data-panel]")) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("click", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDown, true);
      document.removeEventListener("keydown", onKey);
    };
  });

  useEffect(() => {
    if (!shown) return;
    const onArrow = (e: KeyboardEvent) => {
      if (!e.key.startsWith("Arrow") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !root.current) return;
      // 눌러 둔 칸만 있을 때는 글을 쓰는 중이거나 마우스가 다른 격자에 있으면 움직이지 않는다
      if (!hover && ((e.target as Element).closest?.("input, textarea") || document.querySelector("[data-card]:hover"))) return;
      const cards = [...root.current.querySelectorAll<HTMLElement>("[data-card]")];
      const to = neighbour(cards, cards.findIndex((c) => c.dataset.card === shown), e.key);
      e.preventDefault();
      if (!to) return;
      to.focus({ preventScroll: true });
      to.scrollIntoView({ block: "nearest" });
      stop();
      if (hover) setHover(to.dataset.card!);
      if (pinned) setPicked(to.dataset.card!);
    };
    window.addEventListener("keydown", onArrow);
    return () => window.removeEventListener("keydown", onArrow);
  });

  function read(word: W) {
    const { text, chunks } = soundOf(word);
    void play(text, chunks, rounds);
  }
  function step(by: number) {
    stop();
    setHover(null);
    setPicked(all[(all.findIndex((x) => x.key === pinned) + by + all.length) % all.length].key);
  }
  function finish(value: "ok" | "again") {
    if (now && idOf) mark(idOf(now.word), value);
    step(1);
  }

  return (
    <div ref={root} data-wide onPointerLeave={() => setHover(null)} className={`relative space-y-4 ${pinned ? "pb-80 sm:pb-72" : ""}`}>
      <NoVoice />
      {legend}
      {groups.map((g, gi) => (
        <section key={gi}>
          {g.ko && <h2 className="mb-1 text-lg font-bold"><T ko={g.ko} zh={g.zh} /></h2>}
          {g.text && <p className="mb-2">{g.text}</p>}
          <ul className={`grid gap-1.5 ${wide ? "grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(8rem,1fr))]"}`}>
            {g.list.map((word, i) => {
              const key = `${gi}-${i}-${word.ko}`;
              const m = idOf && progress[idOf(word)];
              return (
                <li key={key}>
                  <button
                    type="button"
                    data-card={key}
                    aria-expanded={key === pinned}
                    onPointerMove={(e) => e.pointerType === "mouse" && setHover(key)}
                    onPointerLeave={() => setHover((h) => (h === key ? null : h))}
                    onClick={() => {
                      setPicked(key);
                      read(word);
                    }}
                    className={`relative flex h-full w-full scroll-my-20 flex-col items-center justify-center rounded-xl border bg-card px-0.5 py-1.5 text-center leading-snug ${key === shown ? "border-accent ring-2 ring-accent" : (tone?.(word) ?? "border-line")}`}
                  >
                    {m && <span aria-label={m === "ok" ? "외움 / 已记住" : "더 연습 / 还要练"} className="absolute right-1 top-0 text-sm text-accent">{m === "ok" ? "✓" : "↻"}</span>}
                    {tile(word, key === pinned ? reading : null)}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {now && (
        <div
          ref={panel}
          data-panel
          className={`fixed left-(--side) right-0 bottom-(--nav) z-10 max-h-[50dvh] overflow-y-auto border-t border-line bg-card px-4 py-3 shadow-lg sm:absolute sm:inset-auto sm:left-(--x) sm:top-(--y) sm:max-h-none sm:w-88 sm:rounded-2xl sm:border ${shown === pinned ? "" : "pointer-events-none"}`}
        >
          <div className="space-y-1.5">{detail(now.word)}</div>
          {shown === pinned && (
            <div className="mt-2 space-y-1.5">
              <div className="grid grid-cols-[2.75rem_1fr_2.75rem_2.75rem] gap-1.5">
                <Btn aria-label="이전 / 上一个" onClick={() => step(-1)}>←</Btn>
                {reading ? (
                  <Btn onClick={stop}>■ {reading.at === "all" ? <T ko="빠르게" zh="快读" /> : <T ko="느리게" zh="慢读" />} {reading.round}/{rounds}</Btn>
                ) : (
                  <Btn onClick={() => read(now.word)}>🔊 <T ko="다시 듣기" zh="再听一遍" /></Btn>
                )}
                <Btn aria-label="다음 / 下一个" onClick={() => step(1)}>→</Btn>
                <Btn aria-label="닫기 / 关闭" onClick={() => { stop(); setPicked(null); }}>✕</Btn>
              </div>
              {idOf && (
                <div className="grid grid-cols-2 gap-1.5">
                  <Btn onClick={() => finish("again")}><T ko="더 연습할래요" zh="还要练" /></Btn>
                  <Btn main onClick={() => finish("ok")}><T ko="외웠어요" zh="记住了" /></Btn>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** 화살표 방향의 옆 칸. 위아래는 바로 다음 줄에서 가로 위치가 가장 가까운 칸을 고른다. */
function neighbour(cards: HTMLElement[], at: number, key: string): HTMLElement | undefined {
  if (key === "ArrowLeft") return cards[at - 1];
  if (key === "ArrowRight") return cards[at + 1];
  const by = key === "ArrowDown" ? 1 : -1;
  const now = cards[at].getBoundingClientRect();
  let row: number | undefined;
  let best: HTMLElement | undefined;
  let gap = Infinity;
  for (let i = at + by; cards[i]; i += by) {
    const r = cards[i].getBoundingClientRect();
    if (Math.abs(r.top - now.top) < 2) continue;
    row ??= r.top;
    if (Math.abs(r.top - row) >= 2) break;
    const d = Math.abs(r.left - now.left);
    if (d < gap) [best, gap] = [cards[i], d];
  }
  return best;
}

/** 칸 안의 한국어. 길수록 작게 써서 한 줄에 넣고, 아주 길면 두 줄로 나눈다. 읽고 있는 글자(띄어 쓴 말은 어절)를 색으로 알린다. */
export function Word({ ko, reading, wide }: { ko: string; reading: Reading | null; wide?: boolean }) {
  const n = ko.length;
  const size = wide
    ? n <= 4 ? "text-3xl" : n <= 5 ? "text-2xl" : n <= 7 ? "text-lg" : "text-base"
    : n <= 3 ? "text-3xl" : n === 4 ? "text-2xl" : n === 5 ? "text-xl" : "text-sm";
  const spaced = ko.includes(" ");
  const at = (i: number) => (spaced ? ko.slice(0, i).split(" ").length - 1 : i);
  return (
    <span lang="ko" className={`font-bold leading-tight ${n > 7 ? "break-keep [overflow-wrap:anywhere]" : "whitespace-nowrap"} ${size}`}>
      {[...ko].map((ch, i) => <span key={i} className={reading ? (reading.at === "all" || reading.at === at(i) ? "text-accent" : "text-ink-3") : ""}>{ch}</span>)}
    </span>
  );
}

/** 설명의 첫 줄: 한국어와 뜻 */
export function Head({ ko, zh, tag }: { ko: ReactNode; zh: ReactNode; tag?: ReactNode }) {
  return (
    <>
      {tag}
      <p className="flex flex-wrap items-baseline gap-x-3"><b lang="ko" className="text-3xl">{ko}</b><span className="text-xl font-bold">{zh}</span></p>
    </>
  );
}

export const Tag = ({ ko, zh, style }: { ko: string; zh: string; style: string }) => <span className={`inline-block rounded-full px-2.5 text-xs ${style}`}><T ko={ko} zh={zh} /></span>;
export const Note = ({ children }: { children: ReactNode }) => <p className="rounded-lg bg-accent-soft px-3 py-1 text-sm">{children}</p>;

export function Related({ head, words }: { head: ReactNode; words: { ko: string; zh: string }[] }) {
  return (
    <p className="text-sm">
      <b>{head}</b>{"　"}
      {words.map((x, i) => <span key={x.ko}>{i > 0 && " · "}<span className="whitespace-nowrap"><b lang="ko">{x.ko}</b> <span className="text-ink-2">{x.zh}</span></span></span>)}
    </p>
  );
}

export function Sound({ ko, sound, why }: { ko: string; sound: string; why: string }) {
  if (sound === ko) return null;
  return <p className="text-sm text-ink-2">实际读音 <b lang="ko" className="text-lg text-accent">[{sound}]</b>　{why}</p>;
}

function Btn({ main, ...props }: { main?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={`min-h-11 rounded-xl px-2 font-bold ${main ? "bg-accent text-on-accent" : "border border-line bg-paper"}`} />;
}
