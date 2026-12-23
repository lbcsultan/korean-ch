"use client";

import { CardDeck, Head, Note, Sound, Word } from "./CardDeck";
import { soundOf } from "./NativeCards";

interface Group {
  ko: string;
  zh: string;
  text?: string;
  list: { id?: string; ko: string; zh: string; src?: string; note?: string }[];
}

/** 뜻만 붙은 간단한 단어 격자. id 가 있으면 외웠는지 기록한다 */
export function WordGrid({ groups }: { groups: Group[] }) {
  return (
    <CardDeck
      groups={groups}
      idOf={groups[0].list[0].id ? (w) => w.id! : undefined}
      tile={(w, reading) => (
        <>
          <Word ko={w.ko} reading={reading} />
          {w.src && <span className="text-sm leading-tight text-jong">{w.src}</span>}
          <span className="text-sm leading-tight">{w.zh}</span>
        </>
      )}
      detail={(w) => (
        <>
          <Head ko={w.ko} zh={w.zh} />
          {w.src && <p className="text-xl text-jong">{w.src}</p>}
          {w.note && <Note>{w.note}</Note>}
          <Sound ko={w.ko} {...soundOf(w)} />
        </>
      )}
    />
  );
}
