import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { FIVE_SOUNDS, PHOTOS } from "../content/story.ts";

test("훈민정음의 초성 17자가 한 번씩 나온다", () => {
  const all = FIVE_SOUNDS.flatMap((s) => [...s.steps, ...(s.odd ? [s.odd.letter] : [])]);
  assert.deepEqual(all.sort(), [..."ㄱㅋㆁㄷㅌㄴㅂㅍㅁㅈㅊㅅㆆㅎㅇㄹㅿ"].sort());
});

test("적힌 사진은 파일과 출처가 있다", () => {
  for (const p of PHOTOS) {
    assert.ok(existsSync(new URL(`../public/images/hunminjeongeum/${p.file}`, import.meta.url)), p.file);
    assert.ok(p.credit && p.url, p.file);
  }
});
