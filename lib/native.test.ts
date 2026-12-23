import assert from "node:assert/strict";
import { test } from "node:test";
import { HANJA_DECKS } from "../content/hanja.ts";
import { JOIN_DECKS, NATIVE_DECKS, ONE } from "../content/native.ts";
import { IRREGULAR } from "../content/sounds.ts";
import { join, split } from "./hangul.ts";
import { pronounce } from "./pronounce.ts";

const joins = JOIN_DECKS.flatMap((d) => d.words);
const natives = NATIVE_DECKS.flatMap((d) => d.words);

test("한 글자 단어 40개, 합친 단어 60개 이상, 분류마다 20개 이상", () => {
  const ones = ONE.flatMap((g) => g.list);
  assert.equal(ones.length, 40);
  for (const w of ones) assert.equal([...w.ko].length, 1, w.ko);
  assert.ok(joins.length >= 60);
  for (const d of NATIVE_DECKS) assert.ok(d.words.length >= 20, d.id);
});

test("학습 기록이 섞이지 않게 카드 단어가 겹치지 않는다", () => {
  const all = [...joins, ...natives].map((w) => w.ko);
  assert.equal(new Set(all).size, all.length);
});

test("두 말을 이으면 단어가 된다 (사이시옷만 더해질 수 있다)", () => {
  for (const w of joins) {
    const [a, b] = w.parts;
    const last = [...a.ko].at(-1)!;
    const withS = split(last).jong ? null : a.ko.slice(0, -1) + join({ ...split(last), jong: "ㅅ" }) + b.ko;
    assert.ok(w.ko === a.ko + b.ko || w.ko === withS, w.ko);
  }
});

test("직접 적은 소리는 규칙으로 안 나오는 것뿐이다", () => {
  for (const w of joins)
    if (w.say) {
      assert.equal([...w.say.sound].length, [...w.ko].length, w.ko);
      assert.notEqual(w.say.sound, pronounce(w.ko).sound, w.ko);
    }
});

test("어간이 ㄴ·ㅁ 으로 끝나는 말의 된소리를 적어 두었다", () => {
  for (const w of natives) if (w.polite && ["ㄴ", "ㅁ", "ㄻ"].includes(split([...w.ko].at(-2)!).jong)) assert.ok(IRREGULAR.has(w.ko), w.ko);
});

test("고유어 카드에 한자어 카드의 단어가 없다", () => {
  const hanja = new Set(HANJA_DECKS.flatMap((d) => d.words.map((w) => w.ko)));
  for (const w of natives) if (w.ko !== "팔") assert.ok(!hanja.has(w.ko), w.ko); // 팔(胳膊)과 八은 다른 말이다
});
