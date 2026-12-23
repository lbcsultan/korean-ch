import { join, split } from "./hangul.ts";

/**
 * 띄어쓰기 없는 한 어절의 실제 소리를 구한다 (표준 발음법의 초급 범위).
 * 규칙으로 나오지 않는 소리(할게요 → 할께요 등)는 콘텐츠에서 직접 적는다.
 */
export type RuleId = "link" | "palatal" | "h-drop" | "aspirate" | "nasal" | "liquid" | "tense" | "final";

export interface SoundChange {
  rule: RuleId;
  /** 바뀜이 시작되는 글자 위치 */
  at: number;
  /** 이 변화에 걸리는 글자들과 그 소리 */
  from: string;
  to: string;
}

const FINAL: Record<string, string> = {
  ㄲ: "ㄱ", ㅋ: "ㄱ", ㄳ: "ㄱ", ㄺ: "ㄱ",
  ㅅ: "ㄷ", ㅆ: "ㄷ", ㅈ: "ㄷ", ㅊ: "ㄷ", ㅌ: "ㄷ", ㅎ: "ㄷ",
  ㅍ: "ㅂ", ㅄ: "ㅂ", ㄿ: "ㅂ",
  ㄵ: "ㄴ", ㄶ: "ㄴ", ㄻ: "ㅁ", ㄼ: "ㄹ", ㄽ: "ㄹ", ㄾ: "ㄹ", ㅀ: "ㄹ",
};
const DOUBLE: Record<string, [string, string]> = {
  ㄳ: ["ㄱ", "ㅆ"], ㄵ: ["ㄴ", "ㅈ"], ㄺ: ["ㄹ", "ㄱ"], ㄻ: ["ㄹ", "ㅁ"], ㄼ: ["ㄹ", "ㅂ"],
  ㄽ: ["ㄹ", "ㅆ"], ㄾ: ["ㄹ", "ㅌ"], ㄿ: ["ㄹ", "ㅍ"], ㅄ: ["ㅂ", "ㅆ"],
};
const H_REST: Record<string, string> = { ㅎ: "", ㄶ: "ㄴ", ㅀ: "ㄹ" };
const ASPIRATE: Record<string, string> = { ㄱ: "ㅋ", ㄷ: "ㅌ", ㅂ: "ㅍ", ㅈ: "ㅊ" };
const NASAL: Record<string, string> = { ㄱ: "ㅇ", ㄷ: "ㄴ", ㅂ: "ㅁ" };
const TENSE: Record<string, string> = { ㄱ: "ㄲ", ㄷ: "ㄸ", ㅂ: "ㅃ", ㅅ: "ㅆ", ㅈ: "ㅉ" };

export function pronounce(word: string): { sound: string; changes: SoundChange[] } {
  const src = [...word];
  const out = src.map(split);
  const hits: { rule: RuleId; at: number; len: 1 | 2 }[] = [];

  for (let i = 0; i < out.length; i++) {
    const a = out[i];
    const b = out[i + 1];
    const j = a.jong;
    if (!j) continue;
    const hit = (rule: RuleId, len: 1 | 2 = 2) => hits.push({ rule, at: i, len });
    const rep = FINAL[j] ?? j;

    if (!b) {
      a.jong = rep;
      if (rep !== j) hit("final", 1);
      continue;
    }
    if (b.cho === "ㅇ") {
      if (j === "ㅇ") continue;
      if (j in H_REST) {
        a.jong = "";
        if (H_REST[j]) b.cho = H_REST[j];
        hit("h-drop");
        continue;
      }
      const [stay, move] = DOUBLE[j] ?? ["", j];
      const palatal = b.jung === "ㅣ" && (move === "ㄷ" || move === "ㅌ");
      a.jong = stay;
      b.cho = palatal ? (move === "ㄷ" ? "ㅈ" : "ㅊ") : move;
      hit(palatal ? "palatal" : "link");
      continue;
    }
    if (j in H_REST && (b.cho in ASPIRATE || b.cho === "ㅅ" || b.cho === "ㄴ")) {
      if (b.cho === "ㄴ") {
        a.jong = rep === "ㄷ" ? "ㄴ" : rep;
        if (rep === "ㄹ") b.cho = "ㄹ";
        hit(rep === "ㄹ" ? "liquid" : rep === "ㄷ" ? "nasal" : "h-drop");
      } else {
        a.jong = H_REST[j];
        if (b.cho === "ㅅ") {
          b.cho = "ㅆ";
          hit("tense");
        } else {
          b.cho = ASPIRATE[b.cho];
          hit("aspirate");
        }
      }
      continue;
    }
    if (b.cho === "ㅎ" && (rep === "ㄱ" || rep === "ㄷ" || rep === "ㅂ" || j === "ㄵ")) {
      const [stay, move] = j === "ㅈ" ? ["", "ㅈ"] : (DOUBLE[j] ?? ["", rep]);
      a.jong = stay;
      b.cho = ASPIRATE[move] ?? "ㅌ";
      hit("aspirate");
      continue;
    }
    a.jong = rep;
    if (rep in NASAL && (b.cho === "ㄴ" || b.cho === "ㅁ" || b.cho === "ㄹ")) {
      a.jong = NASAL[rep];
      if (b.cho === "ㄹ") b.cho = "ㄴ";
      hit("nasal");
    } else if ((rep === "ㅁ" || rep === "ㅇ") && b.cho === "ㄹ") {
      b.cho = "ㄴ";
      hit("nasal");
    } else if ((rep === "ㄴ" && b.cho === "ㄹ") || (rep === "ㄹ" && b.cho === "ㄴ")) {
      a.jong = "ㄹ";
      b.cho = "ㄹ";
      hit("liquid");
    } else if (b.cho in TENSE && (rep in NASAL || j === "ㄵ" || j === "ㄼ" || j === "ㄾ")) {
      b.cho = TENSE[b.cho];
      hit("tense");
    } else if (rep !== j) {
      hit("final", 1);
    }
  }

  const sound = out.map(join);
  return {
    sound: sound.join(""),
    changes: hits.map(({ rule, at, len }) => ({
      rule,
      at,
      from: src.slice(at, at + len).join(""),
      to: sound.slice(at, at + len).join(""),
    })),
  };
}
