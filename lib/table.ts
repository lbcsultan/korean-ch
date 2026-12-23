import { CHO, JONG, JUNG, join, split } from "./hangul.ts";

/** 가갸거겨 표의 순서 */
export const BASIC_CHO = [..."ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ"];
export const TENSE_CHO = [..."ㄲㄸㅃㅆㅉ"];
export const BASIC_JUNG = [..."ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ"];
export const MORE_JUNG = [..."ㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ"];
/** 받침으로 나는 일곱 소리 */
export const FINALS = [..."ㄱㄴㄷㄹㅁㅂㅇ"];

export const buildTable = (chos: string[], jong = "") => chos.map((cho) => BASIC_JUNG.map((jung) => join({ cho, jung, jong })));

export const CHO_ROMAN: Record<string, string> = {
  ㄱ: "g", ㄲ: "kk", ㄴ: "n", ㄷ: "d", ㄸ: "tt", ㄹ: "r", ㅁ: "m", ㅂ: "b", ㅃ: "pp", ㅅ: "s",
  ㅆ: "ss", ㅇ: "", ㅈ: "j", ㅉ: "jj", ㅊ: "ch", ㅋ: "k", ㅌ: "t", ㅍ: "p", ㅎ: "h",
};
export const JUNG_ROMAN: Record<string, string> = {
  ㅏ: "a", ㅐ: "ae", ㅑ: "ya", ㅒ: "yae", ㅓ: "eo", ㅔ: "e", ㅕ: "yeo", ㅖ: "ye", ㅗ: "o", ㅘ: "wa",
  ㅙ: "wae", ㅚ: "oe", ㅛ: "yo", ㅜ: "u", ㅝ: "wo", ㅞ: "we", ㅟ: "wi", ㅠ: "yu", ㅡ: "eu", ㅢ: "ui", ㅣ: "i",
};
export const JONG_ROMAN: Record<string, string> = { "": "", ㄱ: "k", ㄴ: "n", ㄷ: "t", ㄹ: "l", ㅁ: "m", ㅂ: "p", ㅇ: "ng" };

/** 한 글자를 영문자로 (받침은 일곱 소리만) */
export function roman(ch: string): string {
  const { cho, jung, jong } = split(ch);
  return CHO_ROMAN[cho] + JUNG_ROMAN[jung] + JONG_ROMAN[jong];
}

export type Layout = "right" | "below" | "both";
/** 모음이 자음의 오른쪽, 아래, 또는 양쪽에 놓이는지 */
export const layoutOf = (jung: string): Layout => ("ㅗㅛㅜㅠㅡ".includes(jung) ? "below" : "ㅘㅙㅚㅝㅞㅟㅢ".includes(jung) ? "both" : "right");

export { CHO, JONG, JUNG };
