import type { RuleId } from "../lib/pronounce.ts";

export const RULES: Record<RuleId | "tense-l", { name: string; ko: string; text: string; examples: string[] }> = {
  link: { name: "连音", ko: "연음", text: "收音后面接元音（ㅇ 开头）时，收音移到后面一起读。", examples: ["한국어", "음식을", "읽어요"] },
  final: { name: "收音简化", ko: "받침소리", text: "收音写法很多，但单独读时只有 ㄱ、ㄴ、ㄷ、ㄹ、ㅁ、ㅂ、ㅇ 七种声音。", examples: ["옷", "꽃", "앞"] },
  tense: { name: "紧音化", ko: "된소리되기", text: "收音 ㄱ、ㄷ、ㅂ 后面的 ㄱ、ㄷ、ㅂ、ㅅ、ㅈ 读成紧音 ㄲ、ㄸ、ㅃ、ㅆ、ㅉ。", examples: ["학교", "식당", "숙제"] },
  "tense-l": { name: "紧音化", ko: "된소리되기", text: "词尾“-(으)ㄹ”后面的 ㄱ、ㅅ 读成紧音 ㄲ、ㅆ，如“할게요、할 거예요、할 수”。", examples: [] },
  nasal: { name: "鼻音化", ko: "비음화", text: "收音 ㄱ、ㄷ、ㅂ 遇到后面的 ㄴ、ㅁ 时，变成鼻音 ㅇ、ㄴ、ㅁ。", examples: ["감사합니다", "국물", "작년"] },
  aspirate: { name: "送气化", ko: "거센소리되기", text: "ㄱ、ㄷ、ㅂ、ㅈ 和 ㅎ 碰到一起时，合成送气音 ㅋ、ㅌ、ㅍ、ㅊ。", examples: ["축하", "입학", "좋다"] },
  "h-drop": { name: "ㅎ 脱落", ko: "ㅎ 탈락", text: "收音 ㅎ 后面接元音时，ㅎ 不发音。", examples: ["좋아요", "많아요"] },
  liquid: { name: "流音化", ko: "유음화", text: "ㄴ 和 ㄹ 碰到一起时，都读成 ㄹ。", examples: ["신라", "설날"] },
  palatal: { name: "腭化", ko: "구개음화", text: "收音 ㄷ、ㅌ 后面接“이”时，读成 지、치。", examples: ["같이", "굳이"] },
};
