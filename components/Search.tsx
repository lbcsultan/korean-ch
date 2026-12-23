"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import type { Entry } from "@/lib/dictionary";
import { ENTRIES, search } from "@/lib/dictionary";
import { CardDeck, Head, Note, Sound, Tag, Word } from "./CardDeck";
import { soundOf } from "./NativeCards";
import { MIXED, ORIGIN } from "./Origins";
import { T } from "./T";

const LIMIT = 120;
const SAMPLES = ["학교", "먹어요", "ㅎㄱ", "手机", "學", "bus"];
/** 칸에서는 뜻과 똑같은 간체를 되풀이하지 않는다 */
const shortSrc = (x: Entry) => (x.origin === "hanja" ? x.src?.split(" ").filter((h) => h !== x.zh).join(" ") : x.src);
const originOf = (x: Entry) => (x.origin === "mixed" ? MIXED : x.origin && ORIGIN[x.origin]);

/** 앱에 있는 모든 단어에서 찾기 */
export function Search() {
  const [text, setText] = useState("");
  const query = useDeferredValue(text.trim());
  const found = search(query);
  return (
    <div className="space-y-4">
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="단어 찾기 / 查单词"
        placeholder="韩语、中文、汉字、英语"
        autoCapitalize="none"
        autoComplete="off"
        className="min-h-14 w-full rounded-2xl border border-line bg-card px-4 text-2xl"
      />
      {!query && (
        <div className="space-y-2">
          <p>可以查这个网站里的 {ENTRIES.length} 个单词。没有韩语键盘时，输入中文、汉字或英语也能找到。只输入声母（如 <b lang="ko">ㅎㄱ</b>）也可以。</p>
          <ul className="flex flex-wrap gap-2">
            {SAMPLES.map((x) => <li key={x}><button type="button" onClick={() => setText(x)} className="min-h-11 rounded-xl border border-line bg-card px-4 text-lg">{x}</button></li>)}
          </ul>
        </div>
      )}
      {query && !found.length && <p>没有找到“{query}”。如果是一句话，请用 <Link href="/translate/" className="font-bold text-accent underline"><T ko="문장 풀이" zh="句子解读" /></Link>。</p>}
      {found.length > 0 && (
        <>
          <p className="text-sm text-ink-2" aria-live="polite">找到 {found.length} 个{found.length > LIMIT && `，先显示 ${LIMIT} 个`}</p>
          <CardDeck
            key={query}
            words={found.slice(0, LIMIT)}
            tile={(w, reading) => (
              <>
                <Word ko={w.ko} reading={reading} />
                {shortSrc(w) && <span className={`text-sm leading-tight ${originOf(w)?.text ?? ""}`}>{shortSrc(w)}</span>}
                {w.polite && <span lang="ko" className="text-sm text-accent">{w.polite}</span>}
                <span className="text-sm leading-tight">{w.zh}</span>
              </>
            )}
            detail={(w) => {
              const o = originOf(w);
              return (
                <>
                  <Head tag={o && <Tag ko={o.ko} zh={o.zh} style={`${o.box} ${o.text}`} />} ko={w.ko} zh={w.zh} />
                  {w.src && <p className={`text-xl ${o?.text ?? ""}`}>{w.src}</p>}
                  {w.polite && <p className="text-sm text-ink-2">平时说话：<b lang="ko" className="text-xl text-ink">{w.polite}</b></p>}
                  {w.note && <Note>{w.note}</Note>}
                  <Sound ko={w.ko} {...soundOf(w)} />
                  <Link href={w.href} className="inline-block py-1 text-sm font-bold text-accent"><T ko={w.deck.ko} zh={w.deck.zh} /> →</Link>
                </>
              );
            }}
          />
        </>
      )}
    </div>
  );
}
