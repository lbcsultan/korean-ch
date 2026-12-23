/** 한글 음절을 자모로 나누고 합치기 */
export const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
export const JUNG = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
export const JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];

export interface Jamo {
  cho: string;
  jung: string;
  jong: string; // 받침이 없으면 ""
}

export const isHangul = (ch: string) => /^[가-힣]$/.test(ch);

export function split(ch: string): Jamo {
  if (!isHangul(ch)) throw new Error(`한글 음절이 아님: ${ch}`);
  const n = ch.charCodeAt(0) - 0xac00;
  return { cho: CHO[Math.floor(n / 588)], jung: JUNG[Math.floor(n / 28) % 21], jong: JONG[n % 28] };
}

export function join({ cho, jung, jong }: Jamo): string {
  return String.fromCharCode(0xac00 + CHO.indexOf(cho) * 588 + JUNG.indexOf(jung) * 28 + JONG.indexOf(jong));
}
