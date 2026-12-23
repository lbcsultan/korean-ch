import assert from "node:assert/strict";
import { test } from "node:test";
import { MORE_HANJA } from "../content/lessons.ts";
import { SITUATIONS } from "./sentences.ts";

const sentences = SITUATIONS.flatMap((s) => s.sentences);

test("띄어쓰기로 나눈 원문과 소리 조각의 수가 같다", () => {
  assert.equal(sentences.length, 60);
  for (const s of sentences) assert.equal(s.ko.split(" ").length, s.chunks.length, s.ko);
});

test("한자는 한국어와 글자 수가 같다", () => {
  for (const [ko, pair] of Object.entries(MORE_HANJA)) for (const h of pair) assert.equal([...h].length, ko.length, ko);
});

test("한자어에는 번체와 간체가 붙고, 뜻과 같은 한자는 되풀이하지 않는다", () => {
  const find = (ko: string) => sentences.flatMap((s) => s.words).find((w) => w.ko === ko)!;
  assert.deepEqual(find("숙제").hanja, ["宿題", "宿题"]);
  assert.deepEqual(find("학교").hanja, ["學校"]);
  assert.deepEqual(find("오늘").hanja, []);
});

test("상황마다 단어가 30개 이상이고 겹치지 않는다", () => {
  for (const s of SITUATIONS) {
    assert.ok(s.words.length >= 30, s.ko);
    assert.equal(new Set(s.words.map((w) => w.ko)).size, s.words.length, s.ko);
  }
});

test("모양만 같은 고유어에는 한자를 붙이지 않는다", () => {
  assert.deepEqual(sentences.find((s) => s.ko.startsWith("이 옷"))!.words[0].hanja, []);
});
