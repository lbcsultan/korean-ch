import assert from "node:assert/strict";
import { test } from "node:test";
import { DIFFER_DECK, HANJA_DECKS, family } from "../content/hanja.ts";
import { IRREGULAR } from "../content/sounds.ts";
import { split } from "./hangul.ts";

const all = HANJA_DECKS.flatMap((d) => d.words);

test("한국어, 번체, 간체의 글자 수가 같다", () => {
  for (const x of all) {
    assert.equal([...x.trad].length, [...x.ko].length, x.ko);
    assert.equal([...x.simp].length, [...x.ko].length, x.ko);
  }
});

test("단어가 겹치지 않고, 묶음마다 20개가 넘는다", () => {
  assert.equal(new Set(all.map((x) => x.ko)).size, all.length);
  for (const d of HANJA_DECKS) assert.ok(d.words.length >= 20, d.id);
});

test("관계 표시와 풀이가 맞는다", () => {
  for (const x of all) {
    if (x.rel === "same") assert.equal(x.zh, x.simp, x.ko);
    else assert.notEqual(x.zh, x.simp, x.ko);
    if (x.rel === "differ") assert.ok(x.note, x.ko);
  }
  assert.ok(DIFFER_DECK.words.length > 0);
});

test("ㄹ 뒤에서 된소리가 나는 한자어의 소리를 적어 두었다", () => {
  for (const x of all) {
    if (x.ko === "경찰서") continue; // 경찰+서로 나뉘는 말이라 [경찰서]이다
    const parts = [...x.ko].map(split);
    if (parts.some((p, i) => p.jong === "ㄹ" && "ㄷㅅㅈ".includes(parts[i + 1]?.cho ?? "-"))) assert.ok(IRREGULAR.has(x.ko), x.ko);
  }
});

test("같은 한자가 든 단어를 찾는다", () => {
  const school = family(all.find((x) => x.ko === "학교")!).find((f) => f.sound === "학")!;
  const found = new Set(school.words.map((x) => x.ko));
  for (const ko of ["학생", "대학", "입학", "유학", "방학", "과학"]) assert.ok(found.has(ko), ko);
});
