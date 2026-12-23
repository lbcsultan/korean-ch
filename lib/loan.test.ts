import assert from "node:assert/strict";
import { test } from "node:test";
import { BLOCK_DECKS, allBlocks } from "../content/blocks.ts";
import { LOAN_DECKS } from "../content/loan.ts";

const words = LOAN_DECKS.flatMap((d) => d.words);

test("외래어 분류마다 20단어가 넘고, 겹치지 않는다", () => {
  for (const d of LOAN_DECKS) assert.ok(d.words.length >= 20, d.id);
  assert.equal(new Set(words.map((w) => w.ko)).size, words.length);
});

test("모양이나 뜻이 달라진 말에는 설명이 있다", () => {
  for (const w of words) if (w.kind === "made") assert.ok(w.note, w.ko);
});

test("단어 조립에서 쓴 같은 외래어는 원래 말이 같다", () => {
  for (const b of BLOCK_DECKS.flatMap((d) => d.words).flatMap(allBlocks)) {
    const w = words.find((x) => x.ko === b.ko);
    if (w && b.origin === "loan") assert.equal(w.src, b.src, b.ko);
  }
});
