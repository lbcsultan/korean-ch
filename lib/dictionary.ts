import { BLOCK_DECKS, type Origin } from "../content/blocks.ts";
import { HANJA_DECKS } from "../content/hanja.ts";
import { LESSONS, MORE_HANJA } from "../content/lessons.ts";
import { LOAN_DECKS } from "../content/loan.ts";
import { JOIN_DECKS, NATIVE_DECKS, ONE } from "../content/native.ts";
import { NAME_DECKS, TECH_DECKS, TRAVEL_DECKS, type ThemeDeck } from "../content/themes.ts";
import { CHO, isHangul, split } from "./hangul.ts";

/** 앱에 있는 모든 단어를 한 줄로 모은 것. 같은 단어가 여러 메뉴에 있으면 앞 단계의 것을 쓴다. */
export interface Entry {
  ko: string;
  zh: string;
  origin?: Origin | "mixed";
  /** 번체와 간체, 또는 원래 말 */
  src?: string;
  polite?: string;
  note?: string;
  say?: { sound: string; why: "tense" | "n" };
  /** 가게, 회사, 땅, 사람의 이름 */
  name?: true;
  /** 이 단어가 있는 묶음. 묶음이 없는 큰 사전의 단어는 사전의 주소 */
  href: string;
  deck?: { ko: string; zh: string };
}

function collect(): Entry[] {
  const list: Entry[] = [];
  const at = (path: string, ko: string) => `${path}#${ko}`;
  const pair = (trad: string, simp: string) => (trad === simp ? trad : `${trad}${trad.includes(" ") ? " ·" : ""} ${simp}`);
  for (const d of HANJA_DECKS)
    for (const w of d.words) list.push({ ko: w.ko, zh: w.zh, origin: "hanja", src: pair(w.trad, w.simp), note: w.note, href: at(`/hanja/${d.id}/`, w.ko), deck: d });
  for (const g of ONE) for (const w of g.list) list.push({ ko: w.ko, zh: w.zh, origin: "native", href: at("/native/one/", w.ko), deck: { ko: "한 글자 단어", zh: "一个字的词" } });
  for (const d of NATIVE_DECKS)
    for (const w of d.words) list.push({ ko: w.ko, zh: w.zh, origin: "native", polite: w.polite, note: w.note, href: at(`/native/${d.id}/`, w.ko), deck: d });
  for (const d of LOAN_DECKS)
    for (const w of d.words) list.push({ ko: w.ko, zh: w.zh, origin: "loan", src: w.src, note: w.note, href: at(`/loan/${d.id}/`, w.ko), deck: d });

  const seen = new Set(list.map((x) => x.ko));
  const more = (x: Entry) => {
    if (seen.has(x.ko)) return;
    seen.add(x.ko);
    list.push(x);
  };
  for (const d of JOIN_DECKS)
    for (const w of d.words) more({ ko: w.ko, zh: w.zh, origin: w.parts.some((p) => p.hanja) ? "mixed" : "native", src: w.parts.map((p) => p.ko).join(" + "), say: w.say, href: at(`/native/${d.id}/`, w.ko), deck: d });
  for (const d of BLOCK_DECKS)
    for (const w of d.words) {
      const from = new Set(w.blocks.map((b) => b.origin));
      more({ ko: w.ko, zh: w.zh, origin: from.size === 1 ? w.blocks[0].origin : "mixed", src: w.blocks.map((b) => b.ko).join(" + "), note: w.note, say: w.say, href: at(`/blocks/${d.id}/`, w.ko), deck: d });
    }
  for (const l of LESSONS)
    for (const w of l.words) {
      const hanja = MORE_HANJA[w.ko];
      more({ ko: w.ko, zh: w.zh, origin: hanja && "hanja", src: hanja && pair(...hanja), note: w.note, href: at(`/lesson/${l.id}/`, w.ko), deck: { ko: l.ko, zh: l.title } });
    }
  // 이름은 같은 말이 이미 있어도 뜻이 다르면 넣는다 (한강: 汉江, 韩江)
  const theme = (path: string, d: ThemeDeck) => {
    for (const w of d.words) {
      const x: Entry = { ko: w.ko, zh: w.zh, origin: w.origin, src: w.hanja ? pair(...w.hanja) : w.src, note: w.note, href: at(`${path}${d.id}/`, w.ko), deck: d };
      if (!NAME_DECKS.has(d.id)) more(x);
      else if (!list.some((y) => y.ko === x.ko && y.zh === x.zh)) list.push({ ...x, name: true });
    }
  };
  for (const d of TECH_DECKS) theme("/tech/", d);
  for (const d of TRAVEL_DECKS) theme("/travel/", d);
  return list;
}

export const ENTRIES = collect();

const initials = (ko: string) => [...ko].map((ch) => (isHangul(ch) ? split(ch).cho : ch)).join("");
const clean = (s: string) => s.normalize("NFC").replace(/\s+/g, "").toLowerCase();
const indexOf = <X extends Entry>(list: X[]) => list.map((x) => ({ x, ko: clean(x.ko), first: initials(x.ko), polite: x.polite ?? "", rest: `${clean(x.zh)}|${clean(x.src ?? "")}` }));
const INDEX = indexOf(ENTRIES);

const MEANINGS = new Map<string, Set<string>>();
const terms = (x: Entry) => [...x.zh.split(/[；、，/（）]/), ...(x.src ? [x.src] : [])].map(clean).filter(Boolean);
for (const x of ENTRIES) MEANINGS.set(x.ko, new Set([...(MEANINGS.get(x.ko) ?? []), ...terms(x)]));

/** 큰 사전에서 앱의 단어장과 뜻이 겹치는 단어를 빼고 찾기 좋게 만든다. 배(船)처럼 뜻이 다르면 남긴다. */
export function moreIndex<X extends Entry>(list: X[]) {
  const seen = new Set<string>();
  return indexOf(
    list.filter((x) => {
      const same = `${x.ko}|${x.zh}`; // 경제적(명사)과 경제적(관형사)
      if (seen.has(same) || terms(x).some((t) => MEANINGS.get(x.ko)?.has(t))) return false;
      return seen.add(same);
    }),
  );
}

/** 한국어, 초성(ㅎㄱ), 중국어, 한자, 원래 말로 찾는다. 딱 맞는 단어가, 그중에서도 앱의 단어장에 있는 것이 먼저 나온다. */
export function search<X extends Entry>(query: string, more: ReturnType<typeof moreIndex<X>> = []): (Entry | X)[] {
  const q = clean(query);
  if (!q) return [];
  const onlyInitials = [...q].every((ch) => CHO.includes(ch));
  const korean = /[가-힣]/.test(q);
  const hits: { x: Entry | X; rank: number }[] = [];
  for (const it of [...INDEX, ...more]) {
    let rank = -1;
    if (onlyInitials) rank = it.first === q ? 0 : it.first.startsWith(q) ? 1 : -1;
    else if (korean) {
      if (it.ko === q || it.polite === q) rank = 0;
      else if (it.ko.startsWith(q)) rank = 1;
      else if (it.ko.includes(q)) rank = 2;
      else if (it.polite.startsWith(q)) rank = 3;
    } else {
      const words = it.rest.split(/[|；、（）＋/]/);
      rank = words.includes(q) ? 0 : words.some((w) => w.startsWith(q)) ? 1 : it.rest.includes(q) ? 2 : -1;
    }
    if (rank >= 0) hits.push({ x: it.x, rank });
  }
  return hits.sort((a, b) => a.rank - b.rank || a.x.ko.length - b.x.ko.length).map((h) => h.x);
}
