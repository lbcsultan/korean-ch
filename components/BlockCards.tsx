"use client";

import { type BlockWord, BLOCK_DECKS, addsSiot, allBlocks, blockId } from "@/content/blocks";
import { CardDeck, type Cards, Head, Note, Related, Sound } from "./CardDeck";
import { Formula, Siot, soundOf } from "./NativeCards";
import { ORIGIN, Origins } from "./Origins";

const ALL = BLOCK_DECKS.flatMap((d) => d.words);

/** 조각을 이어 만든 단어 카드. 조각마다 읽고 이어서 전체를 읽는다. */
export function BlockCards(props: Cards<BlockWord>) {
  return (
    <CardDeck
      {...props}
      wide
      idOf={(w) => blockId(w.ko)}
      soundOf={(w) => ({ text: w.ko, chunks: w.blocks.map((b) => b.ko) })}
      legend={<Origins />}
      tile={(w, reading) => (
        <>
          <span lang="ko" className="whitespace-nowrap text-2xl font-bold leading-tight">
            {w.blocks.map((b, i) => {
              const from = w.blocks.slice(0, i).reduce((n, x) => n + x.ko.length, 0);
              const quiet = reading && reading.at !== "all" && reading.at !== i;
              return <span key={i} className={quiet ? "text-ink-3" : ORIGIN[b.origin].text}>{w.ko.slice(from, from + b.ko.length)}</span>;
            })}
          </span>
          <span className="text-sm leading-tight">{w.zh}</span>
        </>
      )}
      detail={(w) => (
        <>
          <Head ko={w.ko} zh={w.zh} />
          <Formula parts={w.blocks.map((b) => ({ ko: b.ko, zh: b.zh, sub: [b.src, b.parts?.map((p) => `${p.ko} ${p.zh}`).join(" + ")].filter(Boolean).join(" · "), text: ORIGIN[b.origin].text, box: ORIGIN[b.origin].box }))} />
          {w.spaced && <p className="text-sm text-ink-2">写的时候一般分开：<b lang="ko" className="text-ink">{w.blocks.map((b) => b.ko).join(" ")}</b></p>}
          {addsSiot(w, w.blocks) && <Siot word={w.ko} first={w.blocks[0].ko} />}
          {w.note && <Note>{w.note}</Note>}
          <Sound ko={w.ko} {...soundOf(w)} />
          {allBlocks(w).map((b, i) => {
            const others = ALL.filter((x) => x.ko !== w.ko && allBlocks(x).some((y) => y.ko === b.ko && y.zh === b.zh));
            return others.length > 0 && <Related key={i} words={others} head={<span lang="ko" className={ORIGIN[b.origin].text}>{b.ko}</span>} />;
          })}
        </>
      )}
    />
  );
}
