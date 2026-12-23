import assert from "node:assert/strict";
import { test } from "node:test";
import { BLOCK_DECKS, addsSiot } from "../content/blocks.ts";
import { join, split } from "./hangul.ts";
import { pronounce } from "./pronounce.ts";

const words = BLOCK_DECKS.flatMap((d) => d.words);

test("합성어가 100개를 넘고 겹치지 않는다", () => {
  assert.ok(words.length >= 100);
  assert.equal(new Set(words.map((w) => w.ko)).size, words.length);
});

test("조각을 이으면 단어가 된다 (사이시옷만 더해질 수 있다)", () => {
  for (const w of words) {
    const [a, ...rest] = w.blocks.map((b) => b.ko);
    if (addsSiot(w, w.blocks)) {
      const last = split([...a].at(-1)!);
      assert.equal(last.jong, "", w.ko);
      assert.equal(w.ko, a.slice(0, -1) + join({ ...last, jong: "ㅅ" }) + rest.join(""));
    }
    for (const b of w.blocks) if (b.parts) assert.equal(b.parts.map((p) => p.ko).join(""), b.ko, w.ko);
  }
});

test("한자어와 외래어 조각에는 원래 말이 있다", () => {
  for (const w of words)
    for (const b of w.blocks.flatMap((x) => [x, ...(x.parts ?? [])])) assert.equal(Boolean(b.src), b.origin !== "native", `${w.ko} ${b.ko}`);
});

test("직접 적은 소리는 규칙으로 안 나오는 것뿐이다", () => {
  for (const w of words) if (w.say) assert.notEqual(w.say.sound, pronounce(w.ko).sound, w.ko);
});
