import assert from "node:assert/strict";
import { test } from "node:test";
import { IRREGULAR } from "../content/sounds.ts";
import { analyze, lookUp, sentencesOf } from "./analyze.ts";
import { ENTRIES, search } from "./dictionary.ts";
import { pronounce } from "./pronounce.ts";

const kos = (q: string) => search(q).map((x) => x.ko);

test("한국어, 해요체, 초성, 중국어, 번체, 영어로 단어를 찾는다", () => {
  assert.equal(kos("학교")[0], "학교");
  assert.equal(kos("추워요")[0], "춥다");
  assert.ok(kos("ㅎㄱ").includes("한국"));
  assert.ok(kos("手机").includes("핸드폰"));
  assert.ok(kos("學校").includes("학교"));
  assert.equal(kos("Bus")[0], "버스");
  assert.deepEqual(kos("  "), []);
  assert.deepEqual(kos("없는말이다"), []);
});

test("찾은 단어는 모두 자기 묶음으로 이어진다", () => {
  for (const x of ENTRIES) assert.ok(x.zh && x.href.endsWith(`/#${x.ko}`), x.ko);
});

test("조사와 어미를 떼고 원형을 찾는다", () => {
  const CASES: Record<string, string[]> = {
    학교에서: ["학교", "에서"], 친구들이: ["친구", "들", "이"], 버스로: ["버스", "로"], 의사예요: ["의사", "예요"],
    추워서: ["춥다"], 먹었어요: ["먹다"], 마시고: ["마시다"], 볼까요: ["보다"], 만든: ["만들다"], 사세요: ["사다、살다"], 도우면: ["돕다"], 빨간: ["빨갛다"], 걸으면: ["걷다"],
    공부했어요: ["공부", "하다"], 뷁뷁: ["뷁뷁"],
  };
  for (const [text, want] of Object.entries(CASES)) assert.deepEqual(lookUp(text).map((w) => w.base ?? w.ko), want, text);
  assert.ok(lookUp("뷁뷁")[0].missing);
});

test("글을 문장으로 나누고 어절과 소리의 수를 맞춘다", () => {
  assert.deepEqual(sentencesOf("안녕하세요? 저는 학생이에요.\nabc\n좋아요"), ["안녕하세요?", "저는 학생이에요.", "좋아요"]);
  for (const text of ["저는 , 학생이에요 !", "BTS 노래를 들어요.", "3시에 만나요"]) {
    const v = analyze(text, "t");
    assert.equal(v.ko.split(" ").length, v.chunks.length, text);
  }
});

test("규칙과 다른 된소리를 문장에서도 맞춘다", () => {
  const sound = (t: string) => analyze(t, "t").chunks.map((c) => c.sound).join(" ");
  assert.equal(sound("내일 갈 거예요"), "내일 갈 꺼예요");
  assert.equal(sound("제가 살게요"), "제가 살께요");
  assert.equal(sound("성격이 좋아요"), "성껴기 조아요");
});

test("앱에 있는 문장은 정확한 풀이를 그대로 쓴다", () => {
  assert.equal(analyze("화장실이 어디예요", "t").zh, "洗手间在哪里？");
  assert.equal(analyze("지금 몇 시예요?", "t").chunks[2].sound, "씨예요");
});

test("따로 적은 소리는 글자 수가 같고 규칙과 다르다", () => {
  for (const [ko, { sound }] of IRREGULAR) {
    assert.equal(sound.length, ko.length, ko);
    assert.notEqual(sound, pronounce(ko).sound, ko);
  }
});
