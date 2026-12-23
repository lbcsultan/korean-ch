import { GRAMMAR } from "../content/grammar.ts";
import { LESSONS, type Lesson } from "../content/lessons.ts";
import { RULES } from "../content/rules.ts";
import { isHangul } from "./hangul.ts";
import { pronounce } from "./pronounce.ts";

export interface Gloss {
  text: string;
  zh: string;
  /** 문법 해설 (조사·어미) */
  note?: string;
}
/** 띄어쓰기로 나눈 한 덩어리 */
export interface Chunk {
  text: string;
  sound: string;
  changes: { from: string; to: string; name: string; text: string }[];
  glosses: Gloss[];
}
export interface ReadItem {
  id: string;
  kind: "word" | "sentence";
  lesson: string;
  ko: string;
  zh: string;
  note?: string;
  chunks: Chunk[];
}

export const syllables = (text: string) => [...text].filter(isHangul);

function gloss([text, zh]: [string, string]): Gloss {
  if (!zh.startsWith("@")) return { text, zh };
  const g = GRAMMAR[zh.slice(1)];
  if (!g) throw new Error(`문법 해설이 없음: ${zh}`);
  return { text, zh: g.name, note: g.text };
}

function chunk(text: string, glosses: Gloss[], say?: { sound: string; why: string }): Chunk {
  if (say) {
    const r = RULES[say.why as keyof typeof RULES];
    return { text, sound: say.sound, changes: [{ from: text, to: say.sound, name: r.name, text: r.text }], glosses };
  }
  const p = pronounce(text);
  return {
    text,
    sound: p.sound,
    changes: p.changes.map((c) => ({ from: c.from, to: c.to, name: RULES[c.rule].name, text: RULES[c.rule].text })),
    glosses,
  };
}

function build(lesson: Lesson): ReadItem[] {
  const words = lesson.words.map((w, i): ReadItem => ({
    id: `${lesson.id}-w${i + 1}`,
    kind: "word",
    lesson: lesson.id,
    ko: w.ko,
    zh: w.zh,
    note: w.note,
    chunks: [chunk(w.ko, [])],
  }));
  const sentences = lesson.sentences.map((s, i): ReadItem => {
    const texts = s.ko.split(" ").map((t) => syllables(t).join(""));
    const left = s.parts.map(gloss);
    let end = 0; // 지금 어절이 끝나는 위치
    let used = 0; // 지금까지 풀이를 붙인 글자 수
    const chunks = texts.map((t) => {
      end += t.length;
      const mine: Gloss[] = [];
      // 여러 어절에 걸친 조각(-고 싶어요)은 시작하는 어절에 붙인다
      while (left.length && used < end) {
        const g = left.shift()!;
        used += g.text.length;
        mine.push(g);
      }
      return chunk(t, mine, s.say?.[t]);
    });
    return { id: `${lesson.id}-s${i + 1}`, kind: "sentence", lesson: lesson.id, ko: s.ko, zh: s.zh, note: s.note, chunks };
  });
  return [...words, ...sentences];
}

export const ITEMS: ReadItem[] = LESSONS.flatMap(build);
export const itemsOf = (lesson: string) => ITEMS.filter((it) => it.lesson === lesson);
