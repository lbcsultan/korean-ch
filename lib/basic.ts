import { BASIC_DICT } from "../content/basic-dict.ts";
import type { Entry } from "./dictionary.ts";

/** 한국어기초사전(국립국어원)에서 고른 초급·중급 단어. 커서 따로 두고, 단어 찾기와 문장 풀이를 열 때 받는다. */
export const POS: { ko: string; zh: string; verb?: true; helper?: true }[] = [
  { ko: "명사", zh: "名词" },
  { ko: "의존 명사", zh: "依存名词" },
  { ko: "대명사", zh: "代词" },
  { ko: "수사", zh: "数词" },
  { ko: "동사", zh: "动词", verb: true },
  { ko: "형용사", zh: "形容词", verb: true },
  { ko: "보조 동사", zh: "辅助动词", verb: true, helper: true },
  { ko: "보조 형용사", zh: "辅助形容词", verb: true, helper: true },
  { ko: "부사", zh: "副词" },
  { ko: "관형사", zh: "冠形词" },
  { ko: "감탄사", zh: "感叹词" },
  { ko: "품사 없음", zh: "其他" },
];

export interface BasicEntry extends Entry {
  pos: (typeof POS)[number];
  easy: boolean;
  /** 규칙과 다른 소리 */
  sound?: string;
}

const originOf = (src: string): Entry["origin"] => {
  if (!src) return undefined;
  if (/^[\p{Script=Han}\s]+$/u.test(src)) return "hanja";
  return /[\p{Script=Han}가-힣]/u.test(src) ? "mixed" : "loan";
};

export function parse(text: string): BasicEntry[] {
  return text
    .trimEnd()
    .split(/\r?\n/)
    .map((line) => {
      const [ko, pos, zh, src, polite, sound, id, level] = line.split("\t");
      return { ko, zh, src: src || undefined, origin: originOf(src), polite: polite || undefined, sound: sound || undefined, href: `https://krdict.korean.go.kr/chn/dicSearch/SearchView?ParaWordNo=${id}`, pos: POS[Number(pos)], easy: level === "1" };
    });
}

/** 있으면 받아 둔 것을, 없으면 새로 받는다. 못 받으면 다음에 다시 해 본다. */
let loading: Promise<BasicEntry[]> | null = null;
export const loadBasic = () =>
  (loading ??= fetch(BASIC_DICT.path)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.text();
    })
    .then(parse)
    .catch((e) => {
      loading = null;
      throw e;
    }));
