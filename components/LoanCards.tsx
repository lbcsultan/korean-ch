"use client";

import { BLOCK_DECKS, allBlocks } from "@/content/blocks";
import { type LoanKind, type LoanWord, loanId } from "@/content/loan";
import { CardDeck, type Cards, Head, Note, Related, Sound, Tag, Word } from "./CardDeck";
import { soundOf } from "./NativeCards";
import { T } from "./T";

const KIND: Record<LoanKind, { ko: string; zh: string; style: string }> = {
  sound: { ko: "중국어도 소리로 옮긴 말", zh: "中文也是音译", style: "bg-accent-soft text-accent" },
  other: { ko: "중국어로는 다른 말", zh: "中文用别的词", style: "border border-line text-ink-2" },
  made: { ko: "원래 말과 달라졌어요", zh: "和原词不同，注意", style: "bg-jung text-card" },
};
const BLOCK_WORDS = BLOCK_DECKS.flatMap((d) => d.words);

/** 외래어 카드 */
export function LoanCards(props: Cards<LoanWord>) {
  return (
    <CardDeck
      {...props}
      idOf={(w) => loanId(w.ko)}
      tone={(w) => (w.kind === "made" ? "border-jung" : undefined)}
      legend={<p className="text-sm"><span className="rounded border border-jung px-1.5 text-ink-2"><T ko="원래 말과 달라진 말" zh="和原词不同" /></span></p>}
      tile={(w, reading) => (
        <>
          <Word ko={w.ko} reading={reading} />
          <span className="text-sm leading-tight text-jong">{w.src}</span>
          <span className="leading-tight">{w.zh}</span>
        </>
      )}
      detail={(w) => {
        const joined = BLOCK_WORDS.filter((x) => allBlocks(x).some((b) => b.ko === w.ko));
        return (
          <>
            <Head tag={<Tag {...KIND[w.kind]} />} ko={w.ko} zh={w.zh} />
            <p className="text-xl text-jong">{w.src}</p>
            {w.note && <Note>{w.note}</Note>}
            <Sound ko={w.ko} {...soundOf(w)} />
            {joined.length > 0 && <Related head={<span lang="ko" className="text-accent">{w.ko} +</span>} words={joined} />}
          </>
        );
      }}
    />
  );
}
