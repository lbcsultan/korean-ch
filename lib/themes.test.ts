import assert from "node:assert/strict";
import { test } from "node:test";
import { TECH_DECKS, TRAVEL_DECKS } from "../content/themes.ts";
import { analyze } from "./analyze.ts";
import { search } from "./dictionary.ts";
import { isHangul } from "./hangul.ts";

const DECKS = [...TRAVEL_DECKS, ...TECH_DECKS];

test("묶음마다 25단어가 넘고, 묶음 안에서 겹치지 않는다", () => {
  assert.equal(new Set(DECKS.map((d) => d.id)).size, DECKS.length);
  for (const d of DECKS) {
    assert.ok(d.words.length >= 25, d.id);
    assert.equal(new Set(d.words.map((w) => w.ko)).size, d.words.length, d.id);
  }
});

test("한국어는 소리 나는 대로 읽을 수 있게 한글로만 적는다", () => {
  for (const w of DECKS.flatMap((d) => d.words)) assert.ok([...w.ko].every((ch) => ch === " " || isHangul(ch)), w.ko);
});

test("한자어의 번체와 간체는 한국어와 글자 수가 같다", () => {
  for (const w of DECKS.flatMap((d) => d.words)) {
    assert.equal(w.origin === "hanja", Boolean(w.hanja), w.ko);
    for (const h of w.hanja ?? []) assert.deepEqual(h.split(" ").map((x) => x.length), w.ko.split(" ").map((x) => x.length), w.ko);
  }
});

test("모양이 같은 이름은 찾기에 둘 다 나오고, 문장 풀이에는 섞이지 않는다", () => {
  assert.deepEqual(search("한강").filter((x) => x.ko === "한강").map((x) => x.zh), ["汉江", "韩江"]);
  assert.equal(analyze("한강에 가요.", "x").words[0].zh, "汉江");
  assert.ok(search("人工智能").some((x) => x.ko === "인공지능"));
});

test("주제별 단어의 좁은 뜻이 보통 문장에 나오지 않는다", () => {
  assert.equal(analyze("날씨가 좋아요.", "x").words.at(-1)?.zh, "好");
  assert.equal(analyze("처음처럼 해요.", "x").words[0].ko, "처음");
});
