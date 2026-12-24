/**
 * 국립국어원 한국어기초사전의 전체 내려받기(XML)에서 초급·중급 단어를 골라 앱의 큰 사전을 만든다.
 *
 *   node scripts/make-dict.ts <XML 을 푼 폴더> <올린 날짜, 예: 2026-12-19>
 *
 * 결과: public/dict/basic-<내용 지문>.txt 와 content/basic-dict.ts
 * 한 줄이 단어 하나이고 칸은 탭으로 나눈다: 한국어, 품사 번호, 중국어 뜻, 원어, 해요체, 규칙과 다른 소리, 사전 번호, 등급(1 초급, 2 중급)
 * 자료는 CC BY-SA 2.0 KR 이다. 이 결과 파일도 같은 조건으로 배포한다.
 * simplified.txt 는 번체와 간체의 짝(OpenCC 로 만듦)이다.
 */
import { createHash } from "node:crypto";
import { createReadStream, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join as path } from "node:path";
import { createInterface } from "node:readline";
import { POS } from "../lib/basic.ts";
import { isHangul, join, split } from "../lib/hangul.ts";
import { pronounce } from "../lib/pronounce.ts";

const [dir, date] = process.argv.slice(2);
if (!dir || !date) throw new Error("사용법: node scripts/make-dict.ts <폴더> <날짜>");
const LEVEL: Record<string, string> = { 초급: "1", 중급: "2" };
const NOTHING = "(无对应词汇)";

const pairs = [...readFileSync(new URL("simplified.txt", import.meta.url), "utf8").trim()];
const SIMPLE = new Map(Array.from({ length: pairs.length / 2 }, (_, i) => [pairs[i * 2], pairs[i * 2 + 1]]));
const simplify = (s: string) => [...s].map((ch) => SIMPLE.get(ch) ?? ch).join("");
const plain = (s: string) => s.replace(/&(amp;)?(quot|apos|lt|gt);/g, (_, _a, k: string) => ({ quot: "”", apos: "’", lt: "<", gt: ">" })[k]!).replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/** 뜻풀이마다 있는 번역어를 겹치지 않게 모은다. 뜻 셋, 말 여섯까지 */
function meaning(senses: { lemma: string; text: string }[]): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of senses) {
    if (s.lemma === NOTHING) continue;
    const fresh = s.lemma.split(/[，,、；;]/).map((x) => x.trim()).filter((x) => x && !seen.has(x) && seen.size < 6 && seen.add(x));
    if (fresh.length && out.length < 3) out.push(fresh.join("、"));
  }
  return out.join("；") || senses.find((s) => s.text)?.text.replace(/。$/, "") || "";
}

/** 해요체를 다르게 쓰는 말 */
const SPECIAL: Record<string, string> = { 아니다: "아니에요", 갖다: "가져요", 뵙다: "봬요", 찾아뵙다: "찾아봬요", 계시다: "계세요", 주무시다: "주무세요", 잡수시다: "잡수세요", 돌아가시다: "돌아가세요" };

/** 사전의 활용형(마시어)이나 원형에서 해요체를 만든다 */
function politeOf(ko: string, forms: string[]): string {
  if (SPECIAL[ko]) return SPECIAL[ko];
  const stem = ko.slice(0, -1);
  const last = split(stem.at(-1)!);
  const put = (jung: string) => stem.slice(0, -1) + join({ ...last, jung });
  if (last.cho === "ㅎ" && last.jung === "ㅏ" && !last.jong) return `${put("ㅐ")}요`;
  const bright = "ㅏㅗㅑ".includes(last.jung);
  let inf = forms.find((f) => /[^으]$/.test(f) && !/(니|니다|[는은고])$/.test(f) && (!split(f.at(-1)!).jong));
  inf ??= last.jong || last.jung !== "ㅡ" ? stem + (bright ? "아" : "어") : `${stem.slice(0, -1)}${join({ ...last, jung: stem.length > 1 && "ㅏㅗ".includes(split(stem.at(-2)!).jung) ? "ㅏ" : "ㅓ" })}`;
  if (!last.jong && (inf === `${stem}어` || inf === `${stem}아`)) {
    const long = stem.length > 1 || "ㅈㅊㅉ".includes(last.cho);
    if (last.jung === "ㅣ" && long) inf = put("ㅕ");
    else if (last.jung === "ㅜ") inf = put("ㅝ");
    else if (last.jung === "ㅗ") inf = put("ㅘ");
    else if (last.jung === "ㅚ") inf = put("ㅙ");
    else if ("ㅐㅔㅕㅏㅓ".includes(last.jung)) inf = stem;
  }
  return `${inf}요`;
}

/** 번체와 간체를 함께. 流暢하다 → 流暢（流畅）＋하다. 한자가 둘이면(沙果/砂果) 중국어 뜻에 나오는 쪽을 쓴다 */
function source(origin: string, zh: string): string {
  const all = origin.split("/").map((x) => x.replace(/[\s‧·^-]+/g, " ").trim());
  const o = all.find((x) => zh.includes(simplify(x))) ?? all[0];
  if (/^[\p{Script=Han}\s]+$/u.test(o)) {
    const s = simplify(o);
    return s === o ? o : `${o} ${s}`;
  }
  return o.replace(/\p{Script=Han}+/gu, (h) => (simplify(h) === h ? h : `${h}（${simplify(h)}）`)).replace(/(?<=[^가-힣\s])(?=[가-힣])|(?<=[가-힣])(?=[^가-힣\s])/g, "＋");
}

interface Raw {
  id: string;
  f: Record<string, string>;
  sounds: string[];
  forms: string[];
  senses: { lemma: string; text: string }[];
}
const rows: string[] = [];
function add(e: Raw) {
  const { writtenForm: ko, partOfSpeech: pos, vocabularyLevel, lexicalUnit, origin } = e.f;
  const at = POS.findIndex((p) => p.ko === pos);
  if (lexicalUnit !== "단어" || !(vocabularyLevel in LEVEL) || at < 0 || ![...ko].every((ch) => ch === " " || isHangul(ch))) return;
  const zh = meaning(e.senses);
  if (!zh) return;
  const verb = POS[at].verb;
  const polite = verb && ko.endsWith("다") ? politeOf(ko, e.forms) : "";
  const sounds = e.sounds.map((s) => s.replace(/[ː\s]/g, "")).filter((s) => [...s].every(isHangul));
  const rule = ko.split(" ").map((x) => pronounce(x).sound).join("");
  const sound = !ko.includes(" ") && sounds.length && !sounds.includes(rule) && sounds[0].length === rule.length ? sounds[0] : "";
  rows.push([ko, at, zh, origin ? source(plain(origin), zh) : "", polite, sound, e.id, LEVEL[vocabularyLevel]].join("\t"));
}

const files = readdirSync(dir).filter((f) => f.endsWith(".xml")).sort((a, b) => parseInt(a) - parseInt(b));
for (const file of files) {
  let e: Raw | null = null;
  let part = "";
  let kind = "";
  let language = "";
  for await (const line of createInterface({ input: createReadStream(path(dir, file)) })) {
    const open = line.match(/<(LexicalEntry|Lemma|WordForm|Sense|SenseExample|Equivalent|Multimedia|RelatedForm|SenseRelation)\b(?:[^>]*val="(\d+)")?/);
    if (open) {
      part = open[1];
      if (part === "LexicalEntry") e = { id: open[2], f: {}, sounds: [], forms: [], senses: [] };
      if (part === "Sense") e!.senses.push({ lemma: NOTHING, text: "" });
      kind = language = "";
      continue;
    }
    if (line.includes("</LexicalEntry>")) {
      add(e!);
      e = null;
    }
    if (/<\/(Lemma|WordForm|RelatedForm)>/.test(line)) part = "LexicalEntry";
    const feat = e && line.match(/<feat att="(\w+)" val="(.*)" ?\/>/);
    if (!e || !feat) continue;
    const [, att, val] = feat;
    if (part === "LexicalEntry" || part === "Lemma") e.f[att] ??= val;
    else if (part === "WordForm") {
      if (att === "type") kind = val;
      else if (att === "pronunciation" && kind === "발음") e.sounds.push(val);
      else if (att === "writtenForm" && kind === "활용" && [...val.trim()].every(isHangul)) e.forms.push(val.trim());
    } else if (part === "Equivalent") {
      if (att === "language") language = val;
      else if (language === "중국어" && att === "lemma") e.senses.at(-1)!.lemma = plain(val);
      else if (language === "중국어" && att === "definition") e.senses.at(-1)!.text = plain(val);
    }
  }
}

rows.sort((a, b) => a.localeCompare(b, "ko"));
const text = `${rows.join("\n")}\n`;
const out = new URL("../public/dict/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (/^basic-\w+\.txt$/.test(f)) rmSync(new URL(f, out));
const name = `basic-${createHash("sha256").update(text).digest("hex").slice(0, 10)}.txt`;
writeFileSync(new URL(name, out), text);
writeFileSync(
  new URL("../content/basic-dict.ts", import.meta.url),
  `/** scripts/make-dict.ts 가 만든다. 직접 고치지 않는다. */\nexport const BASIC_DICT = { path: "/dict/${name}", rows: ${rows.length}, date: "${date}" };\n`,
);
console.log(name, rows.length, Buffer.byteLength(text));
