import assert from "node:assert/strict";
import { test } from "node:test";
import { deviceOf } from "./install.ts";

test("기기에 맞는 설치 안내를 고른다", () => {
  assert.equal(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) MicroMessenger/8.0", 5), "wechat");
  assert.equal(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1", 5), "ios");
  assert.equal(deviceOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/604.1", 5), "ios");
  assert.equal(deviceOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/140", 0), "other");
  assert.equal(deviceOf("Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile", 5), "android");
});
