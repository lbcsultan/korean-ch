import assert from "node:assert/strict";
import { test } from "node:test";
import { START_WORDS } from "../content/start-words.ts";
import { CHO, JUNG, split } from "./hangul.ts";
import { pronounce } from "./pronounce.ts";
import { BASIC_CHO, BASIC_JUNG, CHO_ROMAN, FINALS, JONG_ROMAN, JUNG_ROMAN, MORE_JUNG, TENSE_CHO, buildTable, roman } from "./table.ts";

test("가갸거겨 표의 첫 줄과 끝 줄", () => {
  const t = buildTable(BASIC_CHO);
  assert.equal(t.length, 14);
  assert.equal(t[0].join(""), "가갸거겨고교구규그기");
  assert.equal(t[13].join(""), "하햐허혀호효후휴흐히");
});

test("받침 표", () => {
  assert.equal(buildTable(["ㄱ"], "ㄱ")[0].join(""), "각갹걱격곡굑국귝극긱");
  assert.equal(buildTable(["ㅎ"], "ㄴ")[0].join(""), "한햔헌현혼횬훈휸흔힌");
});

test("자음과 모음이 빠지거나 겹치지 않는다", () => {
  assert.deepEqual([...BASIC_CHO, ...TENSE_CHO].sort(), [...CHO].sort());
  assert.deepEqual([...BASIC_JUNG, ...MORE_JUNG].sort(), [...JUNG].sort());
  for (const c of CHO) assert.ok(c in CHO_ROMAN, c);
  for (const j of JUNG) assert.ok(JUNG_ROMAN[j], j);
  for (const f of FINALS) assert.ok(JONG_ROMAN[f], f);
});

test("영문자 표기", () => {
  assert.equal(roman("한"), "han");
  assert.equal(roman("강"), "gang");
  assert.equal(roman("어"), "eo");
});

test("읽어 보기 단어는 받침 유무가 맞고, 쓰인 대로 소리 난다", () => {
  for (const w of START_WORDS.open) assert.ok([...w.ko].every((c) => !split(c).jong), w.ko);
  for (const w of START_WORDS.closed) assert.ok([...w.ko].some((c) => split(c).jong), w.ko);
  for (const w of [...START_WORDS.open, ...START_WORDS.closed]) assert.equal(pronounce(w.ko).sound, w.ko);
});
