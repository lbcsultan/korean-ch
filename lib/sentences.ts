import { HANJA_DECKS } from "../content/hanja.ts";
import { LESSONS, MORE_HANJA } from "../content/lessons.ts";
import { itemsOf } from "./items.ts";

/** 문장 아래에 놓는 단어 한 칸 */
export interface SentenceWord {
  ko: string;
  zh: string;
  /** 번체와 간체. 서로 같거나 뜻과 같으면 한 번만 보여 준다 */
  hanja: string[];
  /** 조사와 어미의 해설 */
  note?: string;
  /** 바뀐 꼴이면 사전에 나오는 원형 */
  base?: string;
  /** 단어장에서 찾지 못한 말 */
  missing?: boolean;
}
export interface SentenceView {
  id: string;
  ko: string;
  zh: string;
  note?: string;
  /** 어절마다 끊은 원문과 실제 소리. 문장부호는 뺀다 */
  chunks: { text: string; sound: string }[];
  words: SentenceWord[];
}

const DECK = new Map(HANJA_DECKS.flatMap((d) => d.words).map((w) => [w.ko, [w.trad, w.simp]]));

/** 한자어와 모양만 같은 고유어 (이 옷의 "이", 몇 분이세요의 "분") */
const NOT_HANJA = new Set(["이/这", "분/位（尊敬）"]);

export function hanjaOf(ko: string, zh: string): string[] {
  if (NOT_HANJA.has(`${ko}/${zh}`)) return [];
  const pair = DECK.get(ko) ?? MORE_HANJA[ko] ?? [];
  return [...new Set(pair)].filter((x) => x !== zh);
}

/** 상황별 문장. 문장, 풀이, 소리가 먼저이고 단어는 그 아래에 붙는다. */
export const SITUATIONS = LESSONS.map((l) => ({
  id: l.id,
  ko: l.ko,
  zh: l.title,
  sentences: itemsOf(l.id)
    .filter((it) => it.kind === "sentence")
    .map((it): SentenceView => ({
      id: it.id,
      ko: it.ko,
      zh: it.zh,
      note: it.note,
      chunks: it.chunks.map(({ text, sound }) => ({ text, sound })),
      words: it.chunks.flatMap((c) => c.glosses).map((g) => ({ ko: g.text, zh: g.zh, note: g.note, hanja: g.note ? [] : hanjaOf(g.text, g.zh) })),
    })),
  words: l.words.map((w, i) => ({ id: `${l.id}-w${i + 1}`, ko: w.ko, zh: w.zh, note: w.note, src: hanjaOf(w.ko, w.zh).join(" ") || undefined })),
}));
