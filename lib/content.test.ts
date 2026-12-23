import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSONS } from "../content/lessons.ts";
import { RULES } from "../content/rules.ts";
import { CHO_TIP, JONG_TIP, JUNG_TIP } from "../content/jamo.ts";
import { split } from "./hangul.ts";
import { ITEMS, syllables } from "./items.ts";
import { pronounce } from "./pronounce.ts";

test("문장 조각을 이으면 원문과 같다", () => {
  for (const l of LESSONS)
    for (const s of l.sentences) assert.equal(s.parts.map((p) => p[0]).join(""), syllables(s.ko).join(""), s.ko);
});

test("직접 적은 소리는 실제 어절과 규칙에 연결된다", () => {
  for (const l of LESSONS)
    for (const s of l.sentences)
      for (const [k, v] of Object.entries(s.say ?? {})) {
        assert.ok(s.ko.split(" ").some((t) => syllables(t).join("") === k), k);
        assert.equal(v.sound.length, k.length);
        assert.ok(v.why in RULES);
      }
});

test("나오는 모든 자모에 중국어 설명이 있다", () => {
  for (const it of ITEMS)
    for (const ch of syllables(it.ko)) {
      const { cho, jung } = split(ch);
      const { jong } = split(pronounce(ch).sound);
      assert.ok(CHO_TIP[cho] && JUNG_TIP[jung] && (!jong || JONG_TIP[jong]), ch);
    }
});

test("조각 풀이가 빠짐없이 어절에 붙는다", () => {
  for (const l of LESSONS)
    l.sentences.forEach((s, i) => {
      const it = ITEMS.find((x) => x.id === `${l.id}-s${i + 1}`)!;
      assert.equal(it.chunks.flatMap((c) => c.glosses).length, s.parts.length, s.ko);
    });
});
