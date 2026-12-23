import { BLOCK_DECKS } from "./blocks";
import { DIFFER_DECK, HANJA_DECKS } from "./hanja";
import { LESSONS } from "./lessons";
import { LOAN_DECKS } from "./loan";
import { NATIVE_DECKS } from "./native";
import { TECH_DECKS, TRAVEL_DECKS } from "./themes";

export interface MenuItem {
  ko: string;
  zh: string;
  sample: string;
  href: string;
}
export interface MenuSection extends MenuItem {
  items: MenuItem[];
}

const words = (list: { ko: string }[]) => list.map((x) => x.ko).join(" · ");

/** 앱 전체의 메뉴. 첫 화면, 단계별 화면, 넓은 화면의 왼쪽 메뉴가 함께 쓴다. */
export const MENU: MenuSection[] = [
  {
    ko: "한글 안내", zh: "韩文入门", sample: "ㄱ + ㅏ = 가", href: "/hangul/",
    items: [
      { ko: "한글 이야기", zh: "韩文的故事", sample: "訓民正音 · 1443", href: "/hangul/story/" },
      { ko: "모음", zh: "元音", sample: "ㅏ ㅑ ㅓ ㅕ ㅗ", href: "/hangul/vowels/" },
      { ko: "자음", zh: "辅音", sample: "ㄱ ㄴ ㄷ ㄹ ㅁ", href: "/hangul/consonants/" },
      { ko: "글자 조립", zh: "拼成一个字", sample: "ㄱ + ㅏ = 가", href: "/hangul/build/" },
      { ko: "가갸거겨 표", zh: "音节表", sample: "가 갸 거 겨 고 교", href: "/hangul/table/" },
      { ko: "받침 가갸거겨 표", zh: "收音音节表", sample: "각 갹 걱 격 곡 굑", href: "/hangul/batchim/" },
      { ko: "읽어 보기", zh: "试着读", sample: "나무 · 바다 · 한국", href: "/hangul/read/" },
      { ko: "발음 규칙", zh: "读音规则", sample: "학교 → 학꾜", href: "/rules/" },
    ],
  },
  {
    ko: "한자어", zh: "汉字词", sample: "학교 · 學校 · 学校", href: "/hanja/",
    items: [...HANJA_DECKS, DIFFER_DECK].map((d) => ({ ko: d.ko, zh: d.zh, sample: words(d.words.slice(-4)), href: `/hanja/${d.id}/` })),
  },
  {
    ko: "고유어", zh: "固有词", sample: "눈 + 물 = 눈물", href: "/native/",
    items: [
      { ko: "한 글자 단어", zh: "一个字的词", sample: "눈 · 코 · 입 · 물 · 꽃", href: "/native/one/" },
      { ko: "합쳐서 만든 단어", zh: "合成新词", sample: "눈 + 물 = 눈물", href: "/native/join/" },
      ...NATIVE_DECKS.map((d) => ({ ko: d.ko, zh: d.zh, sample: words(d.words.slice(0, 4)), href: `/native/${d.id}/` })),
    ],
  },
  {
    ko: "외래어", zh: "外来词", sample: "버스 · bus", href: "/loan/",
    items: [
      { ko: "외래어 읽는 법", zh: "外来词的读法", sample: "coffee → 커피", href: "/loan/read/" },
      ...LOAN_DECKS.map((d) => ({ ko: d.ko, zh: d.zh, sample: words(d.words.slice(0, 4)), href: `/loan/${d.id}/` })),
    ],
  },
  {
    ko: "합성어", zh: "合成词", sample: "바다 + 물 = 바닷물", href: "/blocks/",
    items: BLOCK_DECKS.map((d) => ({ ko: d.ko, zh: d.zh, sample: d.words.slice(0, 2).map((x) => x.blocks.map((b) => b.ko).join(" + ")).join(" · "), href: `/blocks/${d.id}/` })),
  },
  {
    ko: "문장", zh: "句子", sample: "안녕하세요.", href: "/sentences/",
    items: LESSONS.map((l) => ({ ko: l.ko, zh: l.title, sample: l.sentences[0].ko, href: `/lesson/${l.id}/` })),
  },
  {
    ko: "한국 여행 단어", zh: "韩国旅行词汇", sample: "출구 · 명동 · 김치찌개", href: "/travel/",
    items: TRAVEL_DECKS.map((d) => ({ ko: d.ko, zh: d.zh, sample: words(d.words.slice(0, 4)), href: `/travel/${d.id}/` })),
  },
  {
    ko: "전문 용어", zh: "专业术语", sample: "인터넷 · 보안 · 인공지능", href: "/tech/",
    items: TECH_DECKS.map((d) => ({ ko: d.ko, zh: d.zh, sample: words(d.words.slice(0, 4)), href: `/tech/${d.id}/` })),
  },
];

export const section = (href: string) => MENU.find((s) => s.href === href)!;
