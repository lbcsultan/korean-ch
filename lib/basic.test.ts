import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { BASIC_DICT } from "../content/basic-dict.ts";
import { analyze, bookOf, lookUp } from "./analyze.ts";
import { parse } from "./basic.ts";
import { ENTRIES, moreIndex, search } from "./dictionary.ts";
import { isHangul } from "./hangul.ts";

const LIST = parse(readFileSync(new URL(`../public${BASIC_DICT.path}`, import.meta.url), "utf8"));
const BOOK = bookOf(LIST);
const MORE = moreIndex(LIST);

test("큰 사전은 한 벌만 있고 모든 줄이 온전하다", () => {
  assert.ok(existsSync(new URL(`../public${BASIC_DICT.path}`, import.meta.url)));
  assert.equal(readdirSync(new URL("../public/dict/", import.meta.url)).filter((f) => f.startsWith("basic-")).length, 1);
  assert.equal(LIST.length, BASIC_DICT.rows);
  for (const x of LIST) {
    assert.ok(x.zh && x.pos && /ParaWordNo=\d+$/.test(x.href), x.ko);
    assert.doesNotMatch(x.zh + (x.src ?? ""), /无对应|&|undefined/, x.ko);
    if (x.pos.verb) assert.match(x.polite ?? "", /^[가-힣 ]+요$/, x.ko);
    if (x.sound) assert.ok(x.sound.length === x.ko.length && [...x.sound].every(isHangul), x.ko);
  }
});

test("해요체를 바르게 만든다", () => {
  const CASES: Record<string, string> = { 변경하다: "변경해요", 가늘다: "가늘어요", 추다: "춰요", 모으다: "모아요", 잠그다: "잠가요", 서두르다: "서둘러요", 푸르다: "푸르러요", 싣다: "실어요", 긋다: "그어요", 뿌옇다: "뿌예요", 뵙다: "봬요", 쏘다: "쏴요", 켜다: "켜요", 바뀌다: "바뀌어요" };
  for (const [ko, want] of Object.entries(CASES)) assert.equal(LIST.find((x) => x.ko === ko)?.polite, want, ko);
});

test("앱의 단어장과 뜻이 겹치는 단어는 두 번 나오지 않고, 앱의 단어가 먼저 나온다", () => {
  const found = search("학교", MORE);
  assert.equal(found.filter((x) => x.ko === "학교").length, 1);
  assert.ok(ENTRIES.includes(found[0]));
  assert.equal(search("訓練", MORE)[0].ko, "훈련");
  assert.equal(search("변경해요", MORE)[0].ko, "변경하다");
});

test("큰 사전으로 문장을 풀이해도 앱의 단어가 먼저다", () => {
  const CASES: Record<string, string[]> = {
    정책을: ["정책", "을"], 발표했다: ["발표하다"], 말한다: ["말하다"], 할머니께서: ["할머니", "께서"], 수도가: ["수도", "가"], 피로를: ["피로", "를"], 길이: ["길", "이"], 가지: ["가다"],
    집은: ["집", "은"], 싸지만: ["싸다"], 주무셨어요: ["주무시다"], 공부했어요: ["공부", "하다"], 복잡해요: ["복잡하다"], 하시면: ["하다"], 말씀하셨습니다: ["말씀하다"], 있다고: ["있다"], 만드신: ["만들다"], 마세요: ["마세요"], 마시고: ["마시다"], 배우는: ["배우다"], 도시는: ["도시", "는"], 학교에서: ["학교", "에서"], 뷁뷁: ["뷁뷁"],
  };
  for (const [text, want] of Object.entries(CASES)) assert.deepEqual(lookUp(text, BOOK).map((w) => w.base ?? w.ko), want, text);
  assert.equal(analyze("그 사건은", "t", BOOK).chunks[1].sound, "사꺼는");
  assert.ok(lookUp("정책을")[0].missing);
});
