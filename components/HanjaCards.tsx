"use client";

import { type HanjaWord, type Rel, family, hanjaId } from "@/content/hanja";
import { CardDeck, type Cards, Head, Note, Related, Sound, Tag, Word } from "./CardDeck";
import { soundOf } from "./NativeCards";
import { T } from "./T";

const REL: Record<Rel, { ko: string; zh: string; style: string }> = {
  same: { ko: "중국어와 같은 말", zh: "和中文一样", style: "bg-accent-soft text-accent" },
  other: { ko: "중국어로는 다른 말", zh: "中文用别的词", style: "border border-line text-ink-2" },
  differ: { ko: "뜻이 달라요", zh: "意思不同，注意", style: "bg-jung text-card" },
};

/** 한자어 카드. 한 칸에 한국어, 번체, 간체, 뜻을 보여 준다. */
export function HanjaCards(props: Cards<HanjaWord>) {
  return (
    <CardDeck
      {...props}
      idOf={hanjaId}
      tone={(w) => (w.rel === "differ" ? "border-jung" : undefined)}
      legend={
        <p className="text-sm text-ink-2">
          <b className="text-ink"><T ko="한국어" zh="韩语" /></b> · <b className="text-jong"><T ko="번체" zh="繁体" /></b> · <b className="text-ink"><T ko="간체" zh="简体" /></b>
          {"　"}<span className="rounded border border-jung px-1.5"><T ko="뜻이 다른 말" zh="意思不同" /></span>
        </p>
      }
      tile={(w, reading) => (
        <>
          <Word ko={w.ko} reading={reading} />
          <span className="flex flex-wrap justify-center gap-x-2 text-xl leading-snug">
            {w.trad !== w.simp && <span lang="zh-Hant" className="whitespace-nowrap text-jong">{w.trad}</span>}
            <span lang="zh-Hans" className="whitespace-nowrap">{w.simp}</span>
          </span>
          {w.zh !== w.simp && <span className="text-sm leading-tight text-ink-2">{w.zh}</span>}
        </>
      )}
      detail={(w) => (
        <>
          <Head tag={<Tag {...REL[w.rel]} />} ko={w.ko} zh={w.zh} />
          <p className="text-xl">
            <span className="text-sm text-ink-3"><T ko="번체" zh="繁体" /></span> <span lang="zh-Hant" className="text-jong">{w.trad}</span>{"　"}
            <span className="text-sm text-ink-3"><T ko="간체" zh="简体" /></span> <span lang="zh-Hans">{w.simp}</span>
          </p>
          {w.note && <Note>{w.note}</Note>}
          <Sound ko={w.ko} {...soundOf(w)} />
          {family(w).map((f) => <Related key={f.sound + f.trad} head={<><span lang="ko" className="text-accent">{f.sound}</span> {f.trad}</>} words={f.words.map((x) => ({ ko: x.ko, zh: x.simp }))} />)}
        </>
      )}
    />
  );
}
