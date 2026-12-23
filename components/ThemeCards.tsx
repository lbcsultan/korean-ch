"use client";

import { type ThemeWord, themeId } from "@/content/themes";
import { CardDeck, type Group, Head, Note, Sound, Tag, Word } from "./CardDeck";
import { soundOf } from "./NativeCards";
import { MIXED, ORIGIN, Origins } from "./Origins";

type Item = ThemeWord & { deck: string };
const originOf = (w: ThemeWord) => (w.origin === "mixed" ? MIXED : ORIGIN[w.origin]);
/** 칸에서는 뜻과 똑같은 글자를 되풀이하지 않는다 */
const shortSrc = (w: ThemeWord) => (w.hanja ? [...new Set(w.hanja)].filter((h) => h !== w.zh).join(w.ko.includes(" ") ? " · " : " ") : w.src === w.zh ? "" : w.src);

/** 주제별 단어 카드. 고유어, 한자어, 외래어가 섞여 있어 출신을 색으로 알린다. */
export function ThemeCards({ decks, titled }: { decks: { id: string; ko: string; zh: string; words: ThemeWord[] }[]; titled?: boolean }) {
  const groups: Group<Item>[] = decks.map((d) => ({ ko: titled ? d.ko : "", zh: d.zh, list: d.words.map((w) => ({ ...w, deck: d.id })) }));
  return (
    <CardDeck
      groups={groups}
      wide
      idOf={(w) => themeId(w.deck, w.ko)}
      legend={<Origins mixed />}
      tile={(w, reading) => (
        <>
          <Word ko={w.ko} reading={reading} wide />
          {shortSrc(w) && <span className={`text-sm leading-tight ${originOf(w).text}`}>{shortSrc(w)}</span>}
          <span className="leading-tight">{w.zh}</span>
        </>
      )}
      detail={(w) => {
        const o = originOf(w);
        return (
          <>
            <Head tag={<Tag ko={o.ko} zh={o.zh} style={`${o.box} ${o.text}`} />} ko={w.ko} zh={w.zh} />
            {w.hanja && <p className={`text-xl ${o.text}`}>{[...new Set(w.hanja)].join(" → ")}</p>}
            {w.src && <p className={`text-xl ${o.text}`}>{w.src}</p>}
            {w.note && <Note>{w.note}</Note>}
            {w.noName && <p className="text-sm text-ink-2">没有查到通用的中文名，所以写英语名。</p>}
            <Sound ko={w.ko} {...soundOf(w)} />
          </>
        );
      }}
    />
  );
}
