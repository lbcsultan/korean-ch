import { EXTRA_WORDS } from "../content/extra-words.ts";
import { GRAMMAR } from "../content/grammar.ts";
import { LESSONS } from "../content/lessons.ts";
import { IRREGULAR } from "../content/sounds.ts";
import type { BasicEntry } from "./basic.ts";
import { ENTRIES } from "./dictionary.ts";
import { isHangul, join, split } from "./hangul.ts";
import { ITEMS } from "./items.ts";
import { pronounce } from "./pronounce.ts";
import type { SentenceView, SentenceWord } from "./sentences.ts";

/**
 * 사용자가 넣은 문장을 어절마다 단어장과 맞춰 본다.
 * 형태소 분석기가 아니라 초급에서 자주 쓰는 조사와 어미만 떼어 본다. 못 찾은 말은 못 찾았다고 표시한다.
 */
interface Known {
  ko: string;
  zh: string;
  src?: string;
  polite?: string;
  sound?: string;
  /** 형용사 */
  adj?: boolean;
}
/** 주제별 단어의 좁은 뜻(点赞, 상표 이름)보다 보통의 뜻으로 쓰일 때가 많은 말 */
const USUAL = new Set(["좋아요", "처음처럼", "밀기"]);
/** 단어와 활용형을 찾는 곳 */
interface Book {
  words: Map<string, Known[]>;
  forms: (text: string) => Known[] | undefined;
}
const WORDS = new Map<string, Known[]>();
for (const x of [...EXTRA_WORDS, ...ENTRIES] as (Known & { name?: true })[]) {
  const list = WORDS.get(x.ko) ?? [];
  // 성씨(이, 한)와, 보통 낱말과 모양이 같은 이름은 문장에서 잘못 잡히므로 뺀다
  if (USUAL.has(x.ko) || (x.name && (x.ko.length === 1 || list.length))) continue;
  if (!list.some((y) => y.zh === x.zh)) WORDS.set(x.ko, [...list, x]);
}

/** 조사. 긴 것부터 뗀다. 값은 문법 해설의 키 */
const PARTICLES: [string, keyof typeof GRAMMAR][] = (
  [
    ["이에요", "이에요"], ["예요", "이에요"], ["입니다", "이에요"], ["입니까", "이에요"], ["에서", "에서"], ["에게", "에게"], ["한테", "에게"], ["께서", "께서"], ["께", "에게"], ["까지", "까지"], ["부터", "부터"],
    ["처럼", "처럼"], ["보다", "보다"], ["마다", "마다"], ["하고", "와과"], ["이랑", "와과"], ["으로", "로"], ["은", "은는"], ["는", "은는"], ["이", "이가"], ["가", "이가"], ["을", "을를"], ["를", "을를"],
    ["에", "에"], ["도", "도"], ["만", "만"], ["의", "의"], ["와", "와과"], ["과", "와과"], ["랑", "와과"], ["로", "로"], ["들", "들"], ["님", "님"],
  ] as [string, string][]
).sort((a, b) => b[0].length - a[0].length);

/** 앞말에 받침이 있어야 하는지. 표에 없으면 둘 다 된다 */
const AFTER_FINAL: Record<string, boolean> = { 은: true, 는: false, 이: true, 가: false, 을: true, 를: false, 과: true, 와: false, 이랑: true, 랑: false, 이에요: true, 예요: false, 으로: true };
const fits = (stem: string, p: string) => {
  const last = split([...stem].at(-1)!).jong;
  return !(p in AFTER_FINAL) || AFTER_FINAL[p] === Boolean(last) || (p === "로" && last === "ㄹ");
};

const INF_ENDINGS = ["", "요", "서", "서요", "도", "야", "야해요", "야돼요", "보세요", "주세요", "주셔서", "줘요", "봐요"];
const PAST_ENDINGS = ["다", "어요", "어", "습니다", "습니까", "고", "지만", "는데", "는데요", "으면", "어서", "을때", "던", "네요", "지요", "죠", "다고", "으며", "으니까", "는지"];
const STEM_ENDINGS = ["다", "고", "고요", "지", "지만", "지요", "죠", "지마세요", "네", "네요", "는", "는데", "는데요", "기", "게", "겠습니다", "겠어요", "자", "거나", "습니다", "습니까", "다고", "는다", "는다고", "도록", "던", "는지", "기로", "기도"];
/** 받침이 있으면 으가 붙는 어미 */
const EU_ENDINGS = ["세요", "십시오", "면", "니까", "러", "려고", "셨어요", "시는", "ㄹ게요", "ㄹ까요", "ㄹ거예요", "ㄹ래요", "ㄹ수", "ㄹ때", "ㄴ", "ㄴ데", "ㄴ데요", "ㄹ", "ㅂ시다", "ㅂ니다", "ㅂ니까", "ㄴ다", "ㄴ다고", "려면", "면서", "며", "ㄹ지", "시고", "시면", "시지만", "시니까", "신", "신다", "실", "셔서", "셨습니다", "셨습니까", "셨다", "십니다", "십니까"];

const withFinal = (text: string, jong: string) => text.slice(0, -1) + join({ ...split(text.at(-1)!), jong });
const finalOf = (text: string) => split(text.at(-1)!).jong;

/** 으 계열 어미를 붙인 꼴 */
function attach(stem: string, ending: string): string | null {
  const jong = "ㄴㄹㅂ".includes(ending[0]) && !isHangul(ending[0]) ? ending[0] : "";
  const rest = jong ? ending.slice(1) : ending;
  const final = finalOf(stem);
  if (final === "ㄹ") {
    if (jong) return withFinal(stem, jong) + rest;
    return "세십니셨시신실셔".includes(rest[0]) ? withFinal(stem, "") + rest : stem + rest;
  }
  if (!final) return jong ? withFinal(stem, jong) + rest : stem + rest;
  if (ending.startsWith("ㅂ니") || ending.startsWith("ㄴ다")) return null; // 먹습니다, 먹는다
  return jong ? stem + withFinal("으", jong) + rest : `${stem}으${rest}`;
}

function conjugate(ko: string, polite: string): string[] {
  const stem = ko.slice(0, -1);
  // 계세요, 주무세요는 해요체만 다르고 나머지는 계셔서, 계셨어요가 된다
  const honorific = stem.endsWith("시") && polite.endsWith("세요");
  const inf = honorific ? `${stem.slice(0, -1)}셔` : polite.slice(0, -1);
  const last = split(stem.at(-1)!);
  const forms = [ko, polite, ...INF_ENDINGS.map((e) => inf + e), ...STEM_ENDINGS.map((e) => stem + e)];
  if (!finalOf(inf)) forms.push(...PAST_ENDINGS.map((e) => withFinal(inf, "ㅆ") + e));
  // 어미 앞에서 모양이 바뀌는 말: 춥다 → 추우면, 듣다 → 들으면, 빨갛다 → 빨간, 돕다 → 도우면
  let soft = stem;
  if (last.jong === "ㅂ" && /[워와]$/.test(inf)) soft = `${withFinal(stem, "")}우`;
  else if (last.jong === "ㅎ" && /[래얘개매]$/.test(inf)) soft = withFinal(stem, "");
  const eu = EU_ENDINGS.map((e) => attach(soft, e));
  // ㄷ 불규칙은 모음 앞에서 ㄹ 이 되지만 으는 그대로 붙는다
  if (last.jong === "ㄷ" && !inf.startsWith(stem)) forms.push(...EU_ENDINGS.map((e) => attach(stem, e)).filter((f) => f !== null).map((f) => withFinal(stem, "ㄹ") + f.slice(stem.length)));
  else forms.push(...eu.filter((f) => f !== null));
  if (last.jong === "ㄹ") forms.push(withFinal(stem, "") + "네요", withFinal(stem, "") + "는", withFinal(stem, "") + "는데");
  return forms;
}

/** 활용형은 아주 많으므로, 첫소리가 같은 말끼리 묶어 두고 필요한 묶음만 만든다. 모르다 → 몰라요처럼 받침은 바뀔 수 있다. */
function formsOf(words: Map<string, Known[]>): Book["forms"] {
  const groups = new Map<string, { verbs: Known[]; forms?: Map<string, Known[]> }>();
  const wide = (text: string) => split(text[0]).cho;
  const narrow = (text: string) => split(text[0]).cho + split(text[0]).jung;
  for (const list of words.values())
    for (const w of list) {
      if (!w.polite) continue;
      const key = w.ko.length > 2 ? narrow(w.ko) : wide(w.ko);
      const group = groups.get(key);
      if (group) group.verbs.push(w);
      else groups.set(key, { verbs: [w] });
    }
  const find = (key: string, text: string) => {
    const group = groups.get(key);
    if (!group) return [];
    if (!group.forms) {
      group.forms = new Map();
      for (const w of group.verbs)
        for (const f of new Set(conjugate(w.ko, w.polite!))) {
          const found = group.forms.get(f);
          if (found) found.push(w);
          else group.forms.set(f, [w]);
        }
    }
    return group.forms.get(text) ?? [];
  };
  return (text) => {
    const found = [...find(wide(text), text), ...find(narrow(text), text)];
    return found.length ? found : undefined;
  };
}

const APP: Book = { words: WORDS, forms: formsOf(WORDS) };
const NONE: Book = { words: new Map(), forms: () => undefined };

/** 큰 사전에도 있지만 문장에서는 활용형이나 조사가 붙은 꼴일 때가 많은 말. 길이 막혀요, 가지 마세요, 알 수 있어요 */
const RATHER = new Set(["가요", "가지", "간", "건너", "길이", "끈", "단", "보고", "선", "설", "신", "신고", "실은", "알", "연", "온", "올", "와", "운", "좋아"]);

/** 배우+는(演员)이 아니라 배우다일 때가 많은 말 */
const VERBS = new Set(["건너가", "귀하고", "끝내는", "높이는", "달리는", "마치는", "먹이는", "밤새는", "밤새도", "배우는", "보이는", "부리는", "불리는", "상하는", "생기는", "앞서는", "앞서가", "앞서도", "이렇지만", "이어도", "인하는", "저렇지만", "피해도"]);

/** 큰 사전(lib/basic.ts)을 문장 풀이에 쓸 수 있게 만든다. 뜻은 첫 뜻만, 쉬운 단어부터 */
export function bookOf(entries: BasicEntry[]): Book {
  const words = new Map<string, Known[]>();
  for (const x of [...entries].sort((a, b) => Number(b.easy) - Number(a.easy))) {
    if (x.pos.helper || x.ko.includes(" ")) continue;
    const w: Known = { ko: x.ko, zh: x.zh.split("；")[0].split("、").slice(0, 2).join("、"), src: x.src, polite: x.polite, sound: x.sound, adj: x.pos.ko === "형용사" };
    const list = words.get(x.ko);
    if (!list) words.set(x.ko, [w]);
    else if (!list.some((y) => y.zh === w.zh)) list.push(w);
  }
  return { words, forms: formsOf(words) };
}

const hanjaOnly = (src?: string) => (src && /^[\p{Script=Han}\s]+$/u.test(src) ? src.split(" ") : []);
const word = (ko: string, list: Known[]): SentenceWord => ({
  ko,
  zh: [...new Set(list.map((x) => x.zh))].slice(0, 3).join(" / "),
  hanja: list.length === 1 ? hanjaOnly(list[0].src).filter((h) => h !== list[0].zh) : [],
});
const verb = (form: string, list: Known[]): SentenceWord => ({
  ko: form,
  zh: [...new Set(list.map((x) => x.zh))].slice(0, 2).join(" / "),
  hanja: [],
  base: list.some((x) => x.ko === form) ? undefined : [...new Set(list.map((x) => x.ko))].slice(0, 2).join("、"),
});
const mark = (ko: string, key: string): SentenceWord => ({ ko, zh: GRAMMAR[key].name, note: GRAMMAR[key].text, hanja: [] });

/** 명사 + 조사 (조사는 둘까지) */
function noun(text: string, more: Book, depth = 0): SentenceWord[] | null {
  const hit = WORDS.get(text) ?? (depth ? more.words.get(text) : undefined);
  if (hit) return [word(text, hit)];
  if (depth === 2) return null;
  for (const [p, key] of PARTICLES) {
    const stem = text.slice(0, -p.length);
    if (!text.endsWith(p) || !stem || !fits(stem, p)) continue;
    const left = noun(stem, more, depth + 1);
    if (left) return [...left, mark(p, key)];
  }
  return null;
}

/** 공부해요, 시작했어요처럼 명사에 하다·되다가 붙은 말 */
function doing(text: string, more: Book): SentenceWord[] | null {
  for (let i = text.length - 1; i > 1; i--) {
    const left = WORDS.get(text.slice(0, i)) ?? more.words.get(text.slice(0, i));
    const right = APP.forms(text.slice(i))?.filter((x) => x.ko === "하다" || x.ko === "되다");
    if (left && right?.length) return [word(text.slice(0, i), left), verb(text.slice(i), right)];
  }
  return null;
}

/** more 는 큰 사전. 받지 못했으면 앱의 단어장만 본다 */
export function lookUp(text: string, more: Book = NONE): SentenceWord[] {
  if (text === "안") return [mark("안", "안")];
  if (text === "주세요") return [mark("주세요", "주세요")];
  const exact = WORDS.get(text);
  if (exact) return [word(text, exact)];
  const verbs = APP.forms(text);
  const parts = verbs ? null : doing(text, NONE);
  // 복잡하다의 하다는 做가 아니므로 형용사는 나누지 않는다
  const adj = parts && more.forms(text)?.filter((x) => x.adj);
  if (adj?.length) return [verb(text, adj)];
  const other = more.words.get(text);
  if (other && !parts && !RATHER.has(text)) return [word(text, other)];
  const nouns = VERBS.has(text) && (verbs || more.forms(text)) ? null : noun(text, more);
  const own = nouns && WORDS.has(nouns[0].ko);
  // "사는"은 四+는 보다 살다·사다일 때가 많다. 한 글자 한자어보다 동사를 먼저 본다
  if (verbs && !(own && nouns[0].ko.length > 1)) return [verb(text, verbs)];
  if (own) return nouns;
  if (parts) return parts;
  const others = more.forms(text);
  if (others && !(nouns && nouns[0].ko.length > 1)) return [verb(text, others)];
  return nouns ?? doing(text, more) ?? [{ ko: text, zh: "词库里没有", hanja: [], missing: true }];
}

/** 어절의 소리. 성격이처럼 규칙과 다른 단어에 조사가 붙은 말, 갈 거예요와 할게요의 된소리도 맞춘다 */
function soundOf(text: string, before: string, more: Book): string {
  if (/^거(예요|야|에요|니까)?$/.test(text) && before && finalOf(before) === "ㄹ") return `꺼${pronounce(text).sound.slice(1)}`;
  if (/게요?$/.test(text) && text.length > 1 && (APP.forms(text) ?? more.forms(text))) {
    const at = text.lastIndexOf("게");
    if (finalOf(text.slice(0, at)) === "ㄹ") return `${pronounce(text.slice(0, at)).sound}께${text.slice(at + 1)}`;
  }
  for (let i = text.length; i > 1; i--) {
    const known = IRREGULAR.get(text.slice(0, i));
    if (known) return pronounce(known.sound + text.slice(i)).sound;
    // 잠자리처럼 뜻에 따라 소리가 다른 말은 규칙대로 읽는다
    const list = more.words.get(text.slice(0, i));
    if (list?.[0].sound && list.every((x) => x.sound === list[0].sound) && (i === text.length || PARTICLES.some(([p]) => p === text.slice(i)))) return pronounce(list[0].sound + text.slice(i)).sound;
  }
  return pronounce(text).sound;
}

const LESSON_SENTENCES = new Map(LESSONS.flatMap((l) => l.sentences).map((s, i) => [plain(s.ko), ITEMS.filter((x) => x.kind === "sentence")[i]] as const));
function plain(text: string) {
  return [...text].filter(isHangul).join("");
}

/** 긴 글을 문장마다 나눈다 */
export const sentencesOf = (text: string) =>
  text
    .normalize("NFC")
    .split(/(?<=[.!?。！？…])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => /[가-힣]/.test(s));

export function analyze(ko: string, id: string, more: Book = NONE): SentenceView {
  const known = LESSON_SENTENCES.get(plain(ko));
  // 쉼표처럼 한글이 없는 조각은 앞 어절에 붙여, 소리 조각과 글 조각의 수를 맞춘다
  const spaced = ko.split(/\s+/).reduce<string[]>((a, t) => (plain(t) || !a.length ? [...a, t] : [...a.slice(0, -1), a.at(-1)! + t]), []);
  const texts = spaced.map(plain);
  return {
    id,
    ko: spaced.join(" "),
    zh: known?.zh ?? "",
    chunks: texts.map((t, i) => ({ text: t, sound: known?.chunks[i]?.text === t ? known.chunks[i].sound : soundOf(t, texts[i - 1] ?? "", more) })),
    // "공부하고 있어요 / 싶어요"의 하고는 '와'가 아니라 하다이다
    words: texts.filter(Boolean).flatMap((t, i) => (t.endsWith("하고") && /^[있싶]/.test(texts[i + 1] ?? "") && doing(t, more)) || lookUp(t, more)),
  };
}
