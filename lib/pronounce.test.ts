import assert from "node:assert/strict";
import { test } from "node:test";
import { pronounce } from "./pronounce.ts";

const CASES: Record<string, string> = {
  한국어: "한구거", 읽어요: "일거요", 없어요: "업써요", 있어요: "이써요", 맛있어요: "마시써요",
  같이: "가치", 굳이: "구지", 좋아요: "조아요", 많아요: "마나요", 싫어요: "시러요",
  축하: "추카", 입학: "이팍", 좋다: "조타", 많다: "만타", 못하다: "모타다", 좋습니다: "조씀니다",
  국물: "궁물", 감사합니다: "감사함니다", 있는: "인는", 독립: "동닙", 음료수: "음뇨수",
  신라: "실라", 설날: "설랄", 학교: "학꾜", 숙제: "숙쩨", 식당: "식땅", 앉다: "안따",
  꽃: "꼳", 옷: "옫", 밖: "박", 앞: "압", 은행: "은행", 공항: "공항", 강아지: "강아지",
  닭: "닥", 여덟: "여덜", 값: "갑", 깎아: "까까", 앞에: "아페", 일요일: "이료일", 놓는: "논는",
};

for (const [word, sound] of Object.entries(CASES)) {
  test(`${word} → [${sound}]`, () => assert.equal(pronounce(word).sound, sound));
}

test("바뀐 자리와 규칙을 알려 준다", () => {
  assert.deepEqual(pronounce("한국어").changes, [{ rule: "link", at: 1, from: "국어", to: "구거" }]);
  assert.deepEqual(pronounce("친구").changes, []);
});
