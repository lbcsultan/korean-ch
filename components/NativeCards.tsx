"use client";

import { addsSiot } from "@/content/blocks";
import { JOIN_DECKS, type JoinWord, type NativeWord, ONE, type Part, nativeId } from "@/content/native";
import { RULES } from "@/content/rules";
import { IRREGULAR } from "@/content/sounds";
import { pronounce } from "@/lib/pronounce";
import { CardDeck, type Cards, Head, Note, Related, Sound, Word } from "./CardDeck";
import { ORIGIN } from "./Origins";

const WHY = { tense: "两个词合起来时，后一个词的开头读成紧音。", n: "两个词合起来时，中间加进 ㄴ 的音。" };
const ALL = JOIN_DECKS.flatMap((d) => d.words);

export function soundOf(word: { ko: string; say?: JoinWord["say"] }) {
  if (word.say) return { sound: word.say.sound, why: WHY[word.say.why] };
  const parts = word.ko.split(" ").map((ko) => {
    const p = pronounce(ko);
    return IRREGULAR.get(ko) ?? { sound: p.sound, why: p.changes.map((c) => RULES[c.rule].name).join("、") };
  });
  return { sound: parts.map((p) => p.sound).join(" "), why: [...new Set(parts.flatMap((p) => p.why || []))].join("、") };
}

const originOf = (p: Part) => ORIGIN[p.hanja ? "hanja" : "native"];

/** 조각들을 + 로 이은 식. 칸에서는 한 줄로, 설명에서는 뜻과 함께 쓴다. */
export function Formula({ parts }: { parts: { ko: string; zh: string; sub?: string; text: string; box: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {parts.map((p, i) => (
        <div key={i} className="contents">
          {i > 0 && <span className="text-xl text-ink-3">+</span>}
          <span className={`rounded-lg px-2.5 py-1 ${p.box}`}><b lang="ko" className={`text-xl ${p.text}`}>{p.ko}</b> <span className="text-sm">{p.zh}</span>{p.sub && <span className="block text-xs text-ink-2">{p.sub}</span>}</span>
        </div>
      ))}
    </div>
  );
}

export function Siot({ word, first }: { word: string; first: string }) {
  return <Note>前一个词没有收音，合起来时加上收音 <b lang="ko">ㅅ</b>：<b lang="ko">{first} → {word.slice(0, first.length)}</b></Note>;
}

/** 두 말이 합쳐진 단어 카드. 눈 + 물 = 눈물 */
export function JoinCards(props: Cards<JoinWord>) {
  return (
    <CardDeck
      {...props}
      idOf={(w) => nativeId(w.ko)}
      tile={(w, reading) => (
        <>
          <span lang="ko" className="text-sm">{w.parts.map((p, i) => <span key={i}>{i > 0 && " + "}<span className={originOf(p).text}>{p.ko}</span></span>)}</span>
          <Word ko={w.ko} reading={reading} />
          <span className="text-sm leading-tight">{w.zh}</span>
        </>
      )}
      detail={(w) => (
        <>
          <Head ko={w.ko} zh={w.zh} />
          <Formula parts={w.parts.map((p) => ({ ko: p.ko, zh: p.zh, sub: p.hanja && `汉字：${p.hanja}`, ...boxOf(p) }))} />
          {addsSiot(w, w.parts) && <Siot word={w.ko} first={w.parts[0].ko} />}
          <Sound ko={w.ko} {...soundOf(w)} />
          {w.parts.map((p) => {
            const others = ALL.filter((x) => x.ko !== w.ko && x.parts.some((q) => q.ko === p.ko && q.zh === p.zh));
            return others.length > 0 && <Related key={p.ko} head={<span lang="ko" className="text-accent">{p.ko}</span>} words={others} />;
          })}
        </>
      )}
    />
  );
}
const boxOf = (p: Part) => ({ text: originOf(p).text, box: originOf(p).box });

/** 분류별 고유어 카드 */
export function NativeCards(props: Cards<NativeWord>) {
  return (
    <CardDeck
      {...props}
      idOf={(w) => nativeId(w.ko)}
      tile={(w, reading) => (
        <>
          <Word ko={w.ko} reading={reading} />
          {w.polite && <span lang="ko" className="text-accent">{w.polite}</span>}
          <span className="text-sm leading-tight">{w.zh}</span>
        </>
      )}
      detail={(w) => (
        <>
          <Head ko={w.ko} zh={w.zh} />
          {w.polite && <p className="text-sm text-ink-2">平时说话：<b lang="ko" className="text-xl text-ink">{w.polite}</b></p>}
          {w.note && <Note>{w.note}</Note>}
          <Sound ko={w.ko} {...soundOf(w)} />
        </>
      )}
    />
  );
}

/** 한 글자 단어. 설명에 이 말이 든 합친 단어를 보여 준다. */
export function OneCards() {
  return (
    <CardDeck
      groups={ONE}
      tile={(w, reading) => (
        <>
          <span className="flex items-center gap-1.5"><span aria-hidden="true" className="text-2xl">{w.pic}</span><Word ko={w.ko} reading={reading} /></span>
          <span className="text-sm leading-tight">{w.zh}</span>
        </>
      )}
      detail={(w) => {
        const joined = ALL.filter((x) => x.parts.some((p) => p.ko === w.ko));
        return (
          <>
            <Head ko={<>{w.pic} {w.ko}</>} zh={w.zh} />
            <Sound ko={w.ko} {...soundOf(w)} />
            {joined.length > 0 && <Related head={<span lang="ko" className="text-accent">{w.ko} +</span>} words={joined} />}
          </>
        );
      }}
    />
  );
}
